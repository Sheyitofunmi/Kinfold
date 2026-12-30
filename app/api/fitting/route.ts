import { z } from "zod";

import { ApiError } from "@/lib/api/errors";
import { withErrorHandling } from "@/lib/api/handler";
import { fittingMode, garmentReady, photoType, tryOn, type FittingMode, type Photo } from "@/lib/fitting/clothsy";
import { checkPhoto, fitNotes, readerOn, type FitNote } from "@/lib/fitting/notes";
import { fittingCandidate, fittingPictures } from "@/lib/fitting/pieces";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

/*
  POST /api/fitting — one try-on. Send multipart/form-data with:
    photo    a JPEG or PNG of the visitor, up to 4 MB
    piece    a piece id from the catalog
    adult    "yes"  (the visitor says they are 18 or older)
    consent  "yes"  (it is their photo and they agree to the try-on)
  Answers with the picture itself. The X-Fitting-Mode header says whether it is a real try-on
  ("live") or the visitor's own photo handed back ("practice").
  When the reader is on, X-Fitting-Notes carries four notes on how the garment sits (JSON, base64url).

  GET /api/fitting?piece=id — whether that piece can be tried on right now: { "open": true }.
  The product page asks this before it shows the First fitting button.
*/

// A try-on usually takes 15 to 60 seconds.
export const maxDuration = 120;

const MAX_PHOTO_BYTES = 4_000_000;
/** The photo plus the form's own overhead. */
const MAX_BODY_BYTES = MAX_PHOTO_BYTES + 100_000;

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const TRIES_PER_VISITOR = 2;
const DEFAULT_DAILY_CAP = 8;

const fieldsSchema = z.object({
  piece: z.string({ error: "Pick a piece to try." }).regex(/^[a-z0-9-]{1,60}$/, "Pick a piece to try."),
  adult: z.literal("yes", { error: "The fitting room is for adults. Tick the box if you are 18 or older." }),
  consent: z.literal("yes", { error: "Tick the box to agree before trying it on." }),
});

const tooLarge = new ApiError("payload_too_large", "That photo is too large. Use one under 4 MB.");

/** Reads the body, but stops as soon as it passes the limit, even if content-length lied. */
async function readForm(request: Request): Promise<FormData> {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("multipart/form-data")) {
    throw new ApiError("unsupported_media_type", "Send the photo as multipart/form-data.");
  }
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) throw tooLarge;
  if (!request.body) throw new ApiError("bad_request", "The request has no body.");

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) {
      await reader.cancel();
      throw tooLarge;
    }
    chunks.push(value);
  }

  try {
    return await new Response(Buffer.concat(chunks), { headers: { "content-type": contentType } }).formData();
  } catch {
    throw new ApiError("bad_request", "The form could not be read.");
  }
}

async function readPhoto(value: FormDataEntryValue | null): Promise<Photo> {
  if (!(value instanceof File) || value.size === 0) {
    throw new ApiError("validation_error", "Add a photo of yourself.", { fields: { photo: "Add a photo of yourself." } });
  }
  if (value.size > MAX_PHOTO_BYTES) throw tooLarge;

  const bytes = new Uint8Array(await value.arrayBuffer());
  const contentType = photoType(bytes);
  if (!contentType) throw new ApiError("unsupported_media_type", "Use a JPEG or PNG photo.");
  return { bytes, contentType };
}

async function limit(key: string, options: { limit: number; windowMs: number }, message: string): Promise<void> {
  const result = await rateLimit(key, options);
  if (!result.allowed) {
    throw new ApiError("rate_limited", message, { headers: { "Retry-After": String(result.retryAfter) } });
  }
}

function dailyCap(): number {
  const value = Number(process.env.FITTING_DAILY_CAP);
  return Number.isInteger(value) && value >= 0 ? value : DEFAULT_DAILY_CAP;
}

function picture(photo: Photo, mode: Exclude<FittingMode, "off">, notes: FitNote[] | null): Response {
  const headers: Record<string, string> = { "Content-Type": photo.contentType, "Cache-Control": "no-store", "X-Fitting-Mode": mode };
  // Headers carry plain ASCII only, and the notes may not be.
  if (notes) headers["X-Fitting-Notes"] = Buffer.from(JSON.stringify(notes)).toString("base64url");
  return new Response(Buffer.from(photo.bytes), { headers });
}

export const POST = withErrorHandling(async (request) => {
  const mode = fittingMode();
  if (mode === "off") throw new ApiError("not_found", "The fitting room is closed for now.");

  // Every visitor shares one count when the IP cannot be trusted (see getClientIp).
  const visitor = getClientIp(request.headers) ?? "unknown";
  await limit(`fitting:any:${visitor}`, { limit: 12, windowMs: 10 * MINUTE }, "Too many tries. Wait a few minutes.");

  const form = await readForm(request);

  const fields = fieldsSchema.safeParse({
    piece: form.get("piece"),
    adult: form.get("adult"),
    consent: form.get("consent"),
  });
  if (!fields.success) {
    const messages: Record<string, string> = {};
    for (const issue of fields.error.issues) messages[issue.path.join(".") || "form"] ??= issue.message;
    throw new ApiError("validation_error", "Some fields are missing or wrong.", { fields: messages });
  }

  const piece = fittingCandidate(fields.data.piece);
  if (!piece) throw new ApiError("not_found", "That piece is not in the fitting room.");

  const photo = await readPhoto(form.get("photo"));

  // Practice: no try-on is made and nothing is stored. The photo goes straight back. With the
  // reader on, it is first asked to describe what the visitor is already wearing.
  if (mode === "practice") {
    if (!readerOn()) return picture(photo, "practice", null);
    await limit("fitting:notes:all", { limit: 60, windowMs: DAY }, "The fitting room is full for today. Come back tomorrow.");
    return picture(photo, "practice", await fitNotes(photo, "their own clothes, whatever is in the photo"));
  }

  const garment = fittingPictures[piece.id];
  if (!garment) throw new ApiError("not_found", "That piece is not in the fitting room.");

  // Look at the photo before a try-on is spent on it. A photo that is turned away costs the visitor nothing.
  if (readerOn()) {
    await limit("fitting:notes:all", { limit: 60, windowMs: DAY }, "The fitting room is full for today. Come back tomorrow.");
    const verdict = await checkPhoto(photo);
    if (!verdict.ok) throw new ApiError("validation_error", verdict.reason);
  }

  await limit(
    `fitting:live:${visitor}`,
    { limit: TRIES_PER_VISITOR, windowMs: DAY },
    `You have had your ${TRIES_PER_VISITOR} try-ons for today. Come back tomorrow.`,
  );
  await limit("fitting:live:all", { limit: dailyCap(), windowMs: DAY }, "The fitting room is full for today. Come back tomorrow.");

  const result = await tryOn(photo, garment);
  return picture(result, "live", await fitNotes(result, garment.title));
});

export const GET = withErrorHandling(async (request) => {
  const id = new URL(request.url).searchParams.get("piece") ?? "";
  const mode = fittingMode();
  const piece = /^[a-z0-9-]{1,60}$/.test(id) ? fittingCandidate(id) : undefined;
  const picture = piece ? fittingPictures[piece.id] : undefined;
  const open = Boolean(piece) && (mode === "practice" || (mode === "live" && picture !== undefined && (await garmentReady(picture))));

  return Response.json({ open }, { headers: { "Cache-Control": "no-store" } });
});
