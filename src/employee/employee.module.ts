import { Module } from '@nestjs/common';
import { EmployeeController } from './employee.controller.js';
import { EmployeeService } from './employee.service.js';
import { EmployeeLoggerService } from '../employee-logger/employee-logger.service.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Employee } from './entities/employee.entity.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
    imports:[
        TypeOrmModule.forFeature([Employee]),
        AuthModule,
    ],
    controllers: [
        EmployeeController
    ],
    providers: [
        EmployeeService,
        EmployeeLoggerService,
    ]
})
export class EmployeeModule {}
