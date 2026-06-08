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
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
const notifications_service_1 = require("../../common/notifications/notifications.service");
const crypto_1 = require("crypto");
let OrdersService = class OrdersService {
    prisma;
    notifications;
    constructor(prisma, notifications) {
        this.prisma = prisma;
        this.notifications = notifications;
    }
    async createCheckoutOrder(partnerId, items) {
        if (!items || items.length === 0)
            throw new common_1.BadRequestException('Cart is empty');
        let subtotal = 0;
        const linePackages = [];
        for (const item of items) {
            const pkg = await this.prisma.servicePackage.findUnique({
                where: { id: item.servicePackageId },
                include: { agencyProfile: true },
            });
            if (!pkg)
                throw new common_1.BadRequestException(`Service package ${item.servicePackageId} not found`);
            const lineSubtotal = Number(pkg.price) * (item.quantity || 1);
            subtotal += lineSubtotal;
            const deliverableTypes = Array.isArray(pkg.deliverables) ? pkg.deliverables : [];
            linePackages.push({
                lineData: {
                    servicePackageId: pkg.id,
                    agencyProfileId: pkg.agencyProfileId,
                    clientBusinessId: item.clientBusinessId ?? null,
                    productName: pkg.title,
                    quantity: item.quantity || 1,
                    priceUnit: pkg.price,
                    priceSubtotal: lineSubtotal,
                    status: 'draft',
                },
                deliverableTypes,
            });
        }
        const orderNumber = `ORD-${(0, crypto_1.randomBytes)(4).toString('hex').toUpperCase()}`;
        const order = await this.prisma.order.create({
            data: {
                partnerId,
                orderNumber,
                status: 'draft',
                amountSubtotal: subtotal,
                amountTax: 0,
                amountTotal: subtotal,
                orderLines: { create: linePackages.map(lp => lp.lineData) },
            },
            include: { orderLines: true },
        });
        for (let i = 0; i < order.orderLines.length; i++) {
            const line = order.orderLines[i];
            const types = linePackages[i]?.deliverableTypes ?? [];
            if (types.length > 0) {
                await this.prisma.serviceDeliverableResult.createMany({
                    data: types.map(type => ({ orderLineId: line.id, type, status: 'pending' })),
                });
            }
            const agencyUser = await this.prisma.resUser.findFirst({
                where: { role: 'agency', ownedAgencies: { some: { id: line.agencyProfileId } } },
            });
            if (agencyUser) {
                await this.notifications.notifyAgencyNewOrder(agencyUser.login, orderNumber);
            }
        }
        return order;
    }
    async getOrdersByPartner(partnerId) {
        return this.prisma.order.findMany({
            where: { partnerId },
            include: {
                orderLines: {
                    include: {
                        agencyProfile: true,
                        clientBusiness: true,
                        servicePackage: { include: { template: { include: { category: true } } } },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async getOrderDetail(partnerId, orderId) {
        const order = await this.prisma.order.findUnique({
            where: { id: orderId },
            include: {
                orderLines: {
                    include: {
                        agencyProfile: { include: { gbpProfile: true } },
                        clientBusiness: true,
                        servicePackage: { include: { template: { include: { category: true } } } },
                        updates: { orderBy: { createdAt: 'asc' } },
                        deliverableResults: { orderBy: { createdAt: 'asc' } },
                    },
                },
            },
        });
        if (!order)
            throw new common_1.NotFoundException('Orden no encontrada');
        if (order.partnerId !== partnerId)
            throw new common_1.ForbiddenException();
        return order;
    }
    async addClientUpdate(partnerId, orderLineId, message, authorName) {
        const line = await this.prisma.orderLine.findUnique({
            where: { id: orderLineId },
            include: { order: true },
        });
        if (!line)
            throw new common_1.NotFoundException();
        if (line.order.partnerId !== partnerId)
            throw new common_1.ForbiddenException();
        return this.prisma.serviceUpdate.create({
            data: { orderLineId, authorRole: 'client', authorName, message },
        });
    }
    async createReview(partnerId, orderLineId, rating, content, title) {
        const line = await this.prisma.orderLine.findUnique({
            where: { id: orderLineId },
            include: { order: true },
        });
        if (!line)
            throw new common_1.NotFoundException('Línea de orden no encontrada');
        if (line.order.partnerId !== partnerId)
            throw new common_1.ForbiddenException();
        if (line.status !== 'completed')
            throw new common_1.BadRequestException('Solo puedes dejar una reseña cuando el servicio está completado');
        const existing = await this.prisma.marketplaceReview.findFirst({
            where: { agencyId: line.agencyProfileId, authorEmail: `orderline:${orderLineId}` },
        });
        if (existing)
            throw new common_1.BadRequestException('Ya dejaste una reseña para este servicio');
        const partner = await this.prisma.resPartner.findUnique({ where: { id: partnerId } });
        return this.prisma.marketplaceReview.create({
            data: {
                agencyId: line.agencyProfileId,
                authorName: partner?.name ?? 'Cliente',
                authorEmail: `orderline:${orderLineId}`,
                rating: Math.min(5, Math.max(1, rating)),
                title: title?.trim() || null,
                content,
                moderationStatus: 'pending',
            },
        });
    }
    async acceptDelivery(partnerId, orderLineId) {
        const line = await this.prisma.orderLine.findUnique({
            where: { id: orderLineId },
            include: { order: true, agencyProfile: true },
        });
        if (!line)
            throw new common_1.NotFoundException('Línea de orden no encontrada');
        if (line.order.partnerId !== partnerId)
            throw new common_1.ForbiddenException();
        if (line.status !== 'delivered')
            throw new common_1.BadRequestException('Solo puedes aceptar entregas en estado "entregado"');
        await this.prisma.orderLine.update({
            where: { id: orderLineId },
            data: { status: 'completed' },
        });
        await this.prisma.serviceUpdate.create({
            data: {
                orderLineId,
                authorRole: 'system',
                authorName: 'Sistema',
                message: '✅ El cliente ha aceptado la entrega. El servicio ha sido completado exitosamente.',
            },
        });
        const pendingLines = await this.prisma.orderLine.count({
            where: {
                orderId: line.orderId,
                status: { notIn: ['completed', 'rejected', 'cancelled'] },
            },
        });
        if (pendingLines === 0) {
            await this.prisma.order.update({
                where: { id: line.orderId },
                data: { status: 'completed' },
            });
        }
        return { ok: true };
    }
    async simulatePayment(partnerId, orderId) {
        const order = await this.prisma.order.findUnique({
            where: { id: orderId },
            include: { orderLines: true },
        });
        if (!order)
            throw new common_1.NotFoundException('Orden no encontrada');
        if (order.partnerId !== partnerId)
            throw new common_1.ForbiddenException();
        if (order.status !== 'pending_payment') {
            throw new common_1.BadRequestException('La orden no está pendiente de pago');
        }
        return this.prisma.$transaction(async (tx) => {
            const updatedOrder = await tx.order.update({
                where: { id: orderId },
                data: { status: 'paid' },
            });
            await tx.payment.create({
                data: {
                    orderId,
                    amount: order.amountTotal,
                    currency: order.currency,
                    provider: 'simulated',
                    status: 'completed',
                    transactionId: `TX-${(0, crypto_1.randomBytes)(8).toString('hex').toUpperCase()}`,
                },
            });
            await tx.orderLine.updateMany({
                where: { orderId, status: 'pending_payment' },
                data: { status: 'assigned' },
            });
            return updatedOrder;
        });
    }
    async getMessages(userId, lineId) {
        const user = await this.prisma.resUser.findUnique({
            where: { id: userId },
            include: { ownedAgencies: true },
        });
        if (!user)
            throw new common_1.UnauthorizedException();
        const line = await this.prisma.orderLine.findUnique({
            where: { id: lineId },
            include: { order: true },
        });
        if (!line)
            throw new common_1.NotFoundException('Línea de orden no encontrada');
        const isClient = line.order.partnerId === user.partnerId;
        const isAgency = user.ownedAgencies.some((a) => a.id === line.agencyProfileId);
        if (!isClient && !isAgency && user.role !== 'super_admin') {
            throw new common_1.ForbiddenException('No tienes acceso a los mensajes de esta orden');
        }
        return this.prisma.message.findMany({
            where: { orderLineId: lineId },
            orderBy: { createdAt: 'asc' },
            include: { sender: { include: { partner: true } } },
        });
    }
    async sendMessage(userId, lineId, content) {
        const user = await this.prisma.resUser.findUnique({
            where: { id: userId },
            include: { ownedAgencies: true },
        });
        if (!user)
            throw new common_1.UnauthorizedException();
        const line = await this.prisma.orderLine.findUnique({
            where: { id: lineId },
            include: { order: true },
        });
        if (!line)
            throw new common_1.NotFoundException('Línea de orden no encontrada');
        const isClient = line.order.partnerId === user.partnerId;
        const isAgency = user.ownedAgencies.some((a) => a.id === line.agencyProfileId);
        if (!isClient && !isAgency && user.role !== 'super_admin') {
            throw new common_1.ForbiddenException('No tienes permiso para enviar mensajes aquí');
        }
        return this.prisma.message.create({
            data: {
                orderLineId: lineId,
                senderId: userId,
                senderRole: user.role,
                content: content.trim(),
            },
            include: { sender: { include: { partner: true } } },
        });
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        notifications_service_1.NotificationsService])
], OrdersService);
//# sourceMappingURL=orders.service.js.map