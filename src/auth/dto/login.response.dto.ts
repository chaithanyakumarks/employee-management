import { ApiProperty } from '@nestjs/swagger';
import { ApiEnvelopeDto } from '../../common/dto/api-envelope.dto.js';

export class LoginUserDto {
  @ApiProperty({ example: 'ADMIN_001' })
  employeeId: string;

  @ApiProperty({ example: 'admin@example.com' })
  email: string;
}

export class LoginDataDto {
  @ApiProperty({ example: 'Login successful' })
  message: string;

  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.example' })
  accessToken: string;

  @ApiProperty({ example: 'Bearer' })
  tokenType: string;

  @ApiProperty({ example: '15m' })
  expiresIn: string;

  @ApiProperty({ type: LoginUserDto })
  user: LoginUserDto;
}

export class LoginResponseDto extends ApiEnvelopeDto {
  @ApiProperty({ type: LoginDataDto })
  data: LoginDataDto;
}
