"use client";

import { useActionState, useEffect, useRef } from "react";

import { submitContact, type ContactFormState } from "@/app/contact/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { TurnstileWidget } from "@/components/turnstile-widget";
import { FORM_TOKEN_FIELD, HONEYPOT_FIELD, type ContactField } from "@/lib/validation/contact";

const fieldOrder: ContactField[] = ["name", "email", "message"];

const initialState: ContactFormState = {
  status: "idle",
  message: "",
  fieldErrors: {},
  values: { name: "", email: "", message: "" },
  attempt: 0,
};

type ContactFormProps = {
  /** Signed token from createFormToken(), made when the page renders. */
  formToken: string;
  /** Turnstile site key. Leave out to run without the CAPTCHA. */
  turnstileSiteKey?: string | null;
  /** The page's CSP nonce, for the Turnstile script. */
  nonce?: string;
};

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="text-sm text-destructive">
      {message}
    </p>
  );
}

export function ContactForm({ formToken, turnstileSiteKey, nonce }: ContactFormProps) {
  const [state, formAction, pending] = useActionState(submitContact, initialState);
  const { fieldErrors, values } = state;
  const formRef = useRef<HTMLFormElement>(null);

  // After a failed send, move focus to the first field with an error,
  // so keyboard and screen reader users land on what needs fixing.
  useEffect(() => {
    if (state.status !== "error") return;
    const first = fieldOrder.find((field) => state.fieldErrors[field]);
    if (!first) return;
    formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} noValidate className="flex flex-col gap-6">
      <p className="text-sm text-muted-foreground">All fields are required.</p>
      <input type="hidden" name={FORM_TOKEN_FIELD} value={formToken} />
      <div className="flex flex-col gap-2">
        <Label htmlFor="contact-name">Name</Label>
        <Input
          id="contact-name"
          name="name"
          autoComplete="name"
          required
          maxLength={80}
          defaultValue={values.name}
          aria-invalid={fieldErrors.name ? true : undefined}
          aria-describedby={fieldErrors.name ? "contact-name-error" : undefined}
        />
        <FieldError id="contact-name-error" message={fieldErrors.name} />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="contact-email">Email</Label>
        <Input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          maxLength={254}
          defaultValue={values.email}
          aria-invalid={fieldErrors.email ? true : undefined}
          aria-describedby={fieldErrors.email ? "contact-email-error" : undefined}
        />
        <FieldError id="contact-email-error" message={fieldErrors.email} />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="contact-message">Message</Label>
        <Textarea
          id="contact-message"
          name="message"
          required
          rows={6}
          maxLength={2000}
          defaultValue={values.message}
          aria-invalid={fieldErrors.message ? true : undefined}
          aria-describedby={fieldErrors.message ? "contact-message-error" : undefined}
        />
        <FieldError id="contact-message-error" message={fieldErrors.message} />
      </div>

      {/* Spam trap: hidden from people and screen readers, bots fill it in. */}
      <div aria-hidden="true" className="sr-only">
        <label htmlFor="contact-trap">Leave this field empty</label>
        <input id="contact-trap" name={HONEYPOT_FIELD} type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {turnstileSiteKey ? (
        <TurnstileWidget siteKey={turnstileSiteKey} nonce={nonce} resetKey={state.attempt} />
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button type="submit" loading={pending} loadingLabel="Sending">
          Send message
        </Button>
        <p
          role="status"
          aria-live="polite"
          className={state.status === "error" ? "text-sm text-destructive" : "text-sm text-foreground"}
        >
          {state.message}
        </p>
      </div>
    </form>
  );
}
