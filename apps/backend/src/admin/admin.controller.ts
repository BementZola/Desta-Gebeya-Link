import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('overview')
  overview() {
    return this.admin.overview();
  }

  @Get('analytics/orders')
  orders() {
    return this.admin.orderAnalytics();
  }

  @Get('analytics/payments')
  payments() {
    return this.admin.paymentAnalytics();
  }

  @Get('analytics/deliveries')
  deliveries() {
    return this.admin.deliveryAnalytics();
  }

  @Get('analytics/suppliers')
  suppliers() {
    return this.admin.supplierAnalytics();
  }
}
