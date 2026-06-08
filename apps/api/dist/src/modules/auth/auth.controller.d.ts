import { AuthService } from './auth.service';
import { LoginDto, RegisterClientDto, RegisterAgencyDto, UpdateMeDto, UpdatePasswordDto } from './auth.dto';
import { RequestPasswordResetDto, ResetPasswordDto } from './auth.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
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
    getMe(req: any): any;
    updateMe(req: any, dto: UpdateMeDto): Promise<{
        id: string | undefined;
        name: string | undefined;
        email: string | undefined;
        role: string | undefined;
        partnerId: string | undefined;
        agencySlug: string | null;
    }>;
    updatePassword(req: any, dto: UpdatePasswordDto): Promise<{
        success: boolean;
    }>;
    requestPasswordReset(dto: RequestPasswordResetDto): Promise<{
        success: boolean;
        message: string;
    }>;
    resetPassword(dto: ResetPasswordDto): Promise<{
        success: boolean;
        message: string;
    }>;
}
