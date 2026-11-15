import { findPiece, type Piece } from "@/lib/catalog";
import { shareContentType, shareImage, shareSize } from "@/lib/share-image";

export const alt = "KINFOLD children's pieces on a rail: a smocked dress, a flutter dress and a pinafore";
export const size = shareSize;
export const contentType = shareContentType;

export default function Image() {
  const pieces = ["smocked-dress", "gauze-flutter-dress", "chambray-pinafore"].flatMap((id) => {
    const piece = findPiece(id);
    return piece ? [piece] : ([] as Piece[]);
  });
  return shareImage({ eyebrow: "Children", title: "The mobile", pieces, wall: "day" });
}
