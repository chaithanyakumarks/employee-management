import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { EmployeeLoggerService } from '../employee-logger/employee-logger.service.js';
import { withServiceError } from '../common/errors/with-service-error.js';
import { normalizeEmail } from '../common/transforms/normalize-email.js';
import { CreateEmployeeDto } from './dto/create.employee.dto.js';
import { UpdateEmployeeDto } from './dto/update.employee.dto.js';
import { Employee } from './entities/employee.entity.js';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { EmployeeQueryDto } from './dto/employee.query.dto.js';
import { FindOptionsWhere, ILike } from 'typeorm';
import * as bcrypt from 'bcrypt';

@Injectable()
export class EmployeeService {

    constructor(
        @InjectRepository(Employee)
        private employeeRepository: Repository<Employee>,
        private readonly logger: EmployeeLoggerService,
    ) {}

    async createEmployee(
        createEmployeeDto: CreateEmployeeDto
    ) {
        this.logger.log('Creating new employee')
        if (!createEmployeeDto) {
            throw new BadRequestException('Request body is empty')
        }
        const email = normalizeEmail(createEmployeeDto.email)
        const duplicateEmployee = await this.employeeRepository.findOne({ where: {
            email
        }})
        if (duplicateEmployee) {
            throw new ConflictException('Employee with this email already exists')
        }
        const employeeIdExists = await this.employeeRepository.findOne({ where: {
            employeeId: createEmployeeDto.employeeId
        }})
        if (employeeIdExists) {
            throw new ConflictException('Employee with this ID already exists')
        }

        return withServiceError(async () => {
            const hashedPassword = await bcrypt.hash(
                createEmployeeDto.password,
                12,
            )

            const joiningDate = new Date(createEmployeeDto.joiningDate)
            const employeeInfo = {
                ...createEmployeeDto,
                email,
                joiningDate: joiningDate,
                password: hashedPassword
            }

            const newEmployee = this.employeeRepository.create(employeeInfo);
            let employee = await this.employeeRepository.save(newEmployee);
            return {
                employee: {
                    employeeId: employee.employeeId,
                    name: employee.name,
                    email: employee.email,
                    department: employee.department,
                    employmentStatus: employee.employmentStatus,
                    joiningDate: employee.joiningDate
                }
            }
        }, {
            logger: this.logger,
            logMessage: 'Error occurred while creating the employee',
            fallbackMessage: 'Failed to create the employee',
            uniqueViolationMessage: 'Employee with this email or ID already exists',
        })
    }

    async getEmployeeList(
        query: EmployeeQueryDto
    ) {
        this.logger.log('Fetching employee list')
        return withServiceError(async () => {
            const {
                search,
                department,
                sortBy,
                sortOrder,
                page,
                limit
            } = query;

            const currentPage = Math.max(1, Number(page) || 1);
            const pageSize = Math.min(100, Math.max(1, Number(limit) || 10));
            
            const filters: FindOptionsWhere<Employee> = {
                ...(department && { department })
            };

            const where: FindOptionsWhere<Employee>[] = search?.trim()? [
                {
                    ...filters,
                    name: ILike(`%${search.trim()}%`)
                },
                {
                    ...filters,
                    email: ILike(`%${search.trim()}%`)
                }
            ] : [filters];

            const skip = (currentPage - 1) * pageSize;
            const [employees, total] = await this.employeeRepository.findAndCount({
                skip,
                take: pageSize,
                where,
                order: {
                    [sortBy]: sortOrder
                },
            });

            const totalPages = Math.ceil(total / pageSize);
            this.logger.log(`Fetched ${employees.length} employees`);

            return {
                employees,
                pagination: {
                    total,
                    page: currentPage,
                    limit: pageSize,
                    totalPages,
                    hasNextPage: currentPage < totalPages,
                    hasPreviousPage: currentPage > 1
                }
            }
        }, {
            logger: this.logger,
            logMessage: 'Error occurred while fetching the employees',
            fallbackMessage: 'Failed to fetch employee',
        })
    }

