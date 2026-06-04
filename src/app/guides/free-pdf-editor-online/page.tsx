import type { Metadata } from "next";
import Link from "next/link";

import styles from "../guides.module.css";

export const metadata: Metadata = {
  title: "Free PDF Editor Online — Fill, Sign & Annotate, No Signup",
  description:
    "Edit a PDF for free in your browser — add text, draw a signature, whiteout content, and add tick marks. No signup, no upload, nothing leaves your device.",
  alternates: { canonical: "https://emergepdf.com/guides/free-pdf-editor-online" },
  openGraph: {
    title: "Free PDF Editor Online — Fill, Sign & Annotate",
    description: "Edit PDFs free in your browser. Add text, sign, whiteout. No signup, no upload.",
    url: "https://emergepdf.com/guides/free-pdf-editor-online",
  },
};

const faqs = [
  {
    q: "Is there a free PDF editor online with no signup?",
    a: "Yes. EmergePDF's Fill PDF tool lets you add text, signatures, tick marks, and whiteout to any PDF free — no account, no signup, and no upload. Everything runs in your browser.",
  },
  {
    q: "Can I edit a PDF for free without it leaving my device?",
    a: "Yes. Fill PDF is 100% client-side. Your file never leaves your browser — processing happens locally on your device.",
  },
  {
    q: "What can I do with a free online PDF editor?",
    a: "With EmergePDF's free PDF editor you can: add text anywhere on the page, draw and place a signature, whiteout (redact) content, add tick marks and cross marks, move and resize all annotations, and undo or clear changes.",
  },
  {
    q: "Is there a free PDF form filler online?",
    a: "Yes. The Text tool in Fill PDF lets you click anywhere on a PDF page and type — works for filling in form fields, adding notes, or labeling documents.",
  },
  {
    q: "Can I sign and fill a PDF for free on mobile?",
    a: "Yes. Fill PDF works on mobile browsers. No app download required.",
  },
];

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "Free PDF Editor Online — Fill, Sign and Annotate",
    description: "How to edit, fill, and sign a PDF for free online without signup or upload.",
    url: "https://emergepdf.com/guides/free-pdf-editor-online",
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
      { "@type": "ListItem", position: 3, name: "Free PDF Editor Online", item: "https://emergepdf.com/guides/free-pdf-editor-online" },
    ],
  },
];

export default function FreePdfEditorOnlinePage() {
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
            <span>Free PDF editor online</span>
          </nav>

          <h1 className={styles.heading}>Free PDF editor online — no signup, nothing uploaded</h1>
          <p className={styles.meta}>4 min read</p>

          <p className={styles.intro} data-speakable="intro">
            Most "free" PDF editors limit what you can do, add watermarks, or require an account. EmergePDF's Fill PDF tool is genuinely free — add text, draw a signature, whiteout content, and place tick marks or crosses, all in your browser. Your file never leaves your device.
          </p>

          <Link href="/edit-pdf" className={styles.cta}>
            Open free PDF editor →
          </Link>

          <p className={styles.sectionTitle}>What you can do for free</p>
          <ol className={styles.steps}>
            <li className={styles.step}>
              <span className={styles.stepNum}>T</span>
              <p className={styles.stepBody}><strong>Add text.</strong> Click anywhere on the page and type. Works for filling unlocked form fields, adding notes, or labeling pages.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>S</span>
              <p className={styles.stepBody}><strong>Sign.</strong> Draw your signature on the pad, then click to place it on any page. Move and resize it after placing.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>W</span>
              <p className={styles.stepBody}><strong>Whiteout.</strong> Draw a rectangle to cover content you want to hide before sharing.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>✓</span>
              <p className={styles.stepBody}><strong>Tick and cross marks.</strong> Place checkmarks or X marks anywhere on the page — useful for marking checkboxes on forms.</p>
            </li>
          </ol>

          <hr className={styles.divider} />

          <p className={styles.sectionTitle}>How to edit a PDF for free</p>
          <ol className={styles.steps}>
            <li className={styles.step}>
              <span className={styles.stepNum}>1</span>
              <p className={styles.stepBody}><strong>Open the free editor</strong> at <Link href="/edit-pdf">emergepdf.com/edit-pdf</Link>. No signup needed.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>2</span>
              <p className={styles.stepBody}><strong>Upload your PDF.</strong> Drag it in or click to browse. The file loads in your browser — nothing is sent to a server.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>3</span>
              <p className={styles.stepBody}><strong>Select a tool</strong> from the toolbar — Text, Sign, Whiteout, Tick, or Cross — and click on the page to place it.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>4</span>
              <p className={styles.stepBody}><strong>Download free.</strong> Click Download to save your edited PDF. Annotations are baked in permanently. No watermark added.</p>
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
              <Link href="/edit-pdf" className={styles.relatedLink}>Free PDF editor</Link>
              <Link href="/compress-pdf" className={styles.relatedLink}>Free PDF compressor</Link>
              <Link href="/guides/how-to-sign-a-pdf-free" className={styles.relatedLink}>How to sign a PDF free</Link>
              <Link href="/merge-pdf" className={styles.relatedLink}>Free PDF merger</Link>
            </nav>
          </div>
        </div>
      </main>
    </>
  );
}
