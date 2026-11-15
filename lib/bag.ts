"use client";

import { useSyncExternalStore } from "react";

/*
  The bag and the saved list live in the browser only (localStorage). No account, no server.
  Everything read back from storage is checked before use.
*/
/** One line in the bag. `look` is set when the piece was added as part of a whole look. */
export type BagLine = {
  id: string;
  size: string;
  colour: string;
  quantity: number;
  look?: string;
};
type Store = { bag: BagLine[]; saved: string[] };

const KEY = "kinfold-bag-v2";
const MAX_LINES = 50;
/** Most of one piece in one line. Older saved bags that hold more are cut back to this on load. */
export const MAX_QUANTITY = 9;
const STORED_MAX = 99;
const empty: Store = { bag: [], saved: [] };

let store: Store = empty;
let loaded = false;
const listeners = new Set<() => void>();

function isLine(value: unknown): value is BagLine {
  if (typeof value !== "object" || value === null) return false;
  const line = value as Record<string, unknown>;
  return (
    typeof line.id === "string" &&
    typeof line.size === "string" &&
    typeof line.colour === "string" &&
    (line.look === undefined || typeof line.look === "string") &&
    typeof line.quantity === "number" &&
    Number.isInteger(line.quantity) &&
    line.quantity >= 1 &&
    line.quantity <= STORED_MAX
  );
}

function load(): void {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const parsed: unknown = JSON.parse(
      window.localStorage.getItem(KEY) ?? "null",
    );
    if (typeof parsed !== "object" || parsed === null) return;
    const raw = parsed as Record<string, unknown>;
    store = {
      bag: Array.isArray(raw.bag)
        ? raw.bag
            .filter(isLine)
            .slice(0, MAX_LINES)
            .map((line) => ({
              ...line,
              quantity: Math.min(MAX_QUANTITY, line.quantity),
            }))
        : [],
      saved: Array.isArray(raw.saved)
        ? raw.saved.filter((id): id is string => typeof id === "string")
        : [],
    };
  } catch {
    store = empty;
  }
}

function commit(next: Store): void {
  store = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(store));
  } catch {
    // Storage can be full or blocked. The bag still works for this visit.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  load();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function snapshot(): Store {
  load();
  return store;
}

export function useBag(): Store {
  return useSyncExternalStore(subscribe, snapshot, () => empty);
}

export function bagCount(lines: BagLine[]): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

const same = (
  line: BagLine,
  id: string,
  size: string,
  colour: string,
  look?: string,
) =>
  line.id === id &&
  line.size === size &&
  line.colour === colour &&
  line.look === look;

function withLine(
  lines: BagLine[],
  id: string,
  size: string,
  colour: string,
  look?: string,
): BagLine[] {
  const existing = lines.find((line) => same(line, id, size, colour, look));
  if (existing) {
    return lines.map((line) =>
      line === existing
        ? { ...line, quantity: Math.min(MAX_QUANTITY, line.quantity + 1) }
        : line,
    );
  }
  if (lines.length >= MAX_LINES) return lines;
  return [
    { id, size, colour, quantity: 1, ...(look ? { look } : {}) },
    ...lines,
  ];
}

export function addToBag(id: string, size: string, colour: string): void {
  load();
  commit({ ...store, bag: withLine(store.bag, id, size, colour) });
}

/** Add every piece of a look at once, each marked with the look so the receipt can price it as one. */
export function addLookToBag(
  look: string,
  pieces: { id: string; size: string; colour: string }[],
): void {
  load();
  const bag = pieces.reduce(
    (lines, piece) => withLine(lines, piece.id, piece.size, piece.colour, look),
    store.bag,
  );
  commit({ ...store, bag });
}

export function removeFromBag(line: BagLine): void {
  load();
  commit({
    ...store,
    bag: store.bag.filter(
      (item) => !same(item, line.id, line.size, line.colour, line.look),
    ),
  });
}

/** Set how many of one line are in the bag, kept between 1 and `MAX_QUANTITY`. Removing is `removeFromBag`. */
export function setQuantity(line: BagLine, quantity: number): void {
  load();
  if (!Number.isFinite(quantity)) return;
  const next = Math.min(MAX_QUANTITY, Math.max(1, Math.round(quantity)));
  commit({
    ...store,
    bag: store.bag.map((item) =>
      same(item, line.id, line.size, line.colour, line.look)
        ? { ...item, quantity: next }
        : item,
    ),
  });
}

export function toggleSaved(id: string): void {
  load();
  const saved = store.saved.includes(id)
    ? store.saved.filter((item) => item !== id)
    : [...store.saved, id];
  commit({ ...store, saved });
}
