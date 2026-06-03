import { PrismaService } from '../../prisma/prisma.service';
export declare class OrdersService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    createCheckoutOrder(partnerId: string, items: any[]): Promise<{
        orderLines: {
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
        }[];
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
    }>;
    getOrdersByPartner(partnerId: string): Promise<({
        orderLines: ({
            agencyProfile: {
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
        })[];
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
    })[]>;
    getOrderDetail(partnerId: string, orderId: string): Promise<{
        orderLines: ({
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
        })[];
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
    }>;
    addClientUpdate(partnerId: string, orderLineId: string, message: string, authorName: string): Promise<{
        id: string;
        createdAt: Date;
        message: string;
        authorName: string;
        authorRole: string;
        orderLineId: string;
    }>;
    createReview(partnerId: string, orderLineId: string, rating: number, content: string, title?: string): Promise<{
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
    simulatePayment(partnerId: string, orderId: string): Promise<{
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
    }>;
}
