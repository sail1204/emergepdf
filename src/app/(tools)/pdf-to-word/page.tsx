import type { Metadata } from "next";

import { featureRegistry } from "@/core/features/registry";
import styles from "../tool-content.module.css";

export const metadata: Metadata = {
  title: "Convert PDF to Word Online Free",
  description:
    "Turn any PDF into an editable Word document with layout preserved. Free converter, no signup, files never stored, download your DOCX instantly.",
  alternates: { canonical: "https://emergepdf.com/pdf-to-word" },
  openGraph: {
    title: "Convert PDF to Word Online Free",
    description: "Turn any PDF into an editable Word document with layout preserved. Free, no signup.",
    url: "https://emergepdf.com/pdf-to-word",
  },
};

const faqs = [
  {
    q: "Does the PDF to Word converter preserve formatting?",
    a: "Yes, the converter preserves the original layout, fonts, and formatting as closely as possible. Complex multi-column layouts may need some minor cleanup after conversion.",
  },
  {
    q: "Is there a free PDF to Word converter online?",
    a: "Yes. EmergePDF converts PDF to Word completely free with no signup, no account, and no watermarks.",
  },
  {
    q: "Are my files stored?",
    a: "No. Files are never stored — they are processed and deleted immediately. We never read your documents.",
  },
  {
    q: "Does it work with scanned PDFs?",
    a: "No. Scanned PDFs are images, not text. The converter only works on PDFs that contain selectable text. Scanned documents need OCR first, which isn't currently supported.",
  },
  {
    q: "What Word format does it output?",
    a: ".docx — compatible with Microsoft Word 2007 and later, LibreOffice, and Google Docs.",
  },
  {
    q: "Can I convert a multi-page PDF?",
    a: "Yes. All pages are converted and included in the output .docx file.",
  },
  {
    q: "Why does my converted document look slightly different?",
    a: "PDF and Word use different layout engines. Some fonts, spacing, and table structures can't be reproduced exactly. The converter gets close, but very complex PDFs may need manual formatting adjustments.",
  },
  {
    q: "What's the file size limit?",
    a: "Up to 50MB per file.",
  },
];

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "PDF to Word Converter",
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    url: "https://emergepdf.com/pdf-to-word",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: "Convert PDF files to editable Word documents online for free with layout preserved. Files are never stored.",
    featureList: ["Converts to DOCX format", "Preserves layout and formatting", "No signup required", "Instant download", "Files never stored"],
  },
  {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to convert a PDF to Word online",
    step: [
      { "@type": "HowToStep", text: "Upload your PDF by dragging and dropping or clicking to browse." },
      { "@type": "HowToStep", text: "Wait for the conversion to complete — layout is preserved automatically." },
      { "@type": "HowToStep", text: "Download your editable Word DOCX file." },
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
      { "@type": "ListItem", position: 2, name: "PDF to Word", item: "https://emergepdf.com/pdf-to-word" },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Convert PDF to Word Online Free",
    url: "https://emergepdf.com/pdf-to-word",
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["[data-speakable='intro']", "[data-speakable='answer']"],
    },
  },
];

const feature = featureRegistry.pdfToWord;

export default function PdfToWordPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <feature.entry />
      <section className={styles.contentSection}>
        <p className={styles.intro} data-speakable="intro">
          The converter reconstructs the PDF's layout in .docx format — tables, columns, font sizes, and spacing are carried over as closely as the conversion allows. Text-based PDFs convert well. Scanned PDFs are images, so they can't be converted without OCR, which isn't currently supported.
        </p>
        <p className={styles.faqHeading}>Common questions</p>
        <dl className={styles.faqList}>
          {faqs.map((faq) => (
            <div key={faq.q}>
              <dt className={styles.question}>{faq.q}</dt>
              <dd className={styles.answer} data-speakable="answer">{faq.a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
