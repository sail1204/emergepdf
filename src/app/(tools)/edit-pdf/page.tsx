import type { Metadata } from "next";

import { featureRegistry } from "@/core/features/registry";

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
    featureList: ["Add text", "Draw and place signature", "Whiteout tool", "Tick mark stamp", "Cross mark stamp", "Move and resize annotations", "Undo and clear all"],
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
    mainEntity: [
      {
        "@type": "Question",
        name: "Do my files leave my device when using Fill PDF?",
        acceptedAnswer: { "@type": "Answer", text: "No. Fill PDF is 100% client-side — all annotation processing happens in your browser. Your files never leave your device." },
      },
      {
        "@type": "Question",
        name: "Is Fill PDF free?",
        acceptedAnswer: { "@type": "Answer", text: "Yes, filling and signing PDFs on EmergePDF is completely free with no signup required." },
      },
      {
        "@type": "Question",
        name: "Can I sign a PDF with EmergePDF?",
        acceptedAnswer: { "@type": "Answer", text: "Yes. Use the Sign tool to draw your signature on the pad, then click to place it anywhere on the page." },
      },
    ],
  },
];

const feature = featureRegistry.edit;

export default function EditPdfPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <feature.entry />
    </>
  );
}
