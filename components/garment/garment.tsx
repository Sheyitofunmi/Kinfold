import { forwardRef, type CSSProperties } from "react";
import { cn } from "cn";

import type { Colourway, Picture, Piece } from "@/lib/catalog";

/*
  A garment on its hanger. Pictures that include a hanger hang from their own hook; the others get
  a drawn wire hanger. Sizes come from the measured layout, so they are inline styles: part of the
  agreed exception to the "Tailwind classes only" rule (components/garment, stage and piece).
*/

export const hangerPath = "M30 0v6a4 4 0 1 1-4 4M30 14 3 27h54L30 14";

/** A picture drawn as a background, `height` pixels tall. */
export function pictureStyle(picture: Picture, height: number): CSSProperties {
  return {
    width: (picture.width / picture.height) * height,
    height,
    backgroundImage: `url("${picture.src}")`,
    backgroundSize: "100% 100%",
    backgroundRepeat: "no-repeat",
  };
}

/** The same picture used as a mask, so an overlay shows only on the garment. */
export function pictureMask(picture: Picture, height: number): CSSProperties {
  return {
    width: (picture.width / picture.height) * height,
    height,
    maskImage: `url("${picture.src}")`,
    maskSize: "100% 100%",
    maskRepeat: "no-repeat",
  };
}

/** Height on screen of a piece's picture, in pixels, at `scale` pixels per centimetre. */
export function garmentHeight(piece: Piece, scale: number): number {
  return piece.height * scale;
}

/** Extra height the drawn hanger adds above a piece without its own, in pixels. */
export function drawnHangerHeight(piece: Piece, picture: Picture, scale: number): number {
  if (piece.hung || piece.shoes) return 0;
  const width = (picture.width / picture.height) * garmentHeight(piece, scale) * 0.62;
  return width * 0.5 * 0.86;
}

type GarmentProps = {
  piece: Piece;
  colour: Colourway;
  /** Pixels per centimetre. */
  scale: number;
  /** Show the back picture instead of the front. */
  back?: boolean;
  /** Leave off the drawn wire hanger (for pieces hung straight from a thread). */
  bare?: boolean;
  /** Add a band of light; its position is set from script through `data-sheen`. */
  sheen?: boolean;
  className?: string;
  style?: CSSProperties;
  id?: string;
};

export const Garment = forwardRef<HTMLDivElement, GarmentProps>(function Garment(
  { piece, colour, scale, back = false, bare = false, sheen = false, className, style, id },
  ref,
) {
  const picture = back && piece.back ? piece.back : colour.front;
  // Front and back pictures differ slightly in height; both share the front's pixels-per-centimetre.
  const height = garmentHeight(piece, scale) * (picture.height / colour.front.height);
  const hangerWidth = (colour.front.width / colour.front.height) * garmentHeight(piece, scale) * 0.62;

  return (
    <div ref={ref} id={id} className={cn("flex flex-col items-center", className)} style={style}>
      {piece.hung || piece.shoes || bare ? null : (
        <svg
          aria-hidden="true"
          viewBox="0 0 60 30"
          className="relative z-1 shrink-0 fill-none stroke-current"
          strokeWidth={1.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ width: hangerWidth, marginBottom: -hangerWidth * 0.07 }}
        >
          <path d={hangerPath} vectorEffect="non-scaling-stroke" />
        </svg>
      )}
      <div className="relative shrink-0">
        <div className="transition-[filter] duration-500" style={{ ...pictureStyle(picture, height), filter: colour.filter }} />
        {sheen ? (
          <div data-sheen aria-hidden="true" className="absolute inset-0 sheen" style={pictureMask(picture, height)} />
        ) : null}
      </div>
    </div>
  );
});

/** An empty wire hanger, left on the rail where a piece was taken down. */
export function EmptyHanger({ width, className }: { width: number; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 60 30"
      className={cn("shrink-0 fill-none stroke-current", className)}
      strokeWidth={1.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ width }}
    >
      <path d={hangerPath} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
