import { Transform } from 'class-transformer'

export function normalizeEmail(email: string): string {
    return email.trim().toLowerCase()
}

export function NormalizeEmail(): PropertyDecorator {
    return Transform(({ value }) =>
        typeof value === 'string' ? normalizeEmail(value) : value,
    )
}
