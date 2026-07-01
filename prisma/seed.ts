/**
 * DESTA B2B MARKET - Prisma seed script.
 * Creates demo users (all roles), categories, products, and a sample
 * order flowing through payment + delivery so the UI has data on first run.
 *
 * Run with: npm run prisma:seed
 */
import { PrismaClient, Role, OrderStatus, PaymentStatus, DeliveryStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('Password123!', 10);

  // ---- Users (one per role) ----
  const [admin, supplier, shopkeeper, agent] = await Promise.all([
    prisma.user.upsert({
      where: { email: 'admin@desta.et' },
      update: {},
      create: { name: 'Desta Admin', email: 'admin@desta.et', password, role: Role.ADMIN, emailVerified: true },
    }),
    prisma.user.upsert({
      where: { email: 'supplier@desta.et' },
      update: {},
      create: { name: 'Addis Wholesale', email: 'supplier@desta.et', password, role: Role.SUPPLIER, emailVerified: true },
    }),
    prisma.user.upsert({
      where: { email: 'shop@desta.et' },
      update: {},
      create: { name: 'Bole Mini Market', email: 'shop@desta.et', password, role: Role.SHOPKEEPER, emailVerified: true },
    }),
    prisma.user.upsert({
      where: { email: 'agent@desta.et' },
      update: {},
      create: { name: 'Dawit Delivery', email: 'agent@desta.et', password, role: Role.AGENT, emailVerified: true },
    }),
  ]);

  // ---- Categories ----
  const categoryData = [
    { name: 'Beverages', slug: 'beverages' },
    { name: 'Grains & Cereals', slug: 'grains-cereals' },
    { name: 'Household', slug: 'household' },
    { name: 'Cooking Oil', slug: 'cooking-oil' },
  ];
  const categories = await Promise.all(
    categoryData.map((c) =>
      prisma.category.upsert({ where: { slug: c.slug }, update: {}, create: c }),
    ),
  );

  // ---- Products ----
  const productData = [
    { name: 'Ambo Sparkling Water (12x1L)', price: 480, stock: 120, categoryId: categories[0].id, imageUrl: 'https://picsum.photos/seed/ambo/400/300' },
    { name: 'Teff (White) 50kg', price: 5200, stock: 40, categoryId: categories[1].id, imageUrl: 'https://picsum.photos/seed/teff/400/300' },
    { name: 'Sunlight Soap (Carton)', price: 950, stock: 80, categoryId: categories[2].id, imageUrl: 'https://picsum.photos/seed/soap/400/300' },
    { name: 'Palm Cooking Oil 20L', price: 3100, stock: 60, categoryId: categories[3].id, imageUrl: 'https://picsum.photos/seed/oil/400/300' },
    { name: 'Coca-Cola (24x0.5L)', price: 620, stock: 200, categoryId: categories[0].id, imageUrl: 'https://picsum.photos/seed/coke/400/300' },
  ];

  const products = [];
  for (const p of productData) {
    const existing = await prisma.product.findFirst({ where: { name: p.name } });
    const product = existing
      ? existing
      : await prisma.product.create({ data: { ...p, supplierId: supplier.id, description: 'Wholesale stock supplied by Addis Wholesale.' } });
    products.push(product);
  }

  // ---- Sample order (paid, in escrow, out for delivery) ----
  const existingOrder = await prisma.order.findFirst({ where: { shopkeeperId: shopkeeper.id } });
  if (!existingOrder) {
    const item1 = products[0];
    const item2 = products[4];
    const total = Number(item1.price) * 2 + Number(item2.price) * 3;

    const order = await prisma.order.create({
      data: {
        shopkeeperId: shopkeeper.id,
        supplierId: supplier.id,
        status: OrderStatus.IN_TRANSIT,
        total,
        items: {
          create: [
            { productId: item1.id, quantity: 2, unitPrice: item1.price },
            { productId: item2.id, quantity: 3, unitPrice: item2.price },
          ],
        },
      },
    });

    await prisma.payment.create({
      data: {
        orderId: order.id,
        amount: total,
        transactionId: 'TBIRR-SEED-0001',
        status: PaymentStatus.HELD_IN_ESCROW,
        phone: '0911223344',
      },
    });

    await prisma.delivery.create({
      data: {
        orderId: order.id,
        agentId: agent.id,
        status: DeliveryStatus.IN_TRANSIT,
        latitude: 9.0108,
        longitude: 38.7613,
      },
    });
  }

  console.log('Seed complete. Demo login password for all users: Password123!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
