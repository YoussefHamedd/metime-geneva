import { IsDateString, IsOptional, IsString, IsInt, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateBookingDto {
  @IsString() serviceId: string;
  @IsString() staffId: string;
  @IsDateString() startAt: string;

  @IsOptional() @IsString() clientNote?: string;
}

export class SlotsQueryDto {
  @IsString() serviceId: string;

  /// Date civile genevoise au format `YYYY-MM-DD`.
  @IsString() date: string;

  @IsOptional() @IsString() staffId?: string;
}

export class CalendarQueryDto {
  @IsString() serviceId: string;
  @IsString() from: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(60)
  days?: number;

  @IsOptional() @IsString() staffId?: string;
}
