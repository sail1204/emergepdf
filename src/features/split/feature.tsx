import type { ProductFeature } from "@/core/features";

import { SplitPage } from "./components/SplitPage";

export const splitFeature: ProductFeature = {
  key: "split",
  name: "Split PDF",
  route: "/split-pdf",
  enabled: true,
  summary: "Break a PDF into pages or page ranges.",
  entry: SplitPage,
  processing: {
    endpoint: "/api/split",
    acceptedMimeTypes: ["application/pdf"],
    maxFileSizeMb: 50,
  },
};
