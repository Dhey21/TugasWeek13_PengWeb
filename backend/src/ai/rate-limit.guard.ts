import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { AuthenticatedRequest } from '../auth/auth.guard';

const WINDOW_MS = 60_000; // 1 menit
const MAX_REQUESTS_PER_WINDOW = 15;

@Injectable()
export class RateLimitGuard implements CanActivate {
  private readonly hits = new Map<string, number[]>();

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const key = req.user?.sub || req.ip || 'anonymous';
    const now = Date.now();
    const windowStart = now - WINDOW_MS;

    const recent = (this.hits.get(key) ?? []).filter((ts) => ts > windowStart);
    if (recent.length >= MAX_REQUESTS_PER_WINDOW) {
      throw new HttpException(
        'Terlalu banyak permintaan AI dalam 1 menit. Silakan tunggu sebentar lalu coba lagi.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    recent.push(now);
    this.hits.set(key, recent);
    return true;
  }
}
