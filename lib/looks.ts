import { findPiece, type Colourway, type Piece } from "@/lib/catalog";

/*
  Complete outfits. Each piece is placed as if worn by an invisible body, in centimetres:
  `y` is the top of the piece measured from the top of the look, `x` moves it sideways from the
  centre line, and `layer` decides what sits in front (higher is nearer).
*/

/** `pin` places the numbered pin as a fraction of the piece's picture (across, down), when the default would be hidden. */
export type LookItem = { id: string; colour?: number; x?: number; y: number; layer: number; pin?: [number, number] };
export type Look = { id: string; name: string; label: string; note: string; items: LookItem[] };

/** Money off when every piece of a look is bought together. Display only: no payment is taken. */
export const LOOK_DISCOUNT = 0.1;

export const looks: Look[] = [
  {
    id: "shell-and-silk",
    name: "Shell and Silk",
    label: "Women",
    note: "A blouse with sleeves like sails, over satin that pools at the ankle.",
    items: [
      { id: "billow-blouse", y: 0, layer: 3 },
      { id: "satin-wide-trouser", y: 44, layer: 2 },
      { id: "leather-mary-jane", y: 140, layer: 1 },
    ],
  },
  {
    id: "the-sculpture",
    name: "The Sculpture",
    label: "Women",
    note: "One shoulder in folded organza, and pleats that swing as you turn.",
    items: [
      { id: "sculpted-ruffle-top", y: 0, layer: 3 },
      { id: "pleated-maxi-skirt", y: 36, layer: 2 },
      { id: "leather-mary-jane", y: 126, layer: 1 },
    ],
  },
  {
    id: "feathers-at-dusk",
    name: "Feathers at Dusk",
    label: "Women",
    note: "A cloud of feathers thrown over liquid champagne satin.",
    items: [
      { id: "feather-jacket", y: 0, layer: 3 },
      { id: "satin-wrap-dress", y: 4, layer: 2 },
      { id: "leather-mary-jane", y: 116, layer: 1 },
    ],
  },
  {
    id: "the-weekday",
    name: "The Weekday",
    label: "Men",
    note: "Crisp stripes, a clean chino and suede that softens with every week.",
    items: [
      { id: "poplin-stripe-shirt", y: 0, layer: 3 },
      { id: "tapered-khaki", y: 46, layer: 2 },
      { id: "suede-low-top", y: 140, layer: 1 },
    ],
  },
  {
    id: "the-faculty",
    name: "The Faculty",
    label: "Men",
    note: "Cord over a navy rollneck, grey flannel and boots for the walk home.",
    items: [
      { id: "rollneck-knit", y: -3, layer: 2, pin: [0.5, 0.03] },
      { id: "cord-sport-coat", y: 0, layer: 4 },
      { id: "pleated-wool-trouser", y: 44, layer: 3 },
      { id: "desert-boot", y: 140, layer: 1 },
    ],
  },
  {
    id: "little-gardener",
    name: "Little Gardener",
    label: "Children",
    note: "Peach dungarees, a butter cardigan and a sage hat for sun in the garden.",
    items: [
      { id: "bucket-hat", colour: 2, y: -24, layer: 3 },
      { id: "button-cardigan", colour: 3, y: 0, layer: 2 },
      { id: "dungarees", colour: 0, y: 12, layer: 1 },
    ],
  },
];

export type ResolvedLookItem = LookItem & { piece: Piece; colourway: Colourway };

/** A look's items with their pieces and colours filled in. Unknown pieces are left out. */
export function resolveLook(look: Look): ResolvedLookItem[] {
  return look.items.flatMap((item) => {
    const piece = findPiece(item.id);
    if (!piece) return [];
    return [{ ...item, piece, colourway: piece.colours[item.colour ?? 0] ?? piece.colours[0] }];
  });
}

export function findLook(id: string): Look | undefined {
  return looks.find((look) => look.id === id);
}
