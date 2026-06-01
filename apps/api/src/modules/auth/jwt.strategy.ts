import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'marketplace-seo-local-secret-key',
    });
  }

  async validate(payload: { sub: string; login: string; role: string }) {
    const user = await this.prisma.resUser.findUnique({
      where: { id: payload.sub },
      include: { partner: true },
    });
    if (!user || !user.active) throw new UnauthorizedException();
    return {
      id: user.id,
      login: user.login,
      role: user.role,
      partnerId: user.partnerId,
      name: user.partner.name,
    };
  }
}
