import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../prisma/prisma.service';

export type JwtPayload = { sub: string; email: string; role: string };

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET ?? 'metime-demo-secret-change-in-production',
    });
  }

  async validate(payload: JwtPayload) {
    // Un jeton peut rester valide après la suppression du compte (ou une réinitialisation
    // de la base de démo) : on vérifie que la personne existe encore.
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, role: true },
    });
    if (!user) throw new UnauthorizedException('Session expirée, reconnectez-vous');

    // Le rôle est relu en base : une promotion ou rétrogradation prend effet immédiatement.
    return user;
  }
}
