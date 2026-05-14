import type { Metadata } from "next";

import { featureRegistry } from "@/core/features/registry";

export const metadata: Metadata = {
  title: "Merge PDF Files Online Free",
  description:
    "Combine multiple PDFs into one file in seconds. Drag, reorder, and merge — no account needed, no watermarks, files deleted after 60 minutes.",
  alternates: { canonical: "https://emergepdf.com/merge-pdf" },
  openGraph: {
    title: "Merge PDF Files Online Free",
    description: "Combine multiple PDFs into one. Drag, reorder, and merge — no signup, no watermarks.",
    url: "https://emergepdf.com/merge-pdf",
  },
};

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Merge PDF",
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    url: "https://emergepdf.com/merge-pdf",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: "Combine multiple PDF files into a single document online for free.",
    featureList: ["Merge multiple PDFs", "Drag to reorder files", "No watermarks", "No signup required"],
  },
  {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to merge PDF files online",
    step: [
      { "@type": "HowToStep", text: "Upload two or more PDF files." },
      { "@type": "HowToStep", text: "Drag to reorder them as needed." },
      { "@type": "HowToStep", text: "Click Merge and download the combined PDF." },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Is merging PDFs free?",
        acceptedAnswer: { "@type": "Answer", text: "Yes, merging PDFs on EmergePDF is completely free with no signup required." },
      },
      {
        "@type": "Question",
        name: "How many PDFs can I merge at once?",
        acceptedAnswer: { "@type": "Answer", text: "You can merge as many PDFs as you like, up to 50MB total file size." },
      },
      {
        "@type": "Question",
        name: "Are my files stored after merging?",
        acceptedAnswer: { "@type": "Answer", text: "Files are automatically deleted from our servers after 60 minutes. We never read your documents." },
      },
    ],
  },
];

const feature = featureRegistry.merge;

export default function MergePdfPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <feature.entry />
    </>
  );
}
