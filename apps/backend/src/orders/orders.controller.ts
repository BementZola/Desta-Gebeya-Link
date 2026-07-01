import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { OrdersService } from './orders.service';
import { CartService } from './cart.service';
import { AddToCartDto, UpdateCartItemDto } from './dto/order.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser, JwtUser } from '../common/decorators/current-user.decorator';

@ApiTags('orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller()
export class OrdersController {
  constructor(
    private readonly orders: OrdersService,
    private readonly cart: CartService,
  ) {}

  // ---- cart (shopkeeper) ----

  @Get('cart')
  @Roles(Role.SHOPKEEPER)
  getCart(@CurrentUser('userId') userId: string) {
    return this.cart.getCart(userId);
  }

  @Post('cart/items')
  @Roles(Role.SHOPKEEPER)
  addItem(@CurrentUser('userId') userId: string, @Body() dto: AddToCartDto) {
    return this.cart.addItem(userId, dto.productId, dto.quantity);
  }

  @Patch('cart/items/:productId')
  @Roles(Role.SHOPKEEPER)
  updateItem(
    @CurrentUser('userId') userId: string,
    @Param('productId') productId: string,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.cart.updateItem(userId, productId, dto.quantity);
  }

  @Delete('cart/items/:productId')
  @Roles(Role.SHOPKEEPER)
  removeItem(@CurrentUser('userId') userId: string, @Param('productId') productId: string) {
    return this.cart.removeItem(userId, productId);
  }

  @Delete('cart')
  @Roles(Role.SHOPKEEPER)
  clearCart(@CurrentUser('userId') userId: string) {
    return this.cart.clear(userId);
  }

  // ---- orders ----

  @Post('orders/checkout')
  @Roles(Role.SHOPKEEPER)
  checkout(@CurrentUser('userId') userId: string) {
    return this.orders.checkout(userId);
  }

  @Get('orders')
  @Roles(Role.SHOPKEEPER, Role.SUPPLIER, Role.ADMIN)
  findAll(@CurrentUser() user: JwtUser) {
    return this.orders.findForUser(user.userId, user.role as Role);
  }

  @Get('orders/:id')
  @Roles(Role.SHOPKEEPER, Role.SUPPLIER, Role.ADMIN, Role.AGENT)
  findOne(@CurrentUser() user: JwtUser, @Param('id') id: string) {
    return this.orders.findOne(user.userId, user.role as Role, id);
  }
}
