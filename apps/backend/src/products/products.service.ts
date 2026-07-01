import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto, UpdateProductDto, CreateCategoryDto } from './dto/product.dto';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Public catalog with optional search / category / supplier filters. */
  findAll(params: { search?: string; categoryId?: string; supplierId?: string }) {
    const where: Prisma.ProductWhereInput = {};
    if (params.search) {
      where.name = { contains: params.search, mode: 'insensitive' };
    }
    if (params.categoryId) where.categoryId = params.categoryId;
    if (params.supplierId) where.supplierId = params.supplierId;

    return this.prisma.product.findMany({
      where,
      include: { category: true, supplier: { select: { id: true, name: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { category: true, supplier: { select: { id: true, name: true } } },
    });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  create(supplierId: string, dto: CreateProductDto) {
    return this.prisma.product.create({
      data: { ...dto, supplierId },
      include: { category: true },
    });
  }

  async update(supplierId: string, id: string, dto: UpdateProductDto) {
    await this.assertOwnership(id, supplierId);
    return this.prisma.product.update({ where: { id }, data: dto, include: { category: true } });
  }

  async remove(supplierId: string, id: string) {
    await this.assertOwnership(id, supplierId);
    await this.prisma.product.delete({ where: { id } });
    return { deleted: true };
  }

  // ---- categories ----

  listCategories() {
    return this.prisma.category.findMany({ orderBy: { name: 'asc' } });
  }

  createCategory(dto: CreateCategoryDto) {
    const slug = dto.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    return this.prisma.category.create({ data: { name: dto.name, slug } });
  }

  private async assertOwnership(productId: string, supplierId: string) {
    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product) throw new NotFoundException('Product not found');
    if (product.supplierId !== supplierId) {
      throw new ForbiddenException('You can only manage your own products');
    }
  }
}
