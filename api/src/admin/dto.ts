import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { BookingStatus } from '@prisma/client';

export class CreatePostDto {
  @IsString() title: string;
  @IsString() excerpt: string;
  @IsString() body: string;

  @IsOptional() @IsString() imageUrl?: string;
  @IsOptional() @IsBoolean() published?: boolean;
}

export class UpdateBookingStatusDto {
  @IsEnum(BookingStatus, { message: 'Statut de réservation inconnu' })
  status: BookingStatus;
}

export class ClientNoteDto {
  @IsString() notes: string;
}

export class UpsertServiceDto {
  @IsOptional() @IsString() name?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsInt() @Min(5) durationMin?: number;
  @IsOptional() @IsInt() @Min(0) priceCents?: number;
  @IsOptional() @IsString() imageUrl?: string;
  @IsOptional() @IsString() categoryId?: string;
  @IsOptional() @IsBoolean() featured?: boolean;
  @IsOptional() @IsBoolean() active?: boolean;
}
