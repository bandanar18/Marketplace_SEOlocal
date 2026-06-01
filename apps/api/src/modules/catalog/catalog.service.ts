import { Injectable, NotFoundException } from '@nestjs/common';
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

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  async search(params: CatalogSearchParams) {
    const {
      q, categoryId, city, minPrice, maxPrice,
      minRating, verified, recurring,
      page = 1, limit = 12,
      sortBy = 'rating',
    } = params;

    const skip = (page - 1) * limit;

    const agencyWhere: any = { status: 'active' };
    if (q) {
      agencyWhere.OR = [
        { title: { contains: q, mode: 'insensitive' } },
        { shortDescription: { contains: q, mode: 'insensitive' } },
      ];
    }
    if (categoryId) {
      agencyWhere.template = { categoryId };
    }
    if (minPrice !== undefined) agencyWhere.price = { ...agencyWhere.price, gte: minPrice };
    if (maxPrice !== undefined) agencyWhere.price = { ...agencyWhere.price, lte: maxPrice };
    if (recurring !== undefined) agencyWhere.isRecurring = recurring;

    const profileWhere: any = {};
    if (verified) profileWhere.verificationStatus = 'verified';
    if (minRating !== undefined) profileWhere.ratingAverage = { gte: minRating };
    if (city) profileWhere.gbpProfile = { city: { contains: city, mode: 'insensitive' } };

    if (Object.keys(profileWhere).length > 0) {
      agencyWhere.agencyProfile = profileWhere;
    }

    let orderBy: any = {};
    switch (sortBy) {
      case 'price_asc':  orderBy = { price: 'asc' };      break;
      case 'price_desc': orderBy = { price: 'desc' };     break;
      case 'newest':     orderBy = { createdAt: 'desc' }; break;
      default:           orderBy = { agencyProfile: { ratingAverage: 'desc' } };
    }

    const [total, items] = await Promise.all([
      this.prisma.servicePackage.count({ where: agencyWhere }),
      this.prisma.servicePackage.findMany({
        where: agencyWhere,
        include: {
          template: { include: { category: true } },
          agencyProfile: {
            include: {
              gbpProfile: true,
              storefront: true,
            },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
    ]);

    return {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      items,
    };
  }

  async getCategories() {
    return this.prisma.productCategory.findMany({ where: { active: true }, orderBy: { name: 'asc' } });
  }

  async getAgencyServices(agencySlug: string) {
    const agency = await this.prisma.agencyProfile.findUnique({ where: { agencySlug } });
    if (!agency) throw new NotFoundException(`Agency with slug ${agencySlug} not found`);
    return this.prisma.servicePackage.findMany({
      where: { agencyProfileId: agency.id, status: 'active' },
      include: { template: { include: { category: true } } },
      orderBy: { price: 'asc' },
    });
  }

  async getServiceBySlug(serviceSlug: string) {
    const service = await this.prisma.servicePackage.findUnique({
      where: { slug: serviceSlug },
      include: {
        template: { include: { category: true } },
        agencyProfile: { include: { storefront: true, gbpProfile: true } },
      },
    });
    if (!service) throw new NotFoundException(`Service ${serviceSlug} not found`);
    return service;
  }
}
