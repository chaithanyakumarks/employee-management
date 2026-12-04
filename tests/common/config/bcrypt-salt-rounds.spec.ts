import { ConfigService } from '@nestjs/config'
import { describe, expect, it } from 'vitest'
import {
    bcryptSaltRounds,
    DEFAULT_BCRYPT_SALT_ROUNDS,
} from '../../../src/common/config/bcrypt-salt-rounds.js'

const config = (value?: string | number) =>
    ({
        get: () => value,
    }) as unknown as ConfigService

describe('bcryptSaltRounds', () => {
    it('defaults to 12 when the setting is missing', () => {
        expect(bcryptSaltRounds(config(undefined))).toBe(DEFAULT_BCRYPT_SALT_ROUNDS)
        expect(bcryptSaltRounds(config(''))).toBe(12)
    })

    it('reads an integer cost from configuration', () => {
        expect(bcryptSaltRounds(config('10'))).toBe(10)
        expect(bcryptSaltRounds(config(14))).toBe(14)
    })

    it('rejects a cost bcrypt cannot use', () => {
        expect(() => bcryptSaltRounds(config('3'))).toThrow(
            'BCRYPT_SALT_ROUNDS must be an integer from 4 to 31',
        )
        expect(() => bcryptSaltRounds(config('nope'))).toThrow(
            'BCRYPT_SALT_ROUNDS must be an integer from 4 to 31',
        )
    })
})
