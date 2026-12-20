import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class ParseStudentDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString({ message: 'Teks input harus berupa string' })
  @IsNotEmpty({ message: 'Teks input wajib diisi' })
  @MinLength(5, { message: 'Teks input minimal 5 karakter' })
  @MaxLength(500, { message: 'Teks input maksimal 500 karakter' })
  text: string;
}
