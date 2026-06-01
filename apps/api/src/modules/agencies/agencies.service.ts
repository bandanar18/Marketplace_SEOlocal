import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AgenciesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.agencyProfile.findMany({
      include: {
        storefront: true,
        gbpProfile: true,
      },
      orderBy: {
        ratingAverage: 'desc',
      },
    });
  }

  async findBySlug(slug: string) {
    const agency = await this.prisma.agencyProfile.findUnique({
      where: { agencySlug: slug },
      include: {
        storefront: true,
        gbpProfile: true,
        servicePackages: {
          where: { status: 'active' },
        },
        reviews: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!agency) {
      throw new NotFoundException(`Agency with slug ${slug} not found`);
    }

    return agency;
  }

  async getFeatured() {
    return this.prisma.agencyProfile.findMany({
      where: {
        isFeatured: true,
        verificationStatus: 'verified',
      },
      include: {
        storefront: true,
      },
      take: 6,
    });
  }
}
