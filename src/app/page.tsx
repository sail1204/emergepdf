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
    description: 'Five free online PDF tools — Split PDF, Merge PDF, Compress PDF, PDF to Word, and Fill PDF. No signup, no watermarks, files never stored.',
  },
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'EmergePDF',
    url: 'https://emergepdf.com',
    description: 'EmergePDF offers five free PDF tools: Split PDF, Merge PDF, Compress PDF, PDF to Word, and Fill PDF (sign & annotate). No account required, no watermarks, files never stored.',
  },
  {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'EmergePDF Tools',
    description: 'Five free online PDF tools — no signup, no watermarks.',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Split PDF', description: 'Split a PDF into individual pages or custom page ranges.', url: 'https://emergepdf.com/split-pdf' },
      { '@type': 'ListItem', position: 2, name: 'Merge PDF', description: 'Combine multiple PDF files into one document.', url: 'https://emergepdf.com/merge-pdf' },
      { '@type': 'ListItem', position: 3, name: 'Compress PDF', description: 'Reduce PDF file size with three compression levels.', url: 'https://emergepdf.com/compress-pdf' },
      { '@type': 'ListItem', position: 4, name: 'PDF to Word', description: 'Convert a PDF to an editable Word DOCX file.', url: 'https://emergepdf.com/pdf-to-word' },
      { '@type': 'ListItem', position: 5, name: 'Fill PDF', description: 'Add text, signatures, tick marks, and whiteout to any PDF in-browser.', url: 'https://emergepdf.com/edit-pdf' },
    ],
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

        <div className={styles.container}>
          <section className={styles.introSection}>
            <p className={styles.sectionLabel}>About</p>
            <p className={styles.introText} data-speakable="intro">
              EmergePDF has five free PDF tools: Split PDF, Merge PDF, Compress PDF, PDF to Word, and Fill PDF. No account needed, no watermarks. Server-side tools delete files immediately after processing. Fill PDF runs entirely in your browser.
            </p>
            <nav className={styles.introCta} aria-label="Quick links">
              <Link href="/guides/how-to-reduce-pdf-file-size" className={styles.introCtaLink}>How to reduce PDF size</Link>
              <Link href="/guides/how-to-sign-a-pdf-free" className={styles.introCtaLink}>How to sign a PDF free</Link>
              <Link href="/guides/how-to-convert-pdf-to-word" className={styles.introCtaLink}>How to convert PDF to Word</Link>
              <Link href="/guides/how-to-split-a-pdf" className={styles.introCtaLink}>How to split a PDF</Link>
            </nav>
          </section>
        </div>

        <div className={styles.container}>
          <section className={styles.faqSection}>
            <p className={styles.sectionLabel}>Common questions</p>
            <dl className={styles.faqList}>
              {[
                { q: "What PDF tools are available on EmergePDF?", a: "Five free tools: Split PDF, Merge PDF, Compress PDF, PDF to Word, and Fill PDF (sign, annotate, whiteout). All free, no signup." },
                { q: "Are my files safe?", a: "Files are never stored. Server-side tools delete files immediately after processing. Fill PDF is entirely client-side — your file never leaves the browser." },
                { q: "Do I need to create an account?", a: "No. All tools work without an account." },
                { q: "Are there watermarks on the output?", a: "No watermarks on any tool, ever." },
                { q: "Which tools work without uploading files?", a: "Fill PDF is 100% client-side. Split, Merge, Compress, and PDF to Word process files on the server but delete them immediately after." },
              ].map((item) => (
                <div key={item.q} className={styles.faqItem}>
                  <dt>{item.q}</dt>
                  <dd data-speakable="answer">{item.a}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

      <footer className={styles.footer}>
        <div className={styles.container}>
          <div className={styles.footerInner}>
            <span className={styles.footerCopy}>© 2026 EmergePDF</span>
            <nav className={styles.footerLinks} aria-label="Footer">
              <Link href="/about">About</Link>
              <Link href="/privacy">Privacy</Link>
              <Link href="/terms">Terms</Link>
            </nav>
          </div>
        </div>
      </footer>
    </>
  );
}
