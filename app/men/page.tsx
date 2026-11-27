import { ConveyorStage } from "@/components/stage/conveyor-stage";
import { railPieces } from "@/lib/catalog";
import { createMetadata } from "@/lib/metadata";
import { preloadPictures } from "@/lib/preload";

export const metadata = createMetadata({
  title: "Men",
  description: "The night shift: the men's pieces travel a conveyor in the dark. Spin it and take one down.",
  path: "/men",
});

export default function MenPage() {
  preloadPictures(railPieces("men"), 7);
  return <ConveyorStage />;
}
