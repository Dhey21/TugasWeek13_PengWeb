import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { AiService } from './ai.service';
import { ParseStudentDto } from './dto/parse-student.dto';
import { RateLimitGuard } from './rate-limit.guard';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('parse-student')
  @UseGuards(AuthGuard, RateLimitGuard)
  async parseStudent(@Body() dto: ParseStudentDto) {
    const data = await this.aiService.parseStudentText(dto.text);
    return {
      message: data.usedFallback
        ? 'Draf dibuat dengan fallback karena sebagian output AI tidak sesuai format. Periksa kembali sebelum menyimpan.'
        : 'Draf mahasiswa berhasil dibuat oleh AI. Periksa kembali sebelum menekan tombol Tambah.',
      data,
    };
  }
}
