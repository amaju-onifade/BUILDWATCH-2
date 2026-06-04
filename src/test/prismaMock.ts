import { vi, beforeEach } from 'vitest'
import { prisma } from '@/lib/db'

export const prismaMock = prisma as any

beforeEach(() => {
  // Clear all mocks on the prisma instance
  vi.clearAllMocks()
})
