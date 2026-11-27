"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  ViewTransition,
} from "react";
import Link from "next/link";
import { cn } from "cn";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  HeartIcon,
} from "lucide-react";

import { DepartmentSwitch } from "@/components/department-switch";
import { playArrival, stageEnter, stageExit } from "@/components/stage/arrival";
import { Garment } from "@/components/garment/garment";
import { flyToBag } from "@/components/stage/rail-stage";
import { Button } from "@/components/ui/button";
import { addToBag, toggleSaved, useBag } from "@/lib/bag";
import { colourways, formatPrice, railPieces, sizing } from "@/lib/catalog";
import { pieceHref } from "@/lib/piece-page";

/*
  The Children's stage: a nursery mobile, in real 3D.
  A thin ring hangs from the ceiling on one thread and turns slowly by itself. The little pieces
  hang from it on threads of different lengths. Throw it to spin it faster (it slows back down to
  its own lazy turn), or choose a piece to bring it round to the front.

  Everything is placed in 3D by script each frame (inline transforms), the agreed exception to the
  "Tailwind classes only" rule.
*/

const pieces = railPieces("children");
const sizes = sizing.children.sizes;
const COUNT = pieces.length;
const STEP = (Math.PI * 2) / COUNT;
/** The ring's own lazy turn, in pieces per second. */
const DRIFT = 0.09;
const STIFFNESS = 60;
const DAMPING = 2 * Math.sqrt(STIFFNESS);
const USER_HOLD_MS = 6000;
const LONGEST = Math.max(...pieces.map((piece) => piece.height));
/** Thread length for each piece, in centimetres: a little uneven, like a real mobile. */
const threads = pieces.map((_, index) => 6 + ((index * 37) % 5) * 5);
const two = (value: number) => String(value).padStart(2, "0");
const wrap = (index: number) => ((index % COUNT) + COUNT) % COUNT;

/** Distance from the eye to the stage, in pixels: sets how strongly depth shrinks the far side. */
const PERSPECTIVE = 1500;

type Geometry = {
  narrow: boolean;
  radiusX: number;
  radiusZ: number;
  lift: number;
  scale: number;
  ringY: number;
  dragPerStep: number;
};

function measure(width: number, height: number): Geometry {
  // The screen's width decides, as in the CSS: the stage itself is narrower than the screen once the spine shows.
  const narrow = window.matchMedia("(width < 48rem)").matches;
  const radiusX = width * (narrow ? 0.44 : 0.3);
  return {
    narrow,
    radiusX,
    radiusZ: radiusX * 0.62,
    lift: radiusX * 0.16,
    scale: (height * (narrow ? 0.22 : 0.3)) / (LONGEST + 30),
    ringY: height * (narrow ? 0.2 : 0.17),
    dragPerStep: Math.max(70, width * 0.09),
  };
}

const doodles = [
  {
    path: "M12 2l2.6 6.4L21 9l-5 4.4L17.4 20 12 16.6 6.6 20 8 13.4 3 9l6.4-.6z",
    className: "top-1/4 left-1/12 size-10",
  },
  {
    path: "M2 14c3-6 7-6 10 0 3-6 7-6 10 0",
    className: "top-1/3 right-1/6 w-16",
  },
  {
    path: "M6 16a5 5 0 0 1 1-9.9A6 6 0 0 1 18.5 8 4 4 0 0 1 18 16z",
    className: "right-1/12 bottom-1/3 w-20",
  },
  {
    path: "M12 3v18M3 12h18M6 6l12 12M18 6 6 18",
    className: "bottom-1/4 left-1/5 size-6",
  },
  { path: "M2 12c4-4 8 4 12 0s6-4 8-2", className: "top-1/6 left-2/5 w-14" },
] as const;

