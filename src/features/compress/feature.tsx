import type { ProductFeature } from "@/core/features";

import { CompressPage } from "./components/CompressPage";

export const compressFeature: ProductFeature = {
  key: "compress",
  name: "Compress PDF",
  route: "/compress-pdf",
  enabled: true,
  summary: "Shrink PDFs with quality-focused compression.",
  entry: CompressPage,
  processing: {
    endpoint: "/api/compress",
    acceptedMimeTypes: ["application/pdf"],
    maxFileSizeMb: 50,
  },
};
