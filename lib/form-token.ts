import "server-only";

import { sign, verify } from "@/lib/secret";

/*
  A signed timestamp placed in the form when the page is rendered.
  It proves the form came from this site and lets us reject posts sent faster than a person can type.
*/

const PURPOSE = "contact-form";
const MIN_AGE_MS = 3_000;
const MAX_AGE_MS = 2 * 60 * 60 * 1000;

export type FormTokenResult = "ok" | "too-fast" | "expired" | "invalid";

export async function createFormToken(): Promise<string> {
  const issuedAt = Date.now().toString(36);
  return `${issuedAt}.${await sign(PURPOSE, issuedAt)}`;
}

export async function checkFormToken(token: string): Promise<FormTokenResult> {
  const [issuedAt, signature, extra] = token.split(".");
  if (!issuedAt || !signature || extra !== undefined || !/^[0-9a-z]{1,12}$/.test(issuedAt)) return "invalid";
  if (!(await verify(PURPOSE, issuedAt, signature))) return "invalid";

  const age = Date.now() - parseInt(issuedAt, 36);
  if (age < 0) return "invalid";
  if (age < MIN_AGE_MS) return "too-fast";
  if (age > MAX_AGE_MS) return "expired";
  return "ok";
}
