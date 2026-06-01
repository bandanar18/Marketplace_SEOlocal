import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateClientBusinessDto, UpdateClientBusinessDto } from './client-businesses.dto';

@Injectable()
export class ClientBusinessesService {
  constructor(private readonly prisma: PrismaService) {}

  async getAll(partnerId: string) {
    return this.prisma.clientBusiness.findMany({
      where: { partnerId, active: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(partnerId: string, dto: CreateClientBusinessDto) {
    return this.prisma.clientBusiness.create({
      data: { partnerId, ...dto },
    });
  }

  async update(partnerId: string, id: string, dto: UpdateClientBusinessDto) {
    const biz = await this.prisma.clientBusiness.findUnique({ where: { id } });
    if (!biz) throw new NotFoundException('Negocio no encontrado');
    if (biz.partnerId !== partnerId) throw new ForbiddenException();
    return this.prisma.clientBusiness.update({ where: { id }, data: dto });
  }

  async remove(partnerId: string, id: string) {
    const biz = await this.prisma.clientBusiness.findUnique({ where: { id } });
    if (!biz) throw new NotFoundException('Negocio no encontrado');
    if (biz.partnerId !== partnerId) throw new ForbiddenException();
    return this.prisma.clientBusiness.update({ where: { id }, data: { active: false } });
  }
}
