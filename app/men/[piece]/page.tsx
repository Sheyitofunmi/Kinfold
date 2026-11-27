import type { Metadata } from "next";

import { PieceView } from "@/components/piece/piece-view";
import { pieceFor, pieceMetadata } from "@/lib/piece-page";
import { preloadPictures } from "@/lib/preload";

export async function generateMetadata({ params }: PageProps<"/men/[piece]">): Promise<Metadata> {
  return pieceMetadata("men", (await params).piece);
}

export default async function PiecePage({ params }: PageProps<"/men/[piece]">) {
  const piece = pieceFor("men", (await params).piece);
  preloadPictures([piece], 1);
  return <PieceView piece={piece} />;
}
