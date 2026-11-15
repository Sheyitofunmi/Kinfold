import { notFound } from "next/navigation";

import { findPiece, piecesIn } from "@/lib/catalog";
import { pieceShareImage, shareContentType, shareSize } from "@/lib/share-image";

export const alt = "A children's piece from KINFOLD, hanging on a rail";
export const size = shareSize;
export const contentType = shareContentType;
// Drawn once at build time for every piece; unknown pieces have no card.
export const dynamicParams = false;

export function generateStaticParams() {
  return piecesIn("children").map((piece) => ({ piece: piece.id }));
}

export default async function Image({ params }: { params: Promise<{ piece: string }> }) {
  const piece = findPiece((await params).piece);
  if (!piece || piece.department !== "children") notFound();
  return pieceShareImage(piece, "Children", "day");
}
