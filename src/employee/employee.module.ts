import { Module } from '@nestjs/common';
import { EmployeeController } from './employee.controller.js';
import { EmployeeService } from './employee.service.js';
import { EmployeeLoggerService } from '../employee-logger/employee-logger.service.js';
import { EmployeeAuthService } from '../employee-auth/employee-auth.service.js'
import { TypeOrmModule } from '@nestjs/typeorm';
import { Employee } from './entities/employee.entity.js';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import type { JwtModuleOptions } from '@nestjs/jwt';
import { JwtStrategy } from './strategies/jwt.strategy.js';
import { ConfigService } from '@nestjs/config';
import { RolesGuard } from '../common/guards/roles.guard.js';

@Module({
    imports:[
        TypeOrmModule.forFeature([Employee]),
        PassportModule.register({
            defaultStrategy: 'jwt',
        }),
        JwtModule.registerAsync({
            inject: [ConfigService],
            useFactory: (configService: ConfigService): JwtModuleOptions => ({
                secret: configService.getOrThrow<string>('JWT_SECRET'),
                signOptions: {
                    expiresIn:
                        configService.get<
                            NonNullable<JwtModuleOptions['signOptions']>['expiresIn']
                        >('TOKEN_EXPIRES_IN') ?? '15m',
                },
            }),
        }),
    ],
    controllers: [
        EmployeeController
    ],
    providers: [
        EmployeeService,
        EmployeeAuthService,
        EmployeeLoggerService,
        JwtStrategy,
        RolesGuard
    ]
})
export class EmployeeModule {}
