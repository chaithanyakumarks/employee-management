import { Body, Controller, Get, Post, Request, UseGuards } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Request as ExpressRequest } from 'express';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login.dto.js';
import { LoginResponseDto } from './dto/login.response.dto.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { RolesGuard } from './guards/roles.guard.js';
import { AuthenticatedUser } from './interfaces/authenticated-user.interface.js';
import {
  NotFoundErrorResponseDto,
  UnauthorizedErrorResponseDto,
  ValidationErrorResponseDto,
} from '../common/dto/http-error.response.dto.js';
import { EmployeeResponseDto } from '../employee/dto/employee.response.dto.js';

// Shares the /employee prefix with EmployeeController. AuthModule must be
// imported before EmployeeModule so GET /employee/profile is registered ahead
// of GET /employee/:id.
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

  @Get('profile')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiTags('Employees')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Get the signed-in profile',
    description:
      'Any signed-in user. The employee is looked up by the email in the access token.',
  })
  @ApiOkResponse({
    description: 'The signed-in employee.',
    type: EmployeeResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid access token.',
    type: UnauthorizedErrorResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'The profile for the signed-in email no longer exists.',
    type: NotFoundErrorResponseDto,
  })
  fetchProfile(@Request() req: ExpressRequest) {
    const { email } = req.user as AuthenticatedUser;
    return this.authService.fetchProfile(email);
  }
}
