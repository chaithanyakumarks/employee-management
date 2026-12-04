import {
    ConflictException,
    HttpException,
    InternalServerErrorException,
} from '@nestjs/common'
import { EmployeeLoggerService } from '../../employee-logger/employee-logger.service.js'
import { isUniqueViolation } from '../database/is-unique-violation.js'

type ServiceErrorOptions = {
    logger: EmployeeLoggerService
    logMessage: string
    fallbackMessage: string
    uniqueViolationMessage?: string
}

export async function withServiceError<T>(
    action: () => Promise<T>,
    options: ServiceErrorOptions,
): Promise<T> {
    try {
        return await action()
    } catch (error) {
        options.logger.logErrorStack(options.logMessage, error)
        if (error instanceof HttpException) {
            throw error
        }
        if (options.uniqueViolationMessage && isUniqueViolation(error)) {
            throw new ConflictException(options.uniqueViolationMessage)
        }
        throw new InternalServerErrorException(options.fallbackMessage)
    }
}
