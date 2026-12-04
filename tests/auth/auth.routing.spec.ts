import 'reflect-metadata'
import { INestApplication, Type } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { JwtService } from '@nestjs/jwt'
import { Test } from '@nestjs/testing'
import { getRepositoryToken } from '@nestjs/typeorm'
import request from 'supertest'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { AuthModule } from '../../src/auth/auth.module.js'
import { UserRole } from '../../src/common/enums/user-role.enum.js'
import { EmployeeModule } from '../../src/employee/employee.module.js'
import { Employee } from '../../src/employee/entities/employee.entity.js'

const profile = {
    employeeId: 'EMP001',
    name: 'Test',
    email: 'test@example.com',
}

async function createApp(modules: Type[]): Promise<INestApplication> {
    const moduleRef = await Test.createTestingModule({
        imports: [
            ConfigModule.forRoot({
                isGlobal: true,
                ignoreEnvFile: true,
                load: [() => ({ JWT_SECRET: 'test-secret', TOKEN_EXPIRES_IN: '15m' })],
            }),
            ...modules,
        ],
    })
        .overrideProvider(getRepositoryToken(Employee))
        .useValue({ findOne: vi.fn().mockResolvedValue(profile) })
        .compile()

    const app = moduleRef.createNestApplication()
    await app.init()
    return app
}

describe.each([
    ['EmployeeModule is registered first', [EmployeeModule, AuthModule]],
    ['AuthModule is registered first', [AuthModule, EmployeeModule]],
])('GET /employee/profile when %s', (_order, modules) => {
    let app: INestApplication

    beforeAll(async () => {
        app = await createApp(modules)
    })

    afterAll(async () => {
        await app.close()
    })

    it('reaches the profile handler instead of the admin-only /employee/:id', async () => {
        const token = app.get(JwtService).sign({
            id: 4,
            email: profile.email,
            role: UserRole.EMPLOYEE,
        })

        const response = await request(app.getHttpServer())
            .get('/employee/profile')
            .set('Authorization', `Bearer ${token}`)

        expect(response.status).toBe(200)
        expect(response.body).toEqual({ employee: profile })
    })
})
