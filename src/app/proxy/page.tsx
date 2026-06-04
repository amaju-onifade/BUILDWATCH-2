import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import { Button } from '@/components/ui/Button'
import Link from 'next/link'
import styles from './page.module.css'

export default async function ProxyHomePage() {
  const session = await getSession()
  if (!session || session.role !== 'proxy') {
    redirect('/login')
  }

  const assignments = await prisma.projectMember.findMany({
    where: { userId: session.userId, role: 'proxy' },
    include: {
      project: {
        include: {
          milestones: {
            where: { status: 'in_progress' },
            take: 1,
            orderBy: { order: 'asc' }
          }
        }
      }
    }
  })

  return (
    <main className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Your Projects</h1>
        <form action={async () => {
          'use server'
          const { clearSessionCookie } = await import('@/lib/auth')
          await clearSessionCookie()
          redirect('/login')
        }}>
          <Button type="submit" variant="ghost">Logout</Button>
        </form>
      </header>

      <div className={styles.projectList}>
        {assignments.length === 0 ? (
          <div className={styles.empty}>
            <p>You haven&apos;t been assigned to any projects yet.</p>
          </div>
        ) : (
          assignments.map((assignment: any) => {
            const project = assignment.project
            const currentMilestone = project.milestones[0]
            
            return (
              <div key={project.id} className={styles.projectCard}>
                <div className={styles.projectInfo}>
                  <h2 className={styles.projectName}>{project.name}</h2>
                  <p className={styles.projectLocation}>{project.location}</p>
                  {currentMilestone && (
                    <div className={styles.milestoneBadge}>
                      Active: {currentMilestone.name}
                    </div>
                  )}
                </div>
                
                <Link href={`/proxy/projects/${project.id}/submit`} className={styles.submitLink}>
                  <Button fullWidth>New Submission</Button>
                </Link>
              </div>
            )
          })
        )}
      </div>

      <nav className={styles.bottomNav}>
        <Link href="/proxy" className={styles.navItem}>
          <span className={styles.navIcon}>🏠</span>
          <span className={styles.navLabel}>Home</span>
        </Link>
        <Link href="/proxy/history" className={styles.navItem}>
          <span className={styles.navIcon}>🕒</span>
          <span className={styles.navLabel}>History</span>
        </Link>
        <Link href="/login" className={styles.navItem}>
          <span className={styles.navIcon}>👤</span>
          <span className={styles.navLabel}>Profile</span>
        </Link>
      </nav>
    </main>
  )
}
