import { NotFoundException, UnauthorizedException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { JwtService } from '@nestjs/jwt'
import { Repository } from 'typeorm'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import * as bcrypt from 'bcrypt'
import { AuthService } from '../../src/auth/auth.service.js'
import { UserRole } from '../../src/common/enums/user-role.enum.js'
import { EmployeeLoggerService } from '../../src/common/logger/employee-logger.service.js'
import { EmployeeStatus } from '../../src/employee/entities/employee-status.enum.js'
import { Employee } from '../../src/employee/entities/employee.entity.js'
import {
    employeeWithPasswordSelect,
    toPublicEmployee,
} from '../../src/employee/public-employee.js'

vi.mock('bcrypt', () => ({
    hash: vi.fn(),
    compare: vi.fn(),
}))

const employee = {
    id: 4,
    employeeId: 'EMP001',
    name: 'Test',
    email: 'test@example.com',
    department: 'Engineering',
    employmentStatus: EmployeeStatus.PERMANENT,
    role: UserRole.EMPLOYEE,
    joiningDate: new Date('2024-06-01T00:00:00.000Z'),
    password: 'stored-hash',
}

describe('AuthService', () => {
    const employeeRepository = {
        findOne: vi.fn(),
    }
    const logger = { log: vi.fn(), logErrorStack: vi.fn() }
    const jwtService = { sign: vi.fn() }
    const configService = { getOrThrow: vi.fn(() => '15m') }

    const authService = new AuthService(
        employeeRepository as unknown as Repository<Employee>,
        logger as unknown as EmployeeLoggerService,
        jwtService as unknown as JwtService,
        configService as unknown as ConfigService,
    )

    beforeEach(() => {
        vi.clearAllMocks()
    })

    describe('loginEmployee', () => {
        const credentials = {
            email: 'ada@example.com',
            password: 'password1',
        }

        it('returns a bearer token and does not return the password', async () => {
            employeeRepository.findOne.mockResolvedValue(employee)
            vi.mocked(bcrypt.compare).mockResolvedValue(true as never)
            jwtService.sign.mockReturnValue('signed-token')

            const result = await authService.loginEmployee(credentials)

            expect(jwtService.sign).toHaveBeenCalledWith({
                email: 'test@example.com',
                id: 4,
                role: UserRole.EMPLOYEE,
            })
            expect(result).toEqual({
                message: 'Login successful',
                accessToken: 'signed-token',
                tokenType: 'Bearer',
                expiresIn: '15m',
                user: {
                    employeeId: 'EMP001',
                    email: 'test@example.com',
                },
            })
            const logged = logger.log.mock.calls.flat().join(' ')
            expect(logged).not.toContain(credentials.email)
            expect(logged).not.toContain(employee.email)
        })

        it('looks up the email in lowercase', async () => {
            employeeRepository.findOne.mockResolvedValue(employee)
            vi.mocked(bcrypt.compare).mockResolvedValue(true as never)
            jwtService.sign.mockReturnValue('signed-token')

            await authService.loginEmployee({ ...credentials, email: 'Test@Example.com' })

            expect(employeeRepository.findOne).toHaveBeenCalledWith({
                select: employeeWithPasswordSelect,
                where: { email: 'test@example.com' },
            })
        })

        it('rejects an unknown email', async () => {
            employeeRepository.findOne.mockResolvedValue(null)

            await expect(authService.loginEmployee(credentials)).rejects.toThrow(
                UnauthorizedException,
            )
            expect(jwtService.sign).not.toHaveBeenCalled()
        })

        it('rejects a wrong password', async () => {
            employeeRepository.findOne.mockResolvedValue(employee)
            vi.mocked(bcrypt.compare).mockResolvedValue(false as never)

            await expect(authService.loginEmployee(credentials)).rejects.toThrow(
                UnauthorizedException,
            )
            expect(jwtService.sign).not.toHaveBeenCalled()
        })
    })

    describe('fetchProfile', () => {
        it('returns the profile for the signed-in email', async () => {
            employeeRepository.findOne.mockResolvedValue(employee)

            await expect(authService.fetchProfile('ada@example.com')).resolves.toEqual({
                employee: toPublicEmployee(employee),
            })
            expect(employeeRepository.findOne).toHaveBeenCalledWith({
                where: { email: 'ada@example.com' },
            })
        })

        it('fails when the request has no email', async () => {
            await expect(authService.fetchProfile()).rejects.toThrow(
                UnauthorizedException,
            )
        })

        it('throws not found when the profile is missing', async () => {
            employeeRepository.findOne.mockResolvedValue(null)

            await expect(authService.fetchProfile('missing@example.com')).rejects.toBeInstanceOf(
                NotFoundException,
            )
        })
    })
})
