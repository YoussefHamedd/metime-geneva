import { Injectable, NotFoundException } from '@nestjs/common';
import { formatInTimeZone, fromZonedTime } from 'date-fns-tz';
import { PrismaService } from '../prisma/prisma.service';
import { GENEVA_TZ } from '../booking/availability.service';
import { CreatePostDto, UpdateBookingStatusDto, UpsertServiceDto, ClientNoteDto } from './dto';
import { BookingStatus } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  /// Planning d'une journée civile genevoise, toutes praticiennes confondues.
  async agenda(dateStr: string) {
    const dayStart = fromZonedTime(`${dateStr}T00:00:00`, GENEVA_TZ);
    const dayEnd = fromZonedTime(`${dateStr}T23:59:59`, GENEVA_TZ);

    const bookings = await this.prisma.booking.findMany({
      where: { startAt: { gte: dayStart, lte: dayEnd }, status: { not: 'CANCELLED' } },
      orderBy: { startAt: 'asc' },
      include: {
        service: true,
        staff: { include: { user: { select: { firstName: true } } } },
        client: {
          select: { id: true, firstName: true, lastName: true, phone: true, loyaltyPoints: true },
        },
      },
    });

    const revenueCents = bookings
      .filter((b) => b.status !== 'NO_SHOW')
      .reduce((sum, b) => sum + b.priceCents, 0);

    // Dimanche et lundi l'institut est fermé : on indique la prochaine journée
    // occupée pour que l'agenda ne s'ouvre pas sur un écran vide.
    let nextBusyDate: string | null = null;
    if (bookings.length === 0) {
      const next = await this.prisma.booking.findFirst({
        where: { startAt: { gt: dayEnd }, status: { not: 'CANCELLED' } },
        orderBy: { startAt: 'asc' },
        select: { startAt: true },
      });
      if (next) {
        nextBusyDate = formatInTimeZone(next.startAt, GENEVA_TZ, 'yyyy-MM-dd');
      }
    }

    return {
      date: dateStr,
      bookings,
      nextBusyDate,
      stats: {
        total: bookings.length,
        revenueCents,
        occupiedMin: bookings.reduce((sum, b) => sum + b.service.durationMin, 0),
      },
    };
  }

  /// Chiffres affichés en tête du tableau de bord.
  async dashboard() {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [upcoming, monthBookings, clients, topServices] = await Promise.all([
      this.prisma.booking.count({
        where: { startAt: { gte: now }, status: { in: ['PENDING', 'CONFIRMED'] } },
      }),
      this.prisma.booking.findMany({
        where: { startAt: { gte: monthStart }, status: { not: 'CANCELLED' } },
        select: { priceCents: true },
      }),
      this.prisma.user.count({ where: { role: 'CLIENT' } }),
      this.prisma.booking.groupBy({
        by: ['serviceId'],
        _count: { serviceId: true },
        orderBy: { _count: { serviceId: 'desc' } },
        take: 5,
      }),
    ]);

    const services = await this.prisma.service.findMany({
      where: { id: { in: topServices.map((t) => t.serviceId) } },
      select: { id: true, name: true },
    });

    return {
      upcomingBookings: upcoming,
      monthRevenueCents: monthBookings.reduce((s, b) => s + b.priceCents, 0),
      monthBookings: monthBookings.length,
      totalClients: clients,
      topServices: topServices.map((t) => ({
        name: services.find((s) => s.id === t.serviceId)?.name ?? '—',
        count: t._count.serviceId,
      })),
    };
  }

  async clients(search?: string) {
    const clients = await this.prisma.user.findMany({
      where: {
        role: 'CLIENT',
        ...(search
          ? {
              OR: [
                { firstName: { contains: search, mode: 'insensitive' as const } },
                { lastName: { contains: search, mode: 'insensitive' as const } },
                { email: { contains: search, mode: 'insensitive' as const } },
              ],
            }
          : {}),
      },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        loyaltyPoints: true,
        notes: true,
        createdAt: true,
        _count: { select: { bookings: true } },
      },
    });

    return clients;
  }

  async client(id: string) {
    const client = await this.prisma.user.findFirst({
      where: { id, role: 'CLIENT' },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        loyaltyPoints: true,
        notes: true,
        birthday: true,
        createdAt: true,
        bookings: {
          orderBy: { startAt: 'desc' },
          include: {
            service: true,
            staff: { include: { user: { select: { firstName: true } } } },
          },
        },
      },
    });
    if (!client) throw new NotFoundException('Cliente introuvable');

    const honoured = client.bookings.filter((b) => b.status === 'COMPLETED');
    return {
      ...client,
      stats: {
        totalSpentCents: honoured.reduce((s, b) => s + b.priceCents, 0),
        visits: honoured.length,
        lastVisit: honoured[0]?.startAt ?? null,
      },
    };
  }

  updateClientNote(id: string, dto: ClientNoteDto) {
    return this.prisma.user.update({
      where: { id },
      data: { notes: dto.notes },
      select: { id: true, notes: true },
    });
  }

  updateBookingStatus(id: string, dto: UpdateBookingStatusDto) {
    return this.prisma.booking.update({
      where: { id },
      data: { status: dto.status as BookingStatus },
      include: { service: true, client: { select: { firstName: true, lastName: true } } },
    });
  }

  createPost(authorId: string, dto: CreatePostDto) {
    return this.prisma.post.create({
      data: { ...dto, authorId, publishedAt: new Date() },
    });
  }

  deletePost(id: string) {
    return this.prisma.post.delete({ where: { id } });
  }

  async upsertService(id: string | undefined, dto: UpsertServiceDto) {
    if (id) return this.prisma.service.update({ where: { id }, data: dto });
    return this.prisma.service.create({ data: dto as Required<UpsertServiceDto> });
  }

  /// Suppression logique : les réservations passées gardent leur prestation liée.
  archiveService(id: string) {
    return this.prisma.service.update({ where: { id }, data: { active: false } });
  }
}
