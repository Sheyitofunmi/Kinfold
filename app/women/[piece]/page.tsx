import type { Metadata } from "next";

import { PieceView } from "@/components/piece/piece-view";
import { pieceFor, pieceMetadata } from "@/lib/piece-page";
import { preloadPictures } from "@/lib/preload";

export async function generateMetadata({ params }: PageProps<"/women/[piece]">): Promise<Metadata> {
  return pieceMetadata("women", (await params).piece);
}

export default async function PiecePage({ params }: PageProps<"/women/[piece]">) {
  const piece = pieceFor("women", (await params).piece);
  preloadPictures([piece], 1);
  return <PieceView piece={piece} />;
}
