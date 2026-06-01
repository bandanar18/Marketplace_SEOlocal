import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
  Post,
  Delete,
} from '@nestjs/common';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../../common/jwt-auth.guard';
import { RolesGuard } from '../../common/roles.guard';
import { Roles } from '../../common/roles.decorator';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('super_admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  getStats() {
    return this.adminService.getStats();
  }

  @Get('agencies')
  getAllAgencies(@Query('status') status?: string) {
    return this.adminService.getAllAgencies(status);
  }

  @Patch('agencies/:id/verify')
  verifyAgency(@Param('id') id: string) {
    return this.adminService.verifyAgency(id);
  }

  @Patch('agencies/:id/reject')
  rejectAgency(@Param('id') id: string) {
    return this.adminService.rejectAgency(id);
  }

  @Patch('agencies/:id/featured')
  toggleFeatured(@Param('id') id: string, @Body('isFeatured') isFeatured: boolean) {
    return this.adminService.toggleFeaturedAgency(id, isFeatured);
  }

  @Get('reviews')
  getPendingReviews() {
    return this.adminService.getPendingReviews();
  }

  @Patch('reviews/:id/approve')
  approveReview(@Param('id') id: string) {
    return this.adminService.approveReview(id);
  }

  @Patch('reviews/:id/reject')
  rejectReview(@Param('id') id: string) {
    return this.adminService.rejectReview(id);
  }

  @Get('audit-leads')
  getAuditLeads(@Query('status') status?: string) {
    return this.adminService.getAuditLeads(status);
  }

  @Patch('audit-leads/:id')
  updateLead(
    @Param('id') id: string,
    @Body() body: { status: string; notes?: string },
  ) {
    return this.adminService.updateLeadStatus(id, body.status, body.notes);
  }

  @Get('orders')
  getOrders(@Query('status') status?: string) {
    return this.adminService.getOrders(status);
  }

  @Patch('orders/:id')
  updateOrder(
    @Param('id') id: string,
    @Body() body: { status: string },
  ) {
    return this.adminService.updateOrder(id, body.status);
  }

  // Categories
  @Get('categories')
  getCategories() {
    return this.adminService.getCategories();
  }
  @Post('categories')
  createCategory(@Body() body: { name: string; description?: string }) {
    return this.adminService.createCategory(body);
  }
  @Patch('categories/:id')
  updateCategory(@Param('id') id: string, @Body() body: any) {
    return this.adminService.updateCategory(id, body);
  }
  @Delete('categories/:id')
  deleteCategory(@Param('id') id: string) {
    return this.adminService.deleteCategory(id);
  }

  // Templates
  @Get('templates')
  getTemplates() {
    return this.adminService.getTemplates();
  }
  @Post('templates')
  createTemplate(@Body() body: { categoryId: string; name: string; description?: string; listPrice: number }) {
    return this.adminService.createTemplate(body);
  }
  @Patch('templates/:id')
  updateTemplate(@Param('id') id: string, @Body() body: any) {
    return this.adminService.updateTemplate(id, body);
  }
  @Delete('templates/:id')
  deleteTemplate(@Param('id') id: string) {
    return this.adminService.deleteTemplate(id);
  }

  // Banners
  @Get('banners')
  getBanners() { return this.adminService.getBanners(); }
  @Post('banners')
  createBanner(@Body() body: any) { return this.adminService.createBanner(body); }
  @Patch('banners/:id')
  updateBanner(@Param('id') id: string, @Body() body: any) { return this.adminService.updateBanner(id, body); }
  @Delete('banners/:id')
  deleteBanner(@Param('id') id: string) { return this.adminService.deleteBanner(id); }

  // Cities
  @Get('cities')
  getCities() { return this.adminService.getCities(); }
  @Post('cities')
  createCity(@Body() body: any) { return this.adminService.createCity(body); }
  @Patch('cities/:id')
  updateCity(@Param('id') id: string, @Body() body: any) { return this.adminService.updateCity(id, body); }
  @Delete('cities/:id')
  deleteCity(@Param('id') id: string) { return this.adminService.deleteCity(id); }

  // Industries
  @Get('industries')
  getIndustries() { return this.adminService.getIndustries(); }
  @Post('industries')
  createIndustry(@Body() body: any) { return this.adminService.createIndustry(body); }
  @Patch('industries/:id')
  updateIndustry(@Param('id') id: string, @Body() body: any) { return this.adminService.updateIndustry(id, body); }
  @Delete('industries/:id')
  deleteIndustry(@Param('id') id: string) { return this.adminService.deleteIndustry(id); }

  // Promotions
  @Get('promotions')
  getPromotions() { return this.adminService.getPromotions(); }
  @Post('promotions')
  createPromotion(@Body() body: any) { return this.adminService.createPromotion(body); }
  @Patch('promotions/:id')
  updatePromotion(@Param('id') id: string, @Body() body: any) { return this.adminService.updatePromotion(id, body); }
  @Delete('promotions/:id')
  deletePromotion(@Param('id') id: string) { return this.adminService.deletePromotion(id); }

  // Blog
  @Get('blog')
  getBlogPosts() { return this.adminService.getBlogPosts(); }
  @Post('blog')
  createBlogPost(@Body() body: any) { return this.adminService.createBlogPost(body); }
  @Patch('blog/:id')
  updateBlogPost(@Param('id') id: string, @Body() body: any) { return this.adminService.updateBlogPost(id, body); }
  @Delete('blog/:id')
  deleteBlogPost(@Param('id') id: string) { return this.adminService.deleteBlogPost(id); }
}
