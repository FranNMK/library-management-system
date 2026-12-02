import { IsInt, IsDateString, Min, Matches } from 'class-validator';

export class CreateBookingDto {
  @IsInt()
  @Min(1)
  spaceId: number;

  /** ISO date string, e.g. "2024-06-15" */
  @IsDateString()
  date: string;

  /** HH:mm 24-hour time string, e.g. "09:00" */
  @Matches(/^\d{2}:\d{2}$/, { message: 'startTime must be HH:mm' })
  startTime: string;

  /** HH:mm 24-hour time string, e.g. "11:00" */
  @Matches(/^\d{2}:\d{2}$/, { message: 'endTime must be HH:mm' })
  endTime: string;
}
