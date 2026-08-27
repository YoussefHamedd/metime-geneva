import { Body, Controller, Delete, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { BookingService } from './booking.service';
import { AvailabilityService } from './availability.service';
import { CalendarQueryDto, CreateBookingDto, SlotsQueryDto } from './dto';
import { CurrentUser, JwtAuthGuard } from '../auth/guards';

@Controller()
export class BookingController {
  constructor(
    private bookings: BookingService,
    private availability: AvailabilityService,
  ) {}

  @Get('availability/slots')
  slots(@Query() q: SlotsQueryDto) {
    return this.availability.slots(q.serviceId, q.date, q.staffId);
  }

  @Get('availability/calendar')
  calendar(@Query() q: CalendarQueryDto) {
    return this.availability.daysWithAvailability(q.serviceId, q.from, q.days ?? 21, q.staffId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('bookings')
  create(@CurrentUser() user: { id: string }, @Body() dto: CreateBookingDto) {
    return this.bookings.create(user.id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('bookings')
  mine(@CurrentUser() user: { id: string }) {
    return this.bookings.listForClient(user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('bookings/:id')
  cancel(@CurrentUser() user: { id: string }, @Param('id') id: string) {
    return this.bookings.cancel(user.id, id);
  }
}
