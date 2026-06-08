"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const crypto = __importStar(require("crypto"));
const jwt_1 = require("@nestjs/jwt");
const bcrypt = __importStar(require("bcryptjs"));
const prisma_service_1 = require("../../prisma/prisma.service");
const notifications_service_1 = require("../../common/notifications/notifications.service");
let AuthService = class AuthService {
    prisma;
    jwtService;
    notifications;
    constructor(prisma, jwtService, notifications) {
        this.prisma = prisma;
        this.jwtService = jwtService;
        this.notifications = notifications;
    }
    async login(dto) {
        const user = await this.prisma.resUser.findUnique({
            where: { login: dto.login },
            include: { partner: true },
        });
        if (!user || !user.active)
            throw new common_1.UnauthorizedException('Credenciales inválidas');
        const valid = await bcrypt.compare(dto.password, user.passwordHash);
        if (!valid)
            throw new common_1.UnauthorizedException('Credenciales inválidas');
        const payload = { sub: user.id, login: user.login, role: user.role };
        const token = this.jwtService.sign(payload);
        let agencySlug = null;
        if (user.role === 'agency') {
            const agency = await this.prisma.agencyProfile.findFirst({
                where: { ownerUserId: user.id },
                select: { agencySlug: true },
            });
            agencySlug = agency?.agencySlug ?? null;
        }
        return {
            access_token: token,
            user: {
                id: user.id,
                name: user.partner.name,
                email: user.login,
                role: user.role,
                partnerId: user.partnerId,
                agencySlug,
            },
        };
    }
    async registerClient(dto) {
        const existing = await this.prisma.resUser.findUnique({ where: { login: dto.email } });
        if (existing)
            throw new common_1.ConflictException('El email ya está registrado');
        const hash = await bcrypt.hash(dto.password, 12);
        const result = await this.prisma.$transaction(async (tx) => {
            const partner = await tx.resPartner.create({
                data: { name: dto.name, email: dto.email, phone: dto.phone, isCompany: false },
            });
            const user = await tx.resUser.create({
                data: { partnerId: partner.id, login: dto.email, passwordHash: hash, role: 'client' },
            });
            return { partner, user };
        });
        const payload = { sub: result.user.id, login: result.user.login, role: result.user.role };
        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: result.user.id,
                name: result.partner.name,
                email: result.user.login,
                role: result.user.role,
                partnerId: result.user.partnerId,
                agencySlug: null,
            },
        };
    }
    async registerAgency(dto) {
        const existing = await this.prisma.resUser.findUnique({ where: { login: dto.email } });
        if (existing)
            throw new common_1.ConflictException('El email ya está registrado');
        const hash = await bcrypt.hash(dto.password, 12);
        const slug = this.generateSlug(dto.agencyName);
        const slugExists = await this.prisma.agencyProfile.findUnique({ where: { agencySlug: slug } });
        const finalSlug = slugExists ? `${slug}-${Date.now()}` : slug;
        const result = await this.prisma.$transaction(async (tx) => {
            const partner = await tx.resPartner.create({
                data: { name: dto.name, email: dto.email, phone: dto.phone, isCompany: true },
            });
            const user = await tx.resUser.create({
                data: { partnerId: partner.id, login: dto.email, passwordHash: hash, role: 'agency' },
            });
            const agency = await tx.agencyProfile.create({
                data: {
                    partnerId: partner.id,
                    ownerUserId: user.id,
                    agencySlug: finalSlug,
                    agencyName: dto.agencyName,
                    agencyDescription: dto.agencyDescription,
                    verificationStatus: 'pending',
                },
            });
            return { partner, user, agency };
        });
        const payload = { sub: result.user.id, login: result.user.login, role: result.user.role };
        return {
            access_token: this.jwtService.sign(payload),
            user: {
                id: result.user.id,
                name: result.partner.name,
                email: result.user.login,
                role: result.user.role,
                partnerId: result.user.partnerId,
                agencySlug: result.agency.agencySlug,
            },
        };
    }
    generateSlug(name) {
        return name
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9\s-]/g, '')
            .trim()
            .replace(/\s+/g, '-');
    }
    async updateMe(userId, dto) {
        const user = await this.prisma.resUser.findUnique({
            where: { id: userId },
            include: { partner: true },
        });
        if (!user)
            throw new common_1.UnauthorizedException();
        if (dto.email && dto.email !== user.login) {
            const existing = await this.prisma.resUser.findUnique({ where: { login: dto.email } });
            if (existing)
                throw new common_1.ConflictException('El email ya está en uso');
        }
        return this.prisma.$transaction(async (tx) => {
            if (dto.email) {
                await tx.resUser.update({
                    where: { id: userId },
                    data: { login: dto.email },
                });
                await tx.resPartner.update({
                    where: { id: user.partnerId },
                    data: { email: dto.email },
                });
            }
            if (dto.name) {
                await tx.resPartner.update({
                    where: { id: user.partnerId },
                    data: { name: dto.name },
                });
            }
            const updatedUser = await tx.resUser.findUnique({
                where: { id: userId },
                include: { partner: true },
            });
            let agencySlug = null;
            if (updatedUser?.role === 'agency') {
                const agency = await tx.agencyProfile.findFirst({
                    where: { ownerUserId: userId },
                });
                agencySlug = agency?.agencySlug ?? null;
            }
            return {
                id: updatedUser?.id,
                name: updatedUser?.partner.name,
                email: updatedUser?.login,
                role: updatedUser?.role,
                partnerId: updatedUser?.partnerId,
                agencySlug,
            };
        });
    }
    async updatePassword(userId, currentPassword, newPassword) {
        const user = await this.prisma.resUser.findUnique({ where: { id: userId } });
        if (!user)
            throw new common_1.UnauthorizedException();
        const valid = await bcrypt.compare(currentPassword, user.passwordHash);
        if (!valid)
            throw new common_1.UnauthorizedException('La contraseña actual es incorrecta');
        const hash = await bcrypt.hash(newPassword, 12);
        await this.prisma.resUser.update({
            where: { id: userId },
            data: { passwordHash: hash },
        });
        return { success: true };
    }
    async requestPasswordReset(email) {
        const user = await this.prisma.resUser.findUnique({ where: { login: email } });
        if (!user) {
            return { success: true, message: 'Si el correo existe, se ha enviado un enlace.' };
        }
        const resetToken = crypto.randomBytes(32).toString('hex');
        const resetTokenExp = new Date(Date.now() + 3600000);
        await this.prisma.resUser.update({
            where: { id: user.id },
            data: { resetToken, resetTokenExp },
        });
        await this.notifications.notifyPasswordReset(email, resetToken);
        return { success: true, message: 'Si el correo existe, se ha enviado un enlace.' };
    }
    async resetPassword(token, newPassword) {
        const user = await this.prisma.resUser.findFirst({
            where: {
                resetToken: token,
                resetTokenExp: { gt: new Date() },
            },
        });
        if (!user) {
            throw new common_1.BadRequestException('Token inválido o expirado');
        }
        const hash = await bcrypt.hash(newPassword, 12);
        await this.prisma.resUser.update({
            where: { id: user.id },
            data: {
                passwordHash: hash,
                resetToken: null,
                resetTokenExp: null,
            },
        });
        return { success: true, message: 'Contraseña actualizada correctamente' };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService,
        notifications_service_1.NotificationsService])
], AuthService);
//# sourceMappingURL=auth.service.js.map