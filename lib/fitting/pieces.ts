import { findPiece, type Piece } from "@/lib/catalog";

/*
  First fitting: which pieces can be tried on.

  A live try-on sends the garment's picture to Clothsy AI, so a piece is listed here only once
  it has a picture we are sure we may publish. The file lives in assets/fitting/.
  The list is empty until those pictures arrive. Practice mode needs no garment picture.
*/

export type FittingPicture = {
  /** File name inside assets/fitting/. JPEG or PNG, one garment on a plain background. */
  file: string;
  contentType: "image/jpeg" | "image/png";
  /** A plain description for the try-on engine: a shirt hangs differently from a gown. */
  title: string;
};

export const fittingPictures: Record<string, FittingPicture> = {};

/** A piece that may enter the fitting room at all: adults' clothes only, never shoes. */
export function fittingCandidate(id: string): Piece | undefined {
  const piece = findPiece(id);
  if (!piece || piece.department === "children" || piece.shoes) return undefined;
  return piece;
}
