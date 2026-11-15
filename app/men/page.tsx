import { ConveyorStage } from "@/components/stage/conveyor-stage";
import { createMetadata } from "@/lib/metadata";

export const metadata = createMetadata({
  title: "Men",
  description: "The night shift: the men's pieces travel a conveyor in the dark. Spin it and take one down.",
  path: "/men",
});

export default function MenPage() {
  return <ConveyorStage />;
}
