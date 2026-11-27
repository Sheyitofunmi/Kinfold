import { preload } from "react-dom";

import type { Piece } from "@/lib/catalog";

/**
 * Starts downloading garment pictures as soon as the page's HTML arrives.
 *
 * The stages draw garments as CSS backgrounds after their script has measured the screen, so without
 * this the browser only finds the pictures once that script has run (seconds later on a slow phone).
 * The first piece is the one on show, so it goes first; the rest are the ones visible around it.
 */
export function preloadPictures(pieces: readonly Piece[], count: number) {
  pieces.slice(0, count).forEach((piece, index) => {
    preload(piece.colours[0].front.src, { as: "image", fetchPriority: index === 0 ? "high" : "auto" });
  });
}
