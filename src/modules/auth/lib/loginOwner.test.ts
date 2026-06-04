import { describe, it, expect, vi, beforeEach } from 'vitest'
import { loginOwner } from './loginOwner'
import { prismaMock } from '@/test/prismaMock'
import { compare } from 'bcryptjs'

// Mock bcryptjs
vi.mock('bcryptjs', () => ({
  compare: vi.fn(),
}))

describe('loginOwner', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('successfully logs in with valid credentials', async () => {
    const mockUser = {
      id: 'usr_123',
      email: 'test@example.com',
      passwordHash: 'hashed_pw',
      fullName: 'Test User',
      role: 'owner',
      deletedAt: null,
    }

    prismaMock.user.findUnique.mockResolvedValueOnce(mockUser as any)
    vi.mocked(compare).mockResolvedValueOnce(true as any)

    const result = await loginOwner('test@example.com', 'correct_password')

    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.data.userId).toBe('usr_123')
      expect(result.data.role).toBe('owner')
    }
  })

  it('fails with incorrect password', async () => {
    const mockUser = {
      id: 'usr_123',
      email: 'test@example.com',
      passwordHash: 'hashed_pw',
      fullName: 'Test User',
      role: 'owner',
      deletedAt: null,
    }

    prismaMock.user.findUnique.mockResolvedValueOnce(mockUser as any)
    vi.mocked(compare).mockResolvedValueOnce(false as any)

    const result = await loginOwner('test@example.com', 'wrong_password')

    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.error).toBe('Email or password is incorrect.')
    }
  })

  it('fails when user does not exist', async () => {
    prismaMock.user.findUnique.mockResolvedValueOnce(null)
    vi.mocked(compare).mockResolvedValueOnce(false as any)

    const result = await loginOwner('nonexistent@example.com', 'any_password')

    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.error).toBe('Email or password is incorrect.')
    }
  })

  it('fails when user is soft-deleted', async () => {
    const mockUser = {
      id: 'usr_123',
      email: 'test@example.com',
      passwordHash: 'hashed_pw',
      fullName: 'Test User',
      role: 'owner',
      deletedAt: new Date(),
    }

    prismaMock.user.findUnique.mockResolvedValueOnce(mockUser as any)
    vi.mocked(compare).mockResolvedValueOnce(true as any)

    const result = await loginOwner('test@example.com', 'correct_password')

    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.error).toBe('Email or password is incorrect.')
    }
  })
})
