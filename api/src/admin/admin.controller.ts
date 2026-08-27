import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { AdminService } from './admin.service';
import { ClientNoteDto, CreatePostDto, UpdateBookingStatusDto, UpsertServiceDto } from './dto';
import { CurrentUser, JwtAuthGuard, Roles, RolesGuard } from '../auth/guards';
import { Role } from '@prisma/client';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.STAFF)
export class AdminController {
  constructor(private admin: AdminService) {}

  @Get('dashboard')
  dashboard() {
    return this.admin.dashboard();
  }

  @Get('agenda')
  agenda(@Query('date') date: string) {
    return this.admin.agenda(date ?? new Date().toISOString().slice(0, 10));
  }

  @Get('clients')
  clients(@Query('search') search?: string) {
    return this.admin.clients(search);
  }

  @Get('clients/:id')
  client(@Param('id') id: string) {
    return this.admin.client(id);
  }

  @Patch('clients/:id/notes')
  updateNote(@Param('id') id: string, @Body() dto: ClientNoteDto) {
    return this.admin.updateClientNote(id, dto);
  }

  @Patch('bookings/:id/status')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateBookingStatusDto) {
    return this.admin.updateBookingStatus(id, dto);
  }

  @Post('posts')
  createPost(@CurrentUser() user: { id: string }, @Body() dto: CreatePostDto) {
    return this.admin.createPost(user.id, dto);
  }

  @Delete('posts/:id')
  deletePost(@Param('id') id: string) {
    return this.admin.deletePost(id);
  }

  @Post('services')
  createService(@Body() dto: UpsertServiceDto) {
    return this.admin.upsertService(undefined, dto);
  }

  @Put('services/:id')
  updateService(@Param('id') id: string, @Body() dto: UpsertServiceDto) {
    return this.admin.upsertService(id, dto);
  }

  @Delete('services/:id')
  archiveService(@Param('id') id: string) {
    return this.admin.archiveService(id);
  }
}
