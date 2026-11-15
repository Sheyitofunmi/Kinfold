import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

import { formatPrice, type Piece } from "@/lib/catalog";
import { siteConfig } from "@/lib/site";

/*
  Share images: the card a link shows when it is pasted into a chat or a feed.
  Next draws them once, at build time, from PNG copies of the garment pictures (assets/share) and the fonts in
  assets/fonts (Latin-only WOFF copies of Anybody, Fraunces and Geist Mono, all SIL Open Font
  Licence). The image renderer cannot read CSS variables, so the theme colours are repeated here:
  keep them in step with app/globals.css.
*/

export const shareSize = { width: 1200, height: 630 };
export const shareContentType = "image/png";

const walls = {
  day: { background: "#d4dacf", ink: "#1c2620", muted: "#48544b" },
  night: { background: "#0e1512", ink: "#eef1ea", muted: "#9aa79d" },
} as const;

type Wall = keyof typeof walls;

type ShareCard = {
  /** Small line at the top, such as "Women" or "Look 01". */
  eyebrow: string;
  title: string;
  /** Line under the title, such as a price. */
  detail?: string;
  /** One to three pieces, hung side by side on a rail. */
  pieces: Piece[];
  wall?: Wall;
};

// turbopackIgnore: these reads happen at build time only (every card is prerendered), and only
// public/garments and assets/fonts are needed, so the build must not bundle the whole project for them.
const fromRoot = (...parts: string[]) =>
  readFile(join(/* turbopackIgnore: true */ process.cwd(), ...parts));

/**
 * The renderer cannot draw WebP, so it reads the PNG copy of each garment picture in assets/share
 * (made by docs/tools/share-pictures.py). "/garments/women/x.webp" → "assets/share/women/x.png".
 */
async function pictureData(src: string): Promise<string> {
  const name = src.replace(/^\/garments\//, "").replace(/\.webp$/, ".png");
  const bytes = await fromRoot("assets/share", name);
  return `data:image/png;base64,${bytes.toString("base64")}`;
}

export async function shareImage({
  eyebrow,
  title,
  detail,
  pieces,
  wall = "day",
}: ShareCard): Promise<ImageResponse> {
  const colours = walls[wall];
  const [wide, serif, mono, pictures] = await Promise.all([
    fromRoot("assets/fonts/anybody-black-wide.woff"),
    fromRoot("assets/fonts/fraunces-light-italic.woff"),
    fromRoot("assets/fonts/geist-mono.woff"),
    Promise.all(
      pieces
        .slice(0, 3)
        .map((piece) => pictureData(piece.colours[0].front.src)),
    ),
  ]);

  // One scale for every piece, so they keep their true relative lengths, chosen so the row fills
  // the space under the rail without running off it.
  const shown = pieces.slice(0, 3);
  const room = { width: 600, height: 540 };
  const gap = 20;
  const aspects = shown.map(
    (piece) => piece.colours[0].front.width / piece.colours[0].front.height,
  );
  const scale = Math.min(
    room.height / Math.max(...shown.map((piece) => piece.height)),
    (room.width - gap * (shown.length - 1)) /
      shown.reduce(
        (sum, piece, index) => sum + aspects[index] * piece.height,
        0,
      ),
  );

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        backgroundColor: colours.background,
        color: colours.ink,
        position: "relative",
      }}
    >
      {/* The rail, across the right-hand side. */}
      <div
        style={{
          position: "absolute",
          top: 44,
          left: 560,
          right: 0,
          height: 2,
          backgroundColor: colours.ink,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 44,
          left: 580,
          width: room.width,
          display: "flex",
          justifyContent: "center",
          gap,
        }}
      >
        {shown.map((piece, index) => {
          const height = piece.height * scale;
          return (
            // eslint-disable-next-line @next/next/no-img-element -- the share-image renderer only draws plain img
            <img
              key={piece.id}
              src={pictures[index]}
              alt=""
              width={aspects[index] * height}
              height={height}
            />
          );
        })}
      </div>

      <div
        style={{
          position: "absolute",
          top: 64,
          left: 72,
          bottom: 64,
          width: 500,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontFamily: "Geist Mono",
              fontSize: 22,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: colours.muted,
            }}
          >
            {`${siteConfig.name} · ${eyebrow}`}
          </div>
          <div
            style={{
              fontFamily: "Fraunces",
              fontStyle: "italic",
              fontSize: 76,
              lineHeight: 1.02,
              marginTop: 28,
            }}
          >
            {title}
          </div>
          {detail ? (
            <div
              style={{
                fontFamily: "Geist Mono",
                fontSize: 26,
                letterSpacing: 3,
                marginTop: 24,
              }}
            >
              {detail}
            </div>
          ) : null}
        </div>
        <div style={{ fontFamily: "Anybody", fontSize: 64, letterSpacing: -1 }}>
          {siteConfig.name}
        </div>
      </div>
    </div>,
    {
      ...shareSize,
      fonts: [
        { name: "Anybody", data: wide, weight: 900, style: "normal" },
        { name: "Fraunces", data: serif, weight: 300, style: "italic" },
        { name: "Geist Mono", data: mono, weight: 400, style: "normal" },
      ],
    },
  );
}

/** The card for one piece's page. */
export function pieceShareImage(
  piece: Piece,
  eyebrow: string,
  wall: Wall = "day",
) {
  return shareImage({
    eyebrow,
    title: piece.name,
    detail: formatPrice(piece.price),
    pieces: [piece],
    wall,
  });
}
