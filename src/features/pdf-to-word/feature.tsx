import { ToolPageShell } from "@/shared/ui/tool-page-shell";

import type { ProductFeature } from "@/core/features";

function PdfToWordFeaturePage() {
  return (
    <ToolPageShell
      title="PDF to Word"
      description="Convert PDFs into editable Word documents."
    />
  );
}

export const pdfToWordFeature: ProductFeature = {
  key: "pdfToWord",
  name: "PDF to Word",
  route: "/pdf-to-word",
  enabled: true,
  summary: "Turn PDFs into editable Word files.",
  entry: PdfToWordFeaturePage,
  processing: {
    endpoint: "/api/pdf-to-word",
    acceptedMimeTypes: ["application/pdf"],
    maxFileSizeMb: 50,
  },
};
