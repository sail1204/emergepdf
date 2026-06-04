import type { Metadata } from "next";

import { SplitPage } from "@/features/split/components/SplitPage";
import styles from "../tool-content.module.css";

export const metadata: Metadata = {
  title: "Split PDF Online Free",
  description:
    "Split a PDF into individual pages or custom page ranges instantly. No signup required. Free and private — files never stored.",
  alternates: { canonical: "https://emergepdf.com/split-pdf" },
  openGraph: {
    title: "Split PDF Online Free",
    description: "Split a PDF into individual pages or custom ranges. No signup, no watermarks.",
    url: "https://emergepdf.com/split-pdf",
  },
};

const faqs = [
  {
    q: "Is there a free PDF splitter online?",
    a: "Yes. EmergePDF's PDF splitter is completely free with no signup, no account, and no watermarks on the output.",
  },
  {
    q: "Are my files stored?",
    a: "No. Files are never stored — they are processed and deleted immediately. We never read your documents.",
  },
  {
    q: "Is there a file size limit?",
    a: "Up to 50MB and 200 pages per file.",
  },
  {
    q: "Can I extract just one page from a PDF?",
    a: "Yes. Enter a single page number in the range field to get exactly that page as a standalone PDF.",
  },
  {
    q: "Will splitting preserve annotations and form fields?",
    a: "Yes. Each output file retains the original content — annotations, form fields, and embedded links are all preserved.",
  },
  {
    q: "Can I reorder pages when splitting?",
    a: "The splitter separates pages in their existing order. To change the order, use Merge PDF after splitting — upload the individual pages in the order you want.",
  },
  {
    q: "What format are the split files in?",
    a: "When splitting into multiple files, they're packaged as a ZIP download. A single page range gives you a direct PDF.",
  },
  {
    q: "Can I split a password-protected PDF?",
    a: "No. Remove the password protection first, then split.",
  },
];

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Split PDF",
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    url: "https://emergepdf.com/split-pdf",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: "Split a PDF into individual pages or custom page ranges online for free. Files are never stored.",
    featureList: ["Split by individual pages", "Split by page range", "ZIP download", "No watermarks", "Files never stored"],
  },
  {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to split a PDF online",
    step: [
      { "@type": "HowToStep", text: "Upload your PDF by dragging and dropping or clicking to browse." },
      { "@type": "HowToStep", text: "Choose your split mode: by pages or custom ranges." },
      { "@type": "HowToStep", text: "Click Split and download your files — individually or as a ZIP." },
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
      { "@type": "ListItem", position: 2, name: "Split PDF", item: "https://emergepdf.com/split-pdf" },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Split PDF Online Free",
    url: "https://emergepdf.com/split-pdf",
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["[data-speakable='intro']", "[data-speakable='answer']"],
    },
  },
];

export default function SplitPdfPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SplitPage />
      <section className={styles.contentSection}>
        <p className={styles.intro} data-speakable="intro">
          Splitting separates pages into individual files or groups. Most common use: pulling a single page out of a multi-page scan, breaking a long report into chapters, or trimming a document down to just the section you need to share.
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
