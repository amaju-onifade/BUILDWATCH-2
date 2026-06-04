import { describe, it, expect, vi, beforeEach } from 'vitest'
import { generateInviteLink } from './generateInvite'
import { prismaMock } from '@/test/prismaMock'

// Mock config
vi.mock('@/lib/config', () => ({
  config: {
    jwtSecret: 'test_secret',
    appUrl: 'http://localhost:3000',
  },
}))

describe('generateInviteLink', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers()
  })

  it('successfully generates an invite link for a valid project owner', async () => {
    const fixedDate = new Date('2026-06-04T12:00:00Z')
    vi.setSystemTime(fixedDate)
    
    // 1. Mock project ownership check
    prismaMock.project.findFirst.mockResolvedValueOnce({
      id: 'proj_123',
      name: 'Test Project',
    } as any)

    // 2. Mock invalidate existing invites
    prismaMock.inviteToken.updateMany.mockResolvedValueOnce({ count: 0 } as any)

    // 3. Mock create new invite
    prismaMock.inviteToken.create.mockResolvedValueOnce({
      id: 'mock_nanoid',
      expiresAt: new Date(fixedDate.getTime() + 72 * 60 * 60 * 1000),
    } as any)

    const result = await generateInviteLink({
      projectId: 'proj_123',
      ownerUserId: 'usr_owner',
      inviteeEmail: 'proxy@test.com',
      role: 'proxy',
    })

    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.data.inviteUrl).toContain('http://localhost:3000/invite/')
      expect(result.data.inviteId).toBeDefined()
    }
    
    expect(prismaMock.project.findFirst).toHaveBeenCalledWith({
      where: { id: 'proj_123', ownerId: 'usr_owner' },
      select: { id: true, name: true },
    })
    expect(prismaMock.inviteToken.create).toHaveBeenCalled()
  })

  it('fails if the user is not the project owner', async () => {
    prismaMock.project.findFirst.mockResolvedValueOnce(null)

    const result = await generateInviteLink({
      projectId: 'proj_123',
      ownerUserId: 'usr_scammer',
      inviteeEmail: 'proxy@test.com',
      role: 'proxy',
    })

    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.error).toBe('You do not have permission to invite users to this project.')
      expect(result.code).toBe('FORBIDDEN')
    }
  })
})
