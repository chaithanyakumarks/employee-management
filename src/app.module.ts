import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { EmployeeModule } from './employee/employee.module.js'
import { dataSourceOptions } from './db.config.js'
import { TypeOrmModule } from '@nestjs/typeorm'
import { AuthModule } from './auth/auth.module.js'

@Module({
  imports: [
    // db.config.ts loads .env once, including for the TypeORM CLI.
    ConfigModule.forRoot({
      isGlobal: true,
      ignoreEnvFile: true,
    }),
    TypeOrmModule.forRoot(dataSourceOptions),
    AuthModule,
    EmployeeModule
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
