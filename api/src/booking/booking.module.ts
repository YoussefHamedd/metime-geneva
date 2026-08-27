import { Module } from '@nestjs/common';
import { BookingService } from './booking.service';
import { AvailabilityService } from './availability.service';
import { BookingController } from './booking.controller';

@Module({
  providers: [BookingService, AvailabilityService],
  controllers: [BookingController],
  exports: [AvailabilityService],
})
export class BookingModule {}
