"use client";

import { useEffect, useRef, useState } from "react";

import { pictureStyle } from "@/components/garment/garment";
import type { Picture } from "@/lib/catalog";

/*
  The garment laid out flat, with a round magnifying glass that follows the pointer (or a finger).
  It needs no extra pictures: the glass shows the same picture, larger.
*/

const ZOOM = 2.6;
const GLASS = 176;

type LoupeProps = { picture: Picture; filter?: string };

export function Loupe({ picture, filter }: LoupeProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);
  /** Where the glass is, as a fraction of the picture. Starts near the neckline. */
  const [point, setPoint] = useState({ x: 0.5, y: 0.2 });

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const update = () => {
      const fit = Math.min(frame.clientHeight, (frame.clientWidth * picture.height) / picture.width);
      if (fit > 0) setHeight(fit);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [picture]);

  const width = (picture.width / picture.height) * height;

  const follow = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    setPoint({
      x: Math.max(0, Math.min(1, (event.clientX - box.left) / box.width)),
      y: Math.max(0, Math.min(1, (event.clientY - box.top) / box.height)),
    });
  };

  return (
    <div ref={frameRef} className="flex size-full items-center justify-center">
      {height > 0 ? (
        <div className="relative cursor-none touch-pan-y" style={{ width, height }} onPointerMove={follow} onPointerDown={follow}>
          <div aria-hidden="true" style={{ ...pictureStyle(picture, height), filter }} />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute overflow-hidden rounded-full border border-runway-foreground bg-runway"
            style={{ width: GLASS, height: GLASS, left: point.x * width - GLASS / 2, top: point.y * height - GLASS / 2 }}
          >
            <div
              className="absolute"
              style={{
                ...pictureStyle(picture, height * ZOOM),
                left: GLASS / 2 - point.x * width * ZOOM,
                top: GLASS / 2 - point.y * height * ZOOM,
                filter,
              }}
            />
            <span className="absolute top-1/2 left-1/2 h-3 w-px -translate-1/2 bg-runway-foreground/70" />
            <span className="absolute top-1/2 left-1/2 h-px w-3 -translate-1/2 bg-runway-foreground/70" />
          </div>
          <p
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-8 left-0 font-mono text-xs tracking-widest whitespace-nowrap text-runway-foreground/70 uppercase tabular-nums"
          >
            X {point.x.toFixed(2)} · Y {point.y.toFixed(2)} · {ZOOM}×
          </p>
        </div>
      ) : null}
    </div>
  );
}
