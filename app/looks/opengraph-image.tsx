import { findPiece, type Piece } from "@/lib/catalog";
import { shareContentType, shareImage, shareSize } from "@/lib/share-image";

export const alt = "A KINFOLD look on a rail: a billow blouse over a satin wide trouser";
export const size = shareSize;
export const contentType = shareContentType;

export default function Image() {
  const pieces = ["billow-blouse", "satin-wide-trouser"].flatMap((id) => {
    const piece = findPiece(id);
    return piece ? [piece] : ([] as Piece[]);
  });
  return shareImage({ eyebrow: "Looks", title: "Whole outfits, put together", pieces, wall: "day" });
}
