import { Controller, Get, Param } from '@nestjs/common';
import { AgenciesService } from './agencies.service';

@Controller('agencies')
export class AgenciesController {
  constructor(private readonly agenciesService: AgenciesService) {}

  @Get()
  async getAllAgencies() {
    return this.agenciesService.findAll();
  }

  @Get('featured')
  async getFeaturedAgencies() {
    return this.agenciesService.getFeatured();
  }

  @Get(':slug')
  async getAgencyBySlug(@Param('slug') slug: string) {
    return this.agenciesService.findBySlug(slug);
  }
}
