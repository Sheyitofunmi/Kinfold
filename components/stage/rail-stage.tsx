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
  PauseIcon,
  PlayIcon,
} from "lucide-react";

import { DepartmentSwitch } from "@/components/department-switch";
import { playArrival, stageEnter, stageExit } from "@/components/stage/arrival";
import {
  EmptyHanger,
  Garment,
  garmentHeight,
} from "@/components/garment/garment";
import { Button } from "@/components/ui/button";
import { addToBag, toggleSaved, useBag } from "@/lib/bag";
import { colourways, formatPrice, railPieces, sizing } from "@/lib/catalog";

/*
  The home stage (Women): a fitting room with no people in it. Every piece hangs on a rail across
  the top. Choosing one lifts it off the rail and carries it to the centre, where it hangs large
  from a long hook and sways until it settles. Its place on the rail is left as an empty hanger.
  The swing tag takes its name, price, colours and sizes.

  Positions are measured on resize and set from script (inline styles and the Web Animations API):
  the agreed exception to the "Tailwind classes only" rule.
*/

const pieces = railPieces("women");
const sizes = sizing.women.sizes;
const SOFT = "cubic-bezier(0.22, 0.61, 0.36, 1)";
const SWAP_MS = 1300;
const HOLD_MS = 3400;
const USER_HOLD_MS = 6000;
/** The longest piece, in centimetres. Everything is sized so it fits. */
const LONGEST = Math.max(...pieces.map((piece) => piece.height));
const aspect = (piece: (typeof pieces)[number]) => piece.colours[0].front.width / piece.colours[0].front.height;
/** Tallest piece on show in centimetres, counting the wire hanger drawn above pieces without their own. */
const TALLEST = Math.max(...pieces.map((piece) => piece.height * (piece.hung ? 1 : 1 + aspect(piece) * 0.27)));
/** Half the width of the widest piece, in centimetres. */
const WIDEST_HALF = Math.max(...pieces.map((piece) => (aspect(piece) * piece.height) / 2));
/** Room kept for previous / pause / next above the tag on phones, in pixels. */
const PHONE_CONTROLS = 56;
/** The smallest the tallest piece may be drawn on a phone before the stage grows taller instead, in pixels. */
const PHONE_MIN_PIECE = 220;
const two = (value: number) => String(value).padStart(2, "0");
const wrap = (index: number) =>
  ((index % pieces.length) + pieces.length) % pieces.length;

type Geometry = {
  narrow: boolean;
  width: number;
  /** Pixels per centimetre on the rail. */
  railScale: number;
  /** Height of the rail line, in stage pixels. */
  railY: number;
  /** Pixels per centimetre for the piece on show. */
  showScale: number;
  /** Centre line of the piece on show, and the top of its hook. */
  showX: number;
  showY: number;
  /** On short phones the stage grows to this height so the piece is never hidden behind the tag. */
  minHeight: number;
  /** On phones, how far up from the stage's bottom the controls sit: just above the tag. */
  controlsBottom: number;
};

/** Where the swing tag sits inside the stage, in stage pixels. */
type TagBox = { top: number; left: number; height: number };

