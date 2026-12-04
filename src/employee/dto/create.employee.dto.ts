import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsDateString,
  MinLength,
  MaxLength,
} from 'class-validator';
import { EmployeeStatus } from '../entities/employee-status.enum.js';
import { NormalizeEmail } from '../../common/transforms/normalize-email.js';

export class CreateEmployeeDto {
  @ApiProperty({ example: 'Ada Lovelace', maxLength: 100 })
  @IsNotEmpty()
  @IsString()
  @MaxLength(100)
  name: string;

  @ApiProperty({ example: 'ada@example.com' })
  @NormalizeEmail()
  @IsEmail()
  @IsNotEmpty()
  @MaxLength(100)
  email: string;

  @ApiProperty({ example: 'Engineering', maxLength: 20 })
  @IsNotEmpty()
  @IsString()
  @MaxLength(20)
  department: string;

  @ApiProperty({
    enum: EmployeeStatus,
    enumName: 'EmployeeStatus',
    example: EmployeeStatus.PERMANENT,
  })
  @IsEnum(EmployeeStatus)
  employmentStatus: EmployeeStatus;

  @ApiProperty({ example: 'EMP001', maxLength: 20 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(15)
  @MinLength(5)
  employeeId: string;

  @ApiProperty({
    example: '2024-06-01',
    description: 'ISO 8601 date.',
  })
  @IsNotEmpty()
  @IsDateString()
  joiningDate: string;

  @ApiProperty({ example: 'password1', format: 'password' })
  @IsNotEmpty()
  @IsString()
  @MinLength(8)
  password: string;
}
