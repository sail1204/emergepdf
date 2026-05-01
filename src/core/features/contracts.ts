import type { ComponentType } from "react";

export type ProductFeatureKey =
  | "merge"
  | "split"
  | "compress"
  | "pdfToWord"
  | "edit";

export type ProcessingConfig = {
  endpoint: string;
  acceptedMimeTypes: string[];
  maxFileSizeMb: number;
};

export type ProductFeature = {
  key: ProductFeatureKey;
  name: string;
  route: `/${string}`;
  enabled: boolean;
  summary: string;
  entry: ComponentType;
  processing: ProcessingConfig;
};
