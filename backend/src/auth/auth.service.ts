import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export interface AuthPayload {
  sub: string;
  role: 'admin';
  iat: number;
  exp: number;
}

const TOKEN_TTL_SECONDS = 8 * 60 * 60; // 8 jam

@Injectable()
export class AuthService {
  private readonly fallbackSecret = randomBytes(32).toString('hex');

  constructor(private readonly config: ConfigService) {}

  private getExpectedUsername(): string {
    return this.config.get<string>('AUTH_USERNAME') || 'admin';
  }

  private getExpectedPassword(): string {
    return this.config.get<string>('AUTH_PASSWORD') || 'tugas13-demo';
  }

  private getSecret(): string {
    return this.config.get<string>('AUTH_SECRET') || this.fallbackSecret;
  }

  private safeEqual(a: string, b: string): boolean {
    const hashA = createHash('sha256').update(a).digest();
    const hashB = createHash('sha256').update(b).digest();
    return timingSafeEqual(hashA, hashB);
  }

  private sign(data: string): string {
    return createHmac('sha256', this.getSecret())
      .update(data)
      .digest('base64url');
  }

  login(username: string, password: string) {
    const validUser = this.safeEqual(username, this.getExpectedUsername());
    const validPass = this.safeEqual(password, this.getExpectedPassword());

    if (!validUser || !validPass) {
      throw new UnauthorizedException('Username atau password salah');
    }

    const now = Math.floor(Date.now() / 1000);
    const payload: AuthPayload = {
      sub: username,
      role: 'admin',
      iat: now,
      exp: now + TOKEN_TTL_SECONDS,
    };

    const header = Buffer.from(
      JSON.stringify({ alg: 'HS256', typ: 'JWT' }),
    ).toString('base64url');
    const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const signature = this.sign(`${header}.${body}`);

    return {
      accessToken: `${header}.${body}.${signature}`,
      tokenType: 'Bearer',
      expiresIn: TOKEN_TTL_SECONDS,
      user: { username: payload.sub, role: payload.role },
    };
  }

  verifyToken(token: string): AuthPayload {
    const parts = token.split('.');
    if (parts.length !== 3) {
      throw new UnauthorizedException('Format token autentikasi tidak valid');
    }

    const [header, body, sig] = parts;
    const expectedSig = this.sign(`${header}.${body}`);
    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);

    if (
      sigBuf.length !== expectedBuf.length ||
      !timingSafeEqual(sigBuf, expectedBuf)
    ) {
      throw new UnauthorizedException('Signature token autentikasi tidak valid');
    }

    let payload: AuthPayload;
    try {
      payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    } catch {
      throw new UnauthorizedException('Payload token autentikasi rusak');
    }

    const now = Math.floor(Date.now() / 1000);
    if (!payload.sub || typeof payload.exp !== 'number' || payload.exp < now) {
      throw new UnauthorizedException('Sesi login sudah berakhir, silakan login ulang');
    }

    return payload;
  }
}
