import "server-only";

import { describeError } from "@/lib/log";
import { sign } from "@/lib/secret";

/**
 * Rate limiter (fixed window).
 * With UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN set, counts are shared by every
 * server instance. Without them, counts live in this process only: fine on one server,
 * loose on serverless hosts where each instance keeps its own count.
 */

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  /** Seconds until the window resets. */
  retryAfter: number;
};

type Options = { limit: number; windowMs: number };
type Entry = { count: number; resetAt: number };

const store = new Map<string, Entry>();
const MAX_KEYS = 10_000;

function prune(now: number): void {
  for (const [key, entry] of store) {
    if (entry.resetAt <= now) store.delete(key);
  }
  // Still full after removing expired keys: drop the oldest ones.
  for (const key of store.keys()) {
    if (store.size < MAX_KEYS) break;
    store.delete(key);
  }
}

function memoryLimit(key: string, { limit, windowMs }: Options): RateLimitResult {
  const now = Date.now();
  const current = store.get(key);

  if (!current || current.resetAt <= now) {
    if (store.size >= MAX_KEYS) prune(now);
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, retryAfter: Math.ceil(windowMs / 1000) };
  }

  current.count += 1;
  return {
    allowed: current.count <= limit,
    remaining: Math.max(0, limit - current.count),
    retryAfter: Math.ceil((current.resetAt - now) / 1000),
  };
}

function isCommandResult(value: unknown): value is { result: number } {
  return typeof value === "object" && value !== null && "result" in value && typeof value.result === "number";
}

async function sharedLimit(
  url: string,
  token: string,
  key: string,
  { limit, windowMs }: Options,
): Promise<RateLimitResult> {
  // Count the hit, start the window on the first hit, and read the time left.
  const response = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify([
      ["INCR", key],
      ["PEXPIRE", key, windowMs, "NX"],
      ["PTTL", key],
    ]),
    cache: "no-store",
    signal: AbortSignal.timeout(2000),
  });
  if (!response.ok) throw new Error(`Rate limit store answered ${response.status}`);

  const results: unknown = await response.json();
  if (!Array.isArray(results) || !isCommandResult(results[0]) || !isCommandResult(results[2])) {
    throw new Error("Rate limit store sent an unexpected answer");
  }

  const count = results[0].result;
  const ttlMs = results[2].result > 0 ? results[2].result : windowMs;
  return { allowed: count <= limit, remaining: Math.max(0, limit - count), retryAfter: Math.ceil(ttlMs / 1000) };
}

export async function rateLimit(key: string, options: Options): Promise<RateLimitResult> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  // Keys can contain an IP address. Store a keyed hash, which cannot be reversed without APP_SECRET.
  const hashed = `rl:${await sign("rate-limit", key)}`;

  if (url && token) {
    try {
      return await sharedLimit(url, token, hashed, options);
    } catch (error) {
      // The store is down: keep limiting from memory, never switch the limit off.
      console.error("[rate-limit] shared store failed, using memory:", describeError(error));
    }
  }
  return memoryLimit(hashed, options);
}

const ipPattern = /^[0-9a-fA-F:.]{3,45}$/;

function cleanIp(value: string | null | undefined): string | null {
  const ip = value?.trim();
  return ip && ipPattern.test(ip) ? ip : null;
}

/**
 * The caller's IP, or null when it cannot be trusted.
 * A visitor can send any x-forwarded-for value, so that header is only believed where the
 * host overwrites it: on Vercel, or in the header you name in TRUSTED_IP_HEADER (set by your proxy).
 * TRUSTED_IP_HEADER=none says there is no proxy: every visitor then shares one count.
 * Only name a header your proxy sets itself. A header it passes through can be faked by anyone.
 */
export function getClientIp(headers: Headers): string | null {
  if (process.env.VERCEL) {
    return cleanIp(headers.get("x-real-ip")) ?? cleanIp(headers.get("x-forwarded-for")?.split(",")[0]);
  }

  const trustedHeader = process.env.TRUSTED_IP_HEADER?.trim().toLowerCase();
  if (!trustedHeader || trustedHeader === "none") return null;

  // A proxy that appends puts its own entry last. That is the only entry the visitor cannot fake.
  return cleanIp(headers.get(trustedHeader)?.split(",").at(-1));
}
