import { Injectable, NotFoundException, UnauthorizedException, InternalServerErrorException, HttpException } from '@nestjs/common'
import { EmployeeLoggerService } from '../employee-logger/employee-logger.service.js'
import { normalizeEmail } from '../common/transforms/normalize-email.js'
import { Employee } from '../employee/entities/employee.entity.js'
import { Repository } from 'typeorm'
import { InjectRepository } from '@nestjs/typeorm'
import { LoginDto } from './dto/login.dto.js'
import { JwtService } from '@nestjs/jwt'
import * as bcrypt from 'bcrypt'
import { ConfigService } from '@nestjs/config'

@Injectable()
export class AuthService {

    constructor(
        @InjectRepository(Employee)
        private employeeRepository: Repository<Employee>,
        private readonly logger: EmployeeLoggerService,
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService
    ) {}


    async loginEmployee(
        loginEmployeeDto: LoginDto
    ) {
        this.logger.log('Logging in employee')
        const { password } = loginEmployeeDto
        const employee = await this.employeeRepository.findOne({ where: {
            email: normalizeEmail(loginEmployeeDto.email)
        }})
        if (!employee) {
            throw new UnauthorizedException('Invalid email or password')
        }

        const isPasswordValid = await bcrypt.compare(password, employee.password)
        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid email or password')
        }

        const payload = {
            email: employee.email,
            id: employee.id,
            role: employee.role
        }
        try {

            const token = await this.jwtService.sign(payload)
            this.logger.log(`Token has been generated for employee: ${employee.employeeId}`)

            return {
                message: 'Login successful',
                accessToken: token,
                tokenType: 'Bearer',
                expiresIn: this.configService.getOrThrow<string>('TOKEN_EXPIRES_IN'),
                user: {
                    employeeId: employee.employeeId,
                    email: employee.email,
                }
            }
        } catch (error) {
            this.logger.logErrorStack(
                `Error occurred while logging in the employee`, error
            )
            if (error instanceof HttpException) {
                throw error;
            }
            throw new InternalServerErrorException(
                'Failed to login the employee'
            )
        }
    }


    async fetchProfile(
        email?: string
    ) {
        this.logger.log('Fetching employee profile')
        if (!email) {
            throw new UnauthorizedException('User email not found');
        }

        try {
            const employee = await this.employeeRepository.findOne({
                select: {
                    employeeId: true,
                    name: true,
                    email: true,
                    department: true,
                    employmentStatus: true,
                    joiningDate: true
                },
                where: {
                    email
                }
            })
            if (!employee) {
                throw new NotFoundException('Employee profile is not found!')
            }
            return {
                employee
            }
        } catch (error) {
            this.logger.logErrorStack(
                `Error occurred while fetching the employee profile`, error
            )
            if (error instanceof HttpException) {
                throw error;
            }
            throw new InternalServerErrorException(
                `Failed to fetch the employee profile`
            )
        }
    }
}
