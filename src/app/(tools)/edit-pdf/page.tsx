import { featureRegistry } from "@/core/features/registry";

const feature = featureRegistry.edit;

export default function EditPdfPage() {
  return <feature.entry />;
}
