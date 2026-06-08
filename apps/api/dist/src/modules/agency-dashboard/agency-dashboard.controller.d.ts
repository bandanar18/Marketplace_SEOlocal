import { AgencyDashboardService } from './agency-dashboard.service';
import { UpdateAgencyProfileDto, UpdateStorefrontDto, CreateServicePackageDto, UpdateServicePackageDto, UpdateGbpProfileDto } from './agency-dashboard.dto';
export declare class AgencyDashboardController {
    private readonly service;
    constructor(service: AgencyDashboardService);
    getStats(req: any): Promise<{
        totalServices: number;
        totalOrders: number;
        pendingOrders: number;
        assignedOrders: number;
        inProgressOrders: number;
        reviews: number;
        ratingAverage: import("@prisma/client-runtime-utils").Decimal;
        verificationStatus: string;
    }>;
    getProfile(req: any): Promise<{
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
            longDescription: string | null;
            publicTitle: string;
            shortDescription: string | null;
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
    }>;
    updateProfile(req: any, dto: UpdateAgencyProfileDto): Promise<{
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
    }>;
    updateStorefront(req: any, dto: UpdateStorefrontDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        seoTitle: string | null;
        seoDescription: string | null;
        longDescription: string | null;
        publicTitle: string;
        shortDescription: string | null;
        ctaPrimaryLabel: string | null;
        publicStatus: string;
        jsonldEnabled: boolean;
        agencyId: string;
    }>;
    updateGbpProfile(req: any, dto: UpdateGbpProfileDto): Promise<{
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
    }>;
    getServices(req: any): Promise<({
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
        longDescription: string | null;
        recurringCycle: string | null;
        shortDescription: string;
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
    createService(req: any, dto: CreateServicePackageDto): Promise<{
        id: string;
        slug: string;
        createdAt: Date;
        updatedAt: Date;
        longDescription: string | null;
        recurringCycle: string | null;
        shortDescription: string;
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
    updateService(req: any, id: string, dto: UpdateServicePackageDto): Promise<{
        id: string;
        slug: string;
        createdAt: Date;
        updatedAt: Date;
        longDescription: string | null;
        recurringCycle: string | null;
        shortDescription: string;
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
    deleteService(req: any, id: string): Promise<{
        id: string;
        slug: string;
        createdAt: Date;
        updatedAt: Date;
        longDescription: string | null;
        recurringCycle: string | null;
        shortDescription: string;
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
    getOrders(req: any, status?: string): Promise<({
        servicePackage: ({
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
            longDescription: string | null;
            recurringCycle: string | null;
            shortDescription: string;
            title: string;
            price: import("@prisma/client-runtime-utils").Decimal;
            currency: string;
            duration: string | null;
            isRecurring: boolean;
            deliverables: import("@prisma/client/runtime/client").JsonValue | null;
            status: string;
            agencyProfileId: string;
            templateId: string;
        }) | null;
        clientBusiness: {
            id: string;
            name: string;
            active: boolean;
            createdAt: Date;
            updatedAt: Date;
            state: string | null;
            partnerId: string;
            phone: string | null;
            city: string | null;
            website: string | null;
            gbpUrl: string | null;
            industry: string | null;
            address: string | null;
        } | null;
        order: {
            partner: {
                id: string;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                email: string | null;
                phone: string | null;
                isCompany: boolean;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            partnerId: string;
            currency: string;
            status: string;
            orderNumber: string;
            amountSubtotal: import("@prisma/client-runtime-utils").Decimal;
            amountTax: import("@prisma/client-runtime-utils").Decimal;
            amountTotal: import("@prisma/client-runtime-utils").Decimal;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        agencyProfileId: string;
        productName: string;
        quantity: number;
        priceUnit: import("@prisma/client-runtime-utils").Decimal;
        priceSubtotal: import("@prisma/client-runtime-utils").Decimal;
        agencyNotes: string | null;
        completedDeliverables: import("@prisma/client/runtime/client").JsonValue | null;
        deliverableLinks: import("@prisma/client/runtime/client").JsonValue | null;
        rejectionReason: string | null;
        servicePackageId: string | null;
        clientBusinessId: string | null;
        orderId: string;
    })[]>;
    getOrderLineDetail(req: any, lineId: string): Promise<{
        servicePackage: ({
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
            longDescription: string | null;
            recurringCycle: string | null;
            shortDescription: string;
            title: string;
            price: import("@prisma/client-runtime-utils").Decimal;
            currency: string;
            duration: string | null;
            isRecurring: boolean;
            deliverables: import("@prisma/client/runtime/client").JsonValue | null;
            status: string;
            agencyProfileId: string;
            templateId: string;
        }) | null;
        clientBusiness: {
            id: string;
            name: string;
            active: boolean;
            createdAt: Date;
            updatedAt: Date;
            state: string | null;
            partnerId: string;
            phone: string | null;
            city: string | null;
            website: string | null;
            gbpUrl: string | null;
            industry: string | null;
            address: string | null;
        } | null;
        order: {
            partner: {
                id: string;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                email: string | null;
                phone: string | null;
                isCompany: boolean;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            partnerId: string;
            currency: string;
            status: string;
            orderNumber: string;
            amountSubtotal: import("@prisma/client-runtime-utils").Decimal;
            amountTax: import("@prisma/client-runtime-utils").Decimal;
            amountTotal: import("@prisma/client-runtime-utils").Decimal;
        };
        updates: {
            id: string;
            createdAt: Date;
            message: string;
            authorName: string;
            authorRole: string;
            orderLineId: string;
        }[];
        deliverableResults: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            data: import("@prisma/client/runtime/client").JsonValue | null;
            type: string;
            status: string;
            orderLineId: string;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        agencyProfileId: string;
        productName: string;
        quantity: number;
        priceUnit: import("@prisma/client-runtime-utils").Decimal;
        priceSubtotal: import("@prisma/client-runtime-utils").Decimal;
        agencyNotes: string | null;
        completedDeliverables: import("@prisma/client/runtime/client").JsonValue | null;
        deliverableLinks: import("@prisma/client/runtime/client").JsonValue | null;
        rejectionReason: string | null;
        servicePackageId: string | null;
        clientBusinessId: string | null;
        orderId: string;
    }>;
    updateOrderLine(req: any, lineId: string, body: any): Promise<{
        servicePackage: {
            id: string;
            slug: string;
            createdAt: Date;
            updatedAt: Date;
            longDescription: string | null;
            recurringCycle: string | null;
            shortDescription: string;
            title: string;
            price: import("@prisma/client-runtime-utils").Decimal;
            currency: string;
            duration: string | null;
            isRecurring: boolean;
            deliverables: import("@prisma/client/runtime/client").JsonValue | null;
            status: string;
            agencyProfileId: string;
            templateId: string;
        } | null;
        clientBusiness: {
            id: string;
            name: string;
            active: boolean;
            createdAt: Date;
            updatedAt: Date;
            state: string | null;
            partnerId: string;
            phone: string | null;
            city: string | null;
            website: string | null;
            gbpUrl: string | null;
            industry: string | null;
            address: string | null;
        } | null;
        order: {
            partner: {
                id: string;
                name: string;
                createdAt: Date;
                updatedAt: Date;
                email: string | null;
                phone: string | null;
                isCompany: boolean;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            partnerId: string;
            currency: string;
            status: string;
            orderNumber: string;
            amountSubtotal: import("@prisma/client-runtime-utils").Decimal;
            amountTax: import("@prisma/client-runtime-utils").Decimal;
            amountTotal: import("@prisma/client-runtime-utils").Decimal;
        };
        updates: {
            id: string;
            createdAt: Date;
            message: string;
            authorName: string;
            authorRole: string;
            orderLineId: string;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        agencyProfileId: string;
        productName: string;
        quantity: number;
        priceUnit: import("@prisma/client-runtime-utils").Decimal;
        priceSubtotal: import("@prisma/client-runtime-utils").Decimal;
        agencyNotes: string | null;
        completedDeliverables: import("@prisma/client/runtime/client").JsonValue | null;
        deliverableLinks: import("@prisma/client/runtime/client").JsonValue | null;
        rejectionReason: string | null;
        servicePackageId: string | null;
        clientBusinessId: string | null;
        orderId: string;
    }>;
    addUpdate(req: any, lineId: string, body: {
        message: string;
    }): Promise<{
        id: string;
        createdAt: Date;
        message: string;
        authorName: string;
        authorRole: string;
        orderLineId: string;
    }>;
    updateDeliverable(req: any, id: string, body: {
        data: Record<string, unknown>;
        status: string;
    }): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        data: import("@prisma/client/runtime/client").JsonValue | null;
        type: string;
        status: string;
        orderLineId: string;
    }>;
    uploadDeliverableFile(req: any, id: string, file: Express.Multer.File): Promise<{
        fileName: string;
        fileUrl: string;
        fileSize: number;
        mimeType: string;
        deliverable: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            data: import("@prisma/client/runtime/client").JsonValue | null;
            type: string;
            status: string;
            orderLineId: string;
        };
    }>;
    acceptOrder(req: any, lineId: string): Promise<{
        ok: boolean;
    }>;
    rejectOrder(req: any, lineId: string, body: {
        reason: string;
    }): Promise<{
        ok: boolean;
    }>;
    getReviews(req: any): Promise<{
        id: string;
        isFeatured: boolean;
        createdAt: Date;
        updatedAt: Date;
        agencyId: string;
        title: string | null;
        content: string;
        authorName: string;
        rating: number;
        authorEmail: string | null;
        isVerified: boolean;
        moderationStatus: string;
        agencyResponse: string | null;
    }[]>;
    replyToReview(req: any, id: string, body: {
        message: string;
    }): Promise<{
        id: string;
        isFeatured: boolean;
        createdAt: Date;
        updatedAt: Date;
        agencyId: string;
        title: string | null;
        content: string;
        authorName: string;
        rating: number;
        authorEmail: string | null;
        isVerified: boolean;
        moderationStatus: string;
        agencyResponse: string | null;
    }>;
    getLeads(req: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        phone: string | null;
        businessName: string;
        city: string;
        status: string;
        website: string | null;
        gbpUrl: string | null;
        industry: string | null;
        contactConsent: boolean;
        assignedAgencyId: string | null;
        notes: string | null;
    }[]>;
    updateLead(req: any, id: string, body: {
        status?: string;
        notes?: string;
    }): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        phone: string | null;
        businessName: string;
        city: string;
        status: string;
        website: string | null;
        gbpUrl: string | null;
        industry: string | null;
        contactConsent: boolean;
        assignedAgencyId: string | null;
        notes: string | null;
    }>;
    getFinance(req: any): Promise<{
        totalEarnings: number;
        pendingEarnings: number;
        recentTransactions: {
            id: string;
            orderNumber: string;
            clientName: string;
            productName: string;
            amount: number;
            status: string;
            date: Date;
        }[];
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
    getTemplates(): Promise<({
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
    })[]>;
}