    async fetchEmployeeById(id: string) {
        this.logger.log(`Fetching employee with ID: ${id}`)
        return withServiceError(async () => {
            const employee = await this.employeeRepository.findOne({
                where: {
                    employeeId: id
                }
            })
            if (!employee) {
                throw new NotFoundException(`Employee with id ${id} is not found!`)
            }
            return {
                employee
            }
        }, {
            logger: this.logger,
            logMessage: 'Error occurred while fetching the employee',
            fallbackMessage: 'Failed to fetch employee',
        })
    }

    async updateEmployeeById(
        id: string, 
        updateEmployeeDto: UpdateEmployeeDto
    ) {
        this.logger.log(`Updating employee with ID: ${id}`)
        if (updateEmployeeDto === undefined) {
            throw new BadRequestException('Request body is empty')
        }
        if(updateEmployeeDto.name === undefined && 
            updateEmployeeDto.email === undefined &&
            updateEmployeeDto.department === undefined && 
            updateEmployeeDto.employeeId === undefined &&
            updateEmployeeDto.password === undefined &&
            updateEmployeeDto.joiningDate === undefined &&
            updateEmployeeDto.employmentStatus === undefined) {
                throw new BadRequestException(`Nothing to update on the Employee with ID ${id}`);
        }
        return withServiceError(async () => {
            const employee = await this.employeeRepository.findOneBy({
                employeeId: id
            })
            if (employee) {
                if (updateEmployeeDto.name !== undefined) {
                    employee.name = updateEmployeeDto.name
                }
                if (updateEmployeeDto.email !== undefined) {
                    employee.email = normalizeEmail(updateEmployeeDto.email)
                }
                if (updateEmployeeDto.department !== undefined) {
                    employee.department = updateEmployeeDto.department
                }
                if (updateEmployeeDto.joiningDate !== undefined) {
                    const joiningDate = new Date(updateEmployeeDto.joiningDate)
                    employee.joiningDate = joiningDate
                }
                if (updateEmployeeDto.employeeId !== undefined) {
                    employee.employeeId = updateEmployeeDto.employeeId
                }
                if (updateEmployeeDto.password !== undefined) {
                    const hashedPassword = await bcrypt.hash(
                            updateEmployeeDto.password,
                            12
                    )
                    employee.password = hashedPassword
                }
                if (updateEmployeeDto.employmentStatus !== undefined) {
                    employee.employmentStatus = updateEmployeeDto.employmentStatus
                }
                let savedEmployee = await this.employeeRepository.save(employee)
                return {
                    employee: {
                        employeeId: savedEmployee.employeeId,
                        name: savedEmployee.name,
                        email: savedEmployee.email,
                        department: savedEmployee.department,
                        employmentStatus: savedEmployee.employmentStatus,
                        joiningDate: savedEmployee.joiningDate
                    },
                    message: "Employee has been updated successfully"
                }
            } else {
                throw new NotFoundException(`Employee with id ${id} is not found!`)
            }
        }, {
            logger: this.logger,
            logMessage: 'Error occurred while updating the employee',
            fallbackMessage: `Failed to update the employee for id ${id}`,
            uniqueViolationMessage: 'Employee with this email or ID already exists',
        })
    }

    async removeEmployee(id: string) {
        this.logger.log(`Removing employee with ID: ${id}`)
        return withServiceError(async () => {
            const employee = await this.employeeRepository.delete({ employeeId: id })
            if (employee.affected === 0) {
                throw new NotFoundException(`Employee with id ${id} is not found!`)
            }
            return {
                message: `Removed the employee with id ${id}.`
            }
        }, {
            logger: this.logger,
            logMessage: 'Error occurred while removing the employee',
            fallbackMessage: 'Failed to remove the employee from the list',
        })
    }
}