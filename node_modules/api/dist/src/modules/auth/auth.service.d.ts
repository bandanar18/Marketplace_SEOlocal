import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { LoginDto, RegisterClientDto, RegisterAgencyDto } from './auth.dto';
export declare class AuthService {
    private readonly prisma;
    private readonly jwtService;
    constructor(prisma: PrismaService, jwtService: JwtService);
    login(dto: LoginDto): Promise<{
        access_token: string;
        user: {
            id: string;
            name: string;
            email: string;
            role: string;
            partnerId: string;
            agencySlug: string | null;
        };
    }>;
    registerClient(dto: RegisterClientDto): Promise<{
        access_token: string;
        user: {
            id: string;
            name: string;
            email: string;
            role: string;
            partnerId: string;
            agencySlug: null;
        };
    }>;
    registerAgency(dto: RegisterAgencyDto): Promise<{
        access_token: string;
        user: {
            id: string;
            name: string;
            email: string;
            role: string;
            partnerId: string;
            agencySlug: string;
        };
    }>;
    private generateSlug;
    updateMe(userId: string, dto: {
        name?: string;
        email?: string;
    }): Promise<{
        id: string | undefined;
        name: string | undefined;
        email: string | undefined;
        role: string | undefined;
        partnerId: string | undefined;
        agencySlug: string | null;
    }>;
    updatePassword(userId: string, currentPassword: string, newPassword: string): Promise<{
        success: boolean;
    }>;
}