export function MobileStage() {
  const stageRef = useRef<HTMLElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [geometry, setGeometry] = useState<Geometry | null>(null);
  const measured = geometry !== null;
  // Arriving from the department switch: build the stage in front of the visitor.
  useEffect(() => {
    if (measured) playArrival(stageRef.current);
  }, [measured]);
  const [front, setFront] = useState(0);
  const [size, setSize] = useState("4Y");
  const [colourIndex, setColourIndex] = useState(0);
  const [justAdded, setJustAdded] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const { saved } = useBag();

  /** `seek` is set when a piece was chosen: the ring springs to it, then drifts again later. */
  const motion = useRef({
    position: 0,
    speed: DRIFT,
    seek: null as number | null,
    dragging: false,
    frame: 0,
    last: 0,
    reduced: false,
  });
  const geometryRef = useRef<Geometry | null>(null);
  const hold = useRef({ paused: false, userUntil: 0 });
  const frontRef = useRef(0);
  const addedTimer = useRef(0);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const update = () => {
      if (stage.clientWidth === 0 || stage.clientHeight === 0) return;
      const next = measure(stage.clientWidth, stage.clientHeight);
      geometryRef.current = next;
      setGeometry(next);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const ready = geometry !== null;
  useEffect(() => {
    if (!ready) return;
    const state = motion.current;
    state.reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const paint = () => {
      const geo = geometryRef.current;
      if (!geo) return;
      const sway = Math.max(-10, Math.min(10, state.speed * 9));
      itemRefs.current.forEach((item, index) => {
        if (!item) return;
        const angle = (index - state.position) * STEP;
        const depth = (1 + Math.cos(angle)) / 2;
        // Depth is worked out here rather than by the browser, so pieces never slice through each other.
        const z = Math.cos(angle) * geo.radiusZ;
        const near = PERSPECTIVE / (PERSPECTIVE - z);
        const x = Math.sin(angle) * geo.radiusX * near;
        const y = Math.cos(angle) * geo.lift * near;
        item.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${near.toFixed(4)})`;
        // Pieces turn to face you as they come round, and swing outward with the speed of the turn.
        const turn = item.firstElementChild as HTMLElement | null;
        if (turn)
          turn.style.transform = `rotateY(${(Math.sin(angle) * 45).toFixed(2)}deg) rotateZ(${(sway * (0.5 + 0.5 * depth)).toFixed(2)}deg)`;
        item.style.opacity = (0.35 + 0.65 * depth ** 1.5).toFixed(3);
        item.style.zIndex = String(Math.round(depth * 100));
      });
      const nearest = wrap(Math.round(state.position));
      if (nearest !== frontRef.current) {
        frontRef.current = nearest;
        setColourIndex(0);
        setFront(nearest);
      }
    };

    if (state.reduced) {
      state.speed = 0;
      paint();
      return;
    }

    const tick = (now: number) => {
      const dt = Math.min(
        0.034,
        state.last ? (now - state.last) / 1000 : 1 / 60,
      );
      state.last = now;
      if (!state.dragging) {
        if (state.seek !== null) {
          for (let step = 0; step < 3; step += 1) {
            const pull =
              -STIFFNESS * (state.position - state.seek) -
              DAMPING * state.speed;
            state.speed += (pull * dt) / 3;
            state.position += (state.speed * dt) / 3;
          }
          const resting =
            Math.abs(state.position - state.seek) < 0.001 &&
            Math.abs(state.speed) < 0.001;
          if (resting && Date.now() > hold.current.userUntil) state.seek = null;
        } else {
          // Back to the lazy turn: thrown speed fades towards the drift, and the drift waits while paused.
          const goal = hold.current.paused || document.hidden ? 0 : DRIFT;
          state.speed += (goal - state.speed) * (1 - Math.exp(-dt * 1.4));
          state.position += state.speed * dt;
        }
      }
      paint();
      state.frame = requestAnimationFrame(tick);
    };
    state.frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(state.frame);
      state.frame = 0;
      state.last = 0;
    };
  }, [ready]);

  const userTouched = useCallback(() => {
    hold.current.userUntil = Date.now() + USER_HOLD_MS;
  }, []);

  const bringRound = useCallback(
    (index: number) => {
      userTouched();
      const state = motion.current;
      const from = Math.round(state.position);
      let delta = wrap(index - from);
      if (delta > COUNT / 2) delta -= COUNT;
      state.seek = from + delta;
      if (state.reduced) {
        state.position = state.seek;
        state.seek = null;
        frontRef.current = wrap(index);
        setColourIndex(0);
        setFront(wrap(index));
      }
    },
    [userTouched],
  );

  const step = (direction: 1 | -1) =>
    bringRound(
      Math.round(motion.current.seek ?? motion.current.position) + direction,
    );

  // Drag (or throw) to spin.
  const drag = useRef<{
    x: number;
    y: number;
    position: number;
    active: boolean;
    lastX: number;
    lastTime: number;
  } | null>(null);
  const moved = useRef(false);
  const onPointerDown = (event: React.PointerEvent) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      position: motion.current.position,
      active: false,
      lastX: event.clientX,
      lastTime: event.timeStamp,
    };
    moved.current = false;
  };
  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const start = drag.current;
    const geo = geometryRef.current;
    if (!start || !geo) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!start.active) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
        drag.current = null;
        return;
      }
      if (Math.abs(dx) < 8) return;
      start.active = true;
      moved.current = true;
      motion.current.dragging = true;
      motion.current.seek = null;
      event.currentTarget.setPointerCapture(event.pointerId);
      userTouched();
    }
    const state = motion.current;
    state.position = start.position - dx / geo.dragPerStep;
    const elapsed = Math.max(1, event.timeStamp - start.lastTime);
    state.speed =
      -((event.clientX - start.lastX) / geo.dragPerStep) * (1000 / elapsed);
    start.lastX = event.clientX;
    start.lastTime = event.timeStamp;
  };
  const onPointerUp = () => {
    const start = drag.current;
    drag.current = null;
    if (!start?.active) return;
    motion.current.dragging = false;
    motion.current.speed = Math.max(-6, Math.min(6, motion.current.speed));
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      step(event.key === "ArrowRight" ? 1 : -1);
    }
  };

  const piece = pieces[front];
  const options = colourways(piece);
  const colour = options[Math.min(colourIndex, options.length - 1)];
  const isSaved = saved.includes(piece.id);

  const add = () => {
    userTouched();
    addToBag(piece.id, size, colour.name);
    setAnnouncement(
      `${piece.name}, ${colour.name}, size ${size}, added to your bag.`,
    );
    setJustAdded(true);
    window.clearTimeout(addedTimer.current);
    addedTimer.current = window.setTimeout(() => setJustAdded(false), 1600);
    flyToBag(
      itemRefs.current[front]?.querySelector<HTMLElement>("[data-garment]") ??
        null,
      motion.current.reduced,
    );
  };

  const pause = {
    onPointerEnter: (event: React.PointerEvent) => {
      if (event.pointerType === "mouse") hold.current.paused = true;
    },
    onPointerLeave: () => {
      hold.current.paused = false;
    },
  };

  const pill =
    "flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-full border border-foreground/30 px-3 text-sm transition-colors hover:border-foreground has-checked:border-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring";

  return (
    <ViewTransition enter={stageEnter} exit={stageExit} default="none">
      <section
        ref={stageRef}
        tabIndex={0}
        aria-roledescription="carousel"
        aria-label="The mobile. Drag to spin it, or use the left and right arrow keys to bring a piece round."
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="relative isolate h-stage cursor-grab touch-pan-y overflow-hidden bg-background select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring active:cursor-grabbing"
      >
        {/* Oversized pale type, and line doodles that float. */}
        <p
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-1/3 text-center font-heading text-9xl leading-none font-black text-foreground/7 uppercase font-stretch-150% md:bottom-1/4 md:scale-200"
        >
          Small
        </p>
        {doodles.map((doodle, index) => (
          <svg
            key={doodle.path}
            aria-hidden="true"
            viewBox="0 0 24 22"
            className={cn(
              "pointer-events-none absolute fill-none stroke-foreground/35 motion-safe:animate-drift",
              doodle.className,
            )}
            strokeWidth={1}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ animationDelay: `${index * -1.7}s` }}
          >
            <path d={doodle.path} vectorEffect="non-scaling-stroke" />
          </svg>
        ))}

        <nav
          aria-label="Departments"
          className="absolute top-3 left-gutter z-20 md:hidden"
        >
          <DepartmentSwitch />
        </nav>
        <p
          aria-hidden="true"
          className="pointer-events-none absolute top-8 right-gutter hidden font-mono md:block text-xs tracking-widest text-muted-foreground uppercase md:top-10 md:right-10"
        >
          Children · Ages 2 to 8
        </p>

        {/* The mobile, in 3D. */}
        {geometry ? (
          <div className="absolute inset-0" {...pause}>
            {/* The thread it hangs from. */}
            <span
              aria-hidden="true"
              data-arrive="thread"
              className="absolute top-0 left-1/2 w-px origin-top bg-foreground/50"
              style={{ height: geometry.ringY }}
            />
            <div className="absolute left-1/2" style={{ top: geometry.ringY }}>
              <span
                aria-hidden="true"
                data-arrive="oval"
                className="absolute border-2 border-foreground/60"
                style={{
                  width: geometry.radiusX * 2,
                  height: geometry.lift * 2,
                  left: -geometry.radiusX,
                  top: -geometry.lift,
                  borderRadius: "50%",
                }}
              />
              <ul>
                {pieces.map((item, index) => {
                  const isFront = index === front;
                  return (
                    <li
                      key={item.id}
                      ref={(element) => {
                        itemRefs.current[index] = element;
                      }}
                      className="absolute top-0 left-0 w-0 origin-top perspective-midrange will-change-transform"
                    >
                      <div
                        data-arrive="piece"
                        className="flex origin-top flex-col items-center"
                      >
                        <span
                          aria-hidden="true"
                          className="w-px bg-foreground/50"
                          style={{ height: threads[index] * geometry.scale }}
                        />
                        <button
                          type="button"
                          tabIndex={isFront ? -1 : 0}
                          aria-hidden={isFront}
                          aria-label={`Bring ${item.name} round to the front`}
                          onClick={() => {
                            if (!moved.current) bringRound(index);
                          }}
                          className="-mt-px shrink-0 cursor-pointer rounded-lg text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                        >
                          <span data-garment className="block">
                            <Garment
                              piece={item}
                              colour={isFront ? colour : item.colours[0]}
                              scale={geometry.scale}
                              bare
                            />
                          </span>
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        ) : null}

        {/* The piece at the front. */}
        <div
          className="absolute inset-x-3 bottom-3 z-20 rounded-md bg-paper p-4 md:inset-x-auto md:right-10 md:bottom-10 md:w-96 md:p-6"
          {...pause}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase tabular-nums">
                No. {two(front + 1)} of {two(COUNT)} · {colour.name}
              </p>
              <h1
                key={front}
                className="mt-1 truncate font-serif text-3xl leading-tight font-light italic motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-500 md:text-4xl"
              >
                {piece.name}
              </h1>
            </div>
            <p className="pt-5 text-lg tabular-nums">
              {formatPrice(piece.price)}
            </p>
          </div>

          <fieldset className="mt-3">
            <legend className="sr-only">Colour</legend>
            <div className="flex flex-wrap gap-1.5">
              {options.map((option, index) => (
                <label
                  key={option.name}
                  className={cn(
                    pill,
                    "size-10 min-w-10 px-0 has-checked:border-2",
                  )}
                >
                  <input
                    type="radio"
                    name="colour"
                    checked={colourIndex === index}
                    onChange={() => {
                      userTouched();
                      setColourIndex(index);
                    }}
                    className="sr-only"
                  />
                  <span className="sr-only">{option.name}</span>
                  <span
                    aria-hidden="true"
                    className="size-5 rounded-full border border-foreground/15"
                    style={{ backgroundColor: option.swatch }}
                  />
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <fieldset>
              <legend className="sr-only">Size</legend>
              <div className="flex gap-1.5">
                {sizes.map((option) => (
                  <label
                    key={option}
                    className={cn(
                      pill,
                      "size-10 min-w-10 px-0 text-xs has-checked:bg-foreground has-checked:text-background",
                    )}
                  >
                    <input
                      type="radio"
                      name="size"
                      value={option}
                      checked={size === option}
                      onChange={() => {
                        userTouched();
                        setSize(option);
                      }}
                      className="sr-only"
                    />
                    {option}
                  </label>
                ))}
              </div>
            </fieldset>
            <button
              type="button"
              aria-pressed={isSaved}
              aria-label={`Save ${piece.name}`}
              onClick={() => toggleSaved(piece.id)}
              className="flex size-10 shrink-0 items-center justify-center rounded-full border border-foreground/30 transition-colors hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <HeartIcon
                aria-hidden="true"
                className={cn("size-4", isSaved && "fill-foreground")}
                strokeWidth={1.5}
              />
            </button>
          </div>

          <div className="mt-3 flex items-center gap-1">
            <Button onClick={add} className="flex-1">
              {justAdded ? "Added" : "Add to bag"}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Previous piece"
              onClick={() => step(-1)}
            >
              <ArrowLeftIcon strokeWidth={1.5} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Next piece"
              onClick={() => step(1)}
            >
              <ArrowRightIcon strokeWidth={1.5} />
            </Button>
          </div>
          <Link
            href={pieceHref(piece)}
            className="mt-2 inline-flex min-h-9 items-center gap-1.5 rounded-sm font-mono text-xs tracking-widest uppercase underline decoration-1 underline-offset-4 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Look closer
            <ArrowUpRightIcon
              aria-hidden="true"
              className="size-3.5"
              strokeWidth={1.5}
            />
          </Link>
        </div>

        <p role="status" className="sr-only">
          {announcement}
        </p>
      </section>
    </ViewTransition>
  );
}
