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
exports.AgencyDashboardController = void 0;
const common_1 = require("@nestjs/common");
const agency_dashboard_service_1 = require("./agency-dashboard.service");
const agency_dashboard_dto_1 = require("./agency-dashboard.dto");
const jwt_auth_guard_1 = require("../../common/jwt-auth.guard");
const roles_guard_1 = require("../../common/roles.guard");
const roles_decorator_1 = require("../../common/roles.decorator");
let AgencyDashboardController = class AgencyDashboardController {
    service;
    constructor(service) {
        this.service = service;
    }
    getStats(req) {
        return this.service.getStats(req.user.id);
    }
    getProfile(req) {
        return this.service.getProfile(req.user.id);
    }
    updateProfile(req, dto) {
        return this.service.updateProfile(req.user.id, dto);
    }
    updateStorefront(req, dto) {
        return this.service.updateStorefront(req.user.id, dto);
    }
    updateGbpProfile(req, dto) {
        return this.service.updateGbpProfile(req.user.id, dto);
    }
    getServices(req) {
        return this.service.getServices(req.user.id);
    }
    createService(req, dto) {
        return this.service.createService(req.user.id, dto);
    }
    updateService(req, id, dto) {
        return this.service.updateService(req.user.id, id, dto);
    }
    deleteService(req, id) {
        return this.service.deleteService(req.user.id, id);
    }
    getOrders(req, status) {
        return this.service.getOrders(req.user.id, status);
    }
    getOrderLineDetail(req, lineId) {
        return this.service.getOrderLineDetail(req.user.id, lineId);
    }
    updateOrderLine(req, lineId, body) {
        return this.service.updateOrderLine(req.user.id, lineId, body);
    }
    addUpdate(req, lineId, body) {
        return this.service.addAgencyUpdate(req.user.id, lineId, body.message);
    }
    updateDeliverable(req, id, body) {
        return this.service.updateDeliverableResult(req.user.id, id, body.data, body.status);
    }
    acceptOrder(req, lineId) {
        return this.service.acceptOrderLine(req.user.id, lineId);
    }
    rejectOrder(req, lineId, body) {
        return this.service.rejectOrderLine(req.user.id, lineId, body.reason);
    }
    getReviews(req) {
        return this.service.getReviews(req.user.id);
    }
    replyToReview(req, id, body) {
        return this.service.replyToReview(req.user.id, id, body.message);
    }
    getLeads(req) {
        return this.service.getLeads(req.user.id);
    }
    updateLead(req, id, body) {
        return this.service.updateLead(req.user.id, id, body);
    }
    getFinance(req) {
        return this.service.getFinance(req.user.id);
    }
    getCategories() {
        return this.service.getCategories();
    }
    getTemplates() {
        return this.service.getProductTemplates();
    }
};
exports.AgencyDashboardController = AgencyDashboardController;
__decorate([
    (0, common_1.Get)('stats'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AgencyDashboardController.prototype, "getStats", null);
__decorate([
    (0, common_1.Get)('profile'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AgencyDashboardController.prototype, "getProfile", null);
__decorate([
    (0, common_1.Patch)('profile'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, agency_dashboard_dto_1.UpdateAgencyProfileDto]),
    __metadata("design:returntype", void 0)
], AgencyDashboardController.prototype, "updateProfile", null);
__decorate([
    (0, common_1.Patch)('storefront'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, agency_dashboard_dto_1.UpdateStorefrontDto]),
    __metadata("design:returntype", void 0)
], AgencyDashboardController.prototype, "updateStorefront", null);
__decorate([
    (0, common_1.Patch)('gbp-profile'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, agency_dashboard_dto_1.UpdateGbpProfileDto]),
    __metadata("design:returntype", void 0)
], AgencyDashboardController.prototype, "updateGbpProfile", null);
__decorate([
    (0, common_1.Get)('services'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AgencyDashboardController.prototype, "getServices", null);
__decorate([
    (0, common_1.Post)('services'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, agency_dashboard_dto_1.CreateServicePackageDto]),
    __metadata("design:returntype", void 0)
], AgencyDashboardController.prototype, "createService", null);
__decorate([
    (0, common_1.Patch)('services/:id'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, agency_dashboard_dto_1.UpdateServicePackageDto]),
    __metadata("design:returntype", void 0)
], AgencyDashboardController.prototype, "updateService", null);
__decorate([
    (0, common_1.Delete)('services/:id'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], AgencyDashboardController.prototype, "deleteService", null);
__decorate([
    (0, common_1.Get)('orders'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], AgencyDashboardController.prototype, "getOrders", null);
__decorate([
    (0, common_1.Get)('orders/:lineId'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('lineId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], AgencyDashboardController.prototype, "getOrderLineDetail", null);
__decorate([
    (0, common_1.Patch)('orders/:lineId'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('lineId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", void 0)
], AgencyDashboardController.prototype, "updateOrderLine", null);
__decorate([
    (0, common_1.Post)('orders/:lineId/updates'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('lineId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", void 0)
], AgencyDashboardController.prototype, "addUpdate", null);
__decorate([
    (0, common_1.Patch)('deliverables/:id'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", void 0)
], AgencyDashboardController.prototype, "updateDeliverable", null);
__decorate([
    (0, common_1.Post)('orders/:lineId/accept'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('lineId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], AgencyDashboardController.prototype, "acceptOrder", null);
__decorate([
    (0, common_1.Post)('orders/:lineId/reject'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('lineId')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", void 0)
], AgencyDashboardController.prototype, "rejectOrder", null);
__decorate([
    (0, common_1.Get)('reviews'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AgencyDashboardController.prototype, "getReviews", null);
__decorate([
    (0, common_1.Patch)('reviews/:id/reply'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", void 0)
], AgencyDashboardController.prototype, "replyToReview", null);
__decorate([
    (0, common_1.Get)('leads'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AgencyDashboardController.prototype, "getLeads", null);
__decorate([
    (0, common_1.Patch)('leads/:id'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", void 0)
], AgencyDashboardController.prototype, "updateLead", null);
__decorate([
    (0, common_1.Get)('finance'),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], AgencyDashboardController.prototype, "getFinance", null);
__decorate([
    (0, common_1.Get)('categories'),
    (0, roles_decorator_1.Roles)('agency', 'super_admin'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AgencyDashboardController.prototype, "getCategories", null);
__decorate([
    (0, common_1.Get)('templates'),
    (0, roles_decorator_1.Roles)('agency', 'super_admin'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], AgencyDashboardController.prototype, "getTemplates", null);
exports.AgencyDashboardController = AgencyDashboardController = __decorate([
    (0, common_1.Controller)('agency-dashboard'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('agency'),
    __metadata("design:paramtypes", [agency_dashboard_service_1.AgencyDashboardService])
], AgencyDashboardController);
//# sourceMappingURL=agency-dashboard.controller.js.map