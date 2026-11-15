import type { ReactNode } from "react";
import { cn } from "cn";

import { SectionHeading } from "@/components/sections/section-heading";

type HeroProps = {
  id?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  /** Buttons under the text. */
  actions?: ReactNode;
  align?: "left" | "center";
  /** Use "h2" when the page already has an h1. */
  as?: "h1" | "h2";
};

export function Hero({ id = "hero-title", eyebrow, title, description, actions, align = "left", as = "h1" }: HeroProps) {
  return (
    <section aria-labelledby={id} className="mx-auto w-full max-w-page px-gutter py-section">
      <SectionHeading id={id} eyebrow={eyebrow} title={title} description={description} align={align} as={as} />
      {actions ? (
        <div className={cn("mt-8 flex flex-wrap gap-3", align === "center" && "justify-center")}>{actions}</div>
      ) : null}
    </section>
  );
}
