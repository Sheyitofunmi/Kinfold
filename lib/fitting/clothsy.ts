import "server-only";

import { access, readFile } from "node:fs/promises";
import { join } from "node:path";

import Clothsy, { ClothsyError } from "clothsy-ai";

import { ApiError } from "@/lib/api/errors";
import type { FittingPicture } from "@/lib/fitting/pieces";
import { describeError } from "@/lib/log";

/*
  The only file that talks to Clothsy AI. The key is read from CLOTHSY_API_KEY on the server
  and never reaches the browser.

  live:     the key is set, so a real try-on is made (one credit each).
  practice: no key, outside production. The visitor's own photo is handed back, so the room
            can be built and tested without spending anything. The page says so.
  off:      no key in production. The room stays shut rather than pretend.
*/

export type FittingMode = "live" | "practice" | "off";

export function fittingMode(): FittingMode {
  if (process.env.CLOTHSY_API_KEY?.trim()) return "live";
  return process.env.VERCEL_ENV === "production" ? "off" : "practice";
}

export type Photo = { bytes: Uint8Array; contentType: "image/jpeg" | "image/png" };

/** JPEG or PNG, told by the first bytes of the file and never by its name or stated type. */
export function photoType(bytes: Uint8Array): Photo["contentType"] | null {
  const starts = (signature: number[]) => signature.every((byte, index) => bytes[index] === byte);
  if (starts([0xff, 0xd8, 0xff])) return "image/jpeg";
  if (starts([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  return null;
}

const MAX_RESULT_BYTES = 8_000_000;
const busy = "The fitting room is busy just now. Come back in a minute.";

const garmentPath = (picture: FittingPicture) => join(process.cwd(), "assets", "fitting", picture.file);

/** Whether the garment's picture is really on this server. The room only opens for pieces that are. */
export async function garmentReady(picture: FittingPicture): Promise<boolean> {
  try {
    await access(garmentPath(picture));
    return true;
  } catch {
    return false;
  }
}

async function garmentPhoto(picture: FittingPicture): Promise<Photo> {
  return { bytes: await readFile(garmentPath(picture)), contentType: picture.contentType };
}

/** The finished picture is fetched here and passed on, so the page only ever loads images from this site. */
async function download(resultUrl: string): Promise<Photo> {
  const url = new URL(resultUrl);
  if (url.protocol !== "https:") throw new Error("Result address is not https");

  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new Error(`Result picture answered ${response.status}`);
  if (Number(response.headers.get("content-length") ?? 0) > MAX_RESULT_BYTES) throw new Error("Result picture is too large");

  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.byteLength > MAX_RESULT_BYTES) throw new Error("Result picture is too large");

  const contentType = photoType(bytes);
  if (!contentType) throw new Error("Result picture is not a JPEG or PNG");
  return { bytes, contentType };
}

/** What to tell the visitor for each way a try-on can go wrong. Nothing internal is passed on. */
function toApiError(error: unknown): ApiError {
  if (error instanceof ClothsyError) {
    if (error.code === "PERSON_PHOTO_REJECTED" || error.code === "IMAGE_REJECTED") {
      return new ApiError("validation_error", "The glass could not use that photo.", {
        fields: { photo: "Use one clear photo of only you, an adult, from head to hips." },
      });
    }
    if (error.code === "GARMENT_REJECTED") {
      return new ApiError("validation_error", "This piece can't be tried on yet.", {
        fields: { piece: "Pick another piece to try." },
      });
    }
  }
  return new ApiError("internal_error", busy);
}

/**
 * Makes one try-on and returns the finished picture.
 * Only call this after the visitor has said they are an adult and agreed to the try-on.
 */
export async function tryOn(person: Photo, picture: FittingPicture): Promise<Photo> {
  try {
    const clothsy = new Clothsy();
    const garment = await garmentPhoto(picture);

    const [personImage, garmentImage] = await Promise.all([
      clothsy.images.upload(person.bytes, { contentType: person.contentType }),
      clothsy.images.upload(garment.bytes, { contentType: garment.contentType }),
    ]);

    const result = await clothsy.tryons.run(
      {
        person: { imageId: personImage.id },
        garment: { imageId: garmentImage.id },
        title: picture.title,
        consent: true,
      },
      { timeoutMs: 100_000 },
    );

    return await download(result.resultUrl);
  } catch (error) {
    console.error("[fitting] try-on failed:", describeError(error));
    throw toApiError(error);
  }
}
