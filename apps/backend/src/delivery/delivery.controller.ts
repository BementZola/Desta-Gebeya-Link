import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { DeliveryService } from './delivery.service';
import { AssignAgentDto, LocationDto, ConfirmDeliveryDto } from './dto/delivery.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('delivery')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('delivery')
export class DeliveryController {
  constructor(private readonly delivery: DeliveryService) {}

  @Get('mine')
  @Roles(Role.AGENT)
  myDeliveries(@CurrentUser('userId') agentId: string) {
    return this.delivery.findForAgent(agentId);
  }

  @Get('order/:orderId')
  @Roles(Role.AGENT, Role.SHOPKEEPER, Role.SUPPLIER, Role.ADMIN)
  getByOrder(@Param('orderId') orderId: string) {
    return this.delivery.getByOrder(orderId);
  }

  @Post('order/:orderId/assign')
  @Roles(Role.ADMIN, Role.SUPPLIER)
  assign(@Param('orderId') orderId: string, @Body() dto: AssignAgentDto) {
    return this.delivery.assignAgent(orderId, dto);
  }

  @Post('order/:orderId/location')
  @Roles(Role.AGENT)
  updateLocation(
    @CurrentUser('userId') agentId: string,
    @Param('orderId') orderId: string,
    @Body() dto: LocationDto,
  ) {
    return this.delivery.updateLocation(agentId, orderId, dto);
  }

  @Post('order/:orderId/otp')
  @Roles(Role.AGENT)
  requestOtp(@CurrentUser('userId') agentId: string, @Param('orderId') orderId: string) {
    return this.delivery.requestDeliveryOtp(agentId, orderId);
  }

  @Post('order/:orderId/confirm')
  @Roles(Role.AGENT)
  confirm(
    @CurrentUser('userId') agentId: string,
    @Param('orderId') orderId: string,
    @Body() dto: ConfirmDeliveryDto,
  ) {
    return this.delivery.confirmDelivery(agentId, orderId, dto.code);
  }
}
