"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { cn } from "cn";
import { ChevronDownIcon, HeartIcon } from "lucide-react";

import { EmptyHanger, Garment } from "@/components/garment/garment";
import { flyToBag } from "@/components/stage/rail-stage";
import { Button } from "@/components/ui/button";
import { addToBag, toggleSaved, useBag } from "@/lib/bag";
import { findPiece, formatPrice, sizesFor, type Piece } from "@/lib/catalog";
import { departments } from "@/lib/site";
import { pieceHref } from "@/lib/piece-page";

/*
  The saved pieces, set aside on a rail of their own, the way a shop holds things for you in the
  fitting room. Saved lives in the browser only (see lib/bag.ts), so this page renders on the client.
*/

/** Pixels per centimetre on this rail. */
const SCALE = 2.4;
const label = "font-mono text-xs tracking-widest uppercase";
const two = (value: number) => String(value).padStart(2, "0");
const subscribeNever = () => () => {};

export function SavedView() {
  const { saved } = useBag();
  // Saved is only known in the browser. Wait for it rather than flash the empty rail first.
  const ready = useSyncExternalStore(subscribeNever, () => true, () => false);
  const pieces = saved.flatMap((id) => {
    const piece = findPiece(id);
    return piece ? [piece] : [];
  });

  return (
    <div className="flex flex-col pb-16">
      <header className="flex flex-col gap-5 overflow-hidden px-gutter pt-12 pb-10 md:px-10 md:pt-20">
        <p className={`${label} text-muted-foreground`} aria-live="polite">
          Set aside · {ready ? `${two(pieces.length)} ${pieces.length === 1 ? "piece" : "pieces"}` : "…"}
        </p>
        <h1 className="font-heading text-5xl leading-none font-black tracking-tight uppercase font-stretch-150% sm:text-7xl md:text-8xl lg:text-9xl">
          Saved
        </h1>
        <p className="max-w-md font-serif text-2xl font-light text-balance italic">
          Everything you put a heart on waits here, on a rail of its own.
        </p>
      </header>

      {ready ? pieces.length > 0 ? <SavedRail pieces={pieces} /> : <EmptyRail /> : <div className="border-t border-foreground" />}
    </div>
  );
}

function SavedRail({ pieces }: { pieces: Piece[] }) {
  return (
    <div className="relative">
      <span aria-hidden="true" className="absolute inset-x-0 top-0 border-t border-foreground" />
      <ul
        aria-label="Your saved pieces"
        className="flex snap-x items-start gap-8 overflow-x-auto overscroll-x-contain px-gutter pb-6 no-scrollbar md:gap-12 md:px-10"
      >
        {pieces.map((piece, index) => (
          <SavedPiece key={piece.id} piece={piece} index={index} />
        ))}
      </ul>
    </div>
  );
}

function SavedPiece({ piece, index }: { piece: Piece; index: number }) {
  const colour = piece.colours[0];
  const sizes = sizesFor(piece);
  const [size, setSize] = useState(sizes[Math.floor((sizes.length - 1) / 2)] ?? "");
  const [added, setAdded] = useState(false);
  const garmentRef = useRef<HTMLDivElement>(null);
  const href = pieceHref(piece);

  const add = () => {
    addToBag(piece.id, size, colour.name);
    flyToBag(garmentRef.current, window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setAdded(true);
  };

  return (
    <li className="relative flex w-56 shrink-0 snap-start flex-col items-center md:w-64">
      <Link
        href={href}
        aria-label={`${piece.name}, see the piece`}
        className="group flex min-h-96 items-start justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        <Garment
          ref={garmentRef}
          piece={piece}
          colour={colour}
          scale={SCALE}
          className="origin-top transition-transform duration-500 ease-soft group-hover:translate-y-1.5 group-hover:rotate-2"
        />
      </Link>

      <div className="mt-4 flex w-full flex-col gap-3 rounded-sm bg-paper p-4 text-foreground">
        <div className="flex items-start justify-between gap-2">
          <p className="min-w-0">
            <span className={`${label} block text-muted-foreground`}>No. {two(index + 1)}</span>
            <Link
              href={href}
              className="mt-1 block truncate rounded-sm font-serif text-xl leading-tight font-light italic underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {piece.name}
            </Link>
            <span className={`${label} mt-1 block text-muted-foreground`}>
              {colour.name} · {formatPrice(piece.price)}
            </span>
          </p>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Remove ${piece.name} from saved`}
            onClick={() => toggleSaved(piece.id)}
            className="-mt-1 -mr-2 shrink-0"
          >
            <HeartIcon className="fill-current" strokeWidth={1.5} />
          </Button>
        </div>
        <div className="flex items-center gap-2">
          <label className="shrink-0">
            <span className="sr-only">Size for {piece.name}</span>
            <span className="relative inline-flex">
              <select
                value={size}
                onChange={(event) => {
                  setSize(event.target.value);
                  setAdded(false);
                }}
                className="h-11 min-w-18 cursor-pointer appearance-none rounded-full border border-foreground/30 bg-transparent pr-9 pl-4 text-sm tabular-nums transition-colors hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {sizes.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <ChevronDownIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3.5 size-3.5 -translate-y-1/2" strokeWidth={1.5} />
            </span>
          </label>
          <Button onClick={add} className="min-w-0 flex-1">
            {added ? "In your bag" : "Add to bag"}
          </Button>
        </div>
        <p role="status" className="sr-only">
          {added ? `${piece.name}, size ${size}, added to your bag` : ""}
        </p>
      </div>
    </li>
  );
}

function EmptyRail() {
  const shops = departments.filter((department) => department.id !== "looks" && department.href !== null);
  return (
    <div className="relative px-gutter md:px-10">
      <span aria-hidden="true" className="absolute inset-x-0 top-0 border-t border-foreground" />
      <EmptyHanger width={96} className="-mt-px ml-10 text-foreground/50 md:ml-24" />
      <div className="mt-10 flex max-w-md flex-col gap-5">
        <p className="font-serif text-3xl font-light italic">Nothing set aside yet.</p>
        <p className="text-muted-foreground">Tap the heart on any piece and it will hang here until you are ready.</p>
        <ul className="flex flex-wrap gap-3">
          {shops.map((department) => (
            <li key={department.id}>
              <Link
                href={department.href ?? "/"}
                className={cn(
                  label,
                  "flex h-11 items-center rounded-full border border-foreground/30 px-5 transition-colors hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                )}
              >
                {department.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
