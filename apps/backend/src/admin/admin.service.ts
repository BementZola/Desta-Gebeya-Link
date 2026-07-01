import { Injectable } from '@nestjs/common';
import { PaymentStatus, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  /** High-level KPIs for the admin dashboard. */
  async overview() {
    const [users, suppliers, shopkeepers, agents, products, orders, released, escrow] =
      await Promise.all([
        this.prisma.user.count(),
        this.prisma.user.count({ where: { role: Role.SUPPLIER } }),
        this.prisma.user.count({ where: { role: Role.SHOPKEEPER } }),
        this.prisma.user.count({ where: { role: Role.AGENT } }),
        this.prisma.product.count(),
        this.prisma.order.count(),
        this.prisma.payment.aggregate({
          _sum: { amount: true },
          where: { status: PaymentStatus.RELEASED },
        }),
        this.prisma.payment.aggregate({
          _sum: { amount: true },
          where: { status: PaymentStatus.HELD_IN_ESCROW },
        }),
      ]);

    return {
      users: { total: users, suppliers, shopkeepers, agents },
      products,
      orders,
      revenue: {
        released: Number(released._sum.amount ?? 0),
        inEscrow: Number(escrow._sum.amount ?? 0),
      },
    };
  }

  /** Order counts grouped by status. */
  async orderAnalytics() {
    const grouped = await this.prisma.order.groupBy({
      by: ['status'],
      _count: { _all: true },
      _sum: { total: true },
    });
    return grouped.map((g) => ({
      status: g.status,
      count: g._count._all,
      total: Number(g._sum.total ?? 0),
    }));
  }

  /** Payment counts grouped by escrow status. */
  async paymentAnalytics() {
    const grouped = await this.prisma.payment.groupBy({
      by: ['status'],
      _count: { _all: true },
      _sum: { amount: true },
    });
    return grouped.map((g) => ({
      status: g.status,
      count: g._count._all,
      amount: Number(g._sum.amount ?? 0),
    }));
  }

  /** Delivery counts grouped by status. */
  async deliveryAnalytics() {
    const grouped = await this.prisma.delivery.groupBy({
      by: ['status'],
      _count: { _all: true },
    });
    return grouped.map((g) => ({ status: g.status, count: g._count._all }));
  }

  /** Top suppliers by number of orders. */
  async supplierAnalytics() {
    const grouped = await this.prisma.order.groupBy({
      by: ['supplierId'],
      _count: { _all: true },
      _sum: { total: true },
      orderBy: { _sum: { total: 'desc' } },
      take: 10,
    });
    const suppliers = await this.prisma.user.findMany({
      where: { id: { in: grouped.map((g) => g.supplierId) } },
      select: { id: true, name: true },
    });
    const nameById = new Map(suppliers.map((s) => [s.id, s.name]));
    return grouped.map((g) => ({
      supplierId: g.supplierId,
      name: nameById.get(g.supplierId) ?? 'Unknown',
      orders: g._count._all,
      revenue: Number(g._sum.total ?? 0),
    }));
  }
}
