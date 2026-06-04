import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import { CreateProjectForm } from '@/modules/projects/components/CreateProjectForm'
import { Button } from '@/components/ui/Button'
import Link from 'next/link'
import styles from './page.module.css'

export default async function DashboardPage() {
  const session = await getSession()
  if (!session || session.role !== 'owner') {
    redirect('/login')
  }

  const projects = await prisma.project.findMany({
    where: { ownerId: session.userId },
    orderBy: { createdAt: 'desc' }
  })

  return (
    <main className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Welcome back</h1>
          <p className={styles.subtitle}>Owner Dashboard</p>
        </div>
        <form action={async () => {
          'use server'
          const { clearSessionCookie } = await import('@/lib/auth')
          await clearSessionCookie()
          redirect('/login')
        }}>
          <Button type="submit" variant="ghost">Sign Out</Button>
        </form>
      </header>

      {projects.length === 0 ? (
        <section className={styles.emptyState}>
          <div className={styles.emptyCard}>
            <h2>No projects yet</h2>
            <p>Start your first construction project to begin monitoring progress.</p>
            <div className={styles.formWrapper}>
              <CreateProjectForm />
            </div>
          </div>
        </section>
      ) : (
        <section className={styles.content}>
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <span className={styles.statLabel}>Active Projects</span>
              <span className={styles.statValue}>{projects.length}</span>
            </div>
          </div>

          <h2 className={styles.sectionTitle}>Your Projects</h2>
          <div className={styles.projectGrid}>
            {projects.map((project: any) => (
              <Link href={`/dashboard/projects/${project.id}`} key={project.id} className={styles.projectCard}>
                <h3>{project.name}</h3>
                <p>{project.location}</p>
                <div className={styles.projectMeta}>
                  <span>{project.buildType}</span>
                </div>
              </Link>
            ))}
          </div>
          
          <div className={styles.fabContainer}>
             {/* Future: Add project floating action button or similar */}
          </div>
        </section>
      )}
    </main>
  )
}
