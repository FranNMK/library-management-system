import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  UseGuards,
  ParseIntPipe,
  Request,
} from '@nestjs/common';
import { BookingsService } from './bookings.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { Role } from '@prisma/client';

interface AuthRequest extends Request {
  user: { id: number; email: string; role: Role };
}

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
  constructor(private readonly service: BookingsService) {}

  /** POST /bookings — authenticated patron books a space */
  @Post()
  create(@Request() req: AuthRequest, @Body() dto: CreateBookingDto) {
    return this.service.create(req.user.id, dto);
  }

  /** GET /bookings — librarian sees all; patron sees their own */
  @Get()
  findAll(@Request() req: AuthRequest) {
    if (req.user.role === Role.LIBRARIAN) {
      return this.service.findAll();
    }
    return this.service.findByUser(req.user.id);
  }

  /** GET /bookings/:id */
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  /** PATCH /bookings/:id/cancel — owner or librarian cancels a booking */
  @Patch(':id/cancel')
  cancel(@Param('id', ParseIntPipe) id: number) {
    return this.service.cancel(id);
  }

  /** GET /bookings/admin — librarian-only full listing */
  @Get('admin')
  @UseGuards(RolesGuard)
  @Roles(Role.LIBRARIAN)
  adminList() {
    return this.service.findAll();
  }
}
