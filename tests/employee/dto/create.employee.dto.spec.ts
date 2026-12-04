import 'reflect-metadata'
import { plainToInstance } from 'class-transformer'
import { validate } from 'class-validator'
import { describe, expect, it } from 'vitest'
import { CreateEmployeeDto } from '../../../src/employee/dto/create.employee.dto.js'
import { UpdateEmployeeDto } from '../../../src/employee/dto/update.employee.dto.js'
import { EmployeeStatus } from '../../../src/employee/entities/employee-status.enum.js'

const createBody = {
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    department: 'Engineering',
    employmentStatus: EmployeeStatus.PERMANENT,
    employeeId: 'EMP001',
    joiningDate: '2024-06-01',
    password: 'password1',
}

const properties = async (dto: new () => object, value: object) => {
    const errors = await validate(plainToInstance(dto, value))
    return errors.map((error) => error.property)
}

describe('CreateEmployeeDto required text', () => {
    it('rejects an empty name and department', async () => {
        await expect(
            properties(CreateEmployeeDto, { ...createBody, name: '', department: '' }),
        ).resolves.toEqual(expect.arrayContaining(['name', 'department']))
    })

    it('accepts a name and department', async () => {
        await expect(properties(CreateEmployeeDto, createBody)).resolves.toEqual([])
    })
})

describe('UpdateEmployeeDto required text', () => {
    it('rejects an empty name or department when that field is sent', async () => {
        await expect(properties(UpdateEmployeeDto, { name: '' })).resolves.toContain('name')
        await expect(properties(UpdateEmployeeDto, { department: '' })).resolves.toContain(
            'department',
        )
    })

    it('allows a request that omits name and department', async () => {
        await expect(properties(UpdateEmployeeDto, { email: 'ada@example.com' })).resolves.toEqual(
            [],
        )
    })
})
