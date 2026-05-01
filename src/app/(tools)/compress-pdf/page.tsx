import { featureRegistry } from "@/core/features/registry";

const feature = featureRegistry.compress;

export default function CompressPdfPage() {
  return <feature.entry />;
}
