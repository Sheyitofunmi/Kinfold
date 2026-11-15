"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import { ArrowLeftIcon, HeartIcon, RotateCcwIcon } from "lucide-react";

import { Garment } from "@/components/garment/garment";
import { Hanger3D, type Hanger3DHandle } from "@/components/piece/hanger-3d";
import { Loupe } from "@/components/piece/loupe";
import { flyToBag } from "@/components/stage/rail-stage";
import { Button } from "@/components/ui/button";
import { addToBag, toggleSaved, useBag } from "@/lib/bag";
import { pieceHref } from "@/lib/piece-page";
import { colourways, departmentPath, formatPrice, piecesIn, sizesFor, sizing, type Piece } from "@/lib/catalog";

/*
  The product page for one piece, in any department:
  1. The garment turning in 3D on its hanger, with its name, colours, sizes and Add to bag.
  2. "Look closer": a dark room with a magnifying glass over the cloth, and what it is made of.
  3. The fit chart.
  4. The rest of the department, hanging edge-on, each piece turning to face you.
*/

const GARMENT_ID = "piece-garment";
const two = (value: number) => String(value).padStart(2, "0");
const label = "font-mono text-xs tracking-widest uppercase";
const pill =
  "flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-full border border-foreground/30 px-3 text-sm transition-colors hover:border-foreground has-checked:border-foreground has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring";
const departmentName = { women: "Women", men: "Men", children: "Children" } as const;

