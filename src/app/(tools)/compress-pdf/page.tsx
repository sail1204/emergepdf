import type { Metadata } from "next";

import { featureRegistry } from "@/core/features/registry";
import styles from "../tool-content.module.css";

export const metadata: Metadata = {
  title: "Compress PDF Online Free — Reduce File Size",
  description:
    "Shrink your PDF file size without losing quality. Choose compression level — highest, medium, or low. Free, no signup, files never stored.",
  alternates: { canonical: "https://emergepdf.com/compress-pdf" },
  openGraph: {
    title: "Compress PDF Online Free — Reduce File Size",
    description: "Shrink PDF file size without losing quality. Three compression levels. Free, no signup.",
    url: "https://emergepdf.com/compress-pdf",
  },
};

const faqs = [
  {
    q: "Does compressing a PDF reduce quality?",
    a: "It depends on the level you choose. Low compression keeps quality close to the original. Highest compression achieves the smallest file size but reduces image sharpness noticeably.",
  },
  {
    q: "Is there a free PDF compressor with no signup?",
    a: "Yes. EmergePDF's PDF compressor is completely free with no signup, no account, and no watermarks on the output.",
  },
  {
    q: "Are my files stored?",
    a: "No. Files are never stored — they are processed and deleted immediately. We never read your documents.",
  },
  {
    q: "How much smaller will my PDF get?",
    a: "Depends on the content. Image-heavy PDFs often shrink 60–80% at highest compression. Text-only PDFs typically see 20–30% reduction — there's less image data to work with.",
  },
  {
    q: "Will the compressed file look different on screen?",
    a: "At Low compression, the difference is barely visible. At Highest, images lose some sharpness — fine for emailing, not ideal if you're going to print it.",
  },
  {
    q: "Can I compress a password-protected PDF?",
    a: "No. Remove the password protection first, then compress. You can re-lock it after if needed.",
  },
  {
    q: "Does compression affect searchable text?",
    a: "No. Text content and searchability are fully preserved at all compression levels. Only image resolution is affected.",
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
    name: "Compress PDF",
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    url: "https://emergepdf.com/compress-pdf",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: "Reduce PDF file size online for free with three compression levels. Files are never stored.",
    featureList: ["Highest compression", "Medium compression", "Low compression", "Shows size savings", "No watermarks", "Files never stored"],
  },
  {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to compress a PDF online",
    step: [
      { "@type": "HowToStep", text: "Upload your PDF by dragging and dropping or clicking to browse." },
      { "@type": "HowToStep", text: "Choose a compression level: Highest, Medium, or Low." },
      { "@type": "HowToStep", text: "Click Compress and download your smaller PDF." },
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
      { "@type": "ListItem", position: 2, name: "Compress PDF", item: "https://emergepdf.com/compress-pdf" },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Compress PDF Online Free",
    url: "https://emergepdf.com/compress-pdf",
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["[data-speakable='intro']", "[data-speakable='answer']"],
    },
  },
];

const feature = featureRegistry.compress;

export default function CompressPdfPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <feature.entry />
      <section className={styles.contentSection}>
        <p className={styles.intro} data-speakable="intro">
          PDF compression works by resampling embedded images and stripping metadata the reader doesn't need. Text, form fields, and links are untouched — the file opens identically in any PDF viewer, just takes up less space on disk.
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
