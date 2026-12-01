import { TypeOrmModuleOptions } from "@nestjs/typeorm"
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import { DataSource, DataSourceOptions } from 'typeorm'

try {
    process.loadEnvFile()
} catch {
    // No .env file; fall back to the process environment.
}

const currentDir = dirname(fileURLToPath(import.meta.url))

export const dataSourceOptions: DataSourceOptions = {
    url: process.env.DB_URL || 'postgresql://postgres:postgres@localhost:5432/employee_directory',
    type: process.env.DB_TYPE as 'postgres' || 'postgres',
    entities: [
        join(currentDir, '/**/*.entity{.ts,.js}')
    ],
    migrations: [
        join(currentDir, 'migrations/*.{ts,js}')
    ],
    synchronize: process.env.DB_SYNCHRONIZE === 'true',
    migrationsRun: false
}

const dataSource = new DataSource(dataSourceOptions)
export default dataSource