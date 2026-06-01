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
exports.CatalogService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let CatalogService = class CatalogService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async search(params) {
        const { q, categoryId, city, minPrice, maxPrice, minRating, verified, recurring, page = 1, limit = 12, sortBy = 'rating', } = params;
        const skip = (page - 1) * limit;
        const agencyWhere = { status: 'active' };
        if (q) {
            agencyWhere.OR = [
                { title: { contains: q, mode: 'insensitive' } },
                { shortDescription: { contains: q, mode: 'insensitive' } },
            ];
        }
        if (categoryId) {
            agencyWhere.template = { categoryId };
        }
        if (minPrice !== undefined)
            agencyWhere.price = { ...agencyWhere.price, gte: minPrice };
        if (maxPrice !== undefined)
            agencyWhere.price = { ...agencyWhere.price, lte: maxPrice };
        if (recurring !== undefined)
            agencyWhere.isRecurring = recurring;
        const profileWhere = {};
        if (verified)
            profileWhere.verificationStatus = 'verified';
        if (minRating !== undefined)
            profileWhere.ratingAverage = { gte: minRating };
        if (city)
            profileWhere.gbpProfile = { city: { contains: city, mode: 'insensitive' } };
        if (Object.keys(profileWhere).length > 0) {
            agencyWhere.agencyProfile = profileWhere;
        }
        let orderBy = {};
        switch (sortBy) {
            case 'price_asc':
                orderBy = { price: 'asc' };
                break;
            case 'price_desc':
                orderBy = { price: 'desc' };
                break;
            case 'newest':
                orderBy = { createdAt: 'desc' };
                break;
            default: orderBy = { agencyProfile: { ratingAverage: 'desc' } };
        }
        const [total, items] = await Promise.all([
            this.prisma.servicePackage.count({ where: agencyWhere }),
            this.prisma.servicePackage.findMany({
                where: agencyWhere,
                include: {
                    template: { include: { category: true } },
                    agencyProfile: {
                        include: {
                            gbpProfile: true,
                            storefront: true,
                        },
                    },
                },
                orderBy,
                skip,
                take: limit,
            }),
        ]);
        return {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
            items,
        };
    }
    async getCategories() {
        return this.prisma.productCategory.findMany({ where: { active: true }, orderBy: { name: 'asc' } });
    }
    async getAgencyServices(agencySlug) {
        const agency = await this.prisma.agencyProfile.findUnique({ where: { agencySlug } });
        if (!agency)
            throw new common_1.NotFoundException(`Agency with slug ${agencySlug} not found`);
        return this.prisma.servicePackage.findMany({
            where: { agencyProfileId: agency.id, status: 'active' },
            include: { template: { include: { category: true } } },
            orderBy: { price: 'asc' },
        });
    }
    async getServiceBySlug(serviceSlug) {
        const service = await this.prisma.servicePackage.findUnique({
            where: { slug: serviceSlug },
            include: {
                template: { include: { category: true } },
                agencyProfile: { include: { storefront: true, gbpProfile: true } },
            },
        });
        if (!service)
            throw new common_1.NotFoundException(`Service ${serviceSlug} not found`);
        return service;
    }
};
exports.CatalogService = CatalogService;
exports.CatalogService = CatalogService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CatalogService);
//# sourceMappingURL=catalog.service.js.map