import type { ReactNode } from "react";
import { cn } from "cn";

type CtaBannerProps = {
  id?: string;
  title: string;
  description?: string;
  /** One or two buttons. */
  actions: ReactNode;
  align?: "left" | "center";
};

export function CtaBanner({ id = "cta-title", title, description, actions, align = "left" }: CtaBannerProps) {
  return (
    <section aria-labelledby={id} className="mx-auto w-full max-w-page px-gutter py-section">
      <div
        className={cn(
          "flex flex-col gap-8 rounded-lg border border-foreground bg-secondary p-8 text-secondary-foreground md:p-12",
          align === "center" ? "items-center text-center" : "md:flex-row md:items-center md:justify-between",
        )}
      >
        <div className="max-w-xl">
          <h2 id={id} className="text-3xl font-semibold sm:text-4xl">
            {title}
          </h2>
          {description ? <p className="mt-3 text-lg text-muted-foreground">{description}</p> : null}
        </div>
        <div className={cn("flex shrink-0 flex-wrap gap-3", align === "center" && "justify-center")}>{actions}</div>
      </div>
    </section>
  );
}
