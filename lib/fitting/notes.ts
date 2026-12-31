import "server-only";

import { z } from "zod";

import type { Photo } from "@/lib/fitting/clothsy";
import { describeError } from "@/lib/log";

/*
  The reader: a vision model that looks at the picture in the glass and says, in plain words,
  where the cloth lands. It runs on Groq (key in GROQ_API_KEY, server only). Without a key the
  room still works; it just has no notes of its own.

  What it may say is kept narrow on purpose. It describes the garment against plain landmarks
  (collarbone, elbow, waist, knee...). It never remarks on the person: not skin, hair, face,
  body shape, weight or age. It gives no measurements and no advice on size.
*/

export const zoneIds = ["neck", "sleeve", "body", "hem"] as const;
export type ZoneId = (typeof zoneIds)[number];
export type FitNote = { id: ZoneId; /** Where the part sits, as a share of the picture's height. */ at: number; note: string };
export type PhotoVerdict = { ok: true } | { ok: false; reason: string };

const ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = "qwen/qwen3.8-27b";
/** Pictures are sent inside the request as text, which makes them a third larger. */
const MAX_PICTURE_BYTES = 2_500_000;

export function readerOn(): boolean {
  return Boolean(process.env.GROQ_API_KEY?.trim());
}

const rules = [
  "You help a shopper who may not be able to see a fitting-room picture.",
  "Describe only the clothing and where it lands on the wearer, using plain landmarks: collarbone, shoulder, elbow, wrist, chest, waist, hip, knee, calf, ankle.",
  "Never mention or judge the person: no skin, hair, face, body shape, weight, age, looks or whether it suits them.",
  "No measurements, no sizes, no advice on what size to buy.",
  "Write to the wearer as 'you' and 'your'. One or two short, calm sentences per part. British spelling. No exclamation marks.",
  "If a part is not in the picture, say so plainly.",
  "Answer with JSON only.",
].join(" ");

async function ask(picture: Photo, question: string): Promise<unknown> {
  const key = process.env.GROQ_API_KEY?.trim();
  if (!key || picture.bytes.byteLength > MAX_PICTURE_BYTES) return null;

  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.FITTING_NOTES_MODEL?.trim() || DEFAULT_MODEL,
      temperature: 0.2,
      max_completion_tokens: 700,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: rules },
        {
          role: "user",
          content: [
            { type: "text", text: question },
            {
              type: "image_url",
              image_url: { url: `data:${picture.contentType};base64,${Buffer.from(picture.bytes).toString("base64")}` },
            },
          ],
        },
      ],
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(25_000),
  });
  if (!response.ok) throw new Error(`Reader answered ${response.status}`);

  const body: unknown = await response.json();
  const content = z
    .object({ choices: z.array(z.object({ message: z.object({ content: z.string() }) })).min(1) })
    .parse(body).choices[0].message.content;
  return JSON.parse(content);
}

const notesSchema = z.object({
  zones: z.array(z.object({ id: z.enum(zoneIds), at: z.number(), note: z.string().trim().min(8).max(260) })),
});

/** A last check on the words themselves, in case the model strays from its rules. */
const aboutThePerson = /\b(skin|complexion|hair|face|weight|fat|thin|slim|curv\w*|figure|physique|sexy|attractive|flatter\w*|age[ds]?)\b/i;
const unwritten = "This note could not be written this time.";

/**
 * Four notes, top to bottom, on how the garment in the picture sits. Null when there is no reader
 * or it could not be reached: the picture is still shown, with plain stand-in notes.
 */
export async function fitNotes(picture: Photo, garment: string): Promise<FitNote[] | null> {
  try {
    const answer = await ask(
      picture,
      `The picture shows a person wearing: ${garment}. Describe how it sits at four parts, in this order: ` +
        `"neck" (neckline or collar), "sleeve" (shoulder and sleeve), "body" (chest to waist), "hem" (where it ends). ` +
        `For each part give "at": look at this picture and measure how far down it that part sits, as a whole number from 0 (top edge) to 100 (bottom edge). ` +
        `For "hem", "at" is where the garment's lower edge is. Work each number out from the picture itself. ` +
        `Reply as {"zones":[{"id":"neck","at":<number>,"note":"<text>"},{"id":"sleeve","at":<number>,"note":"<text>"},{"id":"body","at":<number>,"note":"<text>"},{"id":"hem","at":<number>,"note":"<text>"}]}.`,
    );
    if (answer === null) return null;

    const { zones } = notesSchema.parse(answer);
    const notes = zoneIds.map((id) => zones.find((zone) => zone.id === id));
    if (notes.some((note) => note === undefined)) return null;

    return notes.flatMap((zone) =>
      zone
        ? [{ id: zone.id, at: Math.min(94, Math.max(6, Math.round(zone.at))), note: aboutThePerson.test(zone.note) ? unwritten : zone.note }]
        : [],
    );
  } catch (error) {
    console.error("[fitting] notes failed:", describeError(error));
    return null;
  }
}

const checkSchema = z.object({ people: z.number().int().min(0), upright: z.boolean(), headToHips: z.boolean() });

/**
 * Looks at the visitor's photo before a try-on is spent on it.
 * When the reader is off or cannot be reached, the photo is let through.
 */
export async function checkPhoto(photo: Photo): Promise<PhotoVerdict> {
  try {
    const answer = await ask(
      photo,
      `Check this photo for a clothing try-on. Reply as {"people": <how many people are in it>, "upright": <true if the person is standing or sitting upright and facing the camera>, "headToHips": <true if at least the head down to the hips is in the picture>}.`,
    );
    if (answer === null) return { ok: true };

    const check = checkSchema.parse(answer);
    if (check.people === 0) return { ok: false, reason: "The glass could not find anyone in that photo. Use one clear photo of only you." };
    if (check.people > 1) return { ok: false, reason: "There is more than one person in that photo. Use a photo of only you." };
    if (!check.headToHips) return { ok: false, reason: "Step back a little. The glass needs your head down to your hips in the photo." };
    if (!check.upright) return { ok: false, reason: "Use a photo where you are upright and facing the camera." };
    return { ok: true };
  } catch (error) {
    console.error("[fitting] photo check failed:", describeError(error));
    return { ok: true };
  }
}
