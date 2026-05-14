import type { Metadata } from "next";

import { SplitPage } from "@/features/split/components/SplitPage";

export const metadata: Metadata = {
  title: "Split PDF Online Free",
  description:
    "Split a PDF into individual pages or custom page ranges instantly. No signup required. Free, fast, and private — files deleted after 60 minutes.",
  alternates: { canonical: "https://emergepdf.com/split-pdf" },
  openGraph: {
    title: "Split PDF Online Free",
    description: "Split a PDF into individual pages or custom ranges. No signup, no watermarks.",
    url: "https://emergepdf.com/split-pdf",
  },
};

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Split PDF",
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    url: "https://emergepdf.com/split-pdf",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: "Split a PDF into individual pages or custom page ranges online for free.",
    featureList: ["Split by individual pages", "Split by page range", "Split by file size", "ZIP download"],
  },
  {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to split a PDF online",
    step: [
      { "@type": "HowToStep", text: "Upload your PDF by dragging and dropping or clicking to browse." },
      { "@type": "HowToStep", text: "Choose your split mode: by pages, ranges, or file size." },
      { "@type": "HowToStep", text: "Click Split and download your files as a ZIP." },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Is the PDF splitter free?",
        acceptedAnswer: { "@type": "Answer", text: "Yes, splitting PDFs on EmergePDF is completely free with no signup required." },
      },
      {
        "@type": "Question",
        name: "Are my files stored after splitting?",
        acceptedAnswer: { "@type": "Answer", text: "Files are automatically deleted from our servers after 60 minutes. We never read your documents." },
      },
      {
        "@type": "Question",
        name: "Is there a file size limit?",
        acceptedAnswer: { "@type": "Answer", text: "The maximum file size is 50MB and 200 pages." },
      },
    ],
  },
];

export default function SplitPdfPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SplitPage />
    </>
  );
}
