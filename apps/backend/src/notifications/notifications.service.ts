import { Injectable, Logger } from '@nestjs/common';
import { Resend } from 'resend';

/**
 * Email notifications via Resend. Falls back to logging the email to the
 * console when RESEND_API_KEY is not configured (handy for local dev).
 */
@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private readonly resend: Resend | null;
  private readonly from: string;

  constructor() {
    const apiKey = process.env.RESEND_API_KEY;
    this.resend = apiKey ? new Resend(apiKey) : null;
    this.from = process.env.EMAIL_FROM || 'DESTA B2B <no-reply@desta-market.et>';
  }

  async sendEmail(to: string, subject: string, html: string): Promise<void> {
    if (!this.resend) {
      this.logger.warn(`[DEV EMAIL] to=${to} subject="${subject}"\n${html}`);
      return;
    }
    try {
      await this.resend.emails.send({ from: this.from, to, subject, html });
    } catch (err) {
      this.logger.error(`Failed to send email to ${to}`, err as Error);
    }
  }

  /** Send a formatted OTP code email. */
  async sendOtpEmail(to: string, code: string, reason: string): Promise<void> {
    const html = `
      <div style="font-family: sans-serif; max-width: 480px; margin: auto;">
        <h2 style="color:#0f766e;">DESTA B2B MARKET</h2>
        <p>Use the following one-time code to ${reason}:</p>
        <p style="font-size: 32px; font-weight: bold; letter-spacing: 6px;">${code}</p>
        <p style="color:#666;">This code expires in 10 minutes. If you didn't request it, ignore this email.</p>
      </div>`;
    await this.sendEmail(to, 'Your DESTA verification code', html);
  }

  /** Notify a supplier that escrow was released for an order. */
  async sendEscrowReleased(to: string, orderId: string, amount: number): Promise<void> {
    const html = `
      <div style="font-family: sans-serif;">
        <h2 style="color:#0f766e;">Payment released</h2>
        <p>Escrow for order <strong>${orderId}</strong> has been released.</p>
        <p>Amount: <strong>${amount} ETB</strong></p>
      </div>`;
    await this.sendEmail(to, 'DESTA: Escrow released', html);
  }
}