export function PieceView({ piece }: { piece: Piece }) {
  const fit = sizing[piece.department];
  const sizes = sizesFor(piece);
  const [size, setSize] = useState(sizes[Math.min(2, sizes.length - 1)]);
  const [colourIndex, setColourIndex] = useState(0);
  const [side, setSide] = useState<"front" | "back">("front");
  const [justAdded, setJustAdded] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const timer = useRef(0);
  const hanger = useRef<Hanger3DHandle>(null);
  const { saved } = useBag();

  const family = piecesIn(piece.department);
  const number = family.findIndex((item) => item.id === piece.id) + 1;
  const options = colourways(piece);
  const colour = options[colourIndex];
  const isSaved = saved.includes(piece.id);
  const others = family.filter((item) => item.id !== piece.id);
  const words = piece.name.split(" ");
  const last = words.pop() ?? "";

  const add = () => {
    addToBag(piece.id, size, colour.name);
    setAnnouncement(`${piece.name}, ${colour.name}, size ${size}, added to your bag.`);
    setJustAdded(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setJustAdded(false), 1600);
    flyToBag(document.getElementById(GARMENT_ID), window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  };

  return (
    <article>
      {/* 1. The piece, turning on its hanger. */}
      <section className="relative grid min-h-svh grid-rows-[auto_1fr_auto] overflow-hidden border-t border-foreground md:h-svh md:min-h-0 md:grid-cols-12 md:grid-rows-1 md:border-t-0">
        <p
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/3 overflow-hidden text-center font-heading text-8xl leading-none font-black whitespace-nowrap text-foreground/10 uppercase font-stretch-150% md:top-1/2 md:-translate-y-1/2 md:text-9xl lg:scale-150"
        >
          {last}
        </p>

        <div className="relative z-10 flex flex-col justify-between gap-6 px-gutter pt-5 md:col-span-3 md:py-10 md:pl-10">
          <Link
            href={departmentPath[piece.department]}
            className={`${label} inline-flex min-h-11 items-center gap-2 self-start rounded-sm hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring`}
          >
            <ArrowLeftIcon aria-hidden="true" className="size-4" strokeWidth={1.5} />
            Back to {departmentName[piece.department]}
          </Link>
          <div>
            <p className={`${label} text-muted-foreground`}>
              {departmentName[piece.department]} · No. {two(number)} of {two(family.length)}
            </p>
            <h1 className="mt-3 font-serif text-5xl leading-none font-light text-balance italic md:text-6xl">
              {words.join(" ")} <span className="whitespace-nowrap">{last}</span>
            </h1>
            <p className="mt-5 max-w-xs text-base text-muted-foreground md:text-lg">{piece.story}</p>
          </div>
          <div className="hidden items-center gap-4 md:flex">
            <p className={`${label} text-muted-foreground`}>
              {piece.back ? `Drag to turn it round · ${side === "front" ? "Front" : "Back"}` : "Drag the hanger to turn it"}
            </p>
            {piece.back ? (
              <Button variant="outline" size="sm" onClick={() => hanger.current?.turnAround()}>
                <RotateCcwIcon strokeWidth={1.5} />
                {side === "front" ? "See the back" : "See the front"}
              </Button>
            ) : null}
          </div>
        </div>

        <div className="relative z-10 min-h-112 border-t border-foreground md:col-span-6 md:min-h-0 md:border-t-0">
          <span aria-hidden="true" className="absolute inset-x-0 top-0 hidden border-t border-foreground md:block" />
          <Hanger3D
            key={piece.id}
            ref={hanger}
            piece={piece}
            colour={colour}
            garmentId={GARMENT_ID}
            onSideChange={setSide}
          />
          {piece.back ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => hanger.current?.turnAround()}
              className="absolute right-gutter bottom-3 md:hidden"
            >
              <RotateCcwIcon strokeWidth={1.5} />
              {side === "front" ? "See the back" : "See the front"}
            </Button>
          ) : null}
        </div>

        <div className="relative z-10 flex flex-col justify-end gap-5 px-gutter pt-2 pb-8 md:col-span-3 md:py-10 md:pr-10">
          <p className="font-heading text-4xl font-black tracking-tight tabular-nums font-stretch-expanded">
            {formatPrice(piece.price)}
          </p>

          <fieldset>
            <legend className={`${label} mb-2 text-muted-foreground`}>Colour · {colour.name}</legend>
            <div className="flex flex-wrap gap-2">
              {options.map((option, index) => (
                <label key={option.name} className={cn(pill, "px-0 has-checked:border-2")}>
                  <input
                    type="radio"
                    name="colour"
                    checked={colourIndex === index}
                    onChange={() => setColourIndex(index)}
                    className="sr-only"
                  />
                  <span className="sr-only">{option.name}</span>
                  <span aria-hidden="true" className="size-6 rounded-full border border-foreground/15" style={{ backgroundColor: option.swatch }} />
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className={`${label} mb-2 text-muted-foreground`}>Size · {size}</legend>
            <div className="flex flex-wrap gap-2">
              {sizes.map((option) => (
                <label key={option} className={cn(pill, "has-checked:bg-foreground has-checked:text-background")}>
                  <input
                    type="radio"
                    name="size"
                    value={option}
                    checked={size === option}
                    onChange={() => setSize(option)}
                    className="sr-only"
                  />
                  {option}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="flex gap-2">
            <Button size="lg" onClick={add} className="flex-1">
              {justAdded ? "Added" : "Add to bag"}
            </Button>
            <Button
              variant="outline"
              size="lg"
              aria-pressed={isSaved}
              aria-label={`Save ${piece.name}`}
              onClick={() => toggleSaved(piece.id)}
              className="px-4"
            >
              <HeartIcon className={cn(isSaved && "fill-current")} strokeWidth={1.5} />
            </Button>
          </div>
          <p role="status" className="sr-only">
            {announcement}
          </p>
        </div>
      </section>

      {/* 2. Look closer: the dark room. */}
      <section aria-labelledby="closer-title" className="grid gap-10 bg-runway px-gutter py-section text-runway-foreground md:grid-cols-12 md:px-10">
        <div className="md:col-span-4">
          <p className={`${label} text-runway-foreground/60`}>02 · The cloth</p>
          <h2 id="closer-title" className="mt-3 font-serif text-5xl leading-none font-light italic md:text-6xl">
            Look closer
          </h2>
          <p className="mt-5 max-w-sm text-runway-foreground/70">
            Move across the piece. The glass shows the weave, the stitching and the finish up close.
          </p>
          <dl className="mt-10">
            {(Object.entries(piece.notes) as [string, string][]).map(([name, value]) => (
              <div key={name} className="grid grid-cols-3 gap-4 border-t border-runway-foreground/25 py-4">
                <dt className={`${label} text-runway-foreground/60`}>{name}</dt>
                <dd className="col-span-2">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="h-112 pb-10 md:col-span-8 md:h-auto md:min-h-128">
          <Loupe key={`${piece.id}-${colourIndex}`} picture={colour.front} filter={colour.filter} />
        </div>
      </section>

      {/* 3. The fit (not for shoes, which use European sizes). */}
      {piece.shoes ? null : (
      <section aria-labelledby="fit-title" className="px-gutter py-section md:px-10">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className={`${label} text-muted-foreground`}>03 · The fit</p>
            <h2 id="fit-title" className="mt-3 font-serif text-5xl leading-none font-light italic md:text-6xl">
              Find your size
            </h2>
            <p className="mt-5 max-w-sm text-muted-foreground">{fit.note} Choose a row to pick your size.</p>
          </div>
          <table className="w-full self-end text-left md:col-span-8">
            <caption className="sr-only">Body measurements in centimetres for each size</caption>
            <thead>
              <tr className={`${label} text-muted-foreground`}>
                <th scope="col" className="py-3 font-normal">
                  Size
                </th>
                {fit.columns.map((column) => (
                  <th key={column} scope="col" className="py-3 font-normal">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {fit.sizes.map((option) => (
                <tr key={option} className={cn("border-t border-foreground/25 tabular-nums transition-colors", size === option && "bg-accent")}>
                  <th scope="row" className="py-1 font-normal">
                    <button
                      type="button"
                      aria-pressed={size === option}
                      onClick={() => setSize(option)}
                      className="min-h-11 min-w-11 cursor-pointer rounded-sm px-3 text-left font-heading text-2xl font-black font-stretch-expanded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      {option}
                    </button>
                  </th>
                  {fit.rows[option].map((value, index) => (
                    <td key={fit.columns[index]}>{value} cm</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      )}

      {/* 4. The rest of the department, edge-on. Each piece turns to face you. */}
      <section aria-labelledby="rail-title" className="overflow-hidden pb-section">
        <div className="px-gutter md:px-10">
          <p className={`${label} text-muted-foreground`}>04 · Also on the rail</p>
          <h2 id="rail-title" className="mt-3 font-serif text-5xl leading-none font-light italic md:text-6xl">
            Keep turning
          </h2>
        </div>
        <ul className="mt-12 flex snap-x items-start gap-6 overflow-x-auto overscroll-x-contain border-t border-foreground px-gutter pb-6 no-scrollbar perspective-distant md:gap-12 md:px-10">
          {others.map((item) => (
            <li key={item.id} className="shrink-0 snap-start">
              <Link
                href={pieceHref(item)}
                className="group flex flex-col items-center rounded-lg pb-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >
                <span className="origin-top -rotate-y-70 text-foreground transition-transform duration-700 ease-soft group-hover:rotate-y-0 group-focus-visible:rotate-y-0 motion-reduce:rotate-y-0">
                  <Garment piece={item} colour={item.colours[0]} scale={1.9} />
                </span>
                <span className="mt-4 max-w-40 text-center font-serif text-xl leading-tight font-light italic">{item.name}</span>
                <span className={`${label} mt-1 text-muted-foreground`}>{formatPrice(item.price)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
