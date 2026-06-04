import { SignJWT } from 'jose'
import { prisma } from '@/lib/db'
import { nanoid } from 'nanoid'
import { ok, err, type Result } from '@/lib/result'
import { config } from '@/lib/config'

const INVITE_TTL_HOURS = 72

interface GenerateInviteParams {
  projectId: string
  ownerUserId: string
  inviteeEmail: string
  role: 'proxy' | 'contractor'
}

export async function generateInviteLink(params: GenerateInviteParams): Promise<Result<{ inviteUrl: string, inviteId: string }>> {
  // Confirm the owner actually owns this project
  const project = await prisma.project.findFirst({
    where: { id: params.projectId, ownerId: params.ownerUserId },
    select: { id: true, name: true },
  })
  if (!project) return err('You do not have permission to invite users to this project.', 'FORBIDDEN')

  const email = params.inviteeEmail.toLowerCase().trim()

  // Invalidate any existing pending invite for this email + project + role
  await prisma.inviteToken.updateMany({
    where: {
      projectId: params.projectId,
      inviteeEmail: email,
      role: params.role,
      status: 'pending',
    },
    data: { status: 'invalidated' },
  })

  // using nanoid instead of cuid for smaller IDs if we want, but cuid is fine. nanoid is already installed.
  const inviteId = nanoid()
  const expiresAt = new Date(Date.now() + INVITE_TTL_HOURS * 60 * 60 * 1000)

  await prisma.inviteToken.create({
    data: {
      id: inviteId,
      projectId: params.projectId,
      invitedByUserId: params.ownerUserId,
      inviteeEmail: email,
      role: params.role,
      status: 'pending',
      expiresAt,
    },
  })

  const secret = new TextEncoder().encode(config.jwtSecret)
  const token = await new SignJWT({
    inviteId,
    projectId: params.projectId,
    role: params.role,
    email: email,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime(Math.floor(expiresAt.getTime() / 1000))
    .sign(secret)

  const inviteUrl = `${config.appUrl}/invite/${encodeURIComponent(token)}`
  return ok({ inviteUrl, inviteId })
}
