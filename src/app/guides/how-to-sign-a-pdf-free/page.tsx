import type { Metadata } from "next";
import Link from "next/link";

import styles from "../guides.module.css";

export const metadata: Metadata = {
  title: "How to Sign a PDF for Free — No App Required",
  description:
    "Sign a PDF for free in your browser — draw your signature, place it on the page, and download. No app, no account, no upload. Works on any device.",
  alternates: { canonical: "https://emergepdf.com/guides/how-to-sign-a-pdf-free" },
  openGraph: {
    title: "How to Sign a PDF for Free",
    description: "Draw your signature in the browser, place it on the PDF, download. No app needed.",
    url: "https://emergepdf.com/guides/how-to-sign-a-pdf-free",
  },
};

const faqs = [
  {
    q: "Is a drawn PDF signature legally valid?",
    a: "In most jurisdictions, an electronic signature is legally valid when both parties agree to use them. For routine documents — employment forms, rental agreements, consent forms — a drawn signature is generally accepted. For high-stakes contracts requiring certified e-signatures (like eIDAS-compliant documents in the EU), use a dedicated e-signature service.",
  },
  {
    q: "Does the PDF file get uploaded when I sign it?",
    a: "No. EmergePDF's Fill PDF tool is entirely client-side. Your file never leaves your browser — the signature is placed and the PDF is generated locally on your device.",
  },
  {
    q: "Can I sign a PDF on iPhone or Android?",
    a: "Yes. The tool works on mobile browsers. Drawing a signature is easiest with a stylus, but a fingertip works too.",
  },
  {
    q: "Can I reuse my signature on multiple pages?",
    a: "After drawing your signature once per session, you can place it on as many pages as you need without redrawing it.",
  },
  {
    q: "How do I sign a PDF without printing it?",
    a: "Use EmergePDF's Fill PDF tool. Draw your signature on the signature pad, place it on the page, and download the signed PDF. No printing needed.",
  },
];

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "How to Sign a PDF for Free",
    description: "Sign a PDF for free in your browser without uploading the file anywhere.",
    url: "https://emergepdf.com/guides/how-to-sign-a-pdf-free",
    author: { "@type": "Organization", name: "EmergePDF" },
    publisher: { "@type": "Organization", name: "EmergePDF", url: "https://emergepdf.com" },
  },
  {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to sign a PDF for free",
    step: [
      { "@type": "HowToStep", text: "Go to emergepdf.com/edit-pdf and upload your PDF." },
      { "@type": "HowToStep", text: "Click the Sign tool in the toolbar." },
      { "@type": "HowToStep", text: "Draw your signature on the signature pad that appears." },
      { "@type": "HowToStep", text: "Click on the page where you want to place the signature." },
      { "@type": "HowToStep", text: "Drag or resize the signature if needed, then click Download." },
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
      { "@type": "ListItem", position: 3, name: "How to sign a PDF free", item: "https://emergepdf.com/guides/how-to-sign-a-pdf-free" },
    ],
  },
];

export default function HowToSignAPdfFreePage() {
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
            <span>Sign a PDF free</span>
          </nav>

          <h1 className={styles.heading}>How to sign a PDF for free</h1>
          <p className={styles.meta}>3 min read</p>

          <p className={styles.intro} data-speakable="intro">
            You can sign a PDF directly in your browser without installing anything or creating an account. Draw your signature on a pad, place it on the page, and download the signed PDF. The file never leaves your device — the whole thing runs locally.
          </p>

          <Link href="/edit-pdf" className={styles.cta}>
            Sign a PDF free →
          </Link>

          <p className={styles.sectionTitle}>How to sign a PDF in your browser</p>
          <ol className={styles.steps}>
            <li className={styles.step}>
              <span className={styles.stepNum}>1</span>
              <p className={styles.stepBody}><strong>Open the tool.</strong> Go to <Link href="/edit-pdf">emergepdf.com/edit-pdf</Link> and upload your PDF by dragging it in or clicking to browse.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>2</span>
              <p className={styles.stepBody}><strong>Open the signature pad.</strong> Click the Sign button in the toolbar. A drawing pad appears — draw your signature with your mouse, trackpad, or finger on mobile.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>3</span>
              <p className={styles.stepBody}><strong>Place the signature.</strong> Click anywhere on the PDF page to place it. You can drag it to reposition or drag the corner handle to resize.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>4</span>
              <p className={styles.stepBody}><strong>Download.</strong> Click Download to save the signed PDF. The signature is baked into the file permanently.</p>
            </li>
          </ol>

          <hr className={styles.divider} />

          <p className={styles.sectionTitle}>Other ways to sign a PDF</p>
          <ol className={styles.steps}>
            <li className={styles.step}>
              <span className={styles.stepNum}>A</span>
              <p className={styles.stepBody}><strong>macOS Preview.</strong> Open the PDF → click the markup toolbar → Signature → Create Signature. Works well for one-off documents.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>B</span>
              <p className={styles.stepBody}><strong>Adobe Acrobat Reader (free).</strong> Fill & Sign tool lets you draw or type a signature. The free version supports signing but not advanced form filling.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>C</span>
              <p className={styles.stepBody}><strong>Dedicated e-signature services.</strong> DocuSign, HelloSign, or Adobe Sign for legally certified signatures with audit trails. These are paid services but required for contracts where certified e-signature compliance matters.</p>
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
              <Link href="/edit-pdf" className={styles.relatedLink}>Fill PDF</Link>
              <Link href="/compress-pdf" className={styles.relatedLink}>Compress PDF</Link>
              <Link href="/merge-pdf" className={styles.relatedLink}>Merge PDF</Link>
            </nav>
          </div>
        </div>
      </main>
    </>
  );
}
