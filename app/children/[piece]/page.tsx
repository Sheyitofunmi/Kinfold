import type { Metadata } from "next";

import { PieceView } from "@/components/piece/piece-view";
import { pieceFor, pieceMetadata } from "@/lib/piece-page";

export async function generateMetadata({ params }: PageProps<"/children/[piece]">): Promise<Metadata> {
  return pieceMetadata("children", (await params).piece);
}

export default async function PiecePage({ params }: PageProps<"/children/[piece]">) {
  return <PieceView piece={pieceFor("children", (await params).piece)} />;
}