function measure(width: number, height: number, tag: TagBox): Geometry {
  // The screen's width decides, as in the CSS: the stage itself is narrower than the screen once the spine shows.
  const narrow = window.matchMedia("(width < 48rem)").matches;
  if (narrow) {
    const railY = 76;
    const railScale = 108 / LONGEST;
    const showY = railY + 108 + 44;
    // The piece fills the space between its hook and the controls above the tag.
    const room = tag.top - PHONE_CONTROLS - 12 - showY;
    return {
      narrow,
      width,
      railScale,
      railY,
      showScale: Math.max(1, room / TALLEST),
      showX: width / 2,
      showY,
      minHeight: Math.ceil(showY + PHONE_MIN_PIECE + PHONE_CONTROLS + 12 + tag.height + 12),
      controlsBottom: tag.height + 16,
    };
  }
  const unit = Math.min(width / 1440, height / 900);
  const railY = Math.round(44 * unit) + 8;
  const showY = railY + height * 0.08;
  // Left of the tag there is a lane for the piece; it hangs in the middle of it, or at 37% on wide screens.
  const lane = tag.left - 24;
  const showX = Math.min(0.37 * width, lane / 2);
  const fullHeight = (height - showY - height * 0.05) / TALLEST;
  // The piece never sits behind the tag: either it is narrow enough to stay in the lane,
  // or short enough to end above the tag, whichever lets it be bigger.
  const fitsLane = (showX - 12) / WIDEST_HALF;
  const endsAbove = (tag.top - 16 - showY) / TALLEST;
  return {
    narrow,
    width,
    railScale: (190 * unit) / LONGEST,
    railY,
    showScale: Math.min(fullHeight, Math.max(fitsLane, endsAbove)),
    showX,
    showY,
    minHeight: 0,
    controlsBottom: 0,
  };
}

