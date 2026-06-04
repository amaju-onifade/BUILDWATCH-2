import { prisma } from '@/lib/db'

export type SubscriptionStatus = {
  status: 'trialing' | 'active' | 'grace_period' | 'expired' | 'past_due' | 'cancelled'
  isReadingly: boolean
  isLocked: boolean
  daysRemaining?: number
}

const GRACE_PERIOD_DAYS = 3

export async function getSubscriptionStatus(userId: string): Promise<SubscriptionStatus> {
  const sub = await prisma.subscription.findUnique({
    where: { userId },
  })

  // If no subscription record, they shouldn't even be able to get here as owners,
  // but we'll treat as expired/locked to be safe.
  if (!sub) {
    return { status: 'expired', isReadingly: true, isLocked: true }
  }

  const now = new Date()
  
  // If active, they are good
  if (sub.status === 'active') {
    return { status: 'active', isReadingly: false, isLocked: false }
  }

  // Handle Trial
  if (sub.status === 'trialing') {
    if (now <= sub.trialEndsAt) {
      const diffTime = sub.trialEndsAt.getTime() - now.getTime()
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
      return { status: 'trialing', isReadingly: false, isLocked: false, daysRemaining: diffDays }
    }

    // Trial expired, check grace period
    const graceEndsAt = new Date(sub.trialEndsAt)
    graceEndsAt.setDate(graceEndsAt.getDate() + GRACE_PERIOD_DAYS)

    if (now <= graceEndsAt) {
      return { status: 'grace_period', isReadingly: true, isLocked: false }
    }

    return { status: 'expired', isReadingly: true, isLocked: true }
  }

  // Handle other states
  if (sub.status === 'past_due') {
      return { status: 'past_due', isReadingly: true, isLocked: false }
  }

  return { status: sub.status as any, isReadingly: true, isLocked: true }
}
