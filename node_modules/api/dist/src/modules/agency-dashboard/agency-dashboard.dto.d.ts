export declare class UpdateGbpProfileDto {
    businessName?: string;
    primaryPhone?: string;
    websiteUrl?: string;
    addressLine1?: string;
    city?: string;
    state?: string;
    country?: string;
    latitude?: number;
    longitude?: number;
}
export declare class UpdateAgencyProfileDto {
    agencyDescription?: string;
    serviceAreaMode?: string;
}
export declare class UpdateStorefrontDto {
    publicTitle?: string;
    shortDescription?: string;
    longDescription?: string;
    seoTitle?: string;
    seoDescription?: string;
}
export declare class CreateServicePackageDto {
    templateId: string;
    title: string;
    shortDescription: string;
    longDescription?: string;
    price: number;
    currency?: string;
    duration?: string;
    isRecurring?: boolean;
    recurringCycle?: string;
    deliverables?: string[];
}
export declare class UpdateServicePackageDto extends CreateServicePackageDto {
    status?: string;
}
