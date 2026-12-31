/*
  A saved sample, for visitors who would rather not show the glass their own photo.

  It is a real try-on: the owner's own photo, dressed by Clothsy AI on this site (31 Dec 2026),
  with the notes the reader wrote from that picture, word for word. She chose to publish it.
  It is the only picture of a person kept by this site. Visitors' photos are never stored.
*/

export type FittingSample = {
  src: string;
  alt: string;
  /** One note per part, in order: neck, sleeve, body, hem. `at` is a share of the picture's height. */
  notes: { id: "neck" | "sleeve" | "body" | "hem"; at: number; note: string }[];
};

export const fittingSamples: Record<string, FittingSample> = {
  "sage-pleated-gown": {
    src: "/fitting/sample-sage-pleated-gown.jpg",
    alt: "Our sample: a woman wearing the Pleated Chiffon Gown in front of a green curtain. The notes beside this picture say how it sits.",
    notes: [
      { id: "neck", at: 25, note: "The neckline is a deep V that dips down to the center of the chest. The edges of the fabric rest just below the collarbone." },
      { id: "sleeve", at: 19, note: "The gown is sleeveless, leaving the shoulder and arm open. The fabric edge sits close to the top of the shoulder." },
      { id: "body", at: 35, note: "The bodice is gathered and pleated, extending from the chest to the waist. A wide band with a round buckle sits at the natural waistline." },
      { id: "hem", at: 93, note: "The skirt is long and pleated, falling to the floor. The hem rests on the ground, covering the ankles and feet." },
    ],
  },
};
