import Link from "next/link";
import { CheckIcon } from "lucide-react";

import { SectionHeading } from "@/components/sections/section-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export type PricingPlan = {
  name: string;
  /** Shown as written, such as "$29" or "Free". */
  price: string;
  /** Shown after the price, such as "per month". */
  period?: string;
  description: string;
  features: string[];
  cta: { label: string; href: string };
  /** Marks the plan you want people to pick. Use it on one plan only. */
  featured?: boolean;
};

type PricingProps = {
  id?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  plans: PricingPlan[];
  featuredLabel?: string;
};

export function Pricing({
  id = "pricing-title",
  eyebrow,
  title,
  description,
  plans,
  featuredLabel = "Most popular",
}: PricingProps) {
  return (
    <section aria-labelledby={id} className="mx-auto w-full max-w-page px-gutter py-section">
      <SectionHeading id={id} eyebrow={eyebrow} title={title} description={description} />
      <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan) => (
          <li key={plan.name} className="flex">
            <Card className={plan.featured ? "w-full border-foreground" : "w-full"}>
              <CardHeader>
                <div className="flex items-center justify-between gap-3">
                  <CardTitle>{plan.name}</CardTitle>
                  {plan.featured ? (
                    <span className="rounded-sm bg-primary px-2 py-1 font-mono text-xs text-primary-foreground">
                      {featuredLabel}
                    </span>
                  ) : null}
                </div>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-6">
                <p className="flex items-baseline gap-2">
                  <span className="font-heading text-4xl font-semibold tracking-tight">{plan.price}</span>
                  {plan.period ? <span className="text-sm text-muted-foreground">{plan.period}</span> : null}
                </p>
                <ul className="flex flex-col gap-3 border-t pt-6">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3">
                      <CheckIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-primary" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button asChild variant={plan.featured ? "primary" : "outline"} className="w-full">
                  <Link href={plan.cta.href}>
                    {plan.cta.label}
                    <span className="sr-only">: {plan.name}</span>
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
