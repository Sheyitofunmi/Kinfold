import type { ContactInput } from "@/lib/validation/contact";

export type ContactEmail = {
  subject: string;
  /** Plain text. Send it as the text body, not as HTML. */
  text: string;
  /** Put this in Reply-To. The From address must be your own. */
  replyTo: string;
};

/** Turns a validated contact message into a plain-text email. */
export function formatContactEmail(input: ContactInput): ContactEmail {
  return {
    subject: `New message from ${input.name}`,
    text: `Name: ${input.name}\nEmail: ${input.email}\n\n${input.message}\n`,
    replyTo: input.email,
  };
}
