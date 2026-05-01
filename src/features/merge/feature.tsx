import type { ProductFeature } from "@/core/features";

import { MergePage } from "./components/MergePage";

export const mergeFeature: ProductFeature = {
  key: "merge",
  name: "Merge PDF",
  route: "/merge-pdf",
  enabled: true,
  summary: "Combine multiple PDFs in the right order.",
  entry: MergePage,
  processing: {
    endpoint: "/api/merge",
    acceptedMimeTypes: ["application/pdf"],
    maxFileSizeMb: 50,
  },
};
