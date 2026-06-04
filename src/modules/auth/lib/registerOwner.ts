import { hash } from 'bcryptjs'
import { prisma } from '@/lib/db'
import { createSession, setSessionCookie } from '@/lib/auth'
import { ok, err, type Result } from '@/lib/result'

const TRIAL_DURATION_DAYS = 21
const BCRYPT_ROUNDS = 12

interface RegisterOwnerInput {
  email: string
  password: string
  fullName: string
}

export async function registerOwner(input: RegisterOwnerInput): Promise<Result<{ userId: string }>> {
  const email = input.email.toLowerCase().trim()
  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) return err('An account with this email already exists.', 'EMAIL_TAKEN')

  const passwordHash = await hash(input.password, BCRYPT_ROUNDS)

  const trialEndsAt = new Date()
  trialEndsAt.setDate(trialEndsAt.getDate() + TRIAL_DURATION_DAYS)

  const { user } = await prisma.$transaction(async tx => {
    const user = await tx.user.create({
      data: {
        email,
        passwordHash,
        fullName: input.fullName.trim(),
        role: 'owner',
      },
    })

    await tx.subscription.create({
      data: {
        userId: user.id,
        status: 'trialing',
        planId: null,
        trialEndsAt,
      },
    })

    await tx.auditEvent.create({
      data: {
        eventType: 'USER_REGISTERED',
        actorId: user.id,
        resourceId: user.id,
        resourceType: 'user',
        projectId: null,
      },
    })

    return { user }
  })

  const token = await createSession({ userId: user.id, role: 'owner', email: user.email })
  await setSessionCookie(token)

  return ok({ userId: user.id })
}
