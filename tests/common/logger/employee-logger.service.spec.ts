import { afterEach, describe, expect, it, vi } from 'vitest'
import { EmployeeLoggerService } from '../../../src/common/logger/employee-logger.service.js'

describe('EmployeeLoggerService', () => {
    const logger = new EmployeeLoggerService()

    afterEach(() => {
        vi.restoreAllMocks()
    })

    it('writes ordinary messages to stdout', () => {
        const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {})

        logger.log('Creating new employee')

        expect(logSpy).toHaveBeenCalledWith('[EmployeeLogger] Creating new employee')
    })

    it('writes a failure and its stack to stderr once', () => {
        const error = new Error('db down')
        const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
        const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {})

        logger.logErrorStack('Error occurred while updating the employee', error)

        expect(errorSpy).toHaveBeenCalledTimes(1)
        expect(errorSpy).toHaveBeenCalledWith(
            '[EmployeeLogger] Error occurred while updating the employee',
            error.stack,
        )
        expect(logSpy).not.toHaveBeenCalled()
    })
})
