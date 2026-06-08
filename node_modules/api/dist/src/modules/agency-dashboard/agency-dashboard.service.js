"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AgencyDashboardService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const notifications_service_1 = require("../../common/notifications/notifications.service");
let AgencyDashboardService = class AgencyDashboardService {
    prisma;
    notifications;
    constructor(prisma, notifications) {
        this.prisma = prisma;
        this.notifications = notifications;
    }
    async getAgencyByUser(userId) {
        const agency = await this.prisma.agencyProfile.findFirst({
            where: { ownerUserId: userId },
            include: { storefront: true, gbpProfile: true },
        });
        if (!agency)
            throw new common_1.NotFoundException('Perfil de agencia no encontrado');
        return agency;
    }
    async getProfile(userId) {
        return this.getAgencyByUser(userId);
    }
    async updateProfile(userId, dto) {
        const agency = await this.getAgencyByUser(userId);
        return this.prisma.agencyProfile.update({
            where: { id: agency.id },
            data: dto,
        });
    }
    async updateStorefront(userId, dto) {
        const agency = await this.getAgencyByUser(userId);
        return this.prisma.storefront.upsert({
            where: { agencyId: agency.id },
            create: { agencyId: agency.id, publicTitle: dto.publicTitle ?? agency.agencyName, ...dto },
            update: dto,
        });
    }
    async updateGbpProfile(userId, dto) {
        const agency = await this.getAgencyByUser(userId);
        return this.prisma.gBPProfile.upsert({
            where: { agencyId: agency.id },
            create: { agencyId: agency.id, businessName: dto.businessName ?? agency.agencyName, ...dto },
            update: dto,
        });
    }
    async getServices(userId) {
        const agency = await this.getAgencyByUser(userId);
        return this.prisma.servicePackage.findMany({
            where: { agencyProfileId: agency.id },
            include: { template: { include: { category: true } } },
            orderBy: { createdAt: 'desc' },
        });
    }
    async createService(userId, dto) {
        const agency = await this.getAgencyByUser(userId);
        const slug = this.generateSlug(dto.title);
        const slugExists = await this.prisma.servicePackage.findUnique({ where: { slug } });
        const finalSlug = slugExists ? `${slug}-${Date.now()}` : slug;
        return this.prisma.servicePackage.create({
            data: {
                agencyProfileId: agency.id,
                templateId: dto.templateId,
                title: dto.title,
                slug: finalSlug,
                shortDescription: dto.shortDescription,
                longDescription: dto.longDescription,
                price: dto.price,
                currency: dto.currency ?? 'USD',
                duration: dto.duration,
                isRecurring: dto.isRecurring ?? false,
                recurringCycle: dto.recurringCycle,
                deliverables: dto.deliverables ?? [],
                status: 'active',
            },
        });
    }
    async updateService(userId, serviceId, dto) {
        const agency = await this.getAgencyByUser(userId);
        const service = await this.prisma.servicePackage.findUnique({ where: { id: serviceId } });
        if (!service)
            throw new common_1.NotFoundException('Servicio no encontrado');
        if (service.agencyProfileId !== agency.id)
            throw new common_1.ForbiddenException();
        return this.prisma.servicePackage.update({
            where: { id: serviceId },
            data: {
                title: dto.title,
                shortDescription: dto.shortDescription,
                longDescription: dto.longDescription,
                price: dto.price,
                currency: dto.currency,
                duration: dto.duration,
                isRecurring: dto.isRecurring,
                recurringCycle: dto.recurringCycle,
                deliverables: dto.deliverables,
                status: dto.status,
            },
        });
    }
    async deleteService(userId, serviceId) {
        const agency = await this.getAgencyByUser(userId);
        const service = await this.prisma.servicePackage.findUnique({ where: { id: serviceId } });
        if (!service)
            throw new common_1.NotFoundException('Servicio no encontrado');
        if (service.agencyProfileId !== agency.id)
            throw new common_1.ForbiddenException();
        return this.prisma.servicePackage.delete({ where: { id: serviceId } });
    }
    async getOrders(userId, status) {
        const agency = await this.getAgencyByUser(userId);
        return this.prisma.orderLine.findMany({
            where: {
                agencyProfileId: agency.id,
                ...(status ? { status } : {}),
            },
            include: {
                order: { include: { partner: true } },
                servicePackage: { include: { template: { include: { category: true } } } },
                clientBusiness: true,
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async updateOrderLine(userId, orderLineId, data) {
        const agency = await this.getAgencyByUser(userId);
        const line = await this.prisma.orderLine.findUnique({
            where: { id: orderLineId },
            include: { order: true },
        });
        if (!line)
            throw new common_1.NotFoundException();
        if (line.agencyProfileId !== agency.id)
            throw new common_1.ForbiddenException();
        const updatedLine = await this.prisma.orderLine.update({
            where: { id: orderLineId },
            data: {
                ...(data.status && { status: data.status }),
                ...(data.completedDeliverables !== undefined && { completedDeliverables: data.completedDeliverables }),
                ...(data.deliverableLinks !== undefined && { deliverableLinks: data.deliverableLinks }),
                ...(data.agencyNotes !== undefined && { agencyNotes: data.agencyNotes }),
            },
            include: {
                updates: { orderBy: { createdAt: 'asc' } },
                clientBusiness: true,
                servicePackage: true,
                order: { include: { partner: true } },
            },
        });
        if (data.status === 'delivered') {
            await this.prisma.serviceUpdate.create({
                data: {
                    orderLineId,
                    authorRole: 'agency',
                    authorName: agency.agencyName,
                    message: '🚀 La agencia ha entregado el servicio y está esperando tu revisión.',
                },
            });
            const clientUser = await this.prisma.resUser.findFirst({
                where: { partnerId: line.order.partnerId, role: 'client' },
            });
            if (clientUser) {
                await this.notifications.notifyClientDeliverableReady(clientUser.login, line.order.orderNumber, agency.agencyName);
            }
        }
        return updatedLine;
    }
    async getOrderLineDetail(userId, orderLineId) {
        const agency = await this.getAgencyByUser(userId);
        const line = await this.prisma.orderLine.findUnique({
            where: { id: orderLineId },
            include: {
                order: { include: { partner: true } },
                servicePackage: { include: { template: { include: { category: true } } } },
                clientBusiness: true,
                updates: { orderBy: { createdAt: 'asc' } },
                deliverableResults: { orderBy: { createdAt: 'asc' } },
            },
        });
        if (!line)
            throw new common_1.NotFoundException('Línea no encontrada');
        if (line.agencyProfileId !== agency.id)
            throw new common_1.ForbiddenException();
        return line;
    }
    async updateDeliverableResult(userId, deliverableId, data, status) {
        const agency = await this.getAgencyByUser(userId);
        const deliverable = await this.prisma.serviceDeliverableResult.findUnique({
            where: { id: deliverableId },
            include: { orderLine: true },
        });
        if (!deliverable)
            throw new common_1.NotFoundException('Entregable no encontrado');
        if (deliverable.orderLine.agencyProfileId !== agency.id)
            throw new common_1.ForbiddenException();
        return this.prisma.serviceDeliverableResult.update({
            where: { id: deliverableId },
            data: { data: data, status },
        });
    }
    async uploadDeliverableFile(userId, deliverableId, file) {
        const agency = await this.getAgencyByUser(userId);
        const deliverable = await this.prisma.serviceDeliverableResult.findUnique({
            where: { id: deliverableId },
            include: { orderLine: true },
        });
        if (!deliverable)
            throw new common_1.NotFoundException('Entregable no encontrado');
        if (deliverable.orderLine.agencyProfileId !== agency.id)
            throw new common_1.ForbiddenException();
        if (!file)
            throw new common_1.BadRequestException('No se recibió ningún archivo');
        const relativePath = `/uploads/deliverables/${file.filename}`;
        const baseUrl = process.env.API_URL ?? `http://localhost:${process.env.PORT ?? 3000}`;
        const fileUrl = `${baseUrl}${relativePath}`;
        const existingData = deliverable.data ?? {};
        const updatedData = {
            ...existingData,
            fileName: file.originalname,
            fileUrl,
            fileSize: file.size,
            mimeType: file.mimetype,
        };
        const updated = await this.prisma.serviceDeliverableResult.update({
            where: { id: deliverableId },
            data: { data: updatedData, status: 'in_progress' },
        });
        return {
            fileName: file.originalname,
            fileUrl,
            fileSize: file.size,
            mimeType: file.mimetype,
            deliverable: updated,
        };
    }
    async acceptOrderLine(userId, orderLineId) {
        const agency = await this.getAgencyByUser(userId);
        const line = await this.prisma.orderLine.findUnique({
            where: { id: orderLineId },
            include: { clientBusiness: true, order: true },
        });
        if (!line)
            throw new common_1.NotFoundException('Línea de orden no encontrada');
        if (line.agencyProfileId !== agency.id)
            throw new common_1.ForbiddenException();
        if (line.status !== 'draft')
            throw new common_1.BadRequestException('Solo se pueden aceptar pedidos en estado de revisión');
        await this.prisma.orderLine.update({
            where: { id: orderLineId },
            data: { status: 'pending_payment' },
        });
        await this.prisma.order.update({
            where: { id: line.orderId },
            data: { status: 'pending_payment' },
        });
        const existingMaster = await this.prisma.serviceDeliverableResult.findFirst({
            where: { orderLineId, type: 'citation_master' },
        });
        if (!existingMaster) {
            const b = line.clientBusiness;
            const masterData = {
                businessName: b?.name ?? '',
                fullName: b?.name ?? '',
                email: '',
                address: b?.address ?? '',
                city: b?.city ?? '',
                state: b?.state ?? '',
                zip: '',
                website: b?.website ?? '',
                phone: b?.phone ?? '',
                gbpUrl: b?.gbpUrl ?? '',
                category: b?.industry ?? '',
                payments: '',
                slogan: '',
                initYear: '',
                workHours: '',
                shortDescription: '',
                longDescription: '',
                services: '',
                serviceAreas: '',
                keywords: '',
                hashtags: '',
                metaKeywords: '',
                social: { facebook: '', x: '', tiktok: '', youtube: '', instagram: '', linkedin: '' },
                reviews: '',
                qanda: '',
                news: '',
            };
            await this.prisma.serviceDeliverableResult.create({
                data: { orderLineId, type: 'citation_master', status: 'pending', data: masterData },
            });
        }
        await this.prisma.serviceUpdate.create({
            data: {
                orderLineId,
                authorRole: 'agency',
                authorName: agency.agencyName,
                message: '✅ La agencia ha aceptado tu pedido. Por favor realiza el pago para que podamos comenzar a trabajar.',
            },
        });
        const clientUser = await this.prisma.resUser.findFirst({
            where: { partnerId: line.order.partnerId, role: 'client' },
        });
        if (clientUser) {
            await this.notifications.notifyClientOrderAccepted(clientUser.login, line.order.orderNumber);
        }
        return { ok: true };
    }
    async rejectOrderLine(userId, orderLineId, reason) {
        const agency = await this.getAgencyByUser(userId);
        const line = await this.prisma.orderLine.findUnique({ where: { id: orderLineId } });
        if (!line)
            throw new common_1.NotFoundException('Línea de orden no encontrada');
        if (line.agencyProfileId !== agency.id)
            throw new common_1.ForbiddenException();
        if (line.status !== 'draft')
            throw new common_1.BadRequestException('Solo se pueden rechazar pedidos en estado de revisión');
        await this.prisma.orderLine.update({
            where: { id: orderLineId },
            data: { status: 'rejected', rejectionReason: reason.trim() },
        });
        const activeLines = await this.prisma.orderLine.count({
            where: { orderId: line.orderId, status: { not: 'rejected' } },
        });
        if (activeLines === 0) {
            await this.prisma.order.update({
                where: { id: line.orderId },
                data: { status: 'cancelled' },
            });
        }
        await this.prisma.serviceUpdate.create({
            data: {
                orderLineId,
                authorRole: 'agency',
                authorName: agency.agencyName,
                message: `❌ La agencia no puede atender este pedido. Motivo: ${reason.trim()}`,
            },
        });
        return { ok: true };
    }
    async addAgencyUpdate(userId, orderLineId, message) {
        const agency = await this.getAgencyByUser(userId);
        const line = await this.prisma.orderLine.findUnique({ where: { id: orderLineId } });
        if (!line)
            throw new common_1.NotFoundException();
        if (line.agencyProfileId !== agency.id)
            throw new common_1.ForbiddenException();
        return this.prisma.serviceUpdate.create({
            data: { orderLineId, authorRole: 'agency', authorName: agency.agencyName, message },
        });
    }
    async getStats(userId) {
        const agency = await this.getAgencyByUser(userId);
        const [totalServices, totalOrders, assignedOrders, inProgressOrders, reviews] = await Promise.all([
            this.prisma.servicePackage.count({ where: { agencyProfileId: agency.id, status: 'active' } }),
            this.prisma.orderLine.count({ where: { agencyProfileId: agency.id } }),
            this.prisma.orderLine.count({ where: { agencyProfileId: agency.id, status: 'assigned' } }),
            this.prisma.orderLine.count({ where: { agencyProfileId: agency.id, status: 'in_progress' } }),
            this.prisma.marketplaceReview.count({ where: { agencyId: agency.id } }),
        ]);
        return {
            totalServices,
            totalOrders,
            pendingOrders: assignedOrders,
            assignedOrders,
            inProgressOrders,
            reviews,
            ratingAverage: agency.ratingAverage,
            verificationStatus: agency.verificationStatus,
        };
    }
    async getReviews(userId) {
        const agency = await this.getAgencyByUser(userId);
        return this.prisma.marketplaceReview.findMany({
            where: { agencyId: agency.id },
            orderBy: { createdAt: 'desc' },
        });
    }
    async replyToReview(userId, reviewId, message) {
        const agency = await this.getAgencyByUser(userId);
        const review = await this.prisma.marketplaceReview.findUnique({ where: { id: reviewId } });
        if (!review)
            throw new common_1.NotFoundException('Reseña no encontrada');
        if (review.agencyId !== agency.id)
            throw new common_1.ForbiddenException();
        return this.prisma.marketplaceReview.update({
            where: { id: reviewId },
            data: { agencyResponse: message },
        });
    }
    async getLeads(userId) {
        const agency = await this.getAgencyByUser(userId);
        return this.prisma.marketplaceSeoAuditLead.findMany({
            where: { assignedAgencyId: agency.id },
            orderBy: { createdAt: 'desc' },
        });
    }
    async updateLead(userId, leadId, data) {
        const agency = await this.getAgencyByUser(userId);
        const lead = await this.prisma.marketplaceSeoAuditLead.findUnique({ where: { id: leadId } });
        if (!lead)
            throw new common_1.NotFoundException('Lead no encontrado');
        if (lead.assignedAgencyId !== agency.id)
            throw new common_1.ForbiddenException();
        return this.prisma.marketplaceSeoAuditLead.update({
            where: { id: leadId },
            data: {
                ...(data.status && { status: data.status }),
                ...(data.notes !== undefined && { notes: data.notes }),
            },
        });
    }
    async getFinance(userId) {
        const agency = await this.getAgencyByUser(userId);
        const orderLines = await this.prisma.orderLine.findMany({
            where: { agencyProfileId: agency.id, status: { not: 'draft' } },
            include: {
                order: { select: { orderNumber: true, createdAt: true, partner: { select: { name: true } } } },
            },
            orderBy: { updatedAt: 'desc' },
        });
        let totalEarnings = 0;
        let pendingEarnings = 0;
        orderLines.forEach(line => {
            const amount = Number(line.priceSubtotal);
            if (line.status === 'completed' || line.status === 'delivered') {
                totalEarnings += amount;
            }
            else if (line.status === 'assigned' || line.status === 'in_progress') {
                pendingEarnings += amount;
            }
        });
        return {
            totalEarnings,
            pendingEarnings,
            recentTransactions: orderLines.map(l => ({
                id: l.id,
                orderNumber: l.order.orderNumber,
                clientName: l.order.partner.name,
                productName: l.productName,
                amount: Number(l.priceSubtotal),
                status: l.status,
                date: l.order.createdAt,
            })),
        };
    }
    async getCategories() {
        return this.prisma.productCategory.findMany({ where: { active: true } });
    }
    async getProductTemplates() {
        return this.prisma.productTemplate.findMany({
            where: { active: true },
            include: { category: true },
        });
    }
    generateSlug(name) {
        return name
            .toLowerCase()
            .normalize('NFD')
            .replace(/[̀-ͯ]/g, '')
            .replace(/[^a-z0-9\s-]/g, '')
            .trim()
            .replace(/\s+/g, '-');
    }
};
exports.AgencyDashboardService = AgencyDashboardService;
exports.AgencyDashboardService = AgencyDashboardService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notifications_service_1.NotificationsService])
], AgencyDashboardService);
//# sourceMappingURL=agency-dashboard.service.js.map