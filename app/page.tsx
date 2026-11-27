import { RailStage } from "@/components/stage/rail-stage";
import { railPieces } from "@/lib/catalog";
import { createMetadata } from "@/lib/metadata";
import { preloadPictures } from "@/lib/preload";

export const metadata = createMetadata({ path: "/" });

export default function HomePage() {
  preloadPictures(railPieces("women"), 6);
  return <RailStage />;
}
