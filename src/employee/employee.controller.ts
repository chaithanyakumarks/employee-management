import {
  Controller,
  Get,
  Put,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Query,
  Request,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { EmployeeService } from './employee.service.js';
import { CreateEmployeeDto } from './dto/create.employee.dto.js';
import { UpdateEmployeeDto } from './dto/update.employee.dto.js';
import { EmployeeQueryDto } from './dto/employee.query.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { AuthenticatedUser } from './interface/authenticated-user.interface.js';
import type { Request as ExpressRequest } from 'express';
import { Roles } from '../common/decorators/roles.decorator.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { UserRole } from '../common/enums/user-role.enum.js';
import {
  ConflictErrorResponseDto,
  ForbiddenErrorResponseDto,
  NotFoundErrorResponseDto,
  UnauthorizedErrorResponseDto,
  ValidationErrorResponseDto,
} from '../common/dto/http-error.response.dto.js';
import {
  CreateEmployeeResponseDto,
  EmployeeListResponseDto,
  EmployeeResponseDto,
  LoginResponseDto,
  MessageResponseDto,
  UpdateEmployeeResponseDto,
} from './dto/employee.response.dto.js';
import { EmployeeAuthService } from '../employee-auth/employee-auth.service.js';


@Controller('employee')
export class EmployeeController {
  constructor(
    private readonly employeeService: EmployeeService,
    private readonly employeeAuthService: EmployeeAuthService
  ) {}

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
    return this.employeeAuthService.loginEmployee(loginEmployeeDto);
  }

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiTags('Employees')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'List employees',
    description:
      'Any signed-in user. Supports search, department, sorting, and pagination. Passwords are omitted.',
  })
  @ApiOkResponse({
    description: 'A page of employees.',
    type: EmployeeListResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'A query parameter failed validation.',
    type: ValidationErrorResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid access token.',
    type: UnauthorizedErrorResponseDto,
  })
  getEmployeeList(@Query() query: EmployeeQueryDto) {
    return this.employeeService.getEmployeeList(query);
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
    return this.employeeAuthService.fetchProfile(email);
  }

  @Post('create')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiTags('Employees')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Create an employee',
    description:
      'Admin only. The new employee receives the EMPLOYEE role. The password is stored as a bcrypt hash and is not returned.',
  })
  @ApiOkResponse({
    description: 'The created employee.',
    type: CreateEmployeeResponseDto,
  })
  @ApiConflictResponse({
    description: 'The email or employee id already exists.',
    type: ConflictErrorResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'The request body failed validation.',
    type: ValidationErrorResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid access token.',
    type: UnauthorizedErrorResponseDto,
  })
  @ApiForbiddenResponse({
    description: 'The signed-in user is not an admin.',
    type: ForbiddenErrorResponseDto,
  })
  createEmployee(@Body() createEmployeeDto: CreateEmployeeDto) {
    return this.employeeAuthService.createEmployee(createEmployeeDto);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiTags('Employees')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Get an employee',
    description:
      'Admin only. Looks up the business employee id, not the numeric primary key.',
  })
  @ApiParam({
    name: 'id',
    description: 'Employee id.',
    example: 'EMP001',
  })
  @ApiOkResponse({
    description: 'The employee.',
    type: EmployeeResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid access token.',
    type: UnauthorizedErrorResponseDto,
  })
  @ApiForbiddenResponse({
    description: 'The signed-in user is not an admin.',
    type: ForbiddenErrorResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'No employee has that id.',
    type: NotFoundErrorResponseDto,
  })
  fetchEmployeeById(@Param('id') id: string) {
    return this.employeeService.fetchEmployeeById(id);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @ApiTags('Employees')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Update an employee',
    description:
      'Admin only. Applies any of name, email, department, employment status, employeeId, joiningDate, and password that are sent. A new password is stored as a bcrypt hash. Email is stored in lowercase.',
  })
  @ApiParam({
    name: 'id',
    description: 'Employee id.',
    example: 'EMP001',
  })
  @ApiOkResponse({
    description: 'The updated employee.',
    type: UpdateEmployeeResponseDto,
  })
  @ApiBadRequestResponse({
    description:
      'The request body failed validation or did not include a field that can be updated.',
    type: ValidationErrorResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid access token.',
    type: UnauthorizedErrorResponseDto,
  })
  @ApiForbiddenResponse({
    description: 'The signed-in user is not an admin.',
    type: ForbiddenErrorResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'No employee has that id.',
    type: NotFoundErrorResponseDto,
  })
  @ApiConflictResponse({
    description: 'The new email or employee id belongs to another employee.',
    type: ConflictErrorResponseDto,
  })
  updateEmployeeById(
    @Param('id') id: string,
    @Body() updateEmployeeDto: UpdateEmployeeDto,
  ) {
    return this.employeeService.updateEmployeeById(id, updateEmployeeDto);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiTags('Employees')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Delete an employee',
    description: 'Admin only.',
  })
  @ApiParam({
    name: 'id',
    description: 'Employee id.',
    example: 'EMP001',
  })
  @ApiOkResponse({
    description: 'A confirmation message.',
    type: MessageResponseDto,
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid access token.',
    type: UnauthorizedErrorResponseDto,
  })
  @ApiForbiddenResponse({
    description: 'The signed-in user is not an admin.',
    type: ForbiddenErrorResponseDto,
  })
  @ApiNotFoundResponse({
    description: 'No employee has that id.',
    type: NotFoundErrorResponseDto,
  })
  removeEmployee(@Param('id') id: string) {
    return this.employeeService.removeEmployee(id);
  }
}
