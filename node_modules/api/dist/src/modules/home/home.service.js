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
exports.HomeService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let HomeService = class HomeService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getHomeData() {
        const [banners, categories, featuredAgencies, popularServices, promotions, cities, industries, reviews, blogPosts,] = await Promise.all([
            this.getActiveBanners(),
            this.getCategories(),
            this.getFeaturedAgencies(),
            this.getPopularServices(),
            this.getActivePromotions(),
            this.getFeaturedCities(),
            this.getFeaturedIndustries(),
            this.getFeaturedReviews(),
            this.getRecentBlogPosts(),
        ]);
        return {
            banners,
            categories,
            featuredAgencies,
            popularServices,
            promotions,
            cities,
            industries,
            reviews,
            blogPosts,
        };
    }
    async getActiveBanners() {
        const now = new Date();
        return this.prisma.marketplaceHomeBanner.findMany({
            where: {
                active: true,
                startDate: { lte: now },
                endDate: { gte: now },
            },
            orderBy: { createdAt: 'desc' },
            take: 3,
        });
    }
    async getCategories() {
        return this.prisma.marketplaceCategoryHighlight.findMany({
            where: { active: true },
            orderBy: { sortOrder: 'asc' },
        });
    }
    async getFeaturedAgencies() {
        return this.prisma.agencyProfile.findMany({
            where: {
                isFeatured: true,
                verificationStatus: 'verified',
            },
            include: {
                storefront: true,
                gbpProfile: true,
            },
            orderBy: { ratingAverage: 'desc' },
            take: 6,
        });
    }
    async getPopularServices() {
        return this.prisma.servicePackage.findMany({
            where: { status: 'active' },
            include: {
                agencyProfile: {
                    include: {
                        storefront: true,
                    },
                },
                template: {
                    include: {
                        category: true,
                    },
                },
            },
            orderBy: { price: 'asc' },
            take: 8,
        });
    }
    async getActivePromotions() {
        const now = new Date();
        return this.prisma.marketplacePromotion.findMany({
            where: {
                active: true,
                startDate: { lte: now },
                endDate: { gte: now },
            },
            orderBy: { createdAt: 'desc' },
            take: 6,
        });
    }
    async getFeaturedCities() {
        return this.prisma.marketplaceCityLanding.findMany({
            where: { active: true, isFeatured: true },
            orderBy: { agencyCount: 'desc' },
            take: 8,
        });
    }
    async getFeaturedIndustries() {
        return this.prisma.marketplaceIndustryLanding.findMany({
            where: { active: true, isFeatured: true },
            orderBy: { agencyCount: 'desc' },
            take: 10,
        });
    }
    async getFeaturedReviews() {
        return this.prisma.marketplaceReview.findMany({
            where: {
                isFeatured: true,
                moderationStatus: 'approved',
            },
            include: {
                agency: true,
            },
            orderBy: { createdAt: 'desc' },
            take: 6,
        });
    }
    async getRecentBlogPosts() {
        return this.prisma.marketplaceBlogPost.findMany({
            where: { status: 'published' },
            orderBy: { publishedAt: 'desc' },
            take: 6,
        });
    }
    async getBlogPostBySlug(slug) {
        return this.prisma.marketplaceBlogPost.findUnique({
            where: { slug }
        });
    }
    async createSeoAuditLead(data) {
        return this.prisma.marketplaceSeoAuditLead.create({
            data: {
                businessName: data.businessName,
                city: data.city,
                phone: data.phone,
                website: data.website,
                gbpUrl: data.gbpUrl,
                industry: data.industry,
                email: data.email,
                contactConsent: data.contactConsent ?? false,
            },
        });
    }
};
exports.HomeService = HomeService;
exports.HomeService = HomeService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], HomeService);
//# sourceMappingURL=home.service.js.map