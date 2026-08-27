import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ContentService {
  constructor(private prisma: PrismaService) {}

  posts() {
    return this.prisma.post.findMany({
      where: { published: true },
      orderBy: { publishedAt: 'desc' },
      include: { author: { select: { firstName: true, avatarUrl: true } } },
    });
  }

  async post(id: string) {
    const post = await this.prisma.post.findFirst({
      where: { id, published: true },
      include: { author: { select: { firstName: true, avatarUrl: true } } },
    });
    if (!post) throw new NotFoundException('Publication introuvable');
    return post;
  }

  gallery() {
    return this.prisma.galleryImage.findMany({ orderBy: { position: 'asc' } });
  }

  /// Offres en cours uniquement : l'app ne doit jamais afficher une promo expirée.
  offers() {
    const now = new Date();
    return this.prisma.offer.findMany({
      where: { active: true, validFrom: { lte: now }, validUntil: { gte: now } },
      orderBy: { validUntil: 'asc' },
    });
  }
}
