import { PrismaService } from '../../prisma/prisma.service';
export interface CatalogSearchParams {
    q?: string;
    categoryId?: string;
    city?: string;
    minPrice?: number;
    maxPrice?: number;
    minRating?: number;
    verified?: boolean;
    recurring?: boolean;
    page?: number;
    limit?: number;
    sortBy?: 'price_asc' | 'price_desc' | 'rating' | 'newest';
}
export declare class CatalogService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    search(params: CatalogSearchParams): Promise<{
        total: number;
        page: number;
        limit: number;
        totalPages: number;
        items: ({
            agencyProfile: {
                gbpProfile: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    state: string | null;
                    country: string | null;
                    agencyId: string;
                    businessName: string;
                    primaryPhone: string | null;
                    websiteUrl: string | null;
                    addressLine1: string | null;
                    city: string | null;
                    latitude: import("@prisma/client-runtime-utils").Decimal | null;
                    longitude: import("@prisma/client-runtime-utils").Decimal | null;
                    profileCompletionScore: import("@prisma/client-runtime-utils").Decimal | null;
                } | null;
                storefront: {
                    id: string;
                    createdAt: Date;
                    updatedAt: Date;
                    seoTitle: string | null;
                    seoDescription: string | null;
                    publicTitle: string;
                    shortDescription: string | null;
                    longDescription: string | null;
                    ctaPrimaryLabel: string | null;
                    publicStatus: string;
                    jsonldEnabled: boolean;
                    agencyId: string;
                } | null;
            } & {
                id: string;
                isFeatured: boolean;
                createdAt: Date;
                updatedAt: Date;
                partnerId: string;
                agencySlug: string;
                agencyName: string;
                agencyDescription: string | null;
                serviceAreaMode: string | null;
                verificationStatus: string;
                ratingAverage: import("@prisma/client-runtime-utils").Decimal;
                ratingCount: number;
                ownerUserId: string;
            };
            template: {
                category: {
                    id: string;
                    name: string;
                    description: string | null;
                    active: boolean;
                    createdAt: Date;
                    updatedAt: Date;
                    parentId: string | null;
                };
            } & {
                id: string;
                name: string;
                description: string | null;
                active: boolean;
                createdAt: Date;
                updatedAt: Date;
                categoryId: string;
                type: string;
                listPrice: import("@prisma/client-runtime-utils").Decimal;
            };
        } & {
            id: string;
            slug: string;
            createdAt: Date;
            updatedAt: Date;
            recurringCycle: string | null;
            shortDescription: string;
            longDescription: string | null;
            title: string;
            price: import("@prisma/client-runtime-utils").Decimal;
            currency: string;
            duration: string | null;
            isRecurring: boolean;
            deliverables: import("@prisma/client/runtime/client").JsonValue | null;
            status: string;
            agencyProfileId: string;
            templateId: string;
        })[];
    }>;
    getCategories(): Promise<{
        id: string;
        name: string;
        description: string | null;
        active: boolean;
        createdAt: Date;
        updatedAt: Date;
        parentId: string | null;
    }[]>;
    getAgencyServices(agencySlug: string): Promise<({
        template: {
            category: {
                id: string;
                name: string;
                description: string | null;
                active: boolean;
                createdAt: Date;
                updatedAt: Date;
                parentId: string | null;
            };
        } & {
            id: string;
            name: string;
            description: string | null;
            active: boolean;
            createdAt: Date;
            updatedAt: Date;
            categoryId: string;
            type: string;
            listPrice: import("@prisma/client-runtime-utils").Decimal;
        };
    } & {
        id: string;
        slug: string;
        createdAt: Date;
        updatedAt: Date;
        recurringCycle: string | null;
        shortDescription: string;
        longDescription: string | null;
        title: string;
        price: import("@prisma/client-runtime-utils").Decimal;
        currency: string;
        duration: string | null;
        isRecurring: boolean;
        deliverables: import("@prisma/client/runtime/client").JsonValue | null;
        status: string;
        agencyProfileId: string;
        templateId: string;
    })[]>;
    getServiceBySlug(serviceSlug: string): Promise<{
        agencyProfile: {
            gbpProfile: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                state: string | null;
                country: string | null;
                agencyId: string;
                businessName: string;
                primaryPhone: string | null;
                websiteUrl: string | null;
                addressLine1: string | null;
                city: string | null;
                latitude: import("@prisma/client-runtime-utils").Decimal | null;
                longitude: import("@prisma/client-runtime-utils").Decimal | null;
                profileCompletionScore: import("@prisma/client-runtime-utils").Decimal | null;
            } | null;
            storefront: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                seoTitle: string | null;
                seoDescription: string | null;
                publicTitle: string;
                shortDescription: string | null;
                longDescription: string | null;
                ctaPrimaryLabel: string | null;
                publicStatus: string;
                jsonldEnabled: boolean;
                agencyId: string;
            } | null;
        } & {
            id: string;
            isFeatured: boolean;
            createdAt: Date;
            updatedAt: Date;
            partnerId: string;
            agencySlug: string;
            agencyName: string;
            agencyDescription: string | null;
            serviceAreaMode: string | null;
            verificationStatus: string;
            ratingAverage: import("@prisma/client-runtime-utils").Decimal;
            ratingCount: number;
            ownerUserId: string;
        };
        template: {
            category: {
                id: string;
                name: string;
                description: string | null;
                active: boolean;
                createdAt: Date;
                updatedAt: Date;
                parentId: string | null;
            };
        } & {
            id: string;
            name: string;
            description: string | null;
            active: boolean;
            createdAt: Date;
            updatedAt: Date;
            categoryId: string;
            type: string;
            listPrice: import("@prisma/client-runtime-utils").Decimal;
        };
    } & {
        id: string;
        slug: string;
        createdAt: Date;
        updatedAt: Date;
        recurringCycle: string | null;
        shortDescription: string;
        longDescription: string | null;
        title: string;
        price: import("@prisma/client-runtime-utils").Decimal;
        currency: string;
        duration: string | null;
        isRecurring: boolean;
        deliverables: import("@prisma/client/runtime/client").JsonValue | null;
        status: string;
        agencyProfileId: string;
        templateId: string;
    }>;
}
