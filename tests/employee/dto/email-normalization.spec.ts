import 'reflect-metadata'
import { plainToInstance } from 'class-transformer'
import { validate } from 'class-validator'
import { describe, expect, it } from 'vitest'
import { CreateEmployeeDto } from '../../../src/employee/dto/create.employee.dto.js'
import { LoginDto } from '../../../src/employee/dto/login.dto.js'
import { UpdateEmployeeDto } from '../../../src/employee/dto/update.employee.dto.js'

describe('email normalization in DTOs', () => {
    it.each([
        ['CreateEmployeeDto', CreateEmployeeDto],
        ['LoginDto', LoginDto],
        ['UpdateEmployeeDto', UpdateEmployeeDto],
    ] as const)('trims and lowercases the email in %s', async (_, dto) => {
        const instance = plainToInstance(dto, { email: '  Ada@Example.COM ' })

        expect(instance.email).toBe('ada@example.com')
        const errors = await validate(instance, { skipMissingProperties: true })
        expect(errors.find((error) => error.property === 'email')).toBeUndefined()
    })
})
