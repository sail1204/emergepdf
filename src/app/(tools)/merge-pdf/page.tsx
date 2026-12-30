import type { Metadata } from "next";

import { featureRegistry } from "@/core/features/registry";
import styles from "../tool-content.module.css";

export const metadata: Metadata = {
  title: "Merge PDF Files Online Free",
  description:
    "Combine multiple PDFs into one file in seconds. Drag, reorder, and merge — no account needed, no watermarks, files never stored.",
  alternates: { canonical: "https://emergepdf.com/merge-pdf" },
  openGraph: {
    title: "Merge PDF Files Online Free",
    description: "Combine multiple PDFs into one. Drag, reorder, and merge — no signup, no watermarks.",
    url: "https://emergepdf.com/merge-pdf",
  },
};

const faqs = [
  {
    q: "Can I merge PDF files for free online?",
    a: "Yes. EmergePDF's PDF merger is completely free with no signup, no account, and no watermarks on the output.",
  },
  {
    q: "How many PDFs can I merge at once?",
    a: "No hard limit on file count. Each file can be up to 50MB, with 200 pages in total.",
  },
  {
    q: "Are my files stored?",
    a: "No. Files are never stored — they are processed and deleted immediately. We never read your documents.",
  },
  {
    q: "Does merging preserve bookmarks and links?",
    a: "Internal links within each document are preserved. Cross-document bookmarks are not carried over into the merged file.",
  },
  {
    q: "Can I merge PDFs with different page sizes?",
    a: "Yes. Pages keep their original dimensions — A4 and Letter-size pages can coexist in one merged PDF.",
  },
  {
    q: "Can I merge password-protected PDFs?",
    a: "No. Remove the password protection from each file before merging.",
  },
  {
    q: "Will the merged PDF have watermarks?",
    a: "No. The output is a clean PDF with no watermarks added.",
  },
  {
    q: "Can I change the page order before merging?",
    a: "Yes. Drag the file thumbnails into the order you want before clicking Merge.",
  },
];

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Merge PDF",
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    url: "https://emergepdf.com/merge-pdf",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: "Combine multiple PDF files into a single document online for free. Files are never stored.",
    featureList: ["Merge multiple PDFs", "Drag to reorder files", "No watermarks", "No signup required", "Files never stored"],
  },
  {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to merge PDF files online",
    step: [
      { "@type": "HowToStep", text: "Upload two or more PDF files." },
      { "@type": "HowToStep", text: "Drag thumbnails to reorder them as needed." },
      { "@type": "HowToStep", text: "Click Merge and download the combined PDF." },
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
      { "@type": "ListItem", position: 2, name: "Merge PDF", item: "https://emergepdf.com/merge-pdf" },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Merge PDF Files Online Free",
    url: "https://emergepdf.com/merge-pdf",
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["[data-speakable='intro']", "[data-speakable='answer']"],
    },
  },
];

const feature = featureRegistry.merge;

export default function MergePdfPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <feature.entry />
      <section className={styles.contentSection}>
        <p className={styles.intro} data-speakable="intro">
          Merging joins separate PDFs into one continuous document. Page order follows the file order you set — drag the thumbnails to rearrange before hitting Merge. There is no limit on how many files you can combine: each can be up to 50MB, with 200 pages in total.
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
