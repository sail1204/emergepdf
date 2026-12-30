import type { Metadata } from "next";
import Link from "next/link";

import styles from "../guides.module.css";

export const metadata: Metadata = {
  title: "Merge PDF Free Online — Combine Files, No Signup",
  description:
    "Merge PDF files for free online. No signup, no watermark, no file count limit. Drag to reorder, combine, and download in seconds.",
  alternates: { canonical: "https://emergepdf.com/guides/merge-pdf-free" },
  openGraph: {
    title: "Merge PDF Free Online — No Signup",
    description: "Combine PDF files for free. Drag to reorder, merge, download. No account needed.",
    url: "https://emergepdf.com/guides/merge-pdf-free",
  },
};

const faqs = [
  {
    q: "Can I merge PDF files for free without creating an account?",
    a: "Yes. EmergePDF merges PDFs completely free with no signup and no account required. Just upload, reorder, and download.",
  },
  {
    q: "Is there a free PDF merger with no watermark?",
    a: "Yes. EmergePDF adds no watermarks on merged PDFs. The output is a clean PDF file.",
  },
  {
    q: "How many PDF files can I merge for free?",
    a: "There's no limit on the number of files. Each can be up to 50MB, with 200 pages in total, all free.",
  },
  {
    q: "Can I merge PDFs on my phone for free?",
    a: "Yes. EmergePDF works in any mobile browser. No app download needed.",
  },
  {
    q: "Are my files stored when I merge PDFs?",
    a: "No. Files are deleted immediately after your merged PDF is ready to download. Nothing is stored.",
  },
];

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "Merge PDF Free Online — Combine Files, No Signup",
    description: "How to merge PDF files for free online with no signup and no watermarks.",
    url: "https://emergepdf.com/guides/merge-pdf-free",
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
      { "@type": "ListItem", position: 3, name: "Merge PDF Free", item: "https://emergepdf.com/guides/merge-pdf-free" },
    ],
  },
];

export default function MergePdfFreePage() {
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
            <span>Merge PDF free</span>
          </nav>

          <h1 className={styles.heading}>Merge PDF free — no signup, no watermark</h1>
          <p className={styles.meta}>3 min read</p>

          <p className={styles.intro} data-speakable="intro">
            Merging PDFs should be simple and free — no account, no watermark, no subscription. Upload your files, drag them into the order you want, and download the combined PDF. Files are deleted immediately after processing.
          </p>

          <Link href="/merge-pdf" className={styles.cta}>
            Merge PDFs free →
          </Link>

          <p className={styles.sectionTitle}>How to merge PDF files for free</p>
          <ol className={styles.steps}>
            <li className={styles.step}>
              <span className={styles.stepNum}>1</span>
              <p className={styles.stepBody}><strong>Go to the free merger</strong> at <Link href="/merge-pdf">emergepdf.com/merge-pdf</Link>. No signup needed.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>2</span>
              <p className={styles.stepBody}><strong>Upload your PDFs.</strong> Add two or more files — there's no limit on file count. Each file can be up to 50MB, with 200 pages in total.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>3</span>
              <p className={styles.stepBody}><strong>Reorder if needed.</strong> Drag the file thumbnails into the order you want them to appear in the merged PDF.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>4</span>
              <p className={styles.stepBody}><strong>Merge and download free.</strong> Click Merge and download the combined PDF. No account, no watermark.</p>
            </li>
          </ol>

          <hr className={styles.divider} />

          <p className={styles.sectionTitle}>Free alternatives</p>
          <ol className={styles.steps}>
            <li className={styles.step}>
              <span className={styles.stepNum}>A</span>
              <p className={styles.stepBody}><strong>macOS Preview (free, offline).</strong> Open one PDF in Preview, then drag other PDF thumbnails into the sidebar. Reorder, then export as PDF.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>B</span>
              <p className={styles.stepBody}><strong>Google Drive (free).</strong> No built-in merge, but you can install a free Google Workspace add-on like PDF Mergy to combine files in Drive.</p>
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
              <Link href="/merge-pdf" className={styles.relatedLink}>Free PDF merger</Link>
              <Link href="/split-pdf" className={styles.relatedLink}>Free PDF splitter</Link>
              <Link href="/compress-pdf" className={styles.relatedLink}>Free PDF compressor</Link>
              <Link href="/guides/how-to-split-a-pdf" className={styles.relatedLink}>How to split a PDF</Link>
            </nav>
          </div>
        </div>
      </main>
    </>
  );
}
