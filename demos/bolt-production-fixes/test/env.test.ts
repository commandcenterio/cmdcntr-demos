import { describe, it, expect, afterEach } from 'vitest'
import { requireEnv } from '../src/env'

const KEY = 'STRIPE_SECRET_KEY'

afterEach(() => {
  delete process.env[KEY]
})

describe('requireEnv (Bolt problem 1: env only in the preview)', () => {
  it('throws loudly, naming the key, when it is missing', () => {
    delete process.env[KEY]
    expect(() => requireEnv(KEY)).toThrow('Missing required env var: STRIPE_SECRET_KEY')
  })

  it('returns the value when it is present', () => {
    process.env[KEY] = 'sk_test_123'
    expect(requireEnv(KEY)).toBe('sk_test_123')
  })
})
