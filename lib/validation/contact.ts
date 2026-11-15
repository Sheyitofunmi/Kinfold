import { z } from "zod";

/** Name of the hidden spam-trap field. People never see it, bots fill it in.
 * Kept free of words like name, email, company or website, so browsers do not autofill it. */
export const HONEYPOT_FIELD = "hp_leave_empty";

/** Name of the hidden field that carries the signed form token. */
export const FORM_TOKEN_FIELD = "form_token";

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter your name.")
    .max(80, "Keep your name under 80 characters.")
    // No line breaks or other control characters (they can forge email headers), no angle brackets.
    .regex(/^[^\p{Cc}<>]*$/u, "Your name contains characters that are not allowed."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, "That email address is too long.")
    .pipe(z.email("Enter a valid email address.")),
  message: z
    .string()
    .trim()
    .min(10, "Write at least 10 characters.")
    .max(2000, "Keep your message under 2000 characters.")
    // Normalize line breaks and drop invisible control characters.
    .transform((value) => value.replace(/\r\n?/g, "\n").replace(/[^\P{Cc}\n\t]/gu, "")),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactField = keyof ContactInput;
