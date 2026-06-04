import Link from 'next/link'
import { LoginForm } from '@/modules/auth/components/LoginForm'
import styles from './page.module.css'

export default function LoginPage() {
  return (
    <main className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>BuildWatch</h1>
          <p className={styles.subtitle}>Sign in to your account</p>
        </div>
        
        <LoginForm />
        
        <div className={styles.footer}>
          <p>Don&apos;t have an account? <Link href="/register" className={styles.link}>Register here</Link></p>
        </div>
      </div>
    </main>
  )
}
