import type { Metadata } from "next";
import Link from "next/link";

import styles from "../guides.module.css";

export const metadata: Metadata = {
  title: "Free PDF Compressor Online — No Signup, No Watermark",
  description:
    "Compress a PDF for free in seconds. No signup, no watermark, no file size limit tricks. Choose your compression level and download instantly.",
  alternates: { canonical: "https://emergepdf.com/guides/free-pdf-compressor" },
  openGraph: {
    title: "Free PDF Compressor Online — No Signup",
    description: "Compress PDFs free online. Three compression levels. No account, no watermarks.",
    url: "https://emergepdf.com/guides/free-pdf-compressor",
  },
};

const faqs = [
  {
    q: "What is the best free PDF compressor with no signup?",
    a: "EmergePDF's PDF compressor is free with no signup, no account, and no watermarks. Upload, choose a compression level, download — takes about 10 seconds.",
  },
  {
    q: "Can I compress a PDF for free without losing quality?",
    a: "Yes. Choose Low compression to preserve near-original quality while still reducing file size. The difference is barely visible on screen.",
  },
  {
    q: "Is there a free PDF compressor that works on iPhone and Android?",
    a: "Yes. EmergePDF works in any mobile browser — no app needed. Open the site, upload your PDF, and download the compressed file.",
  },
  {
    q: "How do I compress a PDF for free without email?",
    a: "EmergePDF requires no email address, no account, and no signup. Just upload and download.",
  },
  {
    q: "What's the maximum file size for free PDF compression?",
    a: "Up to 50MB per file, completely free.",
  },
];

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "Free PDF Compressor Online — No Signup, No Watermark",
    description: "How to compress a PDF for free with no signup and no watermarks.",
    url: "https://emergepdf.com/guides/free-pdf-compressor",
    author: { "@type": "Organization", name: "EmergePDF" },
    publisher: { "@type": "Organization", name: "EmergePDF", url: "https://emergepdf.com" },
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://emergepdf.com" },
      { "@type": "ListItem", position: 2, name: "Guides", item: "https://emergepdf.com/guides" },
      { "@type": "ListItem", position: 3, name: "Free PDF Compressor", item: "https://emergepdf.com/guides/free-pdf-compressor" },
    ],
  },
];

export default function FreePdfCompressorPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <main>
        <div className={styles.page}>
          <nav className={styles.breadcrumb}>
            <Link href="/">EmergePDF</Link>
            <span>›</span>
            <Link href="/guides">Guides</Link>
            <span>›</span>
            <span>Free PDF compressor</span>
          </nav>

          <h1 className={styles.heading}>Free PDF compressor — no signup, no watermark</h1>
          <p className={styles.meta}>3 min read</p>

          <p className={styles.intro} data-speakable="intro">
            Most free PDF compressors either add a watermark, cap your file size unless you pay, or require an account. EmergePDF compresses PDFs free with no signup, no watermark, and no catches — up to 50MB per file. Files are deleted immediately after processing.
          </p>

          <Link href="/compress-pdf" className={styles.cta}>
            Compress PDF free →
          </Link>

          <p className={styles.sectionTitle}>How to compress a PDF for free</p>
          <ol className={styles.steps}>
            <li className={styles.step}>
              <span className={styles.stepNum}>1</span>
              <p className={styles.stepBody}><strong>Go to the free compressor</strong> at <Link href="/compress-pdf">emergepdf.com/compress-pdf</Link>. No signup needed.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>2</span>
              <p className={styles.stepBody}><strong>Upload your PDF.</strong> Drag it in or click to browse. Works on desktop and mobile.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>3</span>
              <p className={styles.stepBody}><strong>Choose a compression level.</strong> Low keeps quality close to the original. Highest gives the smallest file. Medium is a good default for emailing.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>4</span>
              <p className={styles.stepBody}><strong>Download free.</strong> The tool shows the size reduction before you download. No account, no watermark.</p>
            </li>
          </ol>

          <hr className={styles.divider} />

          <p className={styles.sectionTitle}>Why compressed PDFs look the same</p>
          <ol className={styles.steps}>
            <li className={styles.step}>
              <span className={styles.stepNum}>→</span>
              <p className={styles.stepBody}>Compression targets <strong>embedded images</strong> — it resamples them to a lower resolution. Text, links, and form fields are not changed.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>→</span>
              <p className={styles.stepBody}>At Low compression, images are resampled to ~150dpi — still sharp on any screen. At Highest, they drop to ~72dpi, which is fine for email but not print.</p>
            </li>
          </ol>

          <hr className={styles.divider} />

          <p className={styles.sectionTitle}>Common questions</p>
          <dl className={styles.faqList}>
            {faqs.map((faq) => (
              <div key={faq.q} className={styles.faqItem}>
                <dt>{faq.q}</dt>
                <dd data-speakable="answer">{faq.a}</dd>
              </div>
            ))}
          </dl>

          <div className={styles.relatedSection}>
            <p className={styles.sectionTitle}>Related free tools</p>
            <nav className={styles.relatedGrid}>
              <Link href="/compress-pdf" className={styles.relatedLink}>Free PDF compressor</Link>
              <Link href="/split-pdf" className={styles.relatedLink}>Free PDF splitter</Link>
              <Link href="/merge-pdf" className={styles.relatedLink}>Free PDF merger</Link>
              <Link href="/guides/how-to-reduce-pdf-file-size" className={styles.relatedLink}>How to reduce PDF size</Link>
            </nav>
          </div>
        </div>
      </main>
    </>
  );
}
