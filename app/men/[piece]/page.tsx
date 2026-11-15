import type { Metadata } from "next";

import { PieceView } from "@/components/piece/piece-view";
import { pieceFor, pieceMetadata } from "@/lib/piece-page";

export async function generateMetadata({ params }: PageProps<"/men/[piece]">): Promise<Metadata> {
  return pieceMetadata("men", (await params).piece);
}

export default async function PiecePage({ params }: PageProps<"/men/[piece]">) {
  return <PieceView piece={pieceFor("men", (await params).piece)} />;
}
