import { featureRegistry } from "@/core/features/registry";

const feature = featureRegistry.merge;

export default function MergePdfPage() {
  return <feature.entry />;
}
