import Link from 'next/link'
import { RegisterForm } from '@/modules/auth/components/RegisterForm'
import styles from '../login/page.module.css'

export default function RegisterPage() {
  return (
    <main className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>BuildWatch</h1>
          <p className={styles.subtitle}>Create an owner account</p>
        </div>
        
        <RegisterForm />
        
        <div className={styles.footer}>
          <p>Already have an account? <Link href="/login" className={styles.link}>Sign in here</Link></p>
        </div>
      </div>
    </main>
  )
}
