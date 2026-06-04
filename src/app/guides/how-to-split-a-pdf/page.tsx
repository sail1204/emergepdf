import type { Metadata } from "next";
import Link from "next/link";

import styles from "../guides.module.css";

export const metadata: Metadata = {
  title: "How to Split a PDF — Extract Pages Free",
  description:
    "Split a PDF into separate files or extract specific pages. Free, no software needed. Upload, choose your pages, download — takes about 30 seconds.",
  alternates: { canonical: "https://emergepdf.com/guides/how-to-split-a-pdf" },
  openGraph: {
    title: "How to Split a PDF and Extract Pages",
    description: "Split a PDF into separate files or extract specific pages. Free, no signup.",
    url: "https://emergepdf.com/guides/how-to-split-a-pdf",
  },
};

const faqs = [
  {
    q: "Can I extract just one page from a PDF?",
    a: "Yes. Enter a single page number in the range field to get exactly that page as a standalone PDF.",
  },
  {
    q: "Will splitting a PDF reduce quality?",
    a: "No. Splitting just separates pages — it doesn't re-compress or re-render anything. The output pages are identical to the originals.",
  },
  {
    q: "What happens to form fields and annotations after splitting?",
    a: "They're preserved. Each output file retains the original content of its pages, including form fields, annotations, and embedded links.",
  },
  {
    q: "Can I split a PDF into equal parts?",
    a: "Yes. Use the range mode to set equal page intervals, or split by individual pages and combine the ones you want using Merge PDF.",
  },
  {
    q: "Is there a free way to split a PDF without uploading it?",
    a: "macOS Preview lets you split PDFs locally. Open the PDF, show the page thumbnail sidebar, drag individual pages out to the desktop. This creates separate PDFs without any upload.",
  },
];

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "How to Split a PDF",
    description: "Split a PDF into separate files or extract specific pages for free.",
    url: "https://emergepdf.com/guides/how-to-split-a-pdf",
    author: { "@type": "Organization", name: "EmergePDF" },
    publisher: { "@type": "Organization", name: "EmergePDF", url: "https://emergepdf.com" },
  },
  {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to split a PDF online",
    step: [
      { "@type": "HowToStep", text: "Go to emergepdf.com/split-pdf." },
      { "@type": "HowToStep", text: "Upload your PDF by dragging it in or clicking to browse." },
      { "@type": "HowToStep", text: "Choose your split mode: individual pages, custom range, or specific pages." },
      { "@type": "HowToStep", text: "Click Split and download your files as a ZIP or individual PDFs." },
    ],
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
      { "@type": "ListItem", position: 3, name: "How to split a PDF", item: "https://emergepdf.com/guides/how-to-split-a-pdf" },
    ],
  },
];

export default function HowToSplitAPdfPage() {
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
            <span>Split a PDF</span>
          </nav>

          <h1 className={styles.heading}>How to split a PDF</h1>
          <p className={styles.meta}>3 min read</p>

          <p className={styles.intro} data-speakable="intro">
            Splitting a PDF separates its pages into individual files or groups. The most common use is extracting a specific page — a single contract, one chapter, or the pages you need to share without sending the whole document. Quality is unchanged because splitting doesn't re-render anything.
          </p>

          <Link href="/split-pdf" className={styles.cta}>
            Split a PDF free →
          </Link>

          <p className={styles.sectionTitle}>How to split a PDF online</p>
          <ol className={styles.steps}>
            <li className={styles.step}>
              <span className={styles.stepNum}>1</span>
              <p className={styles.stepBody}><strong>Upload your PDF</strong> at <Link href="/split-pdf">emergepdf.com/split-pdf</Link>. Drag it in or click to browse.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>2</span>
              <p className={styles.stepBody}><strong>Choose a split mode.</strong> Split into individual pages (one PDF per page), a custom range (e.g. pages 3–7), or specific pages.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>3</span>
              <p className={styles.stepBody}><strong>Download.</strong> Multiple output files come as a ZIP. A single page range downloads directly as a PDF.</p>
            </li>
          </ol>

          <hr className={styles.divider} />

          <p className={styles.sectionTitle}>Other methods</p>
          <ol className={styles.steps}>
            <li className={styles.step}>
              <span className={styles.stepNum}>A</span>
              <p className={styles.stepBody}><strong>macOS Preview.</strong> Open the PDF → View → Thumbnails. Drag individual page thumbnails out to the desktop. Each creates a separate PDF — no upload needed.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>B</span>
              <p className={styles.stepBody}><strong>Google Chrome (print to PDF).</strong> Open the PDF in Chrome → Print → set the page range → Save as PDF. Works for extracting a range of pages locally.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>C</span>
              <p className={styles.stepBody}><strong>Adobe Acrobat Pro.</strong> Organize Pages → Split. Gives the most control, including splitting by file size. Requires a paid subscription.</p>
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
            <p className={styles.sectionTitle}>Related tools</p>
            <nav className={styles.relatedGrid}>
              <Link href="/split-pdf" className={styles.relatedLink}>Split PDF</Link>
              <Link href="/merge-pdf" className={styles.relatedLink}>Merge PDF</Link>
              <Link href="/compress-pdf" className={styles.relatedLink}>Compress PDF</Link>
            </nav>
          </div>
        </div>
      </main>
    </>
  );
}
