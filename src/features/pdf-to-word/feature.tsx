import type { ProductFeature } from "@/core/features";
import { PdfToWordPage } from "./components/PdfToWordPage";

export const pdfToWordFeature: ProductFeature = {
  key: "pdfToWord",
  name: "PDF to Word",
  route: "/pdf-to-word",
  enabled: true,
  summary: "Turn PDFs into editable Word files.",
  entry: PdfToWordPage,
  processing: {
    endpoint: "/api/pdf-to-word",
    acceptedMimeTypes: ["application/pdf"],
    maxFileSizeMb: 50,
  },
};
