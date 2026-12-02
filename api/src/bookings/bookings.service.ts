import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { BookingStatus } from '@prisma/client';

/** Convert "HH:mm" string to a comparable Date anchored at epoch day */
function timeToDate(hhmm: string): Date {
  const [h, m] = hhmm.split(':').map(Number);
  return new Date(Date.UTC(1970, 0, 1, h, m));
}

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    // 1. Validate the space exists
    const space = await this.prisma.space.findUnique({ where: { id: dto.spaceId } });
    if (!space) throw new NotFoundException(`Space #${dto.spaceId} not found`);

    // 2. Validate time window
    const start = timeToDate(dto.startTime);
    const end   = timeToDate(dto.endTime);
    if (end <= start) {
      throw new BadRequestException('endTime must be after startTime');
    }

    // 3. Server-side conflict check — overlapping confirmed booking on the same space/date
    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        date: new Date(dto.date),
        status: BookingStatus.CONFIRMED,
        // Overlap condition: existing.start < new.end AND existing.end > new.start
        AND: [
          { startTime: { lt: end } },
          { endTime:   { gt: start } },
        ],
      },
    });

    if (conflict) {
      throw new ConflictException(
        `Space #${dto.spaceId} is already booked on ${dto.date} from ${dto.startTime}–${dto.endTime}`,
      );
    }

    return this.prisma.booking.create({
      data: {
        spaceId: dto.spaceId,
        userId,
        date:      new Date(dto.date),
        startTime: start,
        endTime:   end,
      },
      include: {
        space: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }

  /** Librarian: list all bookings */
  findAll() {
    return this.prisma.booking.findMany({
      orderBy: [{ date: 'desc' }, { startTime: 'asc' }],
      include: {
        space: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }

  /** Patron: list their own bookings */
  findByUser(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      orderBy: [{ date: 'desc' }, { startTime: 'asc' }],
      include: { space: true },
    });
  }

  async findOne(id: number) {
    const b = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        space: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });
    if (!b) throw new NotFoundException(`Booking #${id} not found`);
    return b;
  }

  async cancel(id: number) {
    await this.findOne(id);
    return this.prisma.booking.update({
      where: { id },
      data: { status: BookingStatus.CANCELLED },
      include: { space: true },
    });
  }
}
