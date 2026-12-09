import { BadgeGenerationError } from './errors.js'
import type { BadgeErrorContext } from './types.js'

export function invalidInput(message: string, context?: BadgeErrorContext): never {
  throw new BadgeGenerationError('INVALID_INPUT', message, context)
}

// Names a value's type the way zod 4 did, so messages for JavaScript callers
// that pass a non-string stay the same.
export function describeType(value: unknown): string {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? 'number' : String(value)
  }
  if (typeof value !== 'object') {
    return typeof value
  }
  if (value === null) {
    return 'null'
  }
  if (Array.isArray(value)) {
    return 'array'
  }
  const prototype: unknown = Object.getPrototypeOf(value)
  if (prototype !== Object.prototype && 'constructor' in value && value.constructor) {
    return (value.constructor as { name: string }).name
  }
  return 'object'
}

export function expectString(value: unknown, context?: BadgeErrorContext): string {
  if (typeof value !== 'string') {
    invalidInput(`Invalid input: expected string, received ${describeType(value)}`, context)
  }
  return value
}
