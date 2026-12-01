import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { EmployeeModule } from './employee/employee.module.js'
import { dataSourceOptions } from './db.config.js'
import { TypeOrmModule } from '@nestjs/typeorm'
import { AuthModule } from './auth/auth.module.js'

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRoot(dataSourceOptions),
    // Must stay before EmployeeModule; see AuthController.
    AuthModule,
    EmployeeModule
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
