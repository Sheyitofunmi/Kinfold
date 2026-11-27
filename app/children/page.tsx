import { MobileStage } from "@/components/stage/mobile-stage";
import { railPieces } from "@/lib/catalog";
import { createMetadata } from "@/lib/metadata";
import { preloadPictures } from "@/lib/preload";

export const metadata = createMetadata({
  title: "Children",
  description: "Little pieces for ages 2 to 8, hanging from a mobile that turns by itself. Spin it and choose one.",
  path: "/children",
});

export default function ChildrenPage() {
  preloadPictures(railPieces("children"), 6);
  return <MobileStage />;
}
