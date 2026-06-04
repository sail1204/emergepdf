import type { Metadata } from "next";

import { featureRegistry } from "@/core/features/registry";
import styles from "../tool-content.module.css";

export const metadata: Metadata = {
  title: "Fill PDF Online Free — Sign, Annotate & Edit",
  description:
    "Add text, signatures, tick marks, and whiteout to any PDF. 100% in your browser — files never leave your device. Free, no signup.",
  alternates: { canonical: "https://emergepdf.com/edit-pdf" },
  openGraph: {
    title: "Fill PDF Online Free — Sign, Annotate & Edit",
    description: "Add text, signatures, tick marks, and whiteout. Files never leave your browser. Free, no signup.",
    url: "https://emergepdf.com/edit-pdf",
  },
};

const faqs = [
  {
    q: "Do my files leave my device?",
    a: "No. Fill PDF is 100% client-side — all processing happens in your browser. Your files never leave your device.",
  },
  {
    q: "Can I fill in a PDF form for free online?",
    a: "Yes. Fill PDF is completely free with no signup and no account. Everything runs in your browser — nothing is uploaded.",
  },
  {
    q: "Can I sign a PDF with EmergePDF?",
    a: "Yes. Use the Sign tool to draw your signature on the pad, then click anywhere on the page to place it. You can move and resize it after placing.",
  },
  {
    q: "Can I fill in actual PDF form fields?",
    a: "Fill PDF lets you place text anywhere on the page, which works for most forms. For PDFs with interactive AcroForm fields, the text tool places text on top of the field rather than filling it natively.",
  },
  {
    q: "What happens if I close the tab without downloading?",
    a: "Your work is not saved between sessions. Download the filled PDF before closing the tab — there's no way to recover it afterward.",
  },
  {
    q: "Can I use Fill PDF on mobile?",
    a: "Yes, the tool works on mobile browsers. Placing annotations is easier with a stylus or on a larger screen, but it works fine with touch.",
  },
  {
    q: "Is a drawn signature legally valid?",
    a: "A drawn signature on a PDF can be legally valid in many jurisdictions when both parties agree to electronic signatures. For contracts with strict compliance requirements (like eIDAS), use a dedicated e-signature service.",
  },
  {
    q: "Can I undo mistakes?",
    a: "Yes. Use the Undo button to remove the last annotation, or Clear All to start over on the current page.",
  },
];

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Fill PDF",
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    url: "https://emergepdf.com/edit-pdf",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: "Fill, sign, and annotate PDF files directly in your browser — files never leave your device.",
    featureList: ["Add text", "Draw and place signature", "Whiteout tool", "Tick mark stamp", "Cross mark stamp", "Move and resize annotations", "Undo and clear all", "100% client-side"],
  },
  {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to fill and sign a PDF online",
    step: [
      { "@type": "HowToStep", text: "Upload your PDF by dragging and dropping or clicking to browse." },
      { "@type": "HowToStep", text: "Select a tool — Text, Sign, Whiteout, Tick, or Cross — and click on the page to place it." },
      { "@type": "HowToStep", text: "Move or resize annotations as needed, then click Download to save your filled PDF." },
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
      { "@type": "ListItem", position: 2, name: "Fill PDF", item: "https://emergepdf.com/edit-pdf" },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Fill PDF Online Free — Sign, Annotate & Edit",
    url: "https://emergepdf.com/edit-pdf",
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["[data-speakable='intro']", "[data-speakable='answer']"],
    },
  },
];

const feature = featureRegistry.edit;

export default function EditPdfPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <feature.entry />
      <section className={styles.contentSection}>
        <p className={styles.intro} data-speakable="intro">
          Everything in Fill PDF runs in your browser — the file is never uploaded anywhere. Your device renders the PDF, you place annotations on top, and the download bakes those annotations into the file permanently. Close the tab without downloading and the work is gone.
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
