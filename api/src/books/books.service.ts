import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';

interface FindAllOptions {
  genreId?: number;
  search?: string;
  page?: number;
  limit?: number;
}

@Injectable()
export class BooksService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateBookDto) {
    const { totalCopies, ...rest } = dto;
    return this.prisma.book.create({
      data: { ...rest, availableCopies: totalCopies },
      include: { genre: true },
    });
  }

  findAll({ genreId, search, page = 1, limit = 10 }: FindAllOptions) {
    const where: Record<string, unknown> = {};

    if (genreId) {
      where.genreId = genreId;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { author: { contains: search, mode: 'insensitive' } },
      ];
    }

    const skip = (page - 1) * limit;

    return this.prisma.book.findMany({
      where,
      skip,
      take: limit,
      orderBy: { title: 'asc' },
      include: { genre: true },
    });
  }

  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: { genre: true },
    });
    if (!book) throw new NotFoundException(`Book #${id} not found`);
    return book;
  }

  async update(id: number, dto: UpdateBookDto) {
    await this.findOne(id);
    const { totalCopies, ...rest } = dto;
    return this.prisma.book.update({
      where: { id },
      data: totalCopies !== undefined ? { ...rest, availableCopies: totalCopies } : rest,
      include: { genre: true },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.book.delete({ where: { id } });
  }
}
