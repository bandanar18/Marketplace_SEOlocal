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
exports.AgenciesService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../../prisma/prisma.service");
let AgenciesService = class AgenciesService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll() {
        return this.prisma.agencyProfile.findMany({
            include: {
                storefront: true,
                gbpProfile: true,
            },
            orderBy: {
                ratingAverage: 'desc',
            },
        });
    }
    async findBySlug(slug) {
        const agency = await this.prisma.agencyProfile.findUnique({
            where: { agencySlug: slug },
            include: {
                storefront: true,
                gbpProfile: true,
                servicePackages: {
                    where: { status: 'active' },
                },
                reviews: {
                    orderBy: { createdAt: 'desc' },
                },
            },
        });
        if (!agency) {
            throw new common_1.NotFoundException(`Agency with slug ${slug} not found`);
        }
        return agency;
    }
    async getFeatured() {
        return this.prisma.agencyProfile.findMany({
            where: {
                isFeatured: true,
                verificationStatus: 'verified',
            },
            include: {
                storefront: true,
            },
            take: 6,
        });
    }
};
exports.AgenciesService = AgenciesService;
exports.AgenciesService = AgenciesService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], AgenciesService);
//# sourceMappingURL=agencies.service.js.map