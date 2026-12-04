import { FindOptionsSelect } from 'typeorm'
import { Employee } from './entities/employee.entity.js'
import { EmployeeStatus } from './entities/employee-status.enum.js'

export type PublicEmployee = {
    employeeId: string
    name: string
    email: string
    department: string
    employmentStatus: EmployeeStatus
    joiningDate: Date
}

export const publicEmployeeSelect: FindOptionsSelect<Employee> = {
    employeeId: true,
    name: true,
    email: true,
    department: true,
    employmentStatus: true,
    joiningDate: true,
}

// password is select: false on the entity, so login and update must ask for it.
// Otherwise compare gets an empty hash, and save can clear the stored one.
export const employeeWithPasswordSelect: FindOptionsSelect<Employee> = {
    id: true,
    role: true,
    password: true,
    ...publicEmployeeSelect,
}

export function toPublicEmployee(employee: Pick<Employee, keyof PublicEmployee>): PublicEmployee {
    return {
        employeeId: employee.employeeId,
        name: employee.name,
        email: employee.email,
        department: employee.department,
        employmentStatus: employee.employmentStatus,
        joiningDate: employee.joiningDate,
    }
}
