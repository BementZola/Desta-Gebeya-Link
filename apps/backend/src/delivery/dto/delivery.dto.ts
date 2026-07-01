import { IsNumber, IsString, Max, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignAgentDto {
  @ApiProperty()
  @IsString()
  agentId!: string;
}

export class LocationDto {
  @ApiProperty({ example: 9.0108 })
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude!: number;

  @ApiProperty({ example: 38.7613 })
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude!: number;
}

export class ConfirmDeliveryDto {
  @ApiProperty({ example: '123456' })
  @IsString()
  code!: string;
}
