"use client";

import { useEffect, useRef, useState } from "react";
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
import { chartFor, colourways, departmentPath, formatPrice, piecesIn, sizesFor, type Piece } from "@/lib/catalog";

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
  const fit = chartFor(piece);
  const sizes = sizesFor(piece);
  const [size, setSize] = useState(sizes[Math.min(2, sizes.length - 1)]);
  const [colourIndex, setColourIndex] = useState(0);
  const [side, setSide] = useState<"front" | "back">("front");
  const [justAdded, setJustAdded] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const timer = useRef(0);
  const hanger = useRef<Hanger3DHandle>(null);
  const { saved } = useBag();
  const [fittingOpen, setFittingOpen] = useState(false);

  // First fitting is offered only where the server says this piece can be tried on right now.
  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/fitting?piece=${piece.id}`, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((body: unknown) => {
        setFittingOpen(typeof body === "object" && body !== null && "open" in body && body.open === true);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [piece.id]);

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
      <section className="relative grid min-h-svh grid-rows-[auto_1fr_auto] overflow-hidden border-t border-foreground lg:h-svh lg:min-h-0 lg:grid-cols-12 lg:grid-rows-1 lg:border-t-0">
        <p
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/3 overflow-hidden text-center font-heading text-8xl leading-none font-black whitespace-nowrap text-foreground/10 uppercase font-stretch-150% md:text-9xl lg:top-1/2 lg:-translate-y-1/2 xl:scale-150"
        >
          {last}
        </p>

        <div className="relative z-10 flex flex-col justify-between gap-6 px-gutter pt-5 md:px-10 md:pt-8 lg:col-span-4 lg:py-10 lg:pr-gutter xl:col-span-3">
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
            <p className="mt-5 max-w-xs text-base text-muted-foreground md:max-w-md md:text-lg lg:max-w-xs">{piece.story}</p>
          </div>
          <div className="hidden items-center gap-4 lg:flex">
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

        <div className="relative z-10 min-h-112 border-t border-foreground md:min-h-136 lg:col-span-4 lg:min-h-0 lg:border-t-0 xl:col-span-6">
          <span aria-hidden="true" className="absolute inset-x-0 top-0 hidden border-t border-foreground lg:block" />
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
              className="absolute right-gutter bottom-3 md:right-10 lg:hidden"
            >
              <RotateCcwIcon strokeWidth={1.5} />
              {side === "front" ? "See the back" : "See the front"}
            </Button>
          ) : null}
        </div>

        <div className="relative z-10 flex flex-col justify-end gap-5 px-gutter pt-2 pb-8 md:px-10 lg:col-span-4 lg:py-10 lg:pl-gutter xl:col-span-3">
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
          {fittingOpen ? (
            <div className="flex flex-col gap-2">
              <Button asChild variant="outline" size="lg">
                <Link href={`/fitting/${piece.id}`}>First fitting</Link>
              </Button>
              <p className={`${label} text-muted-foreground`}>New · try it on, hear how it sits</p>
            </div>
          ) : null}
          <p role="status" className="sr-only">
            {announcement}
          </p>
        </div>
      </section>

      {/* 2. Look closer: the dark room. */}
      <section aria-labelledby="closer-title" className="grid gap-10 bg-runway px-gutter py-section text-runway-foreground md:px-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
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
        <div className="h-112 pb-10 md:h-136 lg:col-span-8 lg:h-auto lg:min-h-128">
          <Loupe key={`${piece.id}-${colourIndex}`} picture={colour.front} filter={colour.filter} />
        </div>
      </section>

      {/* 3. The fit: the chart for this kind of piece (tops, trousers and skirts, children, shoes). */}
      <section aria-labelledby="fit-title" className="px-gutter py-section md:px-10">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className={`${label} text-muted-foreground`}>03 · The fit</p>
            <h2 id="fit-title" className="mt-3 font-serif text-5xl leading-none font-light italic md:text-6xl">
              Find your size
            </h2>
            <p className="mt-5 max-w-sm text-muted-foreground">{fit.note} Choose a row to pick your size.</p>
          </div>
          <div className="self-end overflow-x-auto lg:col-span-8">
          <table className="w-full min-w-md text-left">
            <caption className="sr-only">{piece.shoes ? "Shoe sizes with UK and US equivalents and foot length" : "Body measurements for each size"}</caption>
            <thead>
              <tr className={`${label} text-muted-foreground`}>
                <th scope="col" className="py-3 font-normal">
                  Size
                </th>
                {fit.columns.map((column) => (
                  <th key={`${column.name}-${column.unit ?? ""}`} scope="col" className="py-3 pr-4 font-normal">
                    {column.name}
                    {column.unit === "in" ? " (in)" : ""}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {fit.rows.map(([option, values]) => (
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
                  {values.map((value, index) => (
                    <td key={`${fit.columns[index].name}-${fit.columns[index].unit ?? ""}`} className="pr-4 whitespace-nowrap">
                      {value}
                      {fit.columns[index].unit === "cm" ? " cm" : ""}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      </section>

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
