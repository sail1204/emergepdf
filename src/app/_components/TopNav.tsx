import Link from 'next/link';

import styles from './TopNav.module.css';

export function TopNav() {
  return (
    <header className={styles.nav}>
      <div className={styles.inner}>
        <Link href="/" className={styles.logo} aria-label="EmergePDF home">
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
            <rect x="3" y="2" width="13" height="17" rx="2" stroke="var(--color-accent)" strokeWidth="1.6" />
            <path d="M6 7h7M6 10.5h7M6 14h4.5" stroke="var(--color-accent)" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M13 2v4h4" stroke="var(--color-accent)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className={styles.logoText}>EmergePDF</span>
        </Link>

        <nav className={styles.links} aria-label="Main navigation">
          {/* future nav items */}
        </nav>
      </div>
    </header>
  );
}
