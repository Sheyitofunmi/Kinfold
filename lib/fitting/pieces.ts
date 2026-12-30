import { findPiece, type Piece } from "@/lib/catalog";

/*
  First fitting: which pieces can be tried on.

  A live try-on sends the garment's picture to Clothsy AI, so a piece is listed here only once
  it has a picture for that. The files live in assets/fitting/: the shop's own garment picture
  (chosen by the owner, Dec 2026), set on plain white at about 1600px, as the engine asks.
  Practice mode needs no garment picture.
*/

export type FittingPicture = {
  /** File name inside assets/fitting/. JPEG or PNG, one garment on a plain background. */
  file: string;
  contentType: "image/jpeg" | "image/png";
  /** A plain description for the try-on engine: a shirt hangs differently from a gown. */
  title: string;
};

export const fittingPictures: Record<string, FittingPicture> = {
  "sage-pleated-gown": { file: "sage-pleated-gown.jpg", contentType: "image/jpeg", title: "Sage green pleated chiffon gown, sleeveless, floor length" },
  "billow-blouse": { file: "billow-blouse.jpg", contentType: "image/jpeg", title: "Shell pink satin blouse with long billow sleeves" },
  "satin-wrap-dress": { file: "satin-wrap-dress.jpg", contentType: "image/jpeg", title: "Champagne satin wrap coat-dress with a tie belt, calf length" },
  "powder-long-coat": { file: "powder-long-coat.jpg", contentType: "image/jpeg", title: "Powder blue long wool coat, single-breasted, calf length" },
  "linen-camp-shirt": { file: "linen-camp-shirt.jpg", contentType: "image/jpeg", title: "Sage green short-sleeved linen camp shirt with an open collar" },
  "poplin-stripe-shirt": { file: "poplin-stripe-shirt.jpg", contentType: "image/jpeg", title: "Sky blue striped long-sleeved cotton poplin shirt" },
};

/** A piece that may enter the fitting room at all: adults' clothes only, never shoes. */
export function fittingCandidate(id: string): Piece | undefined {
  const piece = findPiece(id);
  if (!piece || piece.department === "children" || piece.shoes) return undefined;
  return piece;
}
