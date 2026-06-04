import { jwtVerify } from 'jose'
import { config } from '@/lib/config'
import { prisma } from '@/lib/db'
import { InviteForm } from '@/modules/auth/components/InviteForm'
import styles from '../../login/page.module.css' // Reuse login styles for minimal layout
import { notFound } from 'next/navigation'

export const metadata = {
  title: 'BuildWatch | Accept Invitation',
}

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const resolvedParams = await params
  const token = decodeURIComponent(resolvedParams.token)
  
  if (!token) {
    return notFound()
  }

  // Pre-validate token to show appropriate UI
  const secret = new TextEncoder().encode(config.jwtSecret)
  let inviteRecord;
  let projectName = 'a project';
  
  try {
    const { payload } = await jwtVerify(token, secret, { algorithms: ['HS256'] })
    
    // Check DB
    inviteRecord = await prisma.inviteToken.findUnique({
      where: { id: payload.inviteId as string },
      include: { project: { select: { name: true } } }
    })

    if (!inviteRecord || inviteRecord.status !== 'pending' || inviteRecord.expiresAt < new Date()) {
      return (
        <main className={styles.container}>
          <div className={styles.card}>
            <div className={styles.header}>
              <h1 className={styles.title}>BuildWatch</h1>
              <p className={styles.subtitle} style={{ color: 'var(--color-error)' }}>
                This invite link is invalid or has expired.
              </p>
            </div>
            <div className={styles.footer}>
              <p>Please contact the project owner for a new invite.</p>
            </div>
          </div>
        </main>
      )
    }
    
    projectName = inviteRecord.project.name
  } catch (error) {
    return (
      <main className={styles.container}>
        <div className={styles.card}>
          <div className={styles.header}>
            <h1 className={styles.title}>BuildWatch</h1>
            <p className={styles.subtitle} style={{ color: 'var(--color-error)' }}>
              This invite link is invalid.
            </p>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>BuildWatch</h1>
          <p className={styles.subtitle}>You have been invited to join <strong>{projectName}</strong> as a {inviteRecord.role}</p>
        </div>
        
        <InviteForm token={token} />
      </div>
    </main>
  )
}
