import { compare } from 'bcryptjs'
import { prisma } from '@/lib/db'
import { createSession, setSessionCookie } from '@/lib/auth'
import { ok, err, type Result } from '@/lib/result'
import { type UserRole } from '@/lib/types'

export async function loginOwner(email: string, password: string): Promise<Result<{ userId: string; role: UserRole }>> {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase().trim() },
    select: { id: true, passwordHash: true, role: true, deletedAt: true, email: true },
  })

  // Constant-time comparison path — always compare even if user not found
  // to prevent user enumeration via timing
  const dummyHash = '$2a$12$dummy.hash.to.prevent.timing.attacks.xxxxxxxxxx'
  const passwordMatch = await compare(password, user?.passwordHash ?? dummyHash)

  if (!user || !passwordMatch || user.deletedAt) {
    return err('Email or password is incorrect.', 'INVALID_CREDENTIALS')
  }

  if (user.role !== 'owner') {
    // Proxies and contractors use the invite flow, not the main login initially, but can login after.
    // The requirement says "Proxies and contractors use the invite flow, not the main login", 
    // but the implementation plan says "Owner: Email/Pass". If we strictly follow the code in SKILL.md:
    return err('Email or password is incorrect.', 'INVALID_CREDENTIALS')
  }

  const token = await createSession({ userId: user.id, role: user.role as UserRole, email: user.email })
  await setSessionCookie(token)

  return ok({ userId: user.id, role: user.role as UserRole })
}
