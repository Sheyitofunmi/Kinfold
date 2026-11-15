import "server-only";

/*
  Signing helpers built on APP_SECRET (at least 32 characters, set per environment).
  Without it, a random secret is made per server process. That is fine in development,
  but on several servers each one would reject the others' signatures, so production
  builds require APP_SECRET (see scripts/check-env.mjs).
*/

let fallbackSecret: string | undefined;

function secret(): string {
  const value = process.env.APP_SECRET?.trim();
  if (value && value.length >= 32) return value;
  fallbackSecret ??= `${crypto.randomUUID()}${crypto.randomUUID()}`;
  return fallbackSecret;
}

const keys = new Map<string, Promise<CryptoKey>>();

/** One key per purpose, so a signature made for one job is useless for another. */
function keyFor(purpose: string): Promise<CryptoKey> {
  let key = keys.get(purpose);
  if (!key) {
    key = crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(`${purpose}:${secret()}`),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign", "verify"],
    );
    keys.set(purpose, key);
  }
  return key;
}

function toBase64Url(bytes: ArrayBuffer): string {
  return Buffer.from(bytes).toString("base64url");
}

export async function sign(purpose: string, data: string): Promise<string> {
  const signature = await crypto.subtle.sign("HMAC", await keyFor(purpose), new TextEncoder().encode(data));
  return toBase64Url(signature);
}

/** Checks a signature in constant time. */
export async function verify(purpose: string, data: string, signature: string): Promise<boolean> {
  const bytes = Buffer.from(signature, "base64url");
  if (bytes.length === 0) return false;
  return crypto.subtle.verify("HMAC", await keyFor(purpose), bytes, new TextEncoder().encode(data));
}
