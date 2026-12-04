import {
    ConflictException,
    InternalServerErrorException,
    NotFoundException,
} from '@nestjs/common'
import { QueryFailedError } from 'typeorm'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { EmployeeLoggerService } from '../../../src/employee-logger/employee-logger.service.js'
import { withServiceError } from '../../../src/common/errors/with-service-error.js'

const uniqueViolation = () =>
    new QueryFailedError('INSERT', [], Object.assign(new Error('duplicate key'), { code: '23505' }))

describe('withServiceError', () => {
    const logger = { log: vi.fn(), logErrorStack: vi.fn() }

    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('returns the action result', async () => {
        await expect(
            withServiceError(async () => 'ok', {
                logger: logger as unknown as EmployeeLoggerService,
                logMessage: 'failed',
                fallbackMessage: 'Failed to do the thing',
            }),
        ).resolves.toBe('ok')

        expect(logger.logErrorStack).not.toHaveBeenCalled()
    })

    it('rethrows an HttpException after logging it once', async () => {
        const error = new NotFoundException('missing')

        await expect(
            withServiceError(async () => {
                throw error
            }, {
                logger: logger as unknown as EmployeeLoggerService,
                logMessage: 'Error occurred while fetching',
                fallbackMessage: 'Failed to fetch',
            }),
        ).rejects.toBe(error)

        expect(logger.logErrorStack).toHaveBeenCalledTimes(1)
        expect(logger.logErrorStack).toHaveBeenCalledWith(
            'Error occurred while fetching',
            error,
        )
    })

    it('maps a unique violation to a conflict when a message is set', async () => {
        const error = uniqueViolation()

        await expect(
            withServiceError(async () => {
                throw error
            }, {
                logger: logger as unknown as EmployeeLoggerService,
                logMessage: 'Error occurred while creating',
                fallbackMessage: 'Failed to create',
                uniqueViolationMessage: 'Employee with this email or ID already exists',
            }),
        ).rejects.toBeInstanceOf(ConflictException)

        expect(logger.logErrorStack).toHaveBeenCalledTimes(1)
    })

    it('wraps any other error as an internal server error', async () => {
        const error = new Error('db down')

        await expect(
            withServiceError(async () => {
                throw error
            }, {
                logger: logger as unknown as EmployeeLoggerService,
                logMessage: 'Error occurred while fetching',
                fallbackMessage: 'Failed to fetch employee',
            }),
        ).rejects.toThrow(new InternalServerErrorException('Failed to fetch employee'))

        expect(logger.logErrorStack).toHaveBeenCalledTimes(1)
        expect(logger.logErrorStack).toHaveBeenCalledWith(
            'Error occurred while fetching',
            error,
        )
    })
})
