import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BorrowStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { calculateFine } from './fine-calculator';

@Injectable()
export class BorrowRequestsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({
      where: { id: dto.bookId },
    });

    if (!book) {
      throw new NotFoundException(`Book #${dto.bookId} not found`);
    }

    if (book.availableCopies < 1) {
      throw new BadRequestException(
        `"${book.title}" currently has no available copies`,
      );
    }

    const defaultDueDate = new Date();
    defaultDueDate.setDate(defaultDueDate.getDate() + 14);

    return this.prisma.borrowRequest.create({
      data: {
        userId,
        bookId: book.id,
        bookTitle: book.title,
        bookAuthor: book.author,
        status: BorrowStatus.REQUESTED,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : defaultDueDate,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
        book: true,
      },
    });
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
        book: true,
      },
      orderBy: { requestDate: 'desc' },
    });
  }

  findByUser(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: { book: true },
      orderBy: { requestDate: 'desc' },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    const existing = await this.prisma.borrowRequest.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new NotFoundException(`Borrow request #${id} not found`);
    }

    const nextStatus = dto.status;
    const dueDate = dto.dueDate
      ? new Date(dto.dueDate)
      : existing.dueDate ?? new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);

    let returnDate = existing.returnDate;
    let fineAmount = existing.fineAmount;

    if (nextStatus === BorrowStatus.RETURNED) {
      returnDate = dto.returnDate ? new Date(dto.returnDate) : new Date();
      fineAmount = calculateFine(dueDate, returnDate);
    }

    const wasCheckedOut =
      existing.status === BorrowStatus.APPROVED ||
      existing.status === BorrowStatus.BORROWED ||
      existing.status === BorrowStatus.OVERDUE;

    const willBeCheckedOut =
      nextStatus === BorrowStatus.APPROVED ||
      nextStatus === BorrowStatus.BORROWED;

    return this.prisma.$transaction(async (tx) => {
      if (!wasCheckedOut && willBeCheckedOut) {
        const book = await tx.book.findUnique({
          where: { id: existing.bookId },
        });
        if (!book || book.availableCopies < 1) {
          throw new BadRequestException('No available copies left to approve');
        }
        await tx.book.update({
          where: { id: existing.bookId },
          data: { availableCopies: { decrement: 1 } },
        });
      } else if (wasCheckedOut && nextStatus === BorrowStatus.RETURNED) {
        await tx.book.update({
          where: { id: existing.bookId },
          data: { availableCopies: { increment: 1 } },
        });
      }

      return tx.borrowRequest.update({
        where: { id },
        data: {
          status: nextStatus,
          dueDate,
          returnDate,
          fineAmount,
        },
        include: {
          user: { select: { id: true, name: true, email: true } },
          book: true,
        },
      });
    });
  }
}