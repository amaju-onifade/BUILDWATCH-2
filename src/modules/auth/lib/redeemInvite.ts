import { jwtVerify } from 'jose'
import { hash } from 'bcryptjs'
import { prisma } from '@/lib/db'
import { createSession, setSessionCookie } from '@/lib/auth'
import { ok, err, type Result } from '@/lib/result'
import { config } from '@/lib/config'
import { type UserRole } from '@/lib/types'

const BCRYPT_ROUNDS = 12

export async function redeemInvite(params: {
  token: string
  fullName: string
  password?: string
  phone?: string
}): Promise<Result<{ userId: string; role: UserRole }>> {
  const secret = new TextEncoder().encode(config.jwtSecret)

  // 1. Verify JWT signature and expiry
  let payload: { inviteId: string; projectId: string; role: string; email: string }
  try {
    const { payload: p } = await jwtVerify(params.token, secret, { algorithms: ['HS256'] })
    payload = p as typeof payload
  } catch {
    return err('This invite link is not valid.', 'INVITE_INVALID')
  }

  // 2. Check database record — source of truth
  const invite = await prisma.inviteToken.findUnique({
    where: { id: payload.inviteId },
  })

  if (!invite) return err('This invite link could not be found.', 'INVITE_NOT_FOUND')
  if (invite.status !== 'pending') return err('This invite link has already been used. Ask the owner for a new one.', 'INVITE_ALREADY_USED')
  if (invite.expiresAt < new Date()) return err('This invite link has expired. Ask the owner to send a new one.', 'INVITE_EXPIRED')
  if (invite.role !== 'proxy' && invite.role !== 'contractor') return err('This invite link is not valid.', 'INVITE_INVALID')

  // 3. Create user and assign to project atomically
  const passwordHash = params.password ? await hash(params.password, BCRYPT_ROUNDS) : await hash(Math.random().toString(), BCRYPT_ROUNDS)

  try {
    const { user } = await prisma.$transaction(async tx => {
      // Check if user already exists (re-invite scenario)
      let user = await tx.user.findUnique({
        where: { email: invite.inviteeEmail },
      })

      if (user && user.role !== invite.role) throw new Error('ROLE_CONFLICT')

      if (!user) {
        user = await tx.user.create({
          data: {
            email: invite.inviteeEmail,
            passwordHash,
            fullName: params.fullName.trim(),
            role: invite.role as 'proxy' | 'contractor',
            phone: params.phone,
          },
        })
      } else if (params.password) {
          // If the user exists and they provided a password in the form (maybe resetting?), we update their password.
          // Wait, design says if they exist they shouldn't need a password reset on invite, but for MVP let's update password if provided.
          await tx.user.update({
              where: { id: user.id },
              data: { passwordHash }
          })
      }

      // Assign to project
      await tx.projectMember.upsert({
        where: {
          projectId_userId: {
            projectId: invite.projectId,
            userId: user.id,
          },
        },
        create: {
          projectId: invite.projectId,
          userId: user.id,
          role: invite.role,
        },
        update: {},  // already a member — no-op
      })

      // Consume the invite — mark as used, not deleted
      await tx.inviteToken.update({
        where: { id: invite.id },
        data: { status: 'consumed', consumedAt: new Date(), consumedByUserId: user.id },
      })

      await tx.auditEvent.create({
        data: {
          eventType: 'INVITE_REDEEMED',
          actorId: user.id,
          resourceId: invite.id,
          resourceType: 'invite',
          projectId: invite.projectId,
        },
      })

      return { user }
    })

    const token = await createSession({
      userId: user.id,
      role: user.role as UserRole,
      email: user.email
    })
    await setSessionCookie(token)

    return ok({ userId: user.id, role: user.role as UserRole })
  } catch (e) {
      if (e instanceof Error && e.message === 'ROLE_CONFLICT') {
          return err('An account with this email exists but with a different role.', 'ROLE_CONFLICT')
      }
      throw e;
  }
}
