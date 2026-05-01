import { featureRegistry } from "@/core/features/registry";

const feature = featureRegistry.pdfToWord;

export default function PdfToWordPage() {
  return <feature.entry />;
}
