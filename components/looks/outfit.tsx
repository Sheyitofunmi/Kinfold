"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "cn";

import { pictureStyle } from "@/components/garment/garment";
import type { ResolvedLookItem } from "@/lib/looks";

/*
  One look, dressed on an invisible body. Each piece is placed in centimetres and scaled to fit.
  - When the look comes into view, the pieces arrive one by one (tops from above, the rest from
    below) and settle: the body gets dressed.
  - The layers sit at different depths. Moving the pointer leans the whole look, and the layers
    shift against each other like real cloth over cloth. The layers are parallel, so they never
    cut through each other.
  - Numbered pins mark each piece; they are linked to the piece list beside it.
  Measured sizes and motion use inline styles: the agreed exception for components that draw garments.
*/

const LAYER_DEPTH = 22;

type OutfitProps = {
  items: ResolvedLookItem[];
  /** Number of the pin that is highlighted, or 0. */
  hot: number;
  onHot: (pin: number) => void;
  /** Id for the outfit element, so the whole look can fly to the bag. */
  id: string;
};

export function Outfit({ items, hot, onHot, id }: OutfitProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);

  // The look's own box, in centimetres.
  const top = Math.min(...items.map((item) => item.y));
  const bottom = Math.max(...items.map((item) => item.y + item.piece.height));
  const widthOf = (item: ResolvedLookItem) =>
    (item.colourway.front.width / item.colourway.front.height) * item.piece.height;
  const half = Math.max(...items.map((item) => Math.abs(item.x ?? 0) + widthOf(item) / 2));

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const update = () => {
      const fit = Math.min((frame.clientHeight * 0.92) / (bottom - top), (frame.clientWidth * 0.9) / (half * 2));
      if (fit > 0) setScale(fit);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [top, bottom, half]);

  // Get dressed when the look comes into view.
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || scale === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const layers = [...frame.querySelectorAll<HTMLElement>("[data-layer]")];
    layers.forEach((layer) => {
      layer.style.opacity = "0";
    });
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const order = [...layers].sort((a, b) => Number(a.dataset.order) - Number(b.dataset.order));
        order.forEach((layer, index) => {
          const fromAbove = layer.dataset.from === "above";
          layer.style.opacity = "";
          layer.animate(
            [
              { translate: `0 ${fromAbove ? -140 : 160}px`, opacity: 0, filter: "blur(10px)", rotate: `${fromAbove ? -4 : 3}deg` },
              { translate: `0 ${fromAbove ? 10 : -8}px`, opacity: 1, filter: "blur(0)", rotate: "0deg", offset: 0.72 },
              { translate: "0 0", opacity: 1, filter: "blur(0)", rotate: "0deg" },
            ],
            { duration: 1100, delay: 120 + index * 170, easing: "cubic-bezier(0.22, 0.9, 0.3, 1)", fill: "backwards" },
          );
        });
      },
      { threshold: 0.35 },
    );
    observer.observe(frame);
    return () => observer.disconnect();
  }, [scale]);

  // Lean towards the pointer, easing there frame by frame.
  const lean = useRef({ x: 0, y: 0, tx: 0, ty: 0, frame: 0 });
  const follow = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    const state = lean.current;
    state.tx = ((event.clientX - box.left) / box.width - 0.5) * 22;
    state.ty = -((event.clientY - box.top) / box.height - 0.5) * 10;
    if (state.frame) return;
    const tick = () => {
      state.x += (state.tx - state.x) * 0.08;
      state.y += (state.ty - state.y) * 0.08;
      if (tiltRef.current) tiltRef.current.style.transform = `rotateY(${state.x.toFixed(2)}deg) rotateX(${state.y.toFixed(2)}deg)`;
      if (Math.abs(state.tx - state.x) < 0.02 && Math.abs(state.ty - state.y) < 0.02) {
        state.frame = 0;
        return;
      }
      state.frame = requestAnimationFrame(tick);
    };
    state.frame = requestAnimationFrame(tick);
  };
  const settle = () => {
    lean.current.tx = 0;
    lean.current.ty = 0;
  };

  useEffect(() => {
    const state = lean.current;
    return () => cancelAnimationFrame(state.frame);
  }, []);

  const topLayer = Math.max(...items.map((item) => item.layer));
  const width = half * 2 * scale;
  const height = (bottom - top) * scale;

  return (
    <div
      ref={frameRef}
      onPointerMove={follow}
      onPointerLeave={settle}
      className="relative flex size-full items-center justify-center perspective-distant"
    >
      {scale > 0 ? (
        <div className="relative motion-safe:animate-breathe" style={{ width, height }}>
          <div ref={tiltRef} id={id} className="relative size-full transform-3d">
            {items.map((item, index) => {
              const pictureHeight = item.piece.height * scale;
              const pictureWidth = widthOf(item) * scale;
              const left = width / 2 + (item.x ?? 0) * scale - pictureWidth / 2;
              return (
                <div
                  key={`${item.id}-${index}`}
                  data-layer
                  data-order={item.y}
                  data-from={index === 0 || item.layer === topLayer ? "above" : "below"}
                  className="absolute"
                  style={{
                    left,
                    top: (item.y - top) * scale,
                    zIndex: item.layer,
                    transform: `translateZ(${item.layer * LAYER_DEPTH}px)`,
                  }}
                >
                  <div
                    aria-hidden="true"
                    style={{ ...pictureStyle(item.colourway.front, pictureHeight), filter: item.colourway.filter }}
                  />
                </div>
              );
            })}
            {/* The pins sit above every layer, so none is hidden behind the cloth in front. */}
            <div className="absolute inset-0" style={{ zIndex: topLayer + 1, transform: `translateZ(${(topLayer + 1) * LAYER_DEPTH}px)` }}>
              {items.map((item, index) => {
                const pin = index + 1;
                const pictureHeight = item.piece.height * scale;
                const pictureWidth = widthOf(item) * scale;
                const left = width / 2 + (item.x ?? 0) * scale - pictureWidth / 2;
                const [fx, fy] = item.pin ?? (item.piece.shoes ? [0.7, 0.45] : item.layer === topLayer ? [0.62, 0.3] : [0.6, 0.62]);
                return (
                  <button
                    key={`${item.id}-${index}`}
                    type="button"
                    aria-label={`${pin}: ${item.piece.name}`}
                    aria-pressed={hot === pin}
                    onPointerEnter={() => onHot(pin)}
                    onPointerLeave={() => onHot(0)}
                    onFocus={() => onHot(pin)}
                    onBlur={() => onHot(0)}
                    onClick={() => onHot(hot === pin ? 0 : pin)}
                    className="absolute grid size-11 -translate-1/2 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    style={{ left: left + pictureWidth * fx, top: (item.y - top) * scale + pictureHeight * fy }}
                  >
                    <span
                      className={cn(
                        "grid size-7 place-items-center rounded-full font-mono text-xs tabular-nums transition-[scale,background-color,color] duration-300",
                        hot === pin ? "scale-125 bg-foreground text-background" : "bg-paper/85 text-foreground backdrop-blur-sm",
                      )}
                    >
                      {pin}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <span
            aria-hidden="true"
            className="absolute -bottom-6 left-1/2 h-6 w-3/4 -translate-x-1/2 rounded-full bg-radial from-foreground/20 to-transparent to-70% blur-sm"
          />
        </div>
      ) : null}
    </div>
  );
}
