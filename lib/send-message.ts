import "server-only";

import { formatContactEmail } from "@/lib/contact-email";
import type { ContactInput } from "@/lib/validation/contact";

/**
 * TODO: wire this to your email or CRM provider.
 * Send `email.text` as a plain-text body and `email.replyTo` as Reply-To.
 * Never use the visitor's address as From, and never paste their text into HTML unescaped
 * (use escapeHtml from lib/escape-html.ts if you must build HTML).
 * Throw an error when delivery fails so the form can tell the visitor.
 */
export async function sendMessage(input: ContactInput): Promise<void> {
  const email = formatContactEmail(input);

  if (process.env.NODE_ENV !== "production") {
    console.info("[contact] message received", { subject: email.subject, length: email.text.length });
  }
}
