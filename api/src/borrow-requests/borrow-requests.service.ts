import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';
import { calculateFine } from './fine-calculator.js';
import { BorrowStatus } from '@prisma/client';

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Patron: create a borrow request for a book. */
  async create(userId: number, dto: CreateBorrowRequestDto) {
    // Ensure the book exists and has available copies
    const book = await this.prisma.book.findUnique({ where: { id: dto.bookId } });
    if (!book) throw new NotFoundException(`Book #${dto.bookId} not found`);
    if (book.availableCopies < 1) {
      throw new BadRequestException('No copies available for borrowing');
    }

    return this.prisma.borrowRequest.create({
      data: { bookId: dto.bookId, userId },
      include: { book: { include: { genre: true } }, user: { select: { id: true, name: true, email: true } } },
    });
  }

  /** Librarian: list all borrow requests (optionally filtered by status). */
  findAll(status?: BorrowStatus) {
    return this.prisma.borrowRequest.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: 'desc' },
      include: {
        book: { include: { genre: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }

  /** Patron: list their own borrow requests. */
  findByUser(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { book: { include: { genre: true } } },
    });
  }

  async findOne(id: number) {
    const req = await this.prisma.borrowRequest.findUnique({
      where: { id },
      include: {
        book: { include: { genre: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    });
    if (!req) throw new NotFoundException(`BorrowRequest #${id} not found`);
    return req;
  }

  /**
   * Librarian: update status.
   * - APPROVED: requires dueDate, decrements availableCopies.
   * - RETURNED: auto-calculates fineAmount if overdue, increments copies.
   * - REJECTED: no side effects.
   */
  async update(id: number, dto: UpdateBorrowRequestDto) {
    const req = await this.findOne(id);

    let fineAmount = req.fineAmount;
    const dueDate = dto.dueDate ? new Date(dto.dueDate) : req.dueDate;
    let returnDate = req.returnDate;

    if (dto.status === BorrowStatus.APPROVED) {
      if (!dto.dueDate) throw new BadRequestException('dueDate is required when approving');
    }

    if (dto.status === BorrowStatus.RETURNED) {
      returnDate = dto.returnDate ? new Date(dto.returnDate) : new Date();
      if (dueDate) {
        fineAmount = calculateFine(dueDate, returnDate);
      }
    }

    // Run copy-count adjustment + status update in a transaction
    return this.prisma.$transaction(async (tx) => {
      if (dto.status === BorrowStatus.APPROVED && req.status !== BorrowStatus.APPROVED) {
        await tx.book.update({
          where: { id: req.bookId },
          data: { availableCopies: { decrement: 1 } },
        });
      }

      if (dto.status === BorrowStatus.RETURNED && req.status !== BorrowStatus.RETURNED) {
        await tx.book.update({
          where: { id: req.bookId },
          data: { availableCopies: { increment: 1 } },
        });
      }

      return tx.borrowRequest.update({
        where: { id },
        data: {
          status: dto.status,
          dueDate,
          returnDate,
          fineAmount,
        },
        include: {
          book: { include: { genre: true } },
          user: { select: { id: true, name: true, email: true } },
        },
      });
    });
  }
}
