import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { OrderStatus, PaymentStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { PayDto } from './dto/payment.dto';

/**
 * Mock Telebirr payment gateway with escrow semantics.
 * Escrow lifecycle: PENDING -> HELD_IN_ESCROW -> RELEASED.
 * Swap `simulateGateway` for the real Telebirr API later without touching
 * the rest of the flow.
 */
@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  /** Pay for an order. Funds are captured then HELD_IN_ESCROW until delivery. */
  async pay(shopkeeperId: string, dto: PayDto) {
    const order = await this.prisma.order.findUnique({
      where: { id: dto.orderId },
      include: { payment: true },
    });
    if (!order) throw new NotFoundException('Order not found');
    if (order.shopkeeperId !== shopkeeperId) {
      throw new ForbiddenException('You can only pay for your own orders');
    }
    if (order.payment && order.payment.status !== PaymentStatus.PENDING &&
        order.payment.status !== PaymentStatus.FAILED) {
      throw new BadRequestException('Order is already paid');
    }

    const gateway = this.simulateGateway(dto.pin);

    if (!gateway.success) {
      await this.upsertPayment(order.id, Number(order.total), dto.phone, gateway.transactionId, PaymentStatus.FAILED);
      throw new BadRequestException('Payment failed: rejected by Telebirr (mock)');
    }

    const payment = await this.upsertPayment(
      order.id,
      Number(order.total),
      dto.phone,
      gateway.transactionId,
      PaymentStatus.HELD_IN_ESCROW,
    );

    await this.prisma.order.update({
      where: { id: order.id },
      data: { status: OrderStatus.PAID },
    });

    return { payment, message: 'Payment held in escrow until delivery is confirmed' };
  }

  /** Release escrowed funds to the supplier (called after OTP delivery confirmation). */
  async releaseEscrow(orderId: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { orderId },
      include: { order: { include: { supplier: true } } },
    });
    if (!payment) throw new NotFoundException('Payment not found');
    if (payment.status !== PaymentStatus.HELD_IN_ESCROW) {
      throw new BadRequestException('Only escrowed payments can be released');
    }

    const updated = await this.prisma.payment.update({
      where: { orderId },
      data: { status: PaymentStatus.RELEASED },
    });

    await this.notifications.sendEscrowReleased(
      payment.order.supplier.email,
      orderId,
      Number(payment.amount),
    );

    return updated;
  }

  getByOrder(orderId: string) {
    return this.prisma.payment.findUnique({ where: { orderId } });
  }

  // ---- helpers ----

  private upsertPayment(
    orderId: string,
    amount: number,
    phone: string,
    transactionId: string,
    status: PaymentStatus,
  ) {
    return this.prisma.payment.upsert({
      where: { orderId },
      update: { status, transactionId, phone, amount },
      create: { orderId, amount, phone, transactionId, status },
    });
  }

  /** Mock gateway: a PIN of "0000" always fails, everything else succeeds. */
  private simulateGateway(pin: string) {
    const transactionId = `TBIRR-${Date.now().toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 8)
      .toUpperCase()}`;
    return { success: pin !== '0000', transactionId };
  }
}
