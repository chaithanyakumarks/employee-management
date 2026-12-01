import { ApiProperty } from '@nestjs/swagger';

export class ApiEnvelopeDto {
  @ApiProperty({ example: 200 })
  statusCode: number;

  @ApiProperty({ example: 'Success' })
  message: string;
}
