import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { Role, OtpPurpose } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { RegisterDto, LoginDto, VerifyEmailDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly notifications: NotificationsService,
  ) {}

  /** Register a user, hash the password, and email an email-verification OTP. */
  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException('Email already registered');

    const hashed = await bcrypt.hash(dto.password, 10);
    const user = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        password: hashed,
        role: dto.role ?? Role.SHOPKEEPER,
        phone: dto.phone,
      },
    });

    await this.issueEmailVerificationOtp(user.email);

    const tokens = await this.issueTokens(user.id, user.email, user.role);
    return { user: this.sanitize(user), ...tokens };
  }

  /** Validate credentials and issue tokens. */
  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) throw new UnauthorizedException('Invalid credentials');

    const valid = await bcrypt.compare(dto.password, user.password);
    if (!valid) throw new UnauthorizedException('Invalid credentials');

    const tokens = await this.issueTokens(user.id, user.email, user.role);
    return { user: this.sanitize(user), ...tokens };
  }

  /** Rotate refresh tokens: verify, revoke old, issue new pair. */
  async refresh(refreshToken: string) {
    let payload: { sub: string; email: string; role: string };
    try {
      payload = await this.jwt.verifyAsync(refreshToken, {
        secret: process.env.JWT_REFRESH_SECRET || 'change_me_refresh_secret',
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokenHash = await bcrypt.hash(refreshToken, 10);
    const stored = await this.prisma.refreshToken.findFirst({
      where: { userId: payload.sub, revoked: false, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
    });
    if (!stored) throw new UnauthorizedException('Refresh token not recognised');

    const matches = await bcrypt.compare(refreshToken, stored.tokenHash);
    if (!matches) throw new UnauthorizedException('Refresh token mismatch');

    await this.prisma.refreshToken.update({ where: { id: stored.id }, data: { revoked: true } });
    void tokenHash;

    const tokens = await this.issueTokens(payload.sub, payload.email, payload.role);
    return tokens;
  }

  /** Logout by revoking all of the user's refresh tokens. */
  async logout(userId: string) {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revoked: false },
      data: { revoked: true },
    });
    return { success: true };
  }

  /** Verify email using an emailed OTP code. */
  async verifyEmail(dto: VerifyEmailDto) {
    const otp = await this.prisma.otp.findFirst({
      where: {
        email: dto.email,
        code: dto.code,
        purpose: OtpPurpose.EMAIL_VERIFICATION,
        consumed: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });
    if (!otp) throw new BadRequestException('Invalid or expired verification code');

    await this.prisma.$transaction([
      this.prisma.otp.update({ where: { id: otp.id }, data: { consumed: true } }),
      this.prisma.user.update({ where: { email: dto.email }, data: { emailVerified: true } }),
    ]);
    return { verified: true };
  }

  /** Create + email a fresh email-verification OTP. */
  async issueEmailVerificationOtp(email: string) {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    await this.prisma.otp.create({
      data: {
        email,
        code,
        purpose: OtpPurpose.EMAIL_VERIFICATION,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });
    await this.notifications.sendOtpEmail(email, code, 'verify your DESTA account');
    return { sent: true };
  }

  /** Return the current user's profile. */
  async me(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();
    return this.sanitize(user);
  }

  // ---- helpers ----

  private async issueTokens(userId: string, email: string, role: string) {
    const payload = { sub: userId, email, role };
    const accessToken = await this.jwt.signAsync(payload, {
      secret: process.env.JWT_ACCESS_SECRET || 'change_me_access_secret',
      expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
    });
    const refreshToken = await this.jwt.signAsync(payload, {
      secret: process.env.JWT_REFRESH_SECRET || 'change_me_refresh_secret',
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    });

    const tokenHash = await bcrypt.hash(refreshToken, 10);
    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    return { accessToken, refreshToken };
  }

  private sanitize<T extends { password?: string }>(user: T) {
    // Never leak the password hash to clients.
    const { password: _password, ...rest } = user;
    void _password;
    return rest;
  }
}
