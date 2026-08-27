import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto';

/// 1 point de fidélité par tranche de 10 CHF dépensée.
const POINTS_PER_CHF = 0.1;

const BOOKING_INCLUDE = {
  service: { include: { category: true } },
  staff: { include: { user: { select: { firstName: true, lastName: true } } } },
} as const;

@Injectable()
export class BookingService {
  constructor(private prisma: PrismaService) {}

  private reference() {
    // Référence courte et lisible à l'accueil, ex. « MT-7F3K9 ».
    return `MT-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
  }

  async create(clientId: string, dto: CreateBookingDto) {
    const service = await this.prisma.service.findUnique({ where: { id: dto.serviceId } });
    if (!service || !service.active) throw new NotFoundException('Prestation introuvable');

    const staff = await this.prisma.staff.findFirst({
      where: { id: dto.staffId, active: true, services: { some: { serviceId: dto.serviceId } } },
    });
    if (!staff) throw new BadRequestException("Cette praticienne n'assure pas cette prestation");

    const startAt = new Date(dto.startAt);
    if (Number.isNaN(startAt.getTime())) throw new BadRequestException('Date invalide');
    if (startAt <= new Date()) throw new BadRequestException('Ce créneau est déjà passé');

    const endAt = new Date(startAt.getTime() + service.durationMin * 60_000);

    // Dernier rempart contre le double booking : deux clientes peuvent viser le même créneau.
    const clash = await this.prisma.booking.findFirst({
      where: {
        staffId: staff.id,
        status: { in: ['PENDING', 'CONFIRMED'] },
        startAt: { lt: endAt },
        endAt: { gt: startAt },
      },
    });
    if (clash) throw new ConflictException("Ce créneau vient d'être réservé, choisissez-en un autre");

    const booking = await this.prisma.booking.create({
      data: {
        reference: this.reference(),
        clientId,
        serviceId: service.id,
        staffId: staff.id,
        startAt,
        endAt,
        priceCents: service.priceCents,
        clientNote: dto.clientNote,
      },
      include: BOOKING_INCLUDE,
    });

    await this.prisma.user.update({
      where: { id: clientId },
      data: { loyaltyPoints: { increment: Math.round((service.priceCents / 100) * POINTS_PER_CHF) } },
    });

    return booking;
  }

  async listForClient(clientId: string) {
    const bookings = await this.prisma.booking.findMany({
      where: { clientId },
      orderBy: { startAt: 'desc' },
      include: BOOKING_INCLUDE,
    });

    const now = new Date();
    return {
      upcoming: bookings
        .filter((b) => b.startAt > now && b.status !== 'CANCELLED')
        .sort((a, b) => a.startAt.getTime() - b.startAt.getTime()),
      past: bookings.filter((b) => b.startAt <= now || b.status === 'CANCELLED'),
    };
  }

  async cancel(clientId: string, bookingId: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundException('Réservation introuvable');
    if (booking.clientId !== clientId) throw new ForbiddenException('Cette réservation ne vous appartient pas');
    if (booking.status === 'CANCELLED') throw new BadRequestException('Réservation déjà annulée');

    // Politique de l'institut : annulation gratuite jusqu'à 24 h avant.
    const hoursUntil = (booking.startAt.getTime() - Date.now()) / 3_600_000;
    if (hoursUntil < 24) {
      throw new BadRequestException(
        'Une annulation à moins de 24 h doit se faire par téléphone au +41 22 000 00 00',
      );
    }

    return this.prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'CANCELLED' },
      include: BOOKING_INCLUDE,
    });
  }
}