export function RailStage() {
  const stageRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLSpanElement>(null);
  const priceRef = useRef<HTMLSpanElement>(null);
  const railRef = useRef<HTMLUListElement>(null);
  const showRef = useRef<HTMLDivElement>(null);
  const garmentRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);

  const [geometry, setGeometry] = useState<Geometry | null>(null);
  const measured = geometry !== null;
  // Arriving from the department switch: build the stage in front of the visitor.
  useEffect(() => {
    if (measured) playArrival(stageRef.current);
  }, [measured]);
  /** The piece on show in the centre. */
  const [hung, setHung] = useState(0);
  /** The piece named in the text. Changes mid-swap, between roll-out and roll-in. */
  const [named, setNamed] = useState(0);
  /** The piece missing from the rail. Changes mid-swap. */
  const [railFrom, setRailFrom] = useState(0);
  /** The piece that just went back on the rail. */
  const [returned, setReturned] = useState(-1);
  const [playing, setPlaying] = useState(true);
  const [size, setSize] = useState("M");
  const [colourIndex, setColourIndex] = useState(0);
  const [justAdded, setJustAdded] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const { saved } = useBag();

  // Values the animation code reads without re-running effects.
  const state = useRef({
    hung: 0,
    busy: false,
    queued: -1,
    paused: false,
    userUntil: 0,
    reduced: false,
  });
  const geometryRef = useRef<Geometry | null>(null);
  const timers = useRef<number[]>([]);
  const autoplayTimer = useRef(0);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    state.current.reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const update = () => {
      const tag = tagRef.current;
      if (stage.clientWidth === 0 || stage.clientHeight === 0 || !tag) return;
      const next = measure(stage.clientWidth, stage.clientHeight, {
        top: tag.offsetTop,
        left: tag.offsetLeft,
        height: tag.offsetHeight,
      });
      geometryRef.current = next;
      setGeometry(next);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(stage);
    if (tagRef.current) observer.observe(tagRef.current);
    return () => observer.disconnect();
  }, []);

  // Lets a finished swap start the queued one without the function naming itself.
  const swapRef = useRef<(target: number) => void>(() => undefined);

  const swap = useCallback((target: number) => {
    const current = state.current;
    const geo = geometryRef.current;
    const stage = stageRef.current;
    if (!geo || !stage) return;
    if (target === current.hung && !current.busy) return;
    if (current.busy) {
      current.queued = target === current.hung ? -1 : target;
      return;
    }

    const from = current.hung;
    current.busy = true;
    current.hung = target;
    window.clearTimeout(autoplayTimer.current);

    const finish = () => {
      current.busy = false;
      const queued = current.queued;
      current.queued = -1;
      if (queued >= 0 && queued !== target) swapRef.current(queued);
    };

    if (current.reduced) {
      setColourIndex(0);
      setNamed(target);
      setHung(target);
      setReturned(-1);
      setRailFrom(target);
      finish();
      return;
    }

    // 1. The big name and the price roll up and out behind their masks.
    for (const element of [titleRef.current, priceRef.current]) {
      element?.animate(
        [{ transform: "translateY(0)" }, { transform: "translateY(-105%)" }],
        {
          duration: 250,
          delay: 100,
          easing: "cubic-bezier(0.55, 0, 0.8, 0.3)",
          fill: "forwards",
        },
      );
    }

    // 2. The piece on show lifts away and fades.
    garmentRef.current?.animate(
      [
        { opacity: 1, transform: "translateY(0) scale(1)" },
        { opacity: 0, transform: "translateY(-10%) scale(0.94)" },
      ],
      {
        duration: 380,
        easing: "cubic-bezier(0.55, 0, 0.8, 0.3)",
        fill: "forwards",
      },
    );

    // 3. A copy of the chosen piece leaves the rail and glides to the centre, growing as it comes.
    const source = railRef.current?.querySelector<HTMLElement>(
      `[data-garment="${target}"]`,
    );
    if (source) {
      const stageBox = stage.getBoundingClientRect();
      const box = source.getBoundingClientRect();
      const startX = box.left - stageBox.left;
      const startY = box.top - stageBox.top;
      const grow = geo.showScale / geo.railScale;
      const endX = geo.showX - (box.width * grow) / 2;
      const flyer = source.cloneNode(true) as HTMLElement;
      Object.assign(flyer.style, {
        position: "absolute",
        left: `${startX}px`,
        top: `${startY}px`,
        margin: "0",
        zIndex: "4",
        pointerEvents: "none",
        transformOrigin: "0 0",
        willChange: "transform",
      });
      stage.append(flyer);
      source.style.visibility = "hidden";
      flyer.animate(
        [
          { transform: "translate(0, 0) scale(1) rotate(0deg)" },
          {
            transform: `translate(${(endX - startX) * 0.5}px, ${(geo.showY - startY) * 0.5 - 30}px) scale(${1 + (grow - 1) * 0.5}) rotate(-3deg)`,
            offset: 0.5,
          },
          {
            transform: `translate(${endX - startX}px, ${geo.showY - startY}px) scale(${grow}) rotate(0deg)`,
          },
        ],
        {
          duration: 900,
          delay: 80,
          easing: "cubic-bezier(0.22, 0.9, 0.3, 1)",
          fill: "both",
        },
      );
      timers.current.push(
        window.setTimeout(() => {
          source.style.visibility = "";
        }, 600),
        window.setTimeout(() => flyer.remove(), 990),
      );
    }

    timers.current.push(
      window.setTimeout(() => {
        setColourIndex(0);
        setNamed(target);
      }, 350),
      window.setTimeout(() => {
        setReturned(from);
        setRailFrom(target);
      }, 600),
      // 4. The copy hands over to the piece on the long hook, which sways and settles.
      window.setTimeout(() => setHung(target), 980),
      window.setTimeout(finish, SWAP_MS),
    );
  }, []);

  useEffect(() => {
    swapRef.current = swap;
  }, [swap]);

  // Keep the empty hanger (the piece on show) in view on the rail.
  useEffect(() => {
    const rail = railRef.current;
    const item = rail?.children[railFrom] as HTMLElement | undefined;
    if (!rail || !item) return;
    const left = item.offsetLeft - rail.clientWidth / 2 + item.clientWidth / 2;
    rail.scrollTo({
      left,
      behavior: state.current.reduced ? "auto" : "smooth",
    });
  }, [railFrom]);

  // A new piece on the long hook: show it and let it sway.
  useEffect(() => {
    if (state.current.reduced) return;
    garmentRef.current
      ?.getAnimations()
      .forEach((animation) => animation.cancel());
    showRef.current?.animate(
      [
        { rotate: "0deg" },
        { rotate: "3deg" },
        { rotate: "-2deg" },
        { rotate: "1deg" },
        { rotate: "-0.4deg" },
        { rotate: "0deg" },
      ],
      { duration: 1800, easing: "ease-out" },
    );
  }, [hung]);

  // The new name and price roll up into place once the text has changed.
  useEffect(() => {
    if (state.current.reduced) return;
    for (const element of [titleRef.current, priceRef.current]) {
      if (!element) continue;
      element.getAnimations().forEach((animation) => animation.cancel());
      element.animate(
        [{ transform: "translateY(105%)" }, { transform: "translateY(0)" }],
        { duration: 450, easing: SOFT },
      );
    }
    // The swing tag is knocked by the change and settles.
    tagRef.current?.animate(
      [
        { rotate: "-2deg" },
        { rotate: "-7deg" },
        { rotate: "2deg" },
        { rotate: "-3.5deg" },
        { rotate: "-2deg" },
      ],
      { duration: 1100, easing: "ease-out" },
    );
  }, [named]);

  const step = useCallback(
    (direction: 1 | -1) => {
      const current = state.current;
      const base =
        current.busy && current.queued >= 0 ? current.queued : current.hung;
      swap(wrap(base + direction));
    },
    [swap],
  );

  const userTouched = useCallback(() => {
    state.current.userUntil = Date.now() + USER_HOLD_MS;
  }, []);

  // Autoplay: move on after a hold, unless paused, hovered, hidden or recently used.
  const ready = geometry !== null;
  useEffect(() => {
    if (!ready || !playing || state.current.reduced) return;
    const tick = () => {
      const current = state.current;
      const wait = current.userUntil - Date.now();
      if (document.hidden || current.paused || current.busy || wait > 0) {
        autoplayTimer.current = window.setTimeout(tick, Math.max(400, wait));
        return;
      }
      swap(wrap(current.hung + 1));
    };
    autoplayTimer.current = window.setTimeout(tick, HOLD_MS);
    return () => window.clearTimeout(autoplayTimer.current);
  }, [ready, playing, hung, swap]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((timer) => window.clearTimeout(timer));
  }, []);

  // Swipe sideways on the stage to change piece. Vertical movement is left to the page.
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const onPointerDown = (event: React.PointerEvent) => {
    if (event.pointerType === "mouse") return;
    swipe.current = { x: event.clientX, y: event.clientY };
  };
  const onPointerUp = (event: React.PointerEvent) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    userTouched();
    step(dx < 0 ? 1 : -1);
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.target !== event.currentTarget) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      userTouched();
      step(event.key === "ArrowRight" ? 1 : -1);
    }
  };

  const piece = pieces[named];
  const options = colourways(piece);
  const colour = options[Math.min(colourIndex, options.length - 1)];
  const hungPiece = pieces[hung];
  const hungColour = hung === named ? colour : hungPiece.colours[0];
  const isSaved = saved.includes(piece.id);

  const add = () => {
    userTouched();
    addToBag(piece.id, size, colour.name);
    setAnnouncement(
      `${piece.name}, ${colour.name}, size ${size}, added to your bag.`,
    );
    setJustAdded(true);
    timers.current.push(window.setTimeout(() => setJustAdded(false), 1600));
    flyToBag(garmentRef.current, state.current.reduced);
  };

  const hold = {
    onPointerEnter: (event: React.PointerEvent) => {
      if (event.pointerType === "mouse") state.current.paused = true;
    },
    onPointerLeave: () => {
      state.current.paused = false;
    },
  };

  const pill =
    "flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-full border border-foreground/30 px-2.5 text-xs transition-colors hover:border-foreground has-checked:border-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring";

  return (
    <ViewTransition enter={stageEnter} exit={stageExit} default="none">
      <section
        ref={stageRef}
        tabIndex={0}
        aria-roledescription="carousel"
        aria-label="The rail. Use the left and right arrow keys to change piece."
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        className={cn(
          "relative isolate h-stage touch-pan-y overflow-hidden bg-background transition-opacity duration-700 select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
          ready ? "opacity-100" : "opacity-0",
        )}
        style={geometry?.minHeight ? { minHeight: geometry.minHeight } : undefined}
      >
        {/* The piece name, very large and pale, behind everything. */}
        {geometry ? (
          <p
            aria-hidden="true"
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden text-center font-heading leading-none font-black whitespace-nowrap text-foreground/10 uppercase font-stretch-150%"
            style={{
              fontSize: geometry.width * (geometry.narrow ? 0.2 : 0.13),
            }}
          >
            <span ref={titleRef} className="block">
              {piece.name.split(" ").at(-1)}
            </span>
          </p>
        ) : null}

        <nav
          aria-label="Departments"
          className="absolute top-3 left-gutter z-10 md:hidden"
        >
          <DepartmentSwitch />
        </nav>

        {/* The rail. Every piece hangs on it; the one on show leaves an empty hanger. */}
        {geometry ? (
          <div
            className="absolute right-0 left-0 z-3"
            style={{ top: geometry.railY }}
            {...hold}
          >
            <span
              aria-hidden="true"
              data-arrive="line"
              className="absolute inset-x-0 top-0 origin-right border-t border-foreground"
            />
            <ul
              ref={railRef}
              aria-label="The rail"
              className="ml-auto flex w-full snap-x items-start gap-5 overflow-x-auto overscroll-x-contain scroll-smooth px-4 pb-6 no-scrollbar md:w-7/12 md:gap-7 md:pr-10 md:pl-6 md:mask-x-from-90% motion-reduce:scroll-auto"
            >
              {pieces.map((item, index) => {
                const away = index === railFrom;
                return (
                  <li
                    key={item.id}
                    className="relative flex shrink-0 snap-center flex-col items-center"
                  >
                    {away ? (
                      <EmptyHanger
                        width={garmentHeight(item, geometry.railScale) * 0.22}
                        className="text-foreground/50"
                      />
                    ) : null}
                    <button
                      type="button"
                      tabIndex={away ? -1 : 0}
                      aria-hidden={away}
                      aria-label={`Take down ${item.name}, ${formatPrice(item.price)}`}
                      onClick={() => {
                        userTouched();
                        swap(index);
                      }}
                      className={cn(
                        "origin-top cursor-pointer rounded-lg transition-transform duration-500 ease-soft hover:translate-y-1.5 hover:rotate-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
                        away && "invisible absolute top-0",
                        index === returned && "motion-safe:animate-rail-in",
                      )}
                    >
                      <span
                        data-garment={index}
                        data-arrive="piece"
                        className="block"
                      >
                        <Garment
                          piece={item}
                          colour={item.colours[0]}
                          scale={geometry.railScale}
                        />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : null}

        {/* The piece on show, hanging from a long hook off the rail. It sways from the rail. */}
        {geometry ? (
          <div
            ref={showRef}
            aria-hidden="true"
            className="absolute z-2 flex origin-top flex-col items-center"
            style={{ top: geometry.railY, left: geometry.showX, width: 0 }}
          >
            <span
              className="w-px bg-foreground"
              style={{ height: geometry.showY - geometry.railY }}
            />
            <Garment
              ref={garmentRef}
              piece={hungPiece}
              colour={hungColour}
              scale={geometry.showScale}
              sheen
              className="-mt-px"
            />
          </div>
        ) : null}

        {/* Previous, pause and next. */}
        <div
          className="absolute right-3 bottom-88 z-10 flex items-center md:right-auto md:bottom-8 md:left-8"
          style={geometry?.narrow ? { bottom: geometry.controlsBottom } : undefined}
        >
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
            aria-label={playing ? "Pause the rail" : "Play the rail"}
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

        {/* The swing tag. It hangs on a string on wide screens. */}
        <div
          ref={tagRef}
          className="absolute inset-x-3 bottom-3 z-10 md:inset-x-auto md:right-12 md:bottom-12 md:w-76 md:origin-top md:-rotate-2"
          {...hold}
        >
          <span
            aria-hidden="true"
            className="absolute bottom-full left-1/2 hidden h-24 border-l border-foreground md:block"
          />
          <div className="relative rounded-md bg-paper p-4 md:px-6 md:pt-9 md:pb-6">
            <span
              aria-hidden="true"
              className="absolute top-3 left-1/2 hidden size-2.5 -translate-x-1/2 rounded-full bg-background md:block"
            />
            <div className="flex items-end justify-between gap-3 md:block">
              <div className="min-w-0">
                <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
                  Women · No. {two(named + 1)} of {two(pieces.length)}
                </p>
                <h1 className="mt-1 overflow-hidden pb-1 font-serif text-3xl leading-none font-light italic md:mt-3 md:text-4xl">
                  {piece.name}
                </h1>
              </div>
              <p className="shrink-0 overflow-hidden text-lg tabular-nums md:mt-2 md:text-xl">
                <span ref={priceRef} className="block">
                  {formatPrice(piece.price)}
                </span>
              </p>
            </div>

            <fieldset className="mt-3 md:mt-5">
              <legend className="mb-1.5 font-mono text-xs tracking-widest text-muted-foreground uppercase">
                {colour.name}
              </legend>
              <div className="flex gap-1.5">
                {options.map((option, index) => (
                  <label
                    key={option.name}
                    className={cn(pill, "px-0 has-checked:border-2")}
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
                      className="size-5 rounded-full"
                      style={{ backgroundColor: option.swatch }}
                    />
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mt-2 flex flex-wrap items-center gap-2 md:mt-3">
              <fieldset>
                <legend className="sr-only">Size</legend>
                <div className="flex gap-1.5">
                  {sizes.map((option) => (
                    <label
                      key={option}
                      className={cn(
                        pill,
                        "has-checked:bg-foreground has-checked:text-background",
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
                onClick={() => {
                  userTouched();
                  toggleSaved(piece.id);
                }}
                className="flex size-9 shrink-0 items-center justify-center rounded-full border border-foreground/30 transition-colors hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <HeartIcon
                  aria-hidden="true"
                  className={cn("size-4", isSaved && "fill-foreground")}
                  strokeWidth={1.5}
                />
              </button>
              <Button onClick={add} className="mt-1 w-full md:mt-3">
                {justAdded ? "Added" : "Add to bag"}
              </Button>
              <Link
                href={`/women/${piece.id}`}
                className="mx-auto mt-1 inline-flex min-h-9 items-center gap-1.5 rounded-sm font-mono text-xs tracking-widest uppercase underline decoration-1 underline-offset-4 hover:decoration-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                Look closer
                <ArrowUpRightIcon
                  aria-hidden="true"
                  className="size-3.5"
                  strokeWidth={1.5}
                />
              </Link>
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

/** A copy of the garment shrinks in an arc into the bag button. */
export function flyToBag(garment: HTMLElement | null, reduced: boolean) {
  const bag = document.getElementById("bag-button");
  if (!garment || !bag || reduced) return;
  const from = garment.getBoundingClientRect();
  const to = bag.getBoundingClientRect();
  const copy = garment.cloneNode(true) as HTMLElement;
  copy.removeAttribute("id");
  Object.assign(copy.style, {
    position: "fixed",
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    margin: "0",
    zIndex: "60",
    pointerEvents: "none",
  });
  document.body.append(copy);
  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const end = Math.max(0.04, 40 / from.height);
  copy
    .animate(
      [
        { transform: "translate(0, 0) scale(1)", opacity: 1 },
        {
          transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 70}px) scale(${(1 + end) * 0.42})`,
          opacity: 1,
          offset: 0.45,
        },
        {
          transform: `translate(${dx}px, ${dy}px) scale(${end})`,
          opacity: 0.35,
        },
      ],
      { duration: 850, easing: "cubic-bezier(0.55, 0.05, 0.35, 1)" },
    )
    .finished.then(() => copy.remove())
    .catch(() => copy.remove());
}
