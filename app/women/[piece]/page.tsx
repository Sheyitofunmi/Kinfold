import type { Metadata } from "next";

import { PieceView } from "@/components/piece/piece-view";
import { pieceFor, pieceMetadata } from "@/lib/piece-page";

export async function generateMetadata({ params }: PageProps<"/women/[piece]">): Promise<Metadata> {
  return pieceMetadata("women", (await params).piece);
}

export default async function PiecePage({ params }: PageProps<"/women/[piece]">) {
  return <PieceView piece={pieceFor("women", (await params).piece)} />;
}
