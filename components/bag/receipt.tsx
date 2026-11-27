"use client";

import { useState } from "react";
import { MinusIcon, PlusIcon, ShoppingBagIcon, XIcon } from "lucide-react";
import { Dialog } from "radix-ui";

import { Button } from "@/components/ui/button";
import {
  bagCount,
  MAX_QUANTITY,
  removeFromBag,
  setQuantity,
  useBag,
  type BagLine,
} from "@/lib/bag";
import { findPiece, formatPrice } from "@/lib/catalog";
import { findLook, LOOK_DISCOUNT } from "@/lib/looks";
import { siteConfig } from "@/lib/site";

/*
  The bag, as a till receipt that prints down from the top of the screen.
  Built on the Radix Dialog parts directly, not the starter's Dialog: that one is centred and
  zooms in, while the receipt hangs from the top edge and prints in steps.
*/

const two = (value: number) => String(value).padStart(2, "0");

export function Receipt() {
  const { bag } = useBag();
  const [noted, setNoted] = useState(false);
  // Read out after a quantity changes, so screen-reader users hear the new count.
  const [announcement, setAnnouncement] = useState("");
  const count = bagCount(bag);

  // Lines whose piece is no longer in the catalog are left off the slip.
  const lines = bag.flatMap((line) => {
    const piece = findPiece(line.id);
    return piece ? [{ ...line, piece }] : [];
  });
  const subtotal = lines.reduce(
    (sum, line) => sum + line.piece.price * line.quantity,
    0,
  );

  // A whole look is priced as one when every piece of it was added together.
  const savings = [
    ...new Set(lines.flatMap((line) => (line.look ? [line.look] : []))),
  ].flatMap((lookId) => {
    const look = findLook(lookId);
    if (!look) return [];
    const mine = lines.filter((line) => line.look === lookId);
    const complete = look.items.every((item) =>
      mine.some((line) => line.id === item.id),
    );
    if (!complete) return [];
    // Count each piece of the look once, so one discount per complete look.
    const once = look.items.reduce(
      (sum, item) =>
        sum + (mine.find((line) => line.id === item.id)?.piece.price ?? 0),
      0,
    );
    return [
      {
        id: lookId,
        name: look.name,
        amount: Math.round(once * LOOK_DISCOUNT * 100) / 100,
      },
    ];
  });
  const total =
    subtotal - savings.reduce((sum, saving) => sum + saving.amount, 0);

  const change = (
    line: BagLine & { piece: { name: string } },
    quantity: number,
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    setQuantity(line, quantity);
    const next = Math.min(MAX_QUANTITY, Math.max(1, quantity));
    setAnnouncement(`${line.piece.name}, quantity ${next}`);
    // The button just pressed turns off at 1 or at the most, and a turned-off button drops focus.
    // Hand focus to the other button so keyboard users stay on the line.
    if (next === 1 || next === MAX_QUANTITY) {
      const other = next === 1 ? "more" : "fewer";
      event.currentTarget.parentElement
        ?.querySelector<HTMLButtonElement>(`[data-step="${other}"]`)
        ?.focus();
    }
  };
  const step = "size-11 px-0";

  return (
    <Dialog.Root
      onOpenChange={() => {
        setNoted(false);
        setAnnouncement("");
      }}
    >
      <Dialog.Trigger
        id="bag-button"
        aria-label={`Open your bag, ${count} ${count === 1 ? "piece" : "pieces"}`}
        className="flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1 rounded-sm text-xs tabular-nums transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:flex-col"
      >
        <ShoppingBagIcon
          aria-hidden="true"
          className="size-5"
          strokeWidth={1.5}
        />
        <span
          key={count}
          aria-hidden="true"
          className="motion-safe:animate-badge-pop"
        >
          {count}
        </span>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-overlay motion-safe:data-open:animate-in motion-safe:data-open:fade-in-0 motion-safe:data-closed:animate-out motion-safe:data-closed:fade-out-0" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-x-4 bottom-0 z-50 mx-auto flex max-h-svh max-w-sm flex-col bg-paper pb-4 text-foreground receipt-edge-top focus-visible:outline-none motion-safe:data-open:animate-print-up md:top-0 md:right-10 md:bottom-auto md:left-auto md:mx-0 md:w-96 md:receipt-edge md:motion-safe:data-open:animate-print"
        >
          <header className="mx-6 flex flex-col items-center gap-1 border-b border-dashed border-foreground pt-8 pb-4 text-center">
            <Dialog.Title className="font-heading text-3xl font-black tracking-tight font-stretch-150%">
              {siteConfig.name}
            </Dialog.Title>
            <p className="font-mono text-xs tracking-widest text-muted-foreground uppercase">
              Fitting room · Till 03 · Your bag
            </p>
          </header>

          {lines.length === 0 ? (
            <p className="mx-6 border-b border-dashed border-foreground py-8 text-center font-serif text-xl font-light italic">
              Nothing here yet. Try something on.
            </p>
          ) : (
            <ul className="mx-6 min-h-0 flex-1 overflow-y-auto overscroll-contain">
              {lines.map((line, index) => (
                <li
                  key={`${line.id}-${line.size}-${line.colour}-${line.look ?? ""}`}
                  className="grid grid-cols-[auto_1fr_auto] items-start gap-x-3 border-b border-dashed border-foreground py-3"
                >
                  <span className="pt-1 font-mono text-xs tabular-nums">
                    {two(index + 1)}
                  </span>
                  <p className="min-w-0">
                    <span className="block truncate font-serif text-xl leading-tight font-light italic">
                      {line.piece.name}
                    </span>
                    <span className="mt-1 block font-mono text-xs tracking-wider text-muted-foreground uppercase">
                      {line.colour} · Size {line.size}
                      {line.look ? ` · ${findLook(line.look)?.name ?? ""}` : ""}
                    </span>
                    <span
                      role="group"
                      aria-label={`Quantity of ${line.piece.name}`}
                      className="mt-1 -ml-3 flex items-center"
                    >
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Fewer ${line.piece.name}`}
                        data-step="fewer"
                        disabled={line.quantity <= 1}
                        onClick={(event) =>
                          change(line, line.quantity - 1, event)
                        }
                        className={step}
                      >
                        <MinusIcon strokeWidth={1.5} />
                      </Button>
                      <span
                        key={line.quantity}
                        aria-hidden="true"
                        className="w-5 text-center font-mono text-sm tabular-nums motion-safe:animate-badge-pop"
                      >
                        {line.quantity}
                      </span>
                      <span className="sr-only">Quantity {line.quantity}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`More ${line.piece.name}`}
                        data-step="more"
                        disabled={line.quantity >= MAX_QUANTITY}
                        onClick={(event) =>
                          change(line, line.quantity + 1, event)
                        }
                        className={step}
                      >
                        <PlusIcon strokeWidth={1.5} />
                      </Button>
                    </span>
                  </p>
                  <div className="flex items-center gap-1">
                    <span
                      key={line.quantity}
                      className="text-sm tabular-nums motion-safe:animate-badge-pop"
                    >
                      {formatPrice(line.piece.price * line.quantity)}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={`Remove ${line.piece.name}, ${line.colour}, size ${line.size}`}
                      onClick={() => removeFromBag(line)}
                      className="size-9 px-0"
                    >
                      <XIcon strokeWidth={1.5} />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="mx-6 flex flex-col gap-3 pt-4">
            <dl className="flex flex-col gap-1">
              <div className="flex items-baseline justify-between font-mono text-xs tracking-widest uppercase">
                <dt>Pieces</dt>
                <dd className="tabular-nums">{two(count)}</dd>
              </div>
              {savings.length > 0 ? (
                <div className="flex items-baseline justify-between font-mono text-xs tracking-widest uppercase">
                  <dt>Subtotal</dt>
                  <dd className="tabular-nums">{formatPrice(subtotal)}</dd>
                </div>
              ) : null}
              {savings.map((saving) => (
                <div
                  key={saving.id}
                  className="flex items-baseline justify-between gap-3 font-mono text-xs tracking-widest uppercase"
                >
                  <dt>Whole look · {saving.name}</dt>
                  <dd className="shrink-0 whitespace-nowrap tabular-nums">
                    −{formatPrice(saving.amount)}
                  </dd>
                </div>
              ))}
              <div className="flex items-baseline justify-between gap-4 border-t border-dashed border-foreground pt-3 font-heading text-xl font-black sm:text-2xl md:text-3xl tracking-tight font-stretch-expanded">
                <dt>Total</dt>
                <dd
                  key={total}
                  className="tabular-nums motion-safe:animate-badge-pop"
                >
                  {formatPrice(total)}
                </dd>
              </div>
            </dl>

            <Button
              disabled={lines.length === 0}
              onClick={() => setNoted(true)}
              className="w-full"
            >
              Checkout
            </Button>
            <p role="status" className="sr-only">
              {announcement}
            </p>
            <p
              role="status"
              className="min-h-10 text-center text-xs text-muted-foreground"
            >
              {noted
                ? "KINFOLD is a concept store. Nothing is charged and nothing ships."
                : ""}
            </p>

            <div aria-hidden="true" className="h-10 barcode" />
            <p className="pb-4 text-center font-mono text-xs tracking-widest text-muted-foreground uppercase">
              Thank you for trying it on
            </p>
          </div>

          <Dialog.Close asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Close your bag"
              className="absolute top-1 right-1"
            >
              <XIcon strokeWidth={1.5} />
            </Button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
