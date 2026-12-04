import { Body, Controller, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { LoginResponseDto } from './dto/login.response.dto.js';
import {
  UnauthorizedErrorResponseDto,
  ValidationErrorResponseDto,
} from '../common/dto/http-error.response.dto.js';

@Controller('employee')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiTags('Authentication')
  @ApiOperation({
    summary: 'Log in',
    description:
      'Public. Returns a bearer token that expires after TOKEN_EXPIRES_IN (15 minutes by default).',
  })
  @ApiOkResponse({
    description: 'Login result.',
    type: LoginResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Email or password failed validation.',
    type: ValidationErrorResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Invalid email or password.',
    type: UnauthorizedErrorResponseDto,
  })
  loginEmployee(@Body() loginEmployeeDto: LoginDto) {
    return this.authService.loginEmployee(loginEmployeeDto);
  }
}
