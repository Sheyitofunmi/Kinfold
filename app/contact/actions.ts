"use server";

import { headers } from "next/headers";
import { z } from "zod";

import { checkFormToken } from "@/lib/form-token";
import { describeError } from "@/lib/log";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { sendMessage } from "@/lib/send-message";
import { TURNSTILE_FIELD, turnstileSiteKey, verifyTurnstile } from "@/lib/turnstile";
import {
  FORM_TOKEN_FIELD,
  HONEYPOT_FIELD,
  contactSchema,
  type ContactField,
} from "@/lib/validation/contact";

export type ContactFormState = {
  status: "idle" | "success" | "error";
  message: string;
  fieldErrors: Partial<Record<ContactField, string>>;
  values: Record<ContactField, string>;
  /** Changes on every reply, so the form can reset the Turnstile check. */
  attempt: number;
};

const emptyValues: ContactFormState["values"] = { name: "", email: "", message: "" };

const WINDOW_MS = 10 * 60 * 1000;
/** Per visitor. */
const PER_IP = { limit: 5, windowMs: WINDOW_MS };
/** Used when the visitor's IP is unknown, so everyone shares one count. */
const NO_IP = { limit: 20, windowMs: WINDOW_MS };
/** Ceiling for the whole site. Higher when Turnstile is on, because then a flood is far harder. */
const SITE_WIDE = { limit: 60, windowMs: WINDOW_MS };
const SITE_WIDE_WITH_CAPTCHA = { limit: 200, windowMs: WINDOW_MS };

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function submitContact(
  previous: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const attempt = previous.attempt + 1;
  const values = {
    name: text(formData, "name").slice(0, 200),
    email: text(formData, "email").slice(0, 300),
    message: text(formData, "message").slice(0, 5000),
  };
  const fail = (message: string, fieldErrors: ContactFormState["fieldErrors"] = {}): ContactFormState => ({
    status: "error",
    message,
    fieldErrors,
    values,
    attempt,
  });
  // Shown to bots too, so they learn nothing. Nothing is sent.
  const fakeSuccess: ContactFormState = {
    status: "success",
    message: "Thanks. Your message was sent.",
    fieldErrors: {},
    values: emptyValues,
    attempt,
  };

  const captchaOn = turnstileSiteKey() !== null;

  // 1. Rate limit: every attempt counts, valid or not.
  const ip = getClientIp(await headers());
  const perVisitor = ip
    ? await rateLimit(`contact:ip:${ip}`, PER_IP)
    : await rateLimit("contact:no-ip", NO_IP);
  const limit = perVisitor.allowed
    ? await rateLimit("contact:site", captchaOn ? SITE_WIDE_WITH_CAPTCHA : SITE_WIDE)
    : perVisitor;
  if (!limit.allowed) {
    const minutes = Math.max(1, Math.ceil(limit.retryAfter / 60));
    return fail(`Too many messages. Try again in about ${minutes} minute${minutes === 1 ? "" : "s"}.`);
  }

  // 2. Honeypot: a filled trap field means a bot.
  if (text(formData, HONEYPOT_FIELD) !== "") return fakeSuccess;

  // 3. Signed form token: proves the form came from this page, and was not sent in a blink.
  const token = await checkFormToken(text(formData, FORM_TOKEN_FIELD));
  if (token === "invalid") return fakeSuccess;
  if (token === "too-fast") return fail("That was quick. Wait a few seconds and send again.");
  if (token === "expired") return fail("This form has expired. Reload the page and send again.");

  // 4. Validate and clean.
  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) {
    const errors = z.flattenError(parsed.error).fieldErrors;
    const fieldErrors = {
      name: errors.name?.[0],
      email: errors.email?.[0],
      message: errors.message?.[0],
    };
    const labels: Record<ContactField, string> = { name: "Name", email: "Email", message: "Message" };
    const invalid = (Object.keys(labels) as ContactField[]).filter((field) => fieldErrors[field]);
    return fail(`Check ${invalid.map((field) => labels[field]).join(", ")} and send again.`, fieldErrors);
  }

  // 5. CAPTCHA, when Turnstile is set up. Checked last, because each token works only once.
  if (captchaOn && !(await verifyTurnstile(text(formData, TURNSTILE_FIELD), ip))) {
    return fail("Complete the check above the button and send again.");
  }

  // 6. Deliver.
  try {
    await sendMessage(parsed.data);
  } catch (error) {
    console.error("[contact] delivery failed:", describeError(error));
    return fail("We could not send your message. Try again in a moment.");
  }

  return { ...fakeSuccess };
}
