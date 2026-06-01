import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class HomeService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Aggregate all Home data in a single endpoint for performance.
   */
  async getHomeData() {
    const [
      banners,
      categories,
      featuredAgencies,
      popularServices,
      promotions,
      cities,
      industries,
      reviews,
      blogPosts,
    ] = await Promise.all([
      this.getActiveBanners(),
      this.getCategories(),
      this.getFeaturedAgencies(),
      this.getPopularServices(),
      this.getActivePromotions(),
      this.getFeaturedCities(),
      this.getFeaturedIndustries(),
      this.getFeaturedReviews(),
      this.getRecentBlogPosts(),
    ]);

    return {
      banners,
      categories,
      featuredAgencies,
      popularServices,
      promotions,
      cities,
      industries,
      reviews,
      blogPosts,
    };
  }

  async getActiveBanners() {
    const now = new Date();
    return this.prisma.marketplaceHomeBanner.findMany({
      where: {
        active: true,
        startDate: { lte: now },
        endDate: { gte: now },
      },
      orderBy: { createdAt: 'desc' },
      take: 3,
    });
  }

  async getCategories() {
    return this.prisma.marketplaceCategoryHighlight.findMany({
      where: { active: true },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async getFeaturedAgencies() {
    return this.prisma.agencyProfile.findMany({
      where: {
        isFeatured: true,
        verificationStatus: 'verified',
      },
      include: {
        storefront: true,
        gbpProfile: true,
      },
      orderBy: { ratingAverage: 'desc' },
      take: 6,
    });
  }

  async getPopularServices() {
    return this.prisma.servicePackage.findMany({
      where: { status: 'active' },
      include: {
        agencyProfile: {
          include: {
            storefront: true,
          },
        },
        template: {
          include: {
            category: true,
          },
        },
      },
      orderBy: { price: 'asc' },
      take: 8,
    });
  }

  async getActivePromotions() {
    const now = new Date();
    return this.prisma.marketplacePromotion.findMany({
      where: {
        active: true,
        startDate: { lte: now },
        endDate: { gte: now },
      },
      orderBy: { createdAt: 'desc' },
      take: 6,
    });
  }

  async getFeaturedCities() {
    return this.prisma.marketplaceCityLanding.findMany({
      where: { active: true, isFeatured: true },
      orderBy: { agencyCount: 'desc' },
      take: 8,
    });
  }

  async getFeaturedIndustries() {
    return this.prisma.marketplaceIndustryLanding.findMany({
      where: { active: true, isFeatured: true },
      orderBy: { agencyCount: 'desc' },
      take: 10,
    });
  }

  async getFeaturedReviews() {
    return this.prisma.marketplaceReview.findMany({
      where: {
        isFeatured: true,
        moderationStatus: 'approved',
      },
      include: {
        agency: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 6,
    });
  }

  async getRecentBlogPosts() {
    return this.prisma.marketplaceBlogPost.findMany({
      where: { status: 'published' },
      orderBy: { publishedAt: 'desc' },
      take: 6,
    });
  }

  async getBlogPostBySlug(slug: string) {
    return this.prisma.marketplaceBlogPost.findUnique({
      where: { slug }
    });
  }

  async createSeoAuditLead(data: {
    businessName: string;
    city: string;
    phone?: string;
    website?: string;
    gbpUrl?: string;
    industry?: string;
    email: string;
    contactConsent?: boolean;
  }) {
    return this.prisma.marketplaceSeoAuditLead.create({
      data: {
        businessName: data.businessName,
        city: data.city,
        phone: data.phone,
        website: data.website,
        gbpUrl: data.gbpUrl,
        industry: data.industry,
        email: data.email,
        contactConsent: data.contactConsent ?? false,
      },
    });
  }
}
