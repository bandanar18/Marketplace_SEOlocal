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
exports.AdminService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let AdminService = class AdminService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getStats() {
        const [totalAgencies, pendingAgencies, totalClients, totalOrders, totalLeads, pendingReviews] = await Promise.all([
            this.prisma.agencyProfile.count(),
            this.prisma.agencyProfile.count({ where: { verificationStatus: 'pending' } }),
            this.prisma.resUser.count({ where: { role: { equals: 'client' } } }),
            this.prisma.order.count(),
            this.prisma.marketplaceSeoAuditLead.count(),
            this.prisma.marketplaceReview.count({ where: { moderationStatus: 'pending' } }),
        ]);
        return { totalAgencies, pendingAgencies, totalClients, totalOrders, totalLeads, pendingReviews };
    }
    async getAllAgencies(status) {
        return this.prisma.agencyProfile.findMany({
            where: status ? { verificationStatus: status } : undefined,
            include: {
                storefront: true,
                gbpProfile: true,
                ownerUser: { include: { partner: true } },
                _count: { select: { servicePackages: true, reviews: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async verifyAgency(id) {
        const agency = await this.prisma.agencyProfile.findUnique({ where: { id } });
        if (!agency)
            throw new common_1.NotFoundException('Agencia no encontrada');
        return this.prisma.agencyProfile.update({
            where: { id },
            data: { verificationStatus: 'verified' },
        });
    }
    async rejectAgency(id) {
        const agency = await this.prisma.agencyProfile.findUnique({ where: { id } });
        if (!agency)
            throw new common_1.NotFoundException('Agencia no encontrada');
        return this.prisma.agencyProfile.update({
            where: { id },
            data: { verificationStatus: 'rejected' },
        });
    }
    async getPendingReviews() {
        return this.prisma.marketplaceReview.findMany({
            where: { moderationStatus: 'pending' },
            include: { agency: { select: { agencyName: true, agencySlug: true } } },
            orderBy: { createdAt: 'desc' },
        });
    }
    async approveReview(id) {
        return this.prisma.marketplaceReview.update({
            where: { id },
            data: { moderationStatus: 'approved' },
        });
    }
    async rejectReview(id) {
        return this.prisma.marketplaceReview.update({
            where: { id },
            data: { moderationStatus: 'rejected' },
        });
    }
    async getAuditLeads(status) {
        return this.prisma.marketplaceSeoAuditLead.findMany({
            where: status ? { status } : undefined,
            orderBy: { createdAt: 'desc' },
        });
    }
    async updateLeadStatus(id, status, notes) {
        return this.prisma.marketplaceSeoAuditLead.update({
            where: { id },
            data: { status, notes },
        });
    }
    async toggleFeaturedAgency(id, isFeatured) {
        return this.prisma.agencyProfile.update({
            where: { id },
            data: { isFeatured },
        });
    }
    async getOrders(status) {
        return this.prisma.order.findMany({
            where: status ? { status } : undefined,
            include: {
                partner: true,
                orderLines: {
                    include: {
                        agencyProfile: { select: { agencyName: true } },
                        servicePackage: { select: { title: true } },
                    }
                },
                payments: true,
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async updateOrder(id, status) {
        const order = await this.prisma.order.findUnique({ where: { id } });
        if (!order)
            throw new common_1.NotFoundException('Orden no encontrada');
        return this.prisma.order.update({
            where: { id },
            data: { status },
        });
    }
    async getCategories() {
        return this.prisma.productCategory.findMany({ orderBy: { createdAt: 'asc' } });
    }
    async createCategory(data) {
        return this.prisma.productCategory.create({ data });
    }
    async updateCategory(id, data) {
        return this.prisma.productCategory.update({ where: { id }, data });
    }
    async deleteCategory(id) {
        return this.prisma.productCategory.delete({ where: { id } });
    }
    async getTemplates() {
        return this.prisma.productTemplate.findMany({
            include: { category: true },
            orderBy: { createdAt: 'desc' },
        });
    }
    async createTemplate(data) {
        return this.prisma.productTemplate.create({ data });
    }
    async updateTemplate(id, data) {
        return this.prisma.productTemplate.update({ where: { id }, data });
    }
    async deleteTemplate(id) {
        return this.prisma.productTemplate.delete({ where: { id } });
    }
    async getBanners() {
        return this.prisma.marketplaceHomeBanner.findMany({ orderBy: { createdAt: 'desc' } });
    }
    async createBanner(data) {
        return this.prisma.marketplaceHomeBanner.create({ data });
    }
    async updateBanner(id, data) {
        return this.prisma.marketplaceHomeBanner.update({ where: { id }, data });
    }
    async deleteBanner(id) {
        return this.prisma.marketplaceHomeBanner.delete({ where: { id } });
    }
    async getCities() {
        return this.prisma.marketplaceCityLanding.findMany({ orderBy: { name: 'asc' } });
    }
    async createCity(data) {
        return this.prisma.marketplaceCityLanding.create({ data });
    }
    async updateCity(id, data) {
        return this.prisma.marketplaceCityLanding.update({ where: { id }, data });
    }
    async deleteCity(id) {
        return this.prisma.marketplaceCityLanding.delete({ where: { id } });
    }
    async getIndustries() {
        return this.prisma.marketplaceIndustryLanding.findMany({ orderBy: { name: 'asc' } });
    }
    async createIndustry(data) {
        return this.prisma.marketplaceIndustryLanding.create({ data });
    }
    async updateIndustry(id, data) {
        return this.prisma.marketplaceIndustryLanding.update({ where: { id }, data });
    }
    async deleteIndustry(id) {
        return this.prisma.marketplaceIndustryLanding.delete({ where: { id } });
    }
    async getPromotions() {
        return this.prisma.marketplacePromotion.findMany({ orderBy: { startDate: 'desc' } });
    }
    async createPromotion(data) {
        return this.prisma.marketplacePromotion.create({ data });
    }
    async updatePromotion(id, data) {
        return this.prisma.marketplacePromotion.update({ where: { id }, data });
    }
    async deletePromotion(id) {
        return this.prisma.marketplacePromotion.delete({ where: { id } });
    }
    async getBlogPosts() {
        return this.prisma.marketplaceBlogPost.findMany({ orderBy: { publishedAt: 'desc' } });
    }
    async createBlogPost(data) {
        return this.prisma.marketplaceBlogPost.create({ data });
    }
    async updateBlogPost(id, data) {
        return this.prisma.marketplaceBlogPost.update({ where: { id }, data });
    }
    async deleteBlogPost(id) {
        return this.prisma.marketplaceBlogPost.delete({ where: { id } });
    }
};
exports.AdminService = AdminService;
exports.AdminService = AdminService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AdminService);
//# sourceMappingURL=admin.service.js.map