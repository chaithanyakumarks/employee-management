import { ConfigService } from '@nestjs/config'

export const DEFAULT_BCRYPT_SALT_ROUNDS = 12

export function bcryptSaltRounds(configService: ConfigService): number {
    const configured = configService.get<string | number>('BCRYPT_SALT_ROUNDS')
    if (configured === undefined || configured === null || configured === '') {
        return DEFAULT_BCRYPT_SALT_ROUNDS
    }

    const rounds = Number(configured)
    if (!Number.isInteger(rounds) || rounds < 4 || rounds > 31) {
        throw new Error('BCRYPT_SALT_ROUNDS must be an integer from 4 to 31')
    }
    return rounds
}
