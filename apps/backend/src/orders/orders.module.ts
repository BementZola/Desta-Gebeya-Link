import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CartService } from './cart.service';
import { OrdersController } from './orders.controller';

@Module({
  providers: [OrdersService, CartService],
  controllers: [OrdersController],
  exports: [OrdersService, CartService],
})
export class OrdersModule {}
