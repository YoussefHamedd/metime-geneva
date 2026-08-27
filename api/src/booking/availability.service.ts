import { Injectable, NotFoundException } from '@nestjs/common';
import { fromZonedTime } from 'date-fns-tz';
import { PrismaService } from '../prisma/prisma.service';

export const GENEVA_TZ = 'Europe/Zurich';
/// Les créneaux sont proposés tous les quarts d'heure.
const SLOT_STEP_MIN = 15;

export type Slot = { startAt: string; endAt: string; staffId: string; staffName: string };

const pad = (n: number) => String(n).padStart(2, '0');
const minutesToHHMM = (min: number) => `${pad(Math.floor(min / 60))}:${pad(min % 60)}`;

/// Deux intervalles se chevauchent si chacun commence avant la fin de l'autre.
const overlaps = (aStart: Date, aEnd: Date, bStart: Date, bEnd: Date) =>
  aStart < bEnd && aEnd > bStart;

@Injectable()
export class AvailabilityService {
  constructor(private prisma: PrismaService) {}

  /**
   * Créneaux libres pour une prestation à une date donnée (date civile genevoise, `YYYY-MM-DD`).
   * Si `staffId` est omis, on agrège les disponibilités de toutes les praticiennes qualifiées.
   */
  async slots(serviceId: string, dateStr: string, staffId?: string): Promise<Slot[]> {
    const service = await this.prisma.service.findUnique({ where: { id: serviceId } });
    if (!service) throw new NotFoundException('Prestation introuvable');

    const [year, month, day] = dateStr.split('-').map(Number);
    // Construit en UTC pour lire le jour de la semaine du calendrier, sans décalage local.
    const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();

    const dayStart = fromZonedTime(`${dateStr}T00:00:00`, GENEVA_TZ);
    const dayEnd = fromZonedTime(`${dateStr}T23:59:59`, GENEVA_TZ);

    const staffList = await this.prisma.staff.findMany({
      where: {
        active: true,
        ...(staffId ? { id: staffId } : {}),
        services: { some: { serviceId } },
      },
      include: {
        user: { select: { firstName: true } },
        workingHours: { where: { weekday } },
        timeOff: { where: { startAt: { lt: dayEnd }, endAt: { gt: dayStart } } },
        bookings: {
          where: {
            startAt: { lt: dayEnd },
            endAt: { gt: dayStart },
            status: { in: ['PENDING', 'CONFIRMED'] },
          },
          select: { startAt: true, endAt: true },
        },
      },
    });

    const now = new Date();
    const slots: Slot[] = [];

    for (const staff of staffList) {
      for (const block of staff.workingHours) {
        // Le dernier créneau doit se terminer avant la fin du bloc de travail.
        for (let m = block.startMin; m + service.durationMin <= block.endMin; m += SLOT_STEP_MIN) {
          const startAt = fromZonedTime(`${dateStr}T${minutesToHHMM(m)}:00`, GENEVA_TZ);
          const endAt = new Date(startAt.getTime() + service.durationMin * 60_000);

          if (startAt <= now) continue;
          if (staff.timeOff.some((t) => overlaps(startAt, endAt, t.startAt, t.endAt))) continue;
          if (staff.bookings.some((b) => overlaps(startAt, endAt, b.startAt, b.endAt))) continue;

          slots.push({
            startAt: startAt.toISOString(),
            endAt: endAt.toISOString(),
            staffId: staff.id,
            staffName: staff.user.firstName,
          });
        }
      }
    }

    return slots.sort((a, b) => a.startAt.localeCompare(b.startAt));
  }

  /**
   * Pour chaque jour de la période, indique s'il reste au moins un créneau.
   * Alimente la pastille « complet » du calendrier dans l'app.
   */
  async daysWithAvailability(serviceId: string, fromDate: string, days: number, staffId?: string) {
    const [y, m, d] = fromDate.split('-').map(Number);
    const result: { date: string; available: boolean }[] = [];

    for (let i = 0; i < days; i++) {
      const cursor = new Date(Date.UTC(y, m - 1, d + i));
      const dateStr = cursor.toISOString().slice(0, 10);
      const slots = await this.slots(serviceId, dateStr, staffId);
      result.push({ date: dateStr, available: slots.length > 0 });
    }

    return result;
  }
}
