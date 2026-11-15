import { RailStage } from "@/components/stage/rail-stage";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata({ path: "/" });

export default function HomePage() {
  return <RailStage />;
}
