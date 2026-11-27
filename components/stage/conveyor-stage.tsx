"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  ViewTransition,
} from "react";
import { cn } from "cn";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  PauseIcon,
  PlayIcon,
} from "lucide-react";

import { DepartmentSwitch } from "@/components/department-switch";
import { playArrival, stageEnter, stageExit } from "@/components/stage/arrival";
import { Garment } from "@/components/garment/garment";
import { Button } from "@/components/ui/button";
import { addToBag } from "@/lib/bag";
import Link from "next/link";
import { ArrowUpRightIcon } from "lucide-react";
import { colourways, formatPrice, railPieces, sizing } from "@/lib/catalog";

const menPieces = railPieces("men");
const sizes = sizing.men.sizes;
/** The longest piece, in centimetres. */
const LONGEST = Math.max(...menPieces.map((piece) => piece.height));

/*
  The Men's stage: a dry-cleaner's conveyor in the dark, in real 3D.
  Garments hang from an oval track and travel round it. At the back they are small, dim and turned
  away; as each one comes to the front it turns to face you under the spotlight. Drag to spin the
  conveyor (it has weight and the garments sway), or use the arrows and the arrow keys.

  Everything is placed in 3D by script each frame (inline transforms), the agreed exception to the
  "Tailwind classes only" rule.
*/

const COUNT = menPieces.length;
const STEP = (Math.PI * 2) / COUNT;
const STIFFNESS = 70;
const DAMPING = 2 * Math.sqrt(STIFFNESS);
const HOLD_MS = 3800;
const USER_HOLD_MS = 7000;
const two = (value: number) => String(value).padStart(2, "0");
const wrap = (index: number) => ((index % COUNT) + COUNT) % COUNT;

/** Distance from the eye to the stage, in pixels: sets how strongly depth shrinks the far side. */
const PERSPECTIVE = 1500;

type Geometry = {
  radiusX: number;
  radiusZ: number;
  lift: number;
  scale: number;
  railY: number;
  dragPerStep: number;
};

/**
 * `infoTop` is where the info at the bottom starts, in stage pixels. The garments are sized so
 * the one at the front (magnified a little by the perspective) ends above it.
 */
function measure(width: number, height: number, infoTop: number): Geometry {
  // The screen's width decides, as in the CSS: the stage itself is narrower than the screen once the spine shows.
  const narrow = window.matchMedia("(width < 48rem)").matches;
  const radiusX = width * (narrow ? 0.46 : 0.34);
  const railY = height * (narrow ? 0.16 : 0.1);
  const lift = radiusX * (narrow ? 0.14 : 0.1);
  const roomy = (height * (narrow ? 0.3 : 0.42)) / LONGEST;
  const fitsAbove = (infoTop - 20 - railY - lift) / (LONGEST * 1.3);
  return {
    radiusX,
    radiusZ: radiusX * (narrow ? 0.6 : 0.5),
    lift,
    // The front garment is magnified by the perspective, so it is drawn a little small.
    scale: Math.max(0.6, Math.min(roomy, fitsAbove)),
    railY,
    dragPerStep: Math.max(110, width * 0.22),
  };
}

