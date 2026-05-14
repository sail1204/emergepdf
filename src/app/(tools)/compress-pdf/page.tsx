import type { Metadata } from "next";

import { featureRegistry } from "@/core/features/registry";

export const metadata: Metadata = {
  title: "Compress PDF Online Free — Reduce File Size",
  description:
    "Shrink your PDF file size without losing quality. Choose compression level — highest, medium, or low. Free, no signup, files deleted after 60 minutes.",
  alternates: { canonical: "https://emergepdf.com/compress-pdf" },
  openGraph: {
    title: "Compress PDF Online Free — Reduce File Size",
    description: "Shrink PDF file size without losing quality. Three compression levels. Free, no signup.",
    url: "https://emergepdf.com/compress-pdf",
  },
};

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Compress PDF",
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    url: "https://emergepdf.com/compress-pdf",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: "Reduce PDF file size online for free with three compression levels.",
    featureList: ["Highest compression", "Medium compression", "Low compression", "Shows size savings", "No watermarks"],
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
    mainEntity: [
      {
        "@type": "Question",
        name: "Does compressing a PDF reduce quality?",
        acceptedAnswer: { "@type": "Answer", text: "It depends on the compression level you choose. Low compression preserves near-original quality. Highest compression reduces quality more but achieves the smallest file size." },
      },
      {
        "@type": "Question",
        name: "Is the PDF compressor free?",
        acceptedAnswer: { "@type": "Answer", text: "Yes, compressing PDFs on EmergePDF is completely free with no signup required." },
      },
      {
        "@type": "Question",
        name: "Are my files stored after compressing?",
        acceptedAnswer: { "@type": "Answer", text: "Files are automatically deleted from our servers after 60 minutes. We never read your documents." },
      },
    ],
  },
];

const feature = featureRegistry.compress;

export default function CompressPdfPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <feature.entry />
    </>
  );
}
