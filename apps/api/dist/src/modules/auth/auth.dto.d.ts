export declare class LoginDto {
    login: string;
    password: string;
}
export declare class RegisterClientDto {
    name: string;
    email: string;
    password: string;
    phone?: string;
}
export declare class RegisterAgencyDto {
    name: string;
    email: string;
    password: string;
    phone?: string;
    agencyName: string;
    agencyDescription?: string;
}
export declare class UpdateMeDto {
    name?: string;
    email?: string;
}
export declare class UpdatePasswordDto {
    currentPassword: string;
    newPassword: string;
}
export declare class RequestPasswordResetDto {
    email: string;
}
export declare class ResetPasswordDto {
    token: string;
    newPassword: string;
}