export function ConveyorStage() {
  const stageRef = useRef<HTMLElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [geometry, setGeometry] = useState<Geometry | null>(null);
  const measured = geometry !== null;
  // Arriving from the department switch: build the stage in front of the visitor.
  useEffect(() => {
    if (measured) playArrival(stageRef.current);
  }, [measured]);
  const [front, setFront] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [size, setSize] = useState("M");
  const [colourIndex, setColourIndex] = useState(0);
  const [justAdded, setJustAdded] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const motion = useRef({
    position: -1.4,
    speed: 0,
    target: 0,
    dragging: false,
    frame: 0,
    last: 0,
    reduced: false,
  });
  const geometryRef = useRef<Geometry | null>(null);
  const kickRef = useRef<() => void>(() => undefined);
  const hold = useRef({ paused: false, userUntil: 0 });
  const addedTimer = useRef(0);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const update = () => {
      const info = infoRef.current;
      if (stage.clientWidth === 0 || stage.clientHeight === 0 || !info) return;
      const next = measure(stage.clientWidth, stage.clientHeight, info.offsetTop);
      geometryRef.current = next;
      setGeometry(next);
      kickRef.current();
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(stage);
    if (infoRef.current) observer.observe(infoRef.current);
    return () => observer.disconnect();
  }, []);

  // The conveyor: a critically damped spring pulls the position to its target; items are placed each frame.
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
      const sway = Math.max(-9, Math.min(9, state.speed * 5));
      itemRefs.current.forEach((item, index) => {
        if (!item) return;
        const angle = (index - state.position) * STEP;
        const depth = (1 + Math.cos(angle)) / 2;
        // Depth is worked out here rather than by the browser, so garments never slice through each other.
        const z = Math.cos(angle) * geo.radiusZ;
        const near = PERSPECTIVE / (PERSPECTIVE - z);
        const x = Math.sin(angle) * geo.radiusX * near;
        const y = Math.cos(angle) * geo.lift * near;
        item.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${near.toFixed(4)})`;
        item.style.zIndex = String(Math.round(depth * 1000));
        const turn = item.firstElementChild as HTMLElement | null;
        if (turn) {
          turn.style.transform = `rotateY(${(Math.sin(angle) * 62).toFixed(2)}deg) rotateZ(${(sway * (0.4 + 0.6 * depth)).toFixed(2)}deg)`;
          // Dim and blur go on this wrapper, not the item: the item is 0 wide, and Safari clips a filter
          // to the box of the element that has it, which left the far pieces as thin strips.
          turn.style.filter = `brightness(${(0.22 + 0.78 * depth ** 2.2).toFixed(3)}) blur(${((1 - depth) * 2.2).toFixed(1)}px)`;
        }
        const sheen = item.querySelector<HTMLElement>("[data-sheen]");
        if (sheen) {
          const turn = Math.atan2(Math.sin(angle), Math.cos(angle));
          sheen.style.backgroundPosition = `${(50 + turn * 70).toFixed(1)}% 0`;
          sheen.style.opacity = (0.45 * depth ** 3).toFixed(2);
        }
      });
    };

    if (state.reduced) {
      state.position = state.target;
      paint();
      kickRef.current = () => {
        state.position = state.target;
        paint();
      };
      return;
    }

    const tick = (now: number) => {
      const dt = Math.min(
        0.034,
        state.last ? (now - state.last) / 1000 : 1 / 60,
      );
      state.last = now;
      for (let step = 0; step < 3; step += 1) {
        const pull =
          -STIFFNESS * (state.position - state.target) - DAMPING * state.speed;
        state.speed += (pull * dt) / 3;
        state.position += (state.speed * dt) / 3;
      }
      paint();
      const settled =
        !state.dragging &&
        Math.abs(state.position - state.target) < 0.0006 &&
        Math.abs(state.speed) < 0.0006;
      if (settled) {
        state.position = state.target;
        state.speed = 0;
        paint();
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
  }, [ready]);

  const moveTo = useCallback((target: number) => {
    motion.current.target = target;
    setColourIndex(0);
    setFront(wrap(Math.round(target)));
    kickRef.current();
  }, []);

  const step = useCallback(
    (direction: 1 | -1) =>
      moveTo(Math.round(motion.current.target) + direction),
    [moveTo],
  );

  const userTouched = useCallback(() => {
    hold.current.userUntil = Date.now() + USER_HOLD_MS;
  }, []);

  // Autoplay: one place round every few seconds, unless paused, hovered, hidden or recently used.
  useEffect(() => {
    if (!ready || !playing || motion.current.reduced) return;
    const timer = window.setInterval(() => {
      if (
        document.hidden ||
        hold.current.paused ||
        motion.current.dragging ||
        Date.now() < hold.current.userUntil
      )
        return;
      step(1);
    }, HOLD_MS);
    return () => window.clearInterval(timer);
  }, [ready, playing, step]);

  // Drag to spin.
  const drag = useRef<{
    x: number;
    y: number;
    target: number;
    active: boolean;
  } | null>(null);
  const moved = useRef(false);
  const onPointerDown = (event: React.PointerEvent) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    drag.current = {
      x: event.clientX,
      y: event.clientY,
      target: motion.current.target,
      active: false,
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
      event.currentTarget.setPointerCapture(event.pointerId);
      userTouched();
    }
    motion.current.target = start.target - dx / geo.dragPerStep;
    setColourIndex(0);
    setFront(wrap(Math.round(motion.current.target)));
    kickRef.current();
  };
  const onPointerUp = () => {
    const start = drag.current;
    drag.current = null;
    if (!start?.active) return;
    motion.current.dragging = false;
    // Let it coast a little in the direction it was thrown, then stop on a piece.
    moveTo(Math.round(motion.current.target + motion.current.speed * 0.18));
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      userTouched();
      step(event.key === "ArrowRight" ? 1 : -1);
    }
  };

  const piece = menPieces[front];
  const options = colourways(piece);
  const colour = options[Math.min(colourIndex, options.length - 1)];
  const colourName = colour.name;

  const add = () => {
    userTouched();
    addToBag(piece.id, size, colourName);
    setAnnouncement(
      `${piece.name}, ${colourName}, size ${size}, added to your bag.`,
    );
    setJustAdded(true);
    window.clearTimeout(addedTimer.current);
    addedTimer.current = window.setTimeout(() => setJustAdded(false), 1600);
  };

  const pause = {
    onPointerEnter: (event: React.PointerEvent) => {
      if (event.pointerType === "mouse") hold.current.paused = true;
    },
    onPointerLeave: () => {
      hold.current.paused = false;
    },
  };

  return (
    <ViewTransition enter={stageEnter} exit={stageExit} default="none">
      <section
        ref={stageRef}
        tabIndex={0}
        aria-roledescription="carousel"
        aria-label="The conveyor. Drag, or use the left and right arrow keys, to bring a piece to the front."
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="relative isolate h-stage cursor-grab touch-pan-y overflow-hidden bg-background select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring active:cursor-grabbing"
      >
        {/* The spotlight: a cone from above and a pool of light on the floor. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-full bg-radial-[at_50%_0%] from-foreground/20 to-transparent to-60%"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1/5 left-1/2 h-16 w-1/2 -translate-x-1/2 rounded-full bg-radial from-foreground/15 to-transparent to-70% blur-md md:bottom-1/6"
        />

        <nav
          aria-label="Departments"
          className="absolute top-3 left-gutter z-10 md:hidden"
        >
          <DepartmentSwitch />
        </nav>

        <p
          aria-hidden="true"
          className="pointer-events-none absolute top-8 right-gutter hidden font-mono md:block text-xs tracking-widest text-muted-foreground uppercase md:top-10 md:right-10"
        >
          Men · The night shift
        </p>

        {/* The conveyor, in 3D. */}
        {geometry ? (
          <div className="absolute inset-0" {...pause}>
            <div className="absolute left-1/2" style={{ top: geometry.railY }}>
              {/* The oval track, lying flat above the garments. */}
              <span
                aria-hidden="true"
                data-arrive="oval"
                className="absolute border border-foreground/40"
                style={{
                  width: geometry.radiusX * 2,
                  height: geometry.lift * 2,
                  left: -geometry.radiusX,
                  top: -geometry.lift,
                  borderRadius: "50%",
                }}
              />
              <ul>
                {menPieces.map((item, index) => (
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
                        className="h-5 w-px bg-foreground/60 md:h-8"
                      />
                      <button
                        type="button"
                        tabIndex={index === front ? -1 : 0}
                        aria-label={`Bring ${item.name} to the front`}
                        aria-hidden={index === front}
                        onClick={() => {
                          if (moved.current) return;
                          userTouched();
                          const from = Math.round(motion.current.target);
                          let delta = wrap(index - from);
                          if (delta > COUNT / 2) delta -= COUNT;
                          moveTo(from + delta);
                        }}
                        className="relative -mt-px shrink-0 cursor-pointer rounded-lg text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                      >
                        <Garment
                          piece={item}
                          colour={index === front ? colour : item.colours[0]}
                          scale={geometry.scale}
                          sheen
                        />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}

        {/* The piece at the front. */}
        <div
          ref={infoRef}
          className="absolute inset-x-gutter bottom-4 z-10 flex flex-col gap-3 md:inset-x-10 md:bottom-8 lg:flex-row lg:items-end lg:justify-between"
          {...pause}
        >
          <div className="min-w-0">
            <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase tabular-nums">
              No. {two(front + 1)} of {two(COUNT)} · {colourName}
            </p>
            <h1
              key={front}
              className="mt-1 font-serif text-4xl leading-none font-light italic motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-3 motion-safe:duration-500 md:text-5xl lg:text-6xl"
            >
              {piece.name}
            </h1>
            <p className="mt-2 flex items-baseline gap-4 font-heading text-2xl font-black tracking-tight tabular-nums font-stretch-expanded md:text-3xl">
              {formatPrice(piece.price)}
              <Link
                href={`/men/${piece.id}`}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-sm font-mono text-xs font-normal tracking-widest uppercase underline decoration-1 underline-offset-4 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Look closer
                <ArrowUpRightIcon
                  aria-hidden="true"
                  className="size-3.5"
                  strokeWidth={1.5}
                />
              </Link>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <fieldset>
              <legend className="sr-only">Size</legend>
              <div className="flex gap-1.5">
                {sizes.map((option) => (
                  <label
                    key={option}
                    className="flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-full border border-foreground/30 px-3 text-sm transition-colors hover:border-foreground has-checked:border-foreground has-checked:bg-foreground has-checked:text-background has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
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
            <fieldset>
              <legend className="sr-only">Colour</legend>
              <div className="flex gap-1.5">
                {options.map((option, index) => (
                  <label
                    key={option.name}
                    className="flex size-11 cursor-pointer items-center justify-center rounded-full border border-foreground/30 transition-colors hover:border-foreground has-checked:border-2 has-checked:border-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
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
                      className="size-6 rounded-full border border-foreground/20"
                      style={{ backgroundColor: option.swatch }}
                    />
                  </label>
                ))}
              </div>
            </fieldset>
            <Button
              onClick={add}
              className={cn(
                "flex-1 md:flex-none",
                justAdded && "motion-safe:animate-badge-pop",
              )}
            >
              {justAdded ? "Added" : "Add to bag"}
            </Button>
            <div className="flex items-center">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Previous piece"
                onClick={() => {
                  userTouched();
                  step(-1);
                }}
              >
                <ArrowLeftIcon strokeWidth={1.5} />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label={
                  playing ? "Pause the conveyor" : "Play the conveyor"
                }
                onClick={() => setPlaying((value) => !value)}
              >
                {playing ? (
                  <PauseIcon strokeWidth={1.5} />
                ) : (
                  <PlayIcon strokeWidth={1.5} />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Next piece"
                onClick={() => {
                  userTouched();
                  step(1);
                }}
              >
                <ArrowRightIcon strokeWidth={1.5} />
              </Button>
            </div>
          </div>
        </div>

        <p role="status" className="sr-only">
          {announcement}
        </p>
      </section>
    </ViewTransition>
  );
}
