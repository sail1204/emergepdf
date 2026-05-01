import type { ProductFeature } from "@/core/features";
import { EditPage } from "./components/EditPage";

export const editFeature: ProductFeature = {
  key: "edit",
  name: "Fill PDF",
  route: "/edit-pdf",
  enabled: true,
  summary: "Add text, signatures, tick marks, and whiteout to any PDF.",
  entry: EditPage,
  processing: {
    endpoint: "",
    acceptedMimeTypes: ["application/pdf"],
    maxFileSizeMb: 50,
  },
};
