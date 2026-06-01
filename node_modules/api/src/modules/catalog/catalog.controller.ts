import { Controller, Get, Param, Query } from '@nestjs/common';
import { CatalogService } from './catalog.service';

@Controller('catalog')
export class CatalogController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get('search')
  async search(
    @Query('q') q?: string,
    @Query('categoryId') categoryId?: string,
    @Query('city') city?: string,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('minRating') minRating?: string,
    @Query('verified') verified?: string,
    @Query('recurring') recurring?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('sortBy') sortBy?: string,
  ) {
    return this.catalogService.search({
      q,
      categoryId,
      city,
      minPrice:  minPrice  ? parseFloat(minPrice)  : undefined,
      maxPrice:  maxPrice  ? parseFloat(maxPrice)  : undefined,
      minRating: minRating ? parseFloat(minRating) : undefined,
      verified:  verified  === 'true' ? true  : verified  === 'false' ? false : undefined,
      recurring: recurring === 'true' ? true  : recurring === 'false' ? false : undefined,
      page:  page  ? parseInt(page,  10) : 1,
      limit: limit ? parseInt(limit, 10) : 12,
      sortBy: (sortBy as any) || 'rating',
    });
  }

  @Get('categories')
  async getCategories() {
    return this.catalogService.getCategories();
  }

  @Get('agency/:agencySlug')
  async getServicesByAgency(@Param('agencySlug') agencySlug: string) {
    return this.catalogService.getAgencyServices(agencySlug);
  }

  @Get('service/:serviceSlug')
  async getServiceDetails(@Param('serviceSlug') serviceSlug: string) {
    return this.catalogService.getServiceBySlug(serviceSlug);
  }
}
