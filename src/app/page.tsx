import type { Metadata } from 'next';
import Link from 'next/link';

import { toolMarketingCopy } from '@/content/tools';
import { getEnabledFeatures } from '@/core/features/registry';

import { ToolHub } from './_components/tool-hub';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Free PDF Tools Online — Split, Merge, Compress & More',
  description:
    'Free online PDF tools that work. Split, merge, compress, convert to Word, and fill PDFs — no signup, no watermarks, files never stored.',
  alternates: { canonical: 'https://emergepdf.com' },
  openGraph: {
    title: 'EmergePDF — Free PDF Tools Online',
    description: 'Split, merge, compress, convert to Word, and fill PDFs free. No signup required.',
    url: 'https://emergepdf.com',
  },
};

const homeJsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'EmergePDF',
    url: 'https://emergepdf.com',
    description: 'Free online PDF tools — split, merge, compress, convert to Word, and fill PDFs. Files never stored.',
  },
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'EmergePDF',
    url: 'https://emergepdf.com',
    description: 'Privacy-first PDF tools with no signup, no watermarks, and no file storage.',
  },
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What PDF tools are available on EmergePDF?',
        acceptedAnswer: { '@type': 'Answer', text: 'EmergePDF offers five free tools: Split PDF (separate pages or ranges), Merge PDF (combine multiple files), Compress PDF (reduce file size), PDF to Word (convert to editable .docx), and Fill PDF (add text, signatures, tick marks, and whiteout in-browser).' },
      },
      {
        '@type': 'Question',
        name: 'Are EmergePDF tools really free?',
        acceptedAnswer: { '@type': 'Answer', text: 'Yes. All tools are free with no signup required. There are no watermarks on any output.' },
      },
      {
        '@type': 'Question',
        name: 'Are my files safe on EmergePDF?',
        acceptedAnswer: { '@type': 'Answer', text: 'Files are never stored. For server-side tools (Split, Merge, Compress, PDF to Word), files are processed and deleted immediately. Fill PDF is entirely client-side — the file never leaves your browser.' },
      },
      {
        '@type': 'Question',
        name: 'Do I need to create an account?',
        acceptedAnswer: { '@type': 'Answer', text: 'No account needed. All tools work without signup.' },
      },
      {
        '@type': 'Question',
        name: 'Which EmergePDF tools work without uploading files?',
        acceptedAnswer: { '@type': 'Answer', text: 'Fill PDF is 100% client-side — your file never leaves the browser. The other tools (Split, Merge, Compress, PDF to Word) process files on the server, but delete them immediately after.' },
      },
    ],
  },
];

function ToolCardIcon({ featureKey }: { featureKey: string }) {
  if (featureKey === 'compress') return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M9 2v10M6 9l3 4 3-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M3 14h12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      <rect x="2" y="3" width="4" height="3" rx="1" stroke="currentColor" strokeWidth="1.2"/>
      <rect x="12" y="3" width="4" height="3" rx="1" stroke="currentColor" strokeWidth="1.2"/>
    </svg>
  );
  if (featureKey === 'merge') return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M3 4h5v10H3zM10 4h5v10h-5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M8 9h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
  if (featureKey === 'split') return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M4 3h10v12H4z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M4 9h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeDasharray="2 1.5"/>
    </svg>
  );
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M3 4h5v10H3zM10 4h5v10h-5z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M7.5 9h3M9 7.5L10.5 9 9 10.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

export default function HomePage() {
  const features = getEnabledFeatures();

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }} />
      <main>
        <div className={styles.container}>
          <ToolHub features={features.map(({ entry: _, ...rest }) => rest)} />
        </div>

        <div className={styles.container}>
          <section className={styles.toolsSection}>
            <p className={styles.sectionLabel}>All tools</p>
            <div className={styles.toolsGrid}>
              {features.map((feature) => {
                const copy = toolMarketingCopy[feature.key];
                return (
                  <Link key={feature.key} href={feature.route} className={styles.toolCard}>
                    <div className={styles.toolCardIcon} aria-hidden="true">
                      <ToolCardIcon featureKey={feature.key} />
                    </div>
                    <span className={styles.toolCardName}>{feature.name}</span>
                    <span className={styles.toolCardDesc}>{copy.description}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        </div>
      </main>

      <footer className={styles.footer}>
        <div className={styles.container}>
          <div className={styles.footerInner}>
            <span className={styles.footerCopy}>© 2026 EmergePDF</span>
            <nav className={styles.footerLinks} aria-label="Footer">
              <Link href="/privacy">Privacy</Link>
              <Link href="/terms">Terms</Link>
            </nav>
          </div>
        </div>
      </footer>
    </>
  );
}
