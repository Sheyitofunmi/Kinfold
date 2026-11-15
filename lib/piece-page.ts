import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { findPiece, type Department, type Piece } from "@/lib/catalog";
import { createMetadata } from "@/lib/metadata";

/** URL of a piece's own page. Women's pieces live under /women, as the home stage is Women. */
export function pieceHref(piece: Piece): string {
  return `/${piece.department}/${piece.id}`;
}

/** The piece for a product page, or a 404 when the id is unknown or belongs to another department. */
export function pieceFor(department: Department, id: string): Piece {
  const piece = findPiece(id);
  if (!piece || piece.department !== department) notFound();
  return piece;
}

export function pieceMetadata(department: Department, id: string): Metadata {
  const piece = findPiece(id);
  if (!piece || piece.department !== department) return createMetadata({ title: "Piece not found", noIndex: true });
  return createMetadata({ title: piece.name, description: piece.story, path: pieceHref(piece) });
}
