import 'reflect-metadata'
import { GUARDS_METADATA } from '@nestjs/common/constants.js'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthController } from '../../src/auth/auth.controller.js'
import { AuthService } from '../../src/auth/auth.service.js'
import { ROLES_KEY } from '../../src/auth/decorators/roles.decorator.js'

describe('AuthController access', () => {
    const handler = (name: keyof AuthController) =>
        Object.getOwnPropertyDescriptor(AuthController.prototype, name)?.value

    const guardsOf = (name: keyof AuthController) =>
        Reflect.getMetadata(GUARDS_METADATA, handler(name)) ?? []

    const rolesOf = (name: keyof AuthController) =>
        Reflect.getMetadata(ROLES_KEY, handler(name)) ?? []

    it('leaves login public', () => {
        expect(guardsOf('loginEmployee')).toEqual([])
        expect(rolesOf('loginEmployee')).toEqual([])
    })
})

describe('AuthController', () => {
    const authService = {
        loginEmployee: vi.fn(),
    }
    const controller = new AuthController(authService as unknown as AuthService)

    beforeEach(() => {
        vi.clearAllMocks()
    })

    it('delegates login to the service', async () => {
        const credentials = { email: 'ada@example.com', password: 'password1' }
        authService.loginEmployee.mockResolvedValue({ message: 'Login successful' })

        await expect(controller.loginEmployee(credentials)).resolves.toEqual({
            message: 'Login successful',
        })
        expect(authService.loginEmployee).toHaveBeenCalledWith(credentials)
    })
})
