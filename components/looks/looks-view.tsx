"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import { ArrowUpRightIcon, ChevronDownIcon } from "lucide-react";

import { pictureStyle } from "@/components/garment/garment";
import { Outfit } from "@/components/looks/outfit";
import { flyToBag } from "@/components/stage/rail-stage";
import { Button } from "@/components/ui/button";
import { addLookToBag } from "@/lib/bag";
import { formatPrice, sizesFor } from "@/lib/catalog";
import { LOOK_DISCOUNT, looks, resolveLook, type Look } from "@/lib/looks";
import { pieceHref } from "@/lib/piece-page";

/*
  The Looks page: six complete outfits, one per screen. Scroll to dress each one.
  Beside each outfit: its pieces with a size for each, the price bought separately, the whole-look
  price, and one button to add everything.
*/

const two = (value: number) => String(value).padStart(2, "0");
const label = "font-mono text-xs tracking-widest uppercase";

export function LooksView() {
  return (
    <div>
      <header className="flex min-h-96 flex-col justify-end gap-6 overflow-hidden px-gutter pt-16 pb-10 md:min-h-svh md:px-10 md:pb-16">
        <p className={`${label} text-muted-foreground`}>KINFOLD · {two(looks.length)} looks</p>
        <h1 className="font-heading text-5xl leading-none font-black tracking-tight uppercase font-stretch-150% sm:text-7xl md:text-8xl lg:text-9xl">
          Looks
        </h1>
        <p className="max-w-md font-serif text-2xl leading-snug font-light italic md:text-3xl">
          Whole outfits, put together for you. Scroll, and watch each one get dressed.
        </p>
      </header>
      {looks.map((look, index) => (
        <LookSection key={look.id} look={look} number={index + 1} />
      ))}
    </div>
  );
}

function LookSection({ look, number }: { look: Look; number: number }) {
  const items = resolveLook(look);
  const [hot, setHot] = useState(0);
  const [sizes, setSizes] = useState(() =>
    items.map((item) => {
      const options = sizesFor(item.piece);
      return options[Math.min(2, options.length - 1)];
    }),
  );
  const [added, setAdded] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const timer = useRef(0);

  const separate = items.reduce((sum, item) => sum + item.piece.price, 0);
  const together = Math.round(separate * (1 - LOOK_DISCOUNT) * 100) / 100;
  const outfitId = `look-${look.id}`;
  const titleId = `${outfitId}-title`;

  const addAll = () => {
    addLookToBag(
      look.id,
      items.map((item, index) => ({ id: item.piece.id, size: sizes[index], colour: item.colourway.name })),
    );
    setAdded(true);
    setAnnouncement(`${look.name}, all ${items.length} pieces, added to your bag.`);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 2200);
    flyToBag(document.getElementById(outfitId), window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  };

  return (
    <section
      aria-labelledby={titleId}
      className="relative grid min-h-svh grid-rows-[auto_minmax(28rem,1fr)_auto] gap-6 overflow-hidden border-t border-foreground px-gutter py-10 md:gap-8 md:px-10 lg:grid-cols-12 lg:grid-rows-1"
    >
      {/* The number and the name. */}
      <div className="relative z-10 flex flex-col justify-between gap-4 lg:col-span-4 xl:col-span-3">
        <p aria-hidden="true" className="font-heading text-8xl leading-none font-black tabular-nums outline-type font-stretch-150% md:text-9xl">
          {two(number)}
        </p>
        <div>
          <p className={`${label} text-muted-foreground`}>
            Look {two(number)} of {two(looks.length)} · {look.label}
          </p>
          <h2 id={titleId} className="mt-3 font-serif text-5xl leading-none font-light italic md:text-6xl">
            {look.name}
          </h2>
          <p className="mt-4 max-w-xs text-muted-foreground">{look.note}</p>
        </div>
      </div>

      {/* The outfit, dressed on an invisible body. */}
      <div className="relative min-h-112 md:min-h-144 lg:col-span-4 lg:min-h-0 xl:col-span-5">
        <Outfit items={items} hot={hot} onHot={setHot} id={outfitId} />
      </div>

      {/* The pieces, and the whole-look price. */}
      <div className="relative z-10 flex flex-col justify-end gap-5 lg:col-span-4">
        <ol className="border-t border-foreground">
          {items.map((item, index) => {
            const pin = index + 1;
            const options = sizesFor(item.piece);
            return (
              <li
                key={`${item.id}-${index}`}
                onPointerEnter={() => setHot(pin)}
                onPointerLeave={() => setHot(0)}
                className={cn(
                  "relative grid grid-cols-[auto_3.5rem_1fr_auto] items-center gap-3 border-b border-foreground/25 py-3 transition-colors",
                  hot === pin && "bg-accent",
                )}
              >
                <span
                  className={cn(
                    "grid size-7 place-items-center rounded-full font-mono text-xs tabular-nums transition-colors",
                    hot === pin ? "bg-foreground text-background" : "border border-foreground/30",
                  )}
                >
                  {pin}
                </span>
                <span className="flex h-14 items-center justify-center" aria-hidden="true">
                  <span
                    style={{
                      ...pictureStyle(
                        item.colourway.front,
                        Math.min(56, (56 * item.colourway.front.height) / item.colourway.front.width),
                      ),
                      filter: item.colourway.filter,
                    }}
                  />
                </span>
                <span className="min-w-0">
                  <Link
                    href={pieceHref(item.piece)}
                    className="group rounded-sm font-serif text-xl leading-tight font-light wrap-break-word italic hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {item.piece.name}
                    <ArrowUpRightIcon aria-hidden="true" className="ml-1 inline size-3.5 align-baseline opacity-0 transition-opacity group-hover:opacity-100" strokeWidth={1.5} />
                  </Link>
                  <span className={`${label} mt-1 block text-muted-foreground`}>
                    {item.colourway.name} · {formatPrice(item.piece.price)}
                  </span>
                </span>
                <label className="flex flex-col items-end gap-1">
                  <span className="sr-only">Size for {item.piece.name}</span>
                  <span className="relative inline-flex">
                    <select
                      value={sizes[index]}
                      onChange={(event) =>
                        setSizes((current) => current.map((value, at) => (at === index ? event.target.value : value)))
                      }
                      className="h-11 min-w-18 cursor-pointer appearance-none rounded-full border border-foreground/30 bg-transparent pr-9 pl-4 text-sm tabular-nums transition-colors hover:border-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      {options.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    <ChevronDownIcon aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3.5 size-3.5 -translate-y-1/2" strokeWidth={1.5} />
                  </span>
                </label>
              </li>
            );
          })}
        </ol>

        <dl className="flex flex-col gap-1">
          <div className={`${label} flex items-baseline justify-between text-muted-foreground`}>
            <dt>Bought separately</dt>
            <dd className="tabular-nums line-through">{formatPrice(separate)}</dd>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <dt className={`${label} whitespace-nowrap`}>The whole look · {Math.round(LOOK_DISCOUNT * 100)}% off</dt>
            <dd className="font-heading text-4xl font-black tracking-tight tabular-nums font-stretch-expanded">
              {formatPrice(together)}
            </dd>
          </div>
        </dl>
        <Button size="lg" onClick={addAll} className="w-full">
          {added ? "The whole look is in your bag" : "Add the whole look"}
        </Button>
        <p role="status" className="sr-only">
          {announcement}
        </p>
      </div>
    </section>
  );
}
