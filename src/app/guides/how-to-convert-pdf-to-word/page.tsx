import type { Metadata } from "next";
import Link from "next/link";

import styles from "../guides.module.css";

export const metadata: Metadata = {
  title: "How to Convert PDF to Word — Free Online",
  description:
    "Convert a PDF to an editable Word document free. Works on text-based PDFs — layout, tables, and fonts are preserved. Download your DOCX in seconds.",
  alternates: { canonical: "https://emergepdf.com/guides/how-to-convert-pdf-to-word" },
  openGraph: {
    title: "How to Convert PDF to Word Free",
    description: "Convert a PDF to editable Word (DOCX). Layout preserved. Free, no signup.",
    url: "https://emergepdf.com/guides/how-to-convert-pdf-to-word",
  },
};

const faqs = [
  {
    q: "Why doesn't my converted Word document look exactly like the PDF?",
    a: "PDF and Word use different layout engines. PDFs describe exact positions on a page; Word uses a flow-based layout with paragraphs and styles. Tables, multi-column layouts, and custom fonts sometimes need manual cleanup after conversion.",
  },
  {
    q: "Can I convert a scanned PDF to Word?",
    a: "Not with this tool. Scanned PDFs are stored as images — there's no text to extract. You'd need OCR (optical character recognition) software first, such as Adobe Acrobat Pro or Google Drive's built-in OCR.",
  },
  {
    q: "Is the converted Word file editable?",
    a: "Yes. The output is a standard .docx file you can open and edit in Microsoft Word, Google Docs, or LibreOffice.",
  },
  {
    q: "Does converting PDF to Word preserve images?",
    a: "Yes. Images embedded in the PDF are carried over into the Word document.",
  },
  {
    q: "Is there a free way to convert PDF to Word without uploading it?",
    a: "Microsoft Word (2013 and later) can open PDF files directly and convert them locally. Go to File → Open → select your PDF. For older versions, an online converter is the easiest option.",
  },
];

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "How to Convert PDF to Word",
    description: "Convert a PDF to an editable Word document free, with layout preserved.",
    url: "https://emergepdf.com/guides/how-to-convert-pdf-to-word",
    author: { "@type": "Organization", name: "EmergePDF" },
    publisher: { "@type": "Organization", name: "EmergePDF", url: "https://emergepdf.com" },
  },
  {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to convert PDF to Word online for free",
    step: [
      { "@type": "HowToStep", text: "Go to emergepdf.com/pdf-to-word." },
      { "@type": "HowToStep", text: "Upload your PDF by dragging it in or clicking to browse." },
      { "@type": "HowToStep", text: "Wait for the conversion — layout is preserved automatically." },
      { "@type": "HowToStep", text: "Download your editable .docx file." },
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
      { "@type": "ListItem", position: 3, name: "How to convert PDF to Word", item: "https://emergepdf.com/guides/how-to-convert-pdf-to-word" },
    ],
  },
];

export default function HowToConvertPdfToWordPage() {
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
            <span>Convert PDF to Word</span>
          </nav>

          <h1 className={styles.heading}>How to convert PDF to Word</h1>
          <p className={styles.meta}>4 min read</p>

          <p className={styles.intro} data-speakable="intro">
            Converting a PDF to Word reconstructs the document in an editable format — tables, columns, fonts, and spacing are carried over as closely as possible. It works well on text-based PDFs. Scanned PDFs are stored as images, so there's no text to extract without OCR.
          </p>

          <Link href="/pdf-to-word" className={styles.cta}>
            Convert PDF to Word free →
          </Link>

          <p className={styles.sectionTitle}>How to convert online (free, no software)</p>
          <ol className={styles.steps}>
            <li className={styles.step}>
              <span className={styles.stepNum}>1</span>
              <p className={styles.stepBody}><strong>Upload your PDF</strong> at <Link href="/pdf-to-word">emergepdf.com/pdf-to-word</Link>. Drag it in or click to browse.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>2</span>
              <p className={styles.stepBody}><strong>Wait for the conversion.</strong> Layout is preserved automatically — tables, multi-column text, and embedded images are all handled.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>3</span>
              <p className={styles.stepBody}><strong>Download and open.</strong> The output is a .docx file, compatible with Microsoft Word, Google Docs, and LibreOffice. Edit it like any other Word document.</p>
            </li>
          </ol>

          <hr className={styles.divider} />

          <p className={styles.sectionTitle}>Other methods</p>
          <ol className={styles.steps}>
            <li className={styles.step}>
              <span className={styles.stepNum}>A</span>
              <p className={styles.stepBody}><strong>Microsoft Word (2013+).</strong> Open Word → File → Open → select your PDF. Word converts it locally without any upload. Works well for simple layouts.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>B</span>
              <p className={styles.stepBody}><strong>Google Drive.</strong> Upload the PDF to Drive → right-click → Open with Google Docs. Google converts it to a Docs file in place. Free and requires no software.</p>
            </li>
            <li className={styles.step}>
              <span className={styles.stepNum}>C</span>
              <p className={styles.stepBody}><strong>Adobe Acrobat Pro.</strong> Export PDF → Microsoft Word. The most accurate conversion for complex layouts, but requires a paid subscription.</p>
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
              <Link href="/pdf-to-word" className={styles.relatedLink}>PDF to Word</Link>
              <Link href="/compress-pdf" className={styles.relatedLink}>Compress PDF</Link>
              <Link href="/split-pdf" className={styles.relatedLink}>Split PDF</Link>
            </nav>
          </div>
        </div>
      </main>
    </>
  );
}
