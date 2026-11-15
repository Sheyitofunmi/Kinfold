import "server-only";

import { describeError } from "@/lib/log";

/*
  Cloudflare Turnstile, a CAPTCHA that is usually invisible to people.
  On only when both TURNSTILE_SITE_KEY and TURNSTILE_SECRET_KEY are set.
*/

export const TURNSTILE_ORIGIN = "https://challenges.cloudflare.com";
export const TURNSTILE_FIELD = "cf-turnstile-response";

export function turnstileSiteKey(): string | null {
  const siteKey = process.env.TURNSTILE_SITE_KEY?.trim();
  const secretKey = process.env.TURNSTILE_SECRET_KEY?.trim();
  return siteKey && secretKey ? siteKey : null;
}

function isVerifyResult(value: unknown): value is { success: boolean } {
  return typeof value === "object" && value !== null && "success" in value && typeof value.success === "boolean";
}

/** Asks Cloudflare whether the token is real. Any failure counts as "no". */
export async function verifyTurnstile(token: string, ip: string | null): Promise<boolean> {
  const secretKey = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secretKey || !token || token.length > 2048) return false;

  const body = new URLSearchParams({ secret: secretKey, response: token });
  if (ip) body.set("remoteip", ip);

  try {
    const response = await fetch(`${TURNSTILE_ORIGIN}/turnstile/v0/siteverify`, {
      method: "POST",
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return false;
    const result: unknown = await response.json();
    return isVerifyResult(result) && result.success;
  } catch (error) {
    console.error("[turnstile] verify failed", describeError(error));
    return false;
  }
}
