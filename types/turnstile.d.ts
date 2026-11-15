// The parts of the Cloudflare Turnstile browser API this project uses.
export {};

type TurnstileOptions = {
  sitekey: string;
  theme?: "auto" | "light" | "dark";
  "response-field-name"?: string;
};

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: TurnstileOptions) => string | undefined;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}
