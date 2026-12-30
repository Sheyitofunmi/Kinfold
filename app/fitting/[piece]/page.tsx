import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { FittingRoom } from "@/components/piece/fitting-room";
import { fittingMode } from "@/lib/fitting/clothsy";
import { readerOn } from "@/lib/fitting/notes";
import { fittingCandidate, fittingPictures } from "@/lib/fitting/pieces";
import { createMetadata } from "@/lib/metadata";

// Whether the room is open depends on the server's settings at the time of the visit.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/fitting/[piece]">): Promise<Metadata> {
  const piece = fittingCandidate((await params).piece);
  // A room for one visitor and their own photo: search engines are asked to skip it.
  return createMetadata({
    title: piece ? `First fitting: ${piece.name}` : "Piece not found",
    description: "Try a piece on in the glass, and hear in plain words how it sits.",
    path: piece ? `/fitting/${piece.id}` : "/",
    noIndex: true,
  });
}

export default async function FittingPage({ params }: PageProps<"/fitting/[piece]">) {
  const piece = fittingCandidate((await params).piece);
  const mode = fittingMode();
  if (!piece || mode === "off") notFound();
  if (mode === "live" && !fittingPictures[piece.id]) notFound();

  return <FittingRoom piece={piece} mode={mode} reader={readerOn()} />;
}
