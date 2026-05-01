import type { Metadata } from "next";

import { SplitPage } from "@/features/split/components/SplitPage";

export const metadata: Metadata = {
  title: "Split PDF into pages — EmergePDF",
  description:
    "Extract the pages you need. Select individually or by range. Free, no sign-up required.",
};

export default function SplitPdfPage() {
  return <SplitPage />;
}
