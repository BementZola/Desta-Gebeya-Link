import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { PaymentsService } from './payments.service';
import { PayDto } from './dto/payment.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('payments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('payments')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Post('pay')
  @Roles(Role.SHOPKEEPER)
  pay(@CurrentUser('userId') userId: string, @Body() dto: PayDto) {
    return this.payments.pay(userId, dto);
  }

  @Get('order/:orderId')
  @Roles(Role.SHOPKEEPER, Role.SUPPLIER, Role.ADMIN)
  getByOrder(@Param('orderId') orderId: string) {
    return this.payments.getByOrder(orderId);
  }

  // Manual escrow release (admin override; normal path is via OTP confirmation).
  @Post('order/:orderId/release')
  @Roles(Role.ADMIN)
  release(@Param('orderId') orderId: string) {
    return this.payments.releaseEscrow(orderId);
  }
}
