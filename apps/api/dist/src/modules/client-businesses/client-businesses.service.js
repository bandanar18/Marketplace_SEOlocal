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
exports.ClientBusinessesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let ClientBusinessesService = class ClientBusinessesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getAll(partnerId) {
        return this.prisma.clientBusiness.findMany({
            where: { partnerId, active: true },
            orderBy: { createdAt: 'desc' },
        });
    }
    async create(partnerId, dto) {
        return this.prisma.clientBusiness.create({
            data: { partnerId, ...dto },
        });
    }
    async update(partnerId, id, dto) {
        const biz = await this.prisma.clientBusiness.findUnique({ where: { id } });
        if (!biz)
            throw new common_1.NotFoundException('Negocio no encontrado');
        if (biz.partnerId !== partnerId)
            throw new common_1.ForbiddenException();
        return this.prisma.clientBusiness.update({ where: { id }, data: dto });
    }
    async remove(partnerId, id) {
        const biz = await this.prisma.clientBusiness.findUnique({ where: { id } });
        if (!biz)
            throw new common_1.NotFoundException('Negocio no encontrado');
        if (biz.partnerId !== partnerId)
            throw new common_1.ForbiddenException();
        return this.prisma.clientBusiness.update({ where: { id }, data: { active: false } });
    }
};
exports.ClientBusinessesService = ClientBusinessesService;
exports.ClientBusinessesService = ClientBusinessesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ClientBusinessesService);
//# sourceMappingURL=client-businesses.service.js.map