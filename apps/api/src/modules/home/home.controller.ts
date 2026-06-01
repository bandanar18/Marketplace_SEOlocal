import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { HomeService } from './home.service';
import { CreateSeoAuditLeadDto } from './dto/create-seo-audit-lead.dto';

@Controller('home')
export class HomeController {
  constructor(private readonly homeService: HomeService) {}

  /** Aggregate endpoint — loads all Home data at once */
  @Get()
  async getHomeData() {
    return this.homeService.getHomeData();
  }

  @Get('banners')
  async getBanners() {
    return this.homeService.getActiveBanners();
  }

  @Get('categories')
  async getCategories() {
    return this.homeService.getCategories();
  }

  @Get('featured-agencies')
  async getFeaturedAgencies() {
    return this.homeService.getFeaturedAgencies();
  }

  @Get('popular-services')
  async getPopularServices() {
    return this.homeService.getPopularServices();
  }

  @Get('promotions')
  async getPromotions() {
    return this.homeService.getActivePromotions();
  }

  @Get('cities')
  async getCities() {
    return this.homeService.getFeaturedCities();
  }

  @Get('industries')
  async getIndustries() {
    return this.homeService.getFeaturedIndustries();
  }

  @Get('reviews')
  async getReviews() {
    return this.homeService.getFeaturedReviews();
  }

  @Get('blog')
  async getBlogPosts() {
    return this.homeService.getRecentBlogPosts();
  }

  @Get('blog/:slug')
  async getBlogPostBySlug(@Param('slug') slug: string) {
    return this.homeService.getBlogPostBySlug(slug);
  }

  @Post('seo-audit-leads')
  async createAuditLead(@Body() dto: CreateSeoAuditLeadDto) {
    return this.homeService.createSeoAuditLead(dto);
  }
}
