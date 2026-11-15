import { findPiece, type Piece } from "@/lib/catalog";
import { shareContentType, shareImage, shareSize } from "@/lib/share-image";

export const alt = "KINFOLD men's pieces on a rail in the dark: a striped shirt, a camp shirt and a rugby shirt";
export const size = shareSize;
export const contentType = shareContentType;

export default function Image() {
  const pieces = ["poplin-stripe-shirt", "linen-camp-shirt", "hoop-rugby-shirt"].flatMap((id) => {
    const piece = findPiece(id);
    return piece ? [piece] : ([] as Piece[]);
  });
  return shareImage({ eyebrow: "Men", title: "The night shift", pieces, wall: "night" });
}
