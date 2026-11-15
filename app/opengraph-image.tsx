import { findPiece, type Piece } from "@/lib/catalog";
import { shareContentType, shareImage, shareSize } from "@/lib/share-image";

export const alt = "KINFOLD women's pieces on a rail: a satin gown, a slip gown and a feather jacket";
export const size = shareSize;
export const contentType = shareContentType;

export default function Image() {
  const pieces = ["gathered-satin-gown", "liquid-slip-gown", "feather-jacket"].flatMap((id) => {
    const piece = findPiece(id);
    return piece ? [piece] : ([] as Piece[]);
  });
  return shareImage({ eyebrow: "Women", title: "The fitting room", pieces, wall: "day" });
}
