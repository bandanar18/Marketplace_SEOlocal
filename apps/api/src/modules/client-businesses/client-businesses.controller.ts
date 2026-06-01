import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ClientBusinessesService } from './client-businesses.service';
import { CreateClientBusinessDto, UpdateClientBusinessDto } from './client-businesses.dto';
import { JwtAuthGuard } from '../../common/jwt-auth.guard';
import { RolesGuard } from '../../common/roles.guard';
import { Roles } from '../../common/roles.decorator';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('client')
@Controller('client/businesses')
export class ClientBusinessesController {
  constructor(private readonly svc: ClientBusinessesService) {}

  @Get()
  getAll(@Request() req: any) {
    return this.svc.getAll(req.user.partnerId);
  }

  @Post()
  create(@Request() req: any, @Body() dto: CreateClientBusinessDto) {
    return this.svc.create(req.user.partnerId, dto);
  }

  @Patch(':id')
  update(@Request() req: any, @Param('id') id: string, @Body() dto: UpdateClientBusinessDto) {
    return this.svc.update(req.user.partnerId, id, dto);
  }

  @Delete(':id')
  remove(@Request() req: any, @Param('id') id: string) {
    return this.svc.remove(req.user.partnerId, id);
  }
}
