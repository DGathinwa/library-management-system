import { Type } from 'class-transformer';
import { IsDateString, IsInt, IsOptional, Min } from 'class-validator';

export class CreateBorrowRequestDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  bookId: number;

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}