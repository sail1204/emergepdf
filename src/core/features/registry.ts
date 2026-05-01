import { compressFeature } from "@/features/compress/feature";
import { editFeature } from "@/features/edit/feature";
import { mergeFeature } from "@/features/merge/feature";
import { pdfToWordFeature } from "@/features/pdf-to-word/feature";
import { splitFeature } from "@/features/split/feature";

export const featureRegistry = {
  merge: mergeFeature,
  split: splitFeature,
  compress: compressFeature,
  pdfToWord: pdfToWordFeature,
  edit: editFeature,
};

export function getEnabledFeatures() {
  return Object.values(featureRegistry).filter((feature) => feature.enabled);
}
