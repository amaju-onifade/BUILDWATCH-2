import { vi } from 'vitest'

// Global test setup
process.env.JWT_SECRET = 'test_secret_key_12345678901234567890123456789012'
process.env.DATABASE_URL = 'postgresql://user:pass@localhost:5432/db'

// We mock the database module globally to prevent real Prisma instantiation
vi.mock('@/lib/db', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    project: {
      findFirst: vi.fn(),
      create: vi.fn(),
    },
    inviteToken: {
      create: vi.fn(),
      updateMany: vi.fn(),
    },
    $transaction: vi.fn((cb) => cb({
      user: { findUnique: vi.fn(), findFirst: vi.fn(), create: vi.fn(), update: vi.fn() },
      project: { findFirst: vi.fn(), create: vi.fn() },
      inviteToken: { create: vi.fn(), updateMany: vi.fn() },
    }))
  },
}))

// Mock next/headers for cookie support in tests
vi.mock('next/headers', () => ({
  cookies: vi.fn().mockImplementation(() => ({
    get: vi.fn(),
    set: vi.fn(),
    delete: vi.fn(),
  })),
}))
