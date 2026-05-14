import type { Metadata } from "next";

import { featureRegistry } from "@/core/features/registry";

export const metadata: Metadata = {
  title: "Convert PDF to Word Online Free",
  description:
    "Turn any PDF into an editable Word document with layout preserved. Free converter, no signup, download your DOCX instantly.",
  alternates: { canonical: "https://emergepdf.com/pdf-to-word" },
  openGraph: {
    title: "Convert PDF to Word Online Free",
    description: "Turn any PDF into an editable Word document with layout preserved. Free, no signup.",
    url: "https://emergepdf.com/pdf-to-word",
  },
};

const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "PDF to Word Converter",
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    url: "https://emergepdf.com/pdf-to-word",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    description: "Convert PDF files to editable Word documents online for free with layout preserved.",
    featureList: ["Converts to DOCX format", "Preserves layout and formatting", "No signup required", "Instant download"],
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
    mainEntity: [
      {
        "@type": "Question",
        name: "Does the PDF to Word converter preserve formatting?",
        acceptedAnswer: { "@type": "Answer", text: "Yes, EmergePDF uses pdf2docx to preserve the original layout, fonts, and formatting as closely as possible." },
      },
      {
        "@type": "Question",
        name: "Is the PDF to Word converter free?",
        acceptedAnswer: { "@type": "Answer", text: "Yes, converting PDFs to Word on EmergePDF is completely free with no signup required." },
      },
      {
        "@type": "Question",
        name: "Are my files stored after conversion?",
        acceptedAnswer: { "@type": "Answer", text: "Files are automatically deleted from our servers after 60 minutes. We never read your documents." },
      },
    ],
  },
];

const feature = featureRegistry.pdfToWord;

export default function PdfToWordPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <feature.entry />
    </>
  );
}
