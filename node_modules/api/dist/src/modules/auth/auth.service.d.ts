import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../../common/notifications/notifications.service';
import { LoginDto, RegisterClientDto, RegisterAgencyDto } from './auth.dto';
export declare class AuthService {
    private readonly prisma;
    private readonly jwtService;
    private readonly notifications;
    constructor(prisma: PrismaService, jwtService: JwtService, notifications: NotificationsService);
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
    requestPasswordReset(email: string): Promise<{
        success: boolean;
        message: string;
    }>;
    resetPassword(token: string, newPassword: string): Promise<{
        success: boolean;
        message: string;
    }>;
}
