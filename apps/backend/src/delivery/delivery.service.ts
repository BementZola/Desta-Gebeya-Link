import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { DeliveryStatus, OrderStatus, OtpPurpose } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PaymentsService } from '../payments/payments.service';
import { NotificationsService } from '../notifications/notifications.service';
import { AssignAgentDto, LocationDto } from './dto/delivery.dto';

@Injectable()
export class DeliveryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly payments: PaymentsService,
    private readonly notifications: NotificationsService,
  ) {}

  /** Assign (or reassign) a delivery agent to an order. Creates the delivery row if needed. */
  async assignAgent(orderId: string, dto: AssignAgentDto) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new NotFoundException('Order not found');

    const delivery = await this.prisma.delivery.upsert({
      where: { orderId },
      update: { agentId: dto.agentId, status: DeliveryStatus.ASSIGNED },
      create: { orderId, agentId: dto.agentId, status: DeliveryStatus.ASSIGNED },
    });

    await this.prisma.order.update({ where: { id: orderId }, data: { status: OrderStatus.ASSIGNED } });
    return delivery;
  }

  /** Store the latest GPS coordinates pushed by the agent (every ~5s). */
  async updateLocation(agentId: string, orderId: string, dto: LocationDto) {
    const delivery = await this.prisma.delivery.findUnique({ where: { orderId } });
    if (!delivery) throw new NotFoundException('Delivery not found');
    if (delivery.agentId !== agentId) throw new ForbiddenException('Not your delivery');

    const status =
      delivery.status === DeliveryStatus.ASSIGNED ? DeliveryStatus.IN_TRANSIT : delivery.status;

    const updated = await this.prisma.delivery.update({
      where: { orderId },
      data: { latitude: dto.latitude, longitude: dto.longitude, status },
    });

    if (status === DeliveryStatus.IN_TRANSIT) {
      await this.prisma.order.update({ where: { id: orderId }, data: { status: OrderStatus.IN_TRANSIT } });
    }
    return updated;
  }

  getByOrder(orderId: string) {
    return this.prisma.delivery.findUnique({
      where: { orderId },
      include: { agent: { select: { id: true, name: true, phone: true } } },
    });
  }

  /** Deliveries assigned to a given agent. */
  findForAgent(agentId: string) {
    return this.prisma.delivery.findMany({
      where: { agentId },
      include: { order: { include: { items: { include: { product: true } }, shopkeeper: { select: { name: true } } } } },
      orderBy: { updatedAt: 'desc' },
    });
  }

  /**
   * Phase 7: agent triggers an OTP that is emailed to the shopkeeper.
   * The shopkeeper reads it out to confirm receipt.
   */
  async requestDeliveryOtp(agentId: string, orderId: string) {
    const delivery = await this.prisma.delivery.findUnique({
      where: { orderId },
      include: { order: { include: { shopkeeper: true } } },
    });
    if (!delivery) throw new NotFoundException('Delivery not found');
    if (delivery.agentId !== agentId) throw new ForbiddenException('Not your delivery');

    const code = String(Math.floor(100000 + Math.random() * 900000));
    await this.prisma.otp.create({
      data: {
        email: delivery.order.shopkeeper.email,
        code,
        purpose: OtpPurpose.DELIVERY_CONFIRMATION,
        orderId,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });
    await this.notifications.sendOtpEmail(
      delivery.order.shopkeeper.email,
      code,
      'confirm you received your DESTA delivery',
    );
    return { sent: true };
  }

  /**
   * Verify the delivery OTP. On success: mark delivered AND release escrow to
   * the supplier (Phase 7 core requirement).
   */
  async confirmDelivery(agentId: string, orderId: string, code: string) {
    const delivery = await this.prisma.delivery.findUnique({ where: { orderId } });
    if (!delivery) throw new NotFoundException('Delivery not found');
    if (delivery.agentId !== agentId) throw new ForbiddenException('Not your delivery');

    const otp = await this.prisma.otp.findFirst({
      where: {
        orderId,
        code,
        purpose: OtpPurpose.DELIVERY_CONFIRMATION,
        consumed: false,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });
    if (!otp) throw new BadRequestException('Invalid or expired delivery code');

    await this.prisma.$transaction([
      this.prisma.otp.update({ where: { id: otp.id }, data: { consumed: true } }),
      this.prisma.delivery.update({ where: { orderId }, data: { status: DeliveryStatus.DELIVERED } }),
      this.prisma.order.update({ where: { id: orderId }, data: { status: OrderStatus.DELIVERED } }),
    ]);

    // Release funds from escrow now that delivery is verified.
    const payment = await this.payments.releaseEscrow(orderId);

    return { delivered: true, payment };
  }
}
