import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats() {
    const [totalAgencies, pendingAgencies, totalClients, totalOrders, totalLeads, pendingReviews] =
      await Promise.all([
        this.prisma.agencyProfile.count(),
        this.prisma.agencyProfile.count({ where: { verificationStatus: 'pending' } }),
        this.prisma.resUser.count({ where: { role: { equals: 'client' } } }),
        this.prisma.order.count(),
        this.prisma.marketplaceSeoAuditLead.count(),
        this.prisma.marketplaceReview.count({ where: { moderationStatus: 'pending' } }),
      ]);

    return { totalAgencies, pendingAgencies, totalClients, totalOrders, totalLeads, pendingReviews };
  }

  async getAllAgencies(status?: string) {
    return this.prisma.agencyProfile.findMany({
      where: status ? { verificationStatus: status } : undefined,
      include: {
        storefront: true,
        gbpProfile: true,
        ownerUser: { include: { partner: true } },
        _count: { select: { servicePackages: true, reviews: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async verifyAgency(id: string) {
    const agency = await this.prisma.agencyProfile.findUnique({ where: { id } });
    if (!agency) throw new NotFoundException('Agencia no encontrada');
    return this.prisma.agencyProfile.update({
      where: { id },
      data: { verificationStatus: 'verified' },
    });
  }

  async rejectAgency(id: string) {
    const agency = await this.prisma.agencyProfile.findUnique({ where: { id } });
    if (!agency) throw new NotFoundException('Agencia no encontrada');
    return this.prisma.agencyProfile.update({
      where: { id },
      data: { verificationStatus: 'rejected' },
    });
  }

  async getPendingReviews() {
    return this.prisma.marketplaceReview.findMany({
      where: { moderationStatus: 'pending' },
      include: { agency: { select: { agencyName: true, agencySlug: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async approveReview(id: string) {
    return this.prisma.marketplaceReview.update({
      where: { id },
      data: { moderationStatus: 'approved' },
    });
  }

  async rejectReview(id: string) {
    return this.prisma.marketplaceReview.update({
      where: { id },
      data: { moderationStatus: 'rejected' },
    });
  }

  async getAuditLeads(status?: string) {
    return this.prisma.marketplaceSeoAuditLead.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateLeadStatus(id: string, status: string, notes?: string) {
    return this.prisma.marketplaceSeoAuditLead.update({
      where: { id },
      data: { status, notes },
    });
  }

  async toggleFeaturedAgency(id: string, isFeatured: boolean) {
    return this.prisma.agencyProfile.update({
      where: { id },
      data: { isFeatured },
    });
  }

  async getOrders(status?: string) {
    return this.prisma.order.findMany({
      where: status ? { status } : undefined,
      include: {
        partner: true,
        orderLines: {
          include: {
            agencyProfile: { select: { agencyName: true } },
            servicePackage: { select: { title: true } },
          }
        },
        payments: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateOrder(id: string, status: string) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new NotFoundException('Orden no encontrada');
    
    return this.prisma.order.update({
      where: { id },
      data: { status },
    });
  }

  // Categories
  async getCategories() {
    return this.prisma.productCategory.findMany({ orderBy: { createdAt: 'asc' } });
  }
  async createCategory(data: { name: string; description?: string }) {
    return this.prisma.productCategory.create({ data });
  }
  async updateCategory(id: string, data: { name?: string; description?: string; active?: boolean }) {
    return this.prisma.productCategory.update({ where: { id }, data });
  }
  async deleteCategory(id: string) {
    return this.prisma.productCategory.delete({ where: { id } });
  }

  // Templates
  async getTemplates() {
    return this.prisma.productTemplate.findMany({
      include: { category: true },
      orderBy: { createdAt: 'desc' },
    });
  }
  async createTemplate(data: { categoryId: string; name: string; description?: string; listPrice: number }) {
    return this.prisma.productTemplate.create({ data });
  }
  async updateTemplate(id: string, data: { categoryId?: string; name?: string; description?: string; listPrice?: number; active?: boolean }) {
    return this.prisma.productTemplate.update({ where: { id }, data });
  }
  async deleteTemplate(id: string) {
    return this.prisma.productTemplate.delete({ where: { id } });
  }

  // Banners
  async getBanners() {
    return this.prisma.marketplaceHomeBanner.findMany({ orderBy: { createdAt: 'desc' } });
  }
  async createBanner(data: any) {
    return this.prisma.marketplaceHomeBanner.create({ data });
  }
  async updateBanner(id: string, data: any) {
    return this.prisma.marketplaceHomeBanner.update({ where: { id }, data });
  }
  async deleteBanner(id: string) {
    return this.prisma.marketplaceHomeBanner.delete({ where: { id } });
  }

  // Cities
  async getCities() {
    return this.prisma.marketplaceCityLanding.findMany({ orderBy: { name: 'asc' } });
  }
  async createCity(data: any) {
    return this.prisma.marketplaceCityLanding.create({ data });
  }
  async updateCity(id: string, data: any) {
    return this.prisma.marketplaceCityLanding.update({ where: { id }, data });
  }
  async deleteCity(id: string) {
    return this.prisma.marketplaceCityLanding.delete({ where: { id } });
  }

  // Industries
  async getIndustries() {
    return this.prisma.marketplaceIndustryLanding.findMany({ orderBy: { name: 'asc' } });
  }
  async createIndustry(data: any) {
    return this.prisma.marketplaceIndustryLanding.create({ data });
  }
  async updateIndustry(id: string, data: any) {
    return this.prisma.marketplaceIndustryLanding.update({ where: { id }, data });
  }
  async deleteIndustry(id: string) {
    return this.prisma.marketplaceIndustryLanding.delete({ where: { id } });
  }

  // Promotions
  async getPromotions() {
    return this.prisma.marketplacePromotion.findMany({ orderBy: { startDate: 'desc' } });
  }
  async createPromotion(data: any) {
    return this.prisma.marketplacePromotion.create({ data });
  }
  async updatePromotion(id: string, data: any) {
    return this.prisma.marketplacePromotion.update({ where: { id }, data });
  }
  async deletePromotion(id: string) {
    return this.prisma.marketplacePromotion.delete({ where: { id } });
  }

  // Blog Posts
  async getBlogPosts() {
    return this.prisma.marketplaceBlogPost.findMany({ orderBy: { publishedAt: 'desc' } });
  }
  async createBlogPost(data: any) {
    return this.prisma.marketplaceBlogPost.create({ data });
  }
  async updateBlogPost(id: string, data: any) {
    return this.prisma.marketplaceBlogPost.update({ where: { id }, data });
  }
  async deleteBlogPost(id: string) {
    return this.prisma.marketplaceBlogPost.delete({ where: { id } });
  }
}
