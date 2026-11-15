"use client";

import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";

import { Garment } from "@/components/garment/garment";
import type { Colourway, Piece } from "@/lib/catalog";

/*
  One garment on its hanger, turning in real 3D on its hook.
  - Moving the pointer over it leans it towards the pointer.
  - Dragging turns it by hand. Pieces with a back picture turn all the way round and settle on
    whichever side is nearer; the others turn up to 76° and swing back to the front.
  - Letting go lets it swing and settle on a loose, underdamped spring.
  - A band of light crosses the cloth as it turns, clipped to the garment's own outline.
  The left and right arrow keys give it a push. With reduced motion it hangs still.
*/

const STIFFNESS = 42;
const DAMPING = 4.6;
const FRONT_ONLY_TURN = 76;

export type Hanger3DHandle = { turnAround: () => void };

type Hanger3DProps = {
  piece: Piece;
  colour: Colourway;
  /** Element id of the front of the garment, so other code can find it (the fly-to-bag copy). */
  garmentId: string;
  /** Told which side faces the viewer whenever it changes. */
  onSideChange?: (side: "front" | "back") => void;
  ref?: Ref<Hanger3DHandle>;
};

export function Hanger3D({ piece, colour, garmentId, onSideChange, ref }: Hanger3DProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const swingRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLSpanElement>(null);
  const [scale, setScale] = useState(0);
  const hasBack = piece.back !== undefined;

  // Fit the garment to the space it is given (pixels per centimetre).
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const picture = piece.colours[0].front;
    const update = () => {
      const tall = piece.height * (piece.hung ? 1 : 1.18);
      const wide = (picture.width / picture.height) * piece.height;
      const room = Math.min((frame.clientHeight * 0.78) / tall, (frame.clientWidth * 0.84) / wide);
      if (room > 0) setScale(room);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(frame);
    return () => observer.disconnect();
  }, [piece]);

  // The swing.
  const motion = useRef({ angle: -48, speed: 0, rest: 0, lean: 0, dragging: false, frame: 0, last: 0, side: "front" });
  const kickRef = useRef<() => void>(() => undefined);
  const sideRef = useRef(onSideChange);
  useEffect(() => {
    sideRef.current = onSideChange;
  }, [onSideChange]);

  useImperativeHandle(ref, () => ({
    turnAround: () => {
      if (!hasBack) return;
      const state = motion.current;
      state.rest = state.rest === 0 ? 180 : 0;
      state.lean = 0;
      kickRef.current();
    },
  }));

  useEffect(() => {
    const swing = swingRef.current;
    if (!swing || scale === 0) return;
    const state = motion.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const paint = () => {
      const tilt = Math.max(-6, Math.min(6, -state.speed * 0.03));
      swing.style.transform = `rotateY(${state.angle.toFixed(2)}deg) rotateZ(${tilt.toFixed(2)}deg)`;
      const radians = (state.angle * Math.PI) / 180;
      swing.querySelectorAll<HTMLElement>("[data-sheen]").forEach((sheen) => {
        sheen.style.backgroundPosition = `${(50 + Math.sin(radians) * 90).toFixed(1)}% 0`;
      });
      if (shadowRef.current) shadowRef.current.style.transform = `scaleX(${Math.max(0.18, Math.abs(Math.cos(radians))).toFixed(3)})`;
      const side = Math.cos(radians) >= 0 ? "front" : "back";
      if (side !== state.side) {
        state.side = side;
        sideRef.current?.(side);
      }
    };

    if (reduced) {
      kickRef.current = () => {
        state.angle = state.rest;
        paint();
      };
      kickRef.current();
      return;
    }

    const tick = (now: number) => {
      const dt = Math.min(0.034, state.last ? (now - state.last) / 1000 : 1 / 60);
      state.last = now;
      if (!state.dragging) {
        // Three small steps per frame keep the spring stable.
        const target = state.rest + state.lean;
        for (let step = 0; step < 3; step += 1) {
          const pull = -STIFFNESS * (state.angle - target) - DAMPING * state.speed;
          state.speed += (pull * dt) / 3;
          state.angle += (state.speed * dt) / 3;
        }
      }
      paint();
      const settled =
        !state.dragging && Math.abs(state.angle - state.rest - state.lean) < 0.02 && Math.abs(state.speed) < 0.02;
      if (settled) {
        state.frame = 0;
        state.last = 0;
        return;
      }
      state.frame = requestAnimationFrame(tick);
    };
    const kick = () => {
      if (state.frame === 0) state.frame = requestAnimationFrame(tick);
    };
    kickRef.current = kick;
    kick();
    return () => {
      cancelAnimationFrame(state.frame);
      state.frame = 0;
      state.last = 0;
    };
  }, [scale]);

  const drag = useRef({ x: 0, angle: 0, lastX: 0, lastTime: 0 });

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const state = motion.current;
    state.dragging = true;
    drag.current = { x: event.clientX, angle: state.angle, lastX: event.clientX, lastTime: event.timeStamp };
    event.currentTarget.setPointerCapture(event.pointerId);
    kickRef.current();
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const state = motion.current;
    if (state.dragging) {
      let turned = drag.current.angle + (event.clientX - drag.current.x) * 0.5;
      if (!hasBack) turned = Math.max(-FRONT_ONLY_TURN, Math.min(FRONT_ONLY_TURN, turned));
      state.angle = turned;
      const elapsed = Math.max(1, event.timeStamp - drag.current.lastTime);
      state.speed = ((event.clientX - drag.current.lastX) * 0.5 * 1000) / elapsed;
      drag.current.lastX = event.clientX;
      drag.current.lastTime = event.timeStamp;
      return;
    }
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    state.lean = ((event.clientX - box.left) / box.width - 0.5) * 40;
    kickRef.current();
  };

  const release = () => {
    const state = motion.current;
    if (state.dragging && hasBack) {
      // Settle on whichever side is nearer, carried a little by the speed of the throw.
      state.rest = Math.round((state.angle + state.speed * 0.25) / 180) * 180;
    }
    state.dragging = false;
    state.lean = 0;
    kickRef.current();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const state = motion.current;
    if (hasBack) state.rest += event.key === "ArrowRight" ? 180 : -180;
    else state.speed += event.key === "ArrowRight" ? 260 : -260;
    kickRef.current();
  };

  return (
    <div
      ref={frameRef}
      role="img"
      tabIndex={0}
      aria-label={`${piece.name}${piece.shoes ? "" : " on a hanger"}. Drag, or press the left and right arrow keys, to turn it${hasBack ? " round" : ""}.`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={release}
      onPointerCancel={release}
      onPointerLeave={(event) => {
        if (!motion.current.dragging && event.pointerType === "mouse") release();
      }}
      onKeyDown={onKeyDown}
      className="relative flex size-full cursor-grab touch-pan-y flex-col items-center perspective-distant select-none focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring active:cursor-grabbing"
    >
      {scale > 0 ? (
        <>
          {piece.shoes ? <span aria-hidden="true" className="h-1/4 shrink-0" /> : <span aria-hidden="true" className="h-12 w-px shrink-0 bg-foreground md:h-16" />}
          <div ref={swingRef} className="relative -mt-px origin-top transform-3d will-change-transform">
            <Garment id={garmentId} piece={piece} colour={colour} scale={scale} sheen className="backface-hidden" />
            {hasBack ? (
              <Garment
                piece={piece}
                colour={colour}
                scale={scale}
                back
                sheen
                className="absolute top-0 left-1/2 -translate-x-1/2 rotate-y-180 backface-hidden"
              />
            ) : null}
          </div>
          <span
            ref={shadowRef}
            aria-hidden="true"
            className="mt-6 h-5 w-1/3 shrink-0 rounded-full bg-radial from-foreground/25 to-transparent to-70% blur-sm"
          />
        </>
      ) : null}
    </div>
  );
}
