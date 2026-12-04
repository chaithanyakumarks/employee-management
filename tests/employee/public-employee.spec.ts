import { describe, expect, it } from 'vitest'
import { UserRole } from '../../src/common/enums/user-role.enum.js'
import { EmployeeStatus } from '../../src/employee/entities/employee-status.enum.js'
import { Employee } from '../../src/employee/entities/employee.entity.js'
import { publicEmployeeSelect, toPublicEmployee } from '../../src/employee/public-employee.js'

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
} as Employee

describe('public employee shape', () => {
    it('selects and returns only the public fields', () => {
        expect(publicEmployeeSelect).toEqual({
            employeeId: true,
            name: true,
            email: true,
            department: true,
            employmentStatus: true,
            joiningDate: true,
        })
        expect(toPublicEmployee(employee)).toEqual({
            employeeId: 'EMP001',
            name: 'Test',
            email: 'test@example.com',
            department: 'Engineering',
            employmentStatus: EmployeeStatus.PERMANENT,
            joiningDate: employee.joiningDate,
        })
    })
})
