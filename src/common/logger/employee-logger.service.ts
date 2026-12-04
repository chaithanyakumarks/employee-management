import { Injectable } from '@nestjs/common'

@Injectable()
export class EmployeeLoggerService {

    log(message: string): void {
        console.log(`[EmployeeLogger] ${message}`)
    }

    logErrorStack(message: string, error: unknown): void {
        if (error instanceof Error) {
            console.log(`[EmployeeLogger] ${message}`, error.stack)
        } else {
            console.log(`[EmployeeLogger] ${message}`, error)
        }
    }
}
