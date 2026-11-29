import {
  IsString,
  IsNotEmpty,
  IsInt,
  Min,
  Max,
  Matches,
} from 'class-validator';

export class CreateBookDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  author: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^(?:\d{9}[\dX]|\d{13})$/, {
    message: 'isbn must be a valid ISBN-10 or ISBN-13',
  })
  isbn: string;

  @IsInt()
  @Min(1000)
  @Max(9999)
  publishedYear: number;

  @IsInt()
  @Min(1)
  totalCopies: number;

  @IsInt()
  @Min(1)
  genreId: number;
}
