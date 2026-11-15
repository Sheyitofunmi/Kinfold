"use client";

import { useCallback, useEffect, useRef } from "react";
import Script from "next/script";

type TurnstileWidgetProps = {
  siteKey: string;
  nonce?: string;
  /** Change this value to get a fresh token, for example after each submit. */
  resetKey: unknown;
};

/** Renders the Turnstile check. It adds a hidden "cf-turnstile-response" field to the form it sits in. */
export function TurnstileWidget({ siteKey, nonce, resetKey }: TurnstileWidgetProps) {
  const container = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);

  const render = useCallback(() => {
    if (!container.current || !window.turnstile || widgetId.current) return;
    widgetId.current = window.turnstile.render(container.current, {
      sitekey: siteKey,
      theme: "auto",
      "response-field-name": "cf-turnstile-response",
    });
  }, [siteKey]);

  // Tokens work once. Get a new one after every submit.
  useEffect(() => {
    if (widgetId.current) window.turnstile?.reset(widgetId.current);
  }, [resetKey]);

  useEffect(
    () => () => {
      if (widgetId.current) window.turnstile?.remove(widgetId.current);
      widgetId.current = undefined;
    },
    [],
  );

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        nonce={nonce}
        onReady={render}
      />
      <div ref={container} />
    </>
  );
}
