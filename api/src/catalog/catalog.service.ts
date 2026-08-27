import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CatalogService {
  constructor(private prisma: PrismaService) {}

  categories() {
    return this.prisma.category.findMany({
      orderBy: { position: 'asc' },
      include: {
        services: {
          where: { active: true },
          orderBy: { position: 'asc' },
        },
      },
    });
  }

  services(categorySlug?: string) {
    return this.prisma.service.findMany({
      where: {
        active: true,
        ...(categorySlug ? { category: { slug: categorySlug } } : {}),
      },
      orderBy: [{ featured: 'desc' }, { position: 'asc' }],
      include: { category: true },
    });
  }

  async service(id: string) {
    const service = await this.prisma.service.findUnique({
      where: { id },
      include: {
        category: true,
        staff: { include: { staff: { include: { user: true } } } },
      },
    });
    if (!service) throw new NotFoundException('Prestation introuvable');

    const { staff, ...rest } = service;
    return {
      ...rest,
      // Aplati la table de jointure : l'app n'a besoin que de la liste des praticiennes.
      staff: staff
        .filter((s) => s.staff.active)
        .map(({ staff: s }) => ({
          id: s.id,
          title: s.title,
          photoUrl: s.photoUrl,
          firstName: s.user.firstName,
          lastName: s.user.lastName,
        })),
    };
  }

  async team() {
    const staff = await this.prisma.staff.findMany({
      where: { active: true },
      orderBy: { position: 'asc' },
      include: {
        user: { select: { firstName: true, lastName: true } },
        services: { include: { service: { select: { id: true, name: true } } } },
      },
    });

    return staff.map((s) => ({
      id: s.id,
      title: s.title,
      bio: s.bio,
      photoUrl: s.photoUrl,
      firstName: s.user.firstName,
      lastName: s.user.lastName,
      services: s.services.map((x) => x.service),
    }));
  }
}
