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
exports.ClientBusinessesController = void 0;
const common_1 = require("@nestjs/common");
const client_businesses_service_1 = require("./client-businesses.service");
const client_businesses_dto_1 = require("./client-businesses.dto");
const jwt_auth_guard_1 = require("../../common/jwt-auth.guard");
const roles_guard_1 = require("../../common/roles.guard");
const roles_decorator_1 = require("../../common/roles.decorator");
let ClientBusinessesController = class ClientBusinessesController {
    svc;
    constructor(svc) {
        this.svc = svc;
    }
    getAll(req) {
        return this.svc.getAll(req.user.partnerId);
    }
    create(req, dto) {
        return this.svc.create(req.user.partnerId, dto);
    }
    update(req, id, dto) {
        return this.svc.update(req.user.partnerId, id, dto);
    }
    remove(req, id) {
        return this.svc.remove(req.user.partnerId, id);
    }
};
exports.ClientBusinessesController = ClientBusinessesController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ClientBusinessesController.prototype, "getAll", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, client_businesses_dto_1.CreateClientBusinessDto]),
    __metadata("design:returntype", void 0)
], ClientBusinessesController.prototype, "create", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __param(2, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, client_businesses_dto_1.UpdateClientBusinessDto]),
    __metadata("design:returntype", void 0)
], ClientBusinessesController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], ClientBusinessesController.prototype, "remove", null);
exports.ClientBusinessesController = ClientBusinessesController = __decorate([
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('client'),
    (0, common_1.Controller)('client/businesses'),
    __metadata("design:paramtypes", [client_businesses_service_1.ClientBusinessesService])
], ClientBusinessesController);
//# sourceMappingURL=client-businesses.controller.js.map