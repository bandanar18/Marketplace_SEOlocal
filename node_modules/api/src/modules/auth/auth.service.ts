import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import * as crypto from 'crypto';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../../common/notifications/notifications.service';
import { LoginDto, RegisterClientDto, RegisterAgencyDto } from './auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly notifications: NotificationsService,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.prisma.resUser.findUnique({
      where: { login: dto.login },
      include: { partner: true },
    });
    if (!user || !user.active) throw new UnauthorizedException('Credenciales inválidas');

    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedException('Credenciales inválidas');

    const payload = { sub: user.id, login: user.login, role: user.role };
    const token = this.jwtService.sign(payload);

    let agencySlug: string | null = null;
    if (user.role === 'agency') {
      const agency = await this.prisma.agencyProfile.findFirst({
        where: { ownerUserId: user.id },
        select: { agencySlug: true },
      });
      agencySlug = agency?.agencySlug ?? null;
    }

    return {
      access_token: token,
      user: {
        id: user.id,
        name: user.partner.name,
        email: user.login,
        role: user.role,
        partnerId: user.partnerId,
        agencySlug,
      },
    };
  }

  async registerClient(dto: RegisterClientDto) {
    const existing = await this.prisma.resUser.findUnique({ where: { login: dto.email } });
    if (existing) throw new ConflictException('El email ya está registrado');

    const hash = await bcrypt.hash(dto.password, 12);

    const result = await this.prisma.$transaction(async (tx) => {
      const partner = await tx.resPartner.create({
        data: { name: dto.name, email: dto.email, phone: dto.phone, isCompany: false },
      });
      const user = await tx.resUser.create({
        data: { partnerId: partner.id, login: dto.email, passwordHash: hash, role: 'client' },
      });
      return { partner, user };
    });

    const payload = { sub: result.user.id, login: result.user.login, role: result.user.role };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: result.user.id,
        name: result.partner.name,
        email: result.user.login,
        role: result.user.role,
        partnerId: result.user.partnerId,
        agencySlug: null,
      },
    };
  }

  async registerAgency(dto: RegisterAgencyDto) {
    const existing = await this.prisma.resUser.findUnique({ where: { login: dto.email } });
    if (existing) throw new ConflictException('El email ya está registrado');

    const hash = await bcrypt.hash(dto.password, 12);
    const slug = this.generateSlug(dto.agencyName);

    const slugExists = await this.prisma.agencyProfile.findUnique({ where: { agencySlug: slug } });
    const finalSlug = slugExists ? `${slug}-${Date.now()}` : slug;

    const result = await this.prisma.$transaction(async (tx) => {
      const partner = await tx.resPartner.create({
        data: { name: dto.name, email: dto.email, phone: dto.phone, isCompany: true },
      });
      const user = await tx.resUser.create({
        data: { partnerId: partner.id, login: dto.email, passwordHash: hash, role: 'agency' },
      });
      const agency = await tx.agencyProfile.create({
        data: {
          partnerId: partner.id,
          ownerUserId: user.id,
          agencySlug: finalSlug,
          agencyName: dto.agencyName,
          agencyDescription: dto.agencyDescription,
          verificationStatus: 'pending',
        },
      });
      return { partner, user, agency };
    });

    const payload = { sub: result.user.id, login: result.user.login, role: result.user.role };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: result.user.id,
        name: result.partner.name,
        email: result.user.login,
        role: result.user.role,
        partnerId: result.user.partnerId,
        agencySlug: result.agency.agencySlug,
      },
    };
  }

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-');
  }

  async updateMe(userId: string, dto: { name?: string; email?: string }) {
    const user = await this.prisma.resUser.findUnique({
      where: { id: userId },
      include: { partner: true },
    });
    if (!user) throw new UnauthorizedException();

    if (dto.email && dto.email !== user.login) {
      const existing = await this.prisma.resUser.findUnique({ where: { login: dto.email } });
      if (existing) throw new ConflictException('El email ya está en uso');
    }

    return this.prisma.$transaction(async (tx) => {
      if (dto.email) {
        await tx.resUser.update({
          where: { id: userId },
          data: { login: dto.email },
        });
        await tx.resPartner.update({
          where: { id: user.partnerId },
          data: { email: dto.email },
        });
      }
      if (dto.name) {
        await tx.resPartner.update({
          where: { id: user.partnerId },
          data: { name: dto.name },
        });
      }

      const updatedUser = await tx.resUser.findUnique({
        where: { id: userId },
        include: { partner: true },
      });

      let agencySlug: string | null = null;
      if (updatedUser?.role === 'agency') {
        const agency = await tx.agencyProfile.findFirst({
          where: { ownerUserId: userId },
        });
        agencySlug = agency?.agencySlug ?? null;
      }

      return {
        id: updatedUser?.id,
        name: updatedUser?.partner.name,
        email: updatedUser?.login,
        role: updatedUser?.role,
        partnerId: updatedUser?.partnerId,
        agencySlug,
      };
    });
  }

  async updatePassword(userId: string, currentPassword: string, newPassword: string) {
    const user = await this.prisma.resUser.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();

    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) throw new UnauthorizedException('La contraseña actual es incorrecta');

    const hash = await bcrypt.hash(newPassword, 12);
    await this.prisma.resUser.update({
      where: { id: userId },
      data: { passwordHash: hash },
    });

    return { success: true };
  }

  async requestPasswordReset(email: string) {
    const user = await this.prisma.resUser.findUnique({ where: { login: email } });
    if (!user) {
      // Return success anyway to prevent email enumeration
      return { success: true, message: 'Si el correo existe, se ha enviado un enlace.' };
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExp = new Date(Date.now() + 3600000); // 1 hour from now

    await this.prisma.resUser.update({
      where: { id: user.id },
      data: { resetToken, resetTokenExp },
    });

    await this.notifications.notifyPasswordReset(email, resetToken);

    return { success: true, message: 'Si el correo existe, se ha enviado un enlace.' };
  }

  async resetPassword(token: string, newPassword: string) {
    const user = await this.prisma.resUser.findFirst({
      where: {
        resetToken: token,
        resetTokenExp: { gt: new Date() },
      },
    });

    if (!user) {
      throw new BadRequestException('Token inválido o expirado');
    }

    const hash = await bcrypt.hash(newPassword, 12);

    await this.prisma.resUser.update({
      where: { id: user.id },
      data: {
        passwordHash: hash,
        resetToken: null,
        resetTokenExp: null,
      },
    });

    return { success: true, message: 'Contraseña actualizada correctamente' };
  }
}
