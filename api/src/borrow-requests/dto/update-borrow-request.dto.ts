import { IsEnum, IsOptional, IsDateString } from 'class-validator';
import { BorrowStatus } from '@prisma/client';

export class UpdateBorrowRequestDto {
  @IsEnum(BorrowStatus)
  status: BorrowStatus;

  /** ISO date string for when the book is due back (set when APPROVED). */
  @IsOptional()
  @IsDateString()
  dueDate?: string;

  /** ISO date string for the actual return date (set when RETURNED). */
  @IsOptional()
  @IsDateString()
  returnDate?: string;
}
