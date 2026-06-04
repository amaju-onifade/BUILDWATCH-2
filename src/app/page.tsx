import styles from "./page.module.css";

export default function Home() {
  return (
    <main className={styles.main}>
      <div className={styles.hero}>
        <h1 className={styles.title}>BuildWatch</h1>
        <p className={styles.subtitle}>
          Institutional Trust for Nigerian Construction Projects.
        </p>
        <div className={styles.actions}>
          <button className={styles.primaryButton}>Get Started</button>
          <button className={styles.secondaryButton}>Learn More</button>
        </div>
      </div>
    </main>
  );
}
