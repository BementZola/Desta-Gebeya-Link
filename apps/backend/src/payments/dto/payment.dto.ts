import { IsString, Length, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class PayDto {
  @ApiProperty()
  @IsString()
  orderId!: string;

  @ApiProperty({ example: '0911223344' })
  @IsString()
  @Matches(/^0\d{9}$/, { message: 'Phone must be a valid 10-digit Ethiopian number' })
  phone!: string;

  @ApiProperty({ example: '1234', description: 'Mock Telebirr PIN (4-6 digits)' })
  @IsString()
  @Length(4, 6)
  pin!: string;
}
