import {
  Controller,
  Get,
  Patch,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import * as path from 'path';
import * as fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { AgencyDashboardService } from './agency-dashboard.service';
import {
  UpdateAgencyProfileDto,
  UpdateStorefrontDto,
  CreateServicePackageDto,
  UpdateServicePackageDto,
  UpdateGbpProfileDto,
} from './agency-dashboard.dto';
import { JwtAuthGuard } from '../../common/jwt-auth.guard';
import { RolesGuard } from '../../common/roles.guard';
import { Roles } from '../../common/roles.decorator';

@Controller('agency-dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('agency')
export class AgencyDashboardController {
  constructor(private readonly service: AgencyDashboardService) {}

  @Get('stats')
  getStats(@Request() req: any) {
    return this.service.getStats(req.user.id);
  }

  @Get('profile')
  getProfile(@Request() req: any) {
    return this.service.getProfile(req.user.id);
  }

  @Patch('profile')
  updateProfile(@Request() req: any, @Body() dto: UpdateAgencyProfileDto) {
    return this.service.updateProfile(req.user.id, dto);
  }

  @Patch('storefront')
  updateStorefront(@Request() req: any, @Body() dto: UpdateStorefrontDto) {
    return this.service.updateStorefront(req.user.id, dto);
  }

  @Patch('gbp-profile')
  updateGbpProfile(@Request() req: any, @Body() dto: UpdateGbpProfileDto) {
    return this.service.updateGbpProfile(req.user.id, dto);
  }

  @Get('services')
  getServices(@Request() req: any) {
    return this.service.getServices(req.user.id);
  }

  @Post('services')
  createService(@Request() req: any, @Body() dto: CreateServicePackageDto) {
    return this.service.createService(req.user.id, dto);
  }

  @Patch('services/:id')
  updateService(
    @Request() req: any,
    @Param('id') id: string,
    @Body() dto: UpdateServicePackageDto,
  ) {
    return this.service.updateService(req.user.id, id, dto);
  }

  @Delete('services/:id')
  deleteService(@Request() req: any, @Param('id') id: string) {
    return this.service.deleteService(req.user.id, id);
  }

  @Get('orders')
  getOrders(@Request() req: any, @Query('status') status?: string) {
    return this.service.getOrders(req.user.id, status);
  }

  @Get('orders/:lineId')
  getOrderLineDetail(@Request() req: any, @Param('lineId') lineId: string) {
    return this.service.getOrderLineDetail(req.user.id, lineId);
  }

  @Patch('orders/:lineId')
  updateOrderLine(@Request() req: any, @Param('lineId') lineId: string, @Body() body: any) {
    return this.service.updateOrderLine(req.user.id, lineId, body);
  }

  @Post('orders/:lineId/updates')
  addUpdate(@Request() req: any, @Param('lineId') lineId: string, @Body() body: { message: string }) {
    return this.service.addAgencyUpdate(req.user.id, lineId, body.message);
  }

  @Patch('deliverables/:id')
  updateDeliverable(
    @Request() req: any,
    @Param('id') id: string,
    @Body() body: { data: Record<string, unknown>; status: string },
  ) {
    return this.service.updateDeliverableResult(req.user.id, id, body.data, body.status);
  }

  @Post('deliverables/:id/upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: (req, file, cb) => {
          const uploadDir = path.join(process.cwd(), 'uploads', 'deliverables');
          if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
          cb(null, uploadDir);
        },
        filename: (req, file, cb) => {
          const ext = path.extname(file.originalname);
          cb(null, `${uuidv4()}${ext}`);
        },
      }),
      limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB
    }),
  )
  async uploadDeliverableFile(
    @Request() req: any,
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.service.uploadDeliverableFile(req.user.id, id, file);
  }

  @Post('orders/:lineId/accept')
  acceptOrder(@Request() req: any, @Param('lineId') lineId: string) {
    return this.service.acceptOrderLine(req.user.id, lineId);
  }

  @Post('orders/:lineId/reject')
  rejectOrder(@Request() req: any, @Param('lineId') lineId: string, @Body() body: { reason: string }) {
    return this.service.rejectOrderLine(req.user.id, lineId, body.reason);
  }

  @Get('reviews')
  getReviews(@Request() req: any) {
    return this.service.getReviews(req.user.id);
  }

  @Patch('reviews/:id/reply')
  replyToReview(@Request() req: any, @Param('id') id: string, @Body() body: { message: string }) {
    return this.service.replyToReview(req.user.id, id, body.message);
  }

  @Get('leads')
  getLeads(@Request() req: any) {
    return this.service.getLeads(req.user.id);
  }

  @Patch('leads/:id')
  updateLead(@Request() req: any, @Param('id') id: string, @Body() body: { status?: string; notes?: string }) {
    return this.service.updateLead(req.user.id, id, body);
  }

  @Get('finance')
  getFinance(@Request() req: any) {
    return this.service.getFinance(req.user.id);
  }

  @Get('categories')
  @Roles('agency', 'super_admin')
  getCategories() {
    return this.service.getCategories();
  }

  @Get('templates')
  @Roles('agency', 'super_admin')
  getTemplates() {
    return this.service.getProductTemplates();
  }
}
