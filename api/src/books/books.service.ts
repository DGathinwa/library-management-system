import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Injectable()
export class BooksService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateBookDto) {
    const existingIsbn = await this.prisma.book.findUnique({
      where: { isbn: dto.isbn },
    });
    if (existingIsbn) {
      throw new ConflictException(`Book with ISBN ${dto.isbn} already exists`);
    }

    return this.prisma.book.create({
      data: {
        ...dto,
        availableCopies: dto.totalCopies,
      },
      include: { genre: true },
    });
  }

  async findAll(genreId?: string, search?: string, page = '1', limit = '10') {
    const pageNumber = Math.max(1, Number(page) || 1);
    const take = Math.max(1, Number(limit) || 10);
    const skip = (pageNumber - 1) * take;

    const where: Prisma.BookWhereInput = {
      ...(genreId ? { genreId: Number(genreId) } : {}),
      ...(search
        ? {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { author: { contains: search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      this.prisma.book.findMany({
        where,
        skip,
        take,
        include: { genre: true },
        orderBy: { id: 'asc' },
      }),
      this.prisma.book.count({ where }),
    ]);

    return {
      items,
      total,
      page: pageNumber,
      limit: take,
      totalPages: Math.ceil(total / take),
    };
  }

  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: { genre: true },
    });
    if (!book) {
      throw new NotFoundException(`Book #${id} not found`);
    }
    return book;
  }

  async update(id: number, dto: UpdateBookDto) {
    await this.findOne(id);
    return this.prisma.book.update({
      where: { id },
      data: dto,
      include: { genre: true },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.prisma.book.delete({ where: { id } });
  }
}