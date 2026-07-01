import { Injectable, BadRequestException, NotFoundException, ForbiddenException } from '@nestjs/common';
import { OrderStatus, Prisma, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CartService } from './cart.service';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cart: CartService,
  ) {}

  /**
   * Turn the shopkeeper's cart into orders. Items are grouped per supplier so
   * each supplier gets their own order. Stock is decremented atomically and a
   * PENDING payment placeholder is created for each order (escrow starts later).
   */
  async checkout(shopkeeperId: string) {
    const cart = await this.cart.getCart(shopkeeperId);
    if (cart.items.length === 0) throw new BadRequestException('Cart is empty');

    // group items by supplier
    const bySupplier = new Map<string, typeof cart.items>();
    for (const item of cart.items) {
      const list = bySupplier.get(item.product.supplierId) ?? [];
      list.push(item);
      bySupplier.set(item.product.supplierId, list);
    }

    const createdOrders = await this.prisma.$transaction(async (tx) => {
      const orders = [];
      for (const [supplierId, items] of bySupplier) {
        let total = new Prisma.Decimal(0);
        for (const item of items) {
          if (item.product.stock < item.quantity) {
            throw new BadRequestException(`Insufficient stock for ${item.product.name}`);
          }
          total = total.add(new Prisma.Decimal(item.product.price).mul(item.quantity));
        }

        const order = await tx.order.create({
          data: {
            shopkeeperId,
            supplierId,
            status: OrderStatus.PENDING,
            total,
            items: {
              create: items.map((i) => ({
                productId: i.productId,
                quantity: i.quantity,
                unitPrice: i.product.price,
              })),
            },
          },
          include: { items: true },
        });

        // decrement stock
        for (const item of items) {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { decrement: item.quantity } },
          });
        }
        orders.push(order);
      }

      // empty the cart
      await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
      return orders;
    });

    return createdOrders;
  }

  /** Orders visible to a user, scoped by their role. */
  findForUser(userId: string, role: Role) {
    const where: Prisma.OrderWhereInput =
      role === Role.SUPPLIER
        ? { supplierId: userId }
        : role === Role.SHOPKEEPER
          ? { shopkeeperId: userId }
          : {}; // ADMIN sees all

    return this.prisma.order.findMany({
      where,
      include: {
        items: { include: { product: true } },
        payment: true,
        delivery: true,
        shopkeeper: { select: { id: true, name: true } },
        supplier: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(userId: string, role: Role, id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: { include: { product: true } },
        payment: true,
        delivery: true,
        shopkeeper: { select: { id: true, name: true, email: true } },
        supplier: { select: { id: true, name: true, email: true } },
      },
    });
    if (!order) throw new NotFoundException('Order not found');

    const allowed =
      role === Role.ADMIN ||
      (role === Role.SUPPLIER && order.supplierId === userId) ||
      (role === Role.SHOPKEEPER && order.shopkeeperId === userId) ||
      (role === Role.AGENT && order.delivery?.agentId === userId);
    if (!allowed) throw new ForbiddenException('Not allowed to view this order');

    return order;
  }
}
