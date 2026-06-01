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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HomeController = void 0;
const common_1 = require("@nestjs/common");
const home_service_1 = require("./home.service");
const create_seo_audit_lead_dto_1 = require("./dto/create-seo-audit-lead.dto");
let HomeController = class HomeController {
    homeService;
    constructor(homeService) {
        this.homeService = homeService;
    }
    async getHomeData() {
        return this.homeService.getHomeData();
    }
    async getBanners() {
        return this.homeService.getActiveBanners();
    }
    async getCategories() {
        return this.homeService.getCategories();
    }
    async getFeaturedAgencies() {
        return this.homeService.getFeaturedAgencies();
    }
    async getPopularServices() {
        return this.homeService.getPopularServices();
    }
    async getPromotions() {
        return this.homeService.getActivePromotions();
    }
    async getCities() {
        return this.homeService.getFeaturedCities();
    }
    async getIndustries() {
        return this.homeService.getFeaturedIndustries();
    }
    async getReviews() {
        return this.homeService.getFeaturedReviews();
    }
    async getBlogPosts() {
        return this.homeService.getRecentBlogPosts();
    }
    async getBlogPostBySlug(slug) {
        return this.homeService.getBlogPostBySlug(slug);
    }
    async createAuditLead(dto) {
        return this.homeService.createSeoAuditLead(dto);
    }
};
exports.HomeController = HomeController;
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], HomeController.prototype, "getHomeData", null);
__decorate([
    (0, common_1.Get)('banners'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], HomeController.prototype, "getBanners", null);
__decorate([
    (0, common_1.Get)('categories'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], HomeController.prototype, "getCategories", null);
__decorate([
    (0, common_1.Get)('featured-agencies'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], HomeController.prototype, "getFeaturedAgencies", null);
__decorate([
    (0, common_1.Get)('popular-services'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], HomeController.prototype, "getPopularServices", null);
__decorate([
    (0, common_1.Get)('promotions'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], HomeController.prototype, "getPromotions", null);
__decorate([
    (0, common_1.Get)('cities'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], HomeController.prototype, "getCities", null);
__decorate([
    (0, common_1.Get)('industries'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], HomeController.prototype, "getIndustries", null);
__decorate([
    (0, common_1.Get)('reviews'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], HomeController.prototype, "getReviews", null);
__decorate([
    (0, common_1.Get)('blog'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], HomeController.prototype, "getBlogPosts", null);
__decorate([
    (0, common_1.Get)('blog/:slug'),
    __param(0, (0, common_1.Param)('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], HomeController.prototype, "getBlogPostBySlug", null);
__decorate([
    (0, common_1.Post)('seo-audit-leads'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_seo_audit_lead_dto_1.CreateSeoAuditLeadDto]),
    __metadata("design:returntype", Promise)
], HomeController.prototype, "createAuditLead", null);
exports.HomeController = HomeController = __decorate([
    (0, common_1.Controller)('home'),
    __metadata("design:paramtypes", [home_service_1.HomeService])
], HomeController);
//# sourceMappingURL=home.controller.js.map