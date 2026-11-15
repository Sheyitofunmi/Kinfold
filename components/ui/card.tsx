import * as React from "react";
import Link from "next/link";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const cardVariants = cva("relative flex flex-col gap-4 rounded-lg p-6 text-card-foreground", {
  variants: {
    variant: {
      /** White surface with a 1px border. The default. */
      outlined: "border bg-card",
      /** Tinted surface, no border. For quieter content. */
      plain: "bg-muted",
      /** Outlined, with hover and focus styles. Put a CardLink inside to make the whole card clickable. */
      interactive:
        "border bg-card transition-colors hover:border-foreground has-[a:focus-visible]:border-foreground has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ring",
    },
  },
  defaultVariants: { variant: "outlined" },
});

function Card({
  className,
  variant = "outlined",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof cardVariants>) {
  return (
    <div data-slot="card" data-variant={variant} className={cn(cardVariants({ variant }), className)} {...props} />
  );
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-header" className={cn("flex flex-col gap-1.5", className)} {...props} />;
}

function CardTitle({
  className,
  as: Heading = "h3",
  ...props
}: React.ComponentProps<"h3"> & { as?: "h2" | "h3" | "h4" }) {
  return (
    <Heading
      data-slot="card-title"
      className={cn("font-heading text-lg font-semibold tracking-tight", className)}
      {...props}
    />
  );
}

function CardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return <p data-slot="card-description" className={cn("text-sm text-muted-foreground", className)} {...props} />;
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("text-sm", className)} {...props} />;
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="card-footer" className={cn("mt-auto flex items-center gap-3 pt-2", className)} {...props} />
  );
}

/** A link whose click area covers the whole card. Use it inside CardTitle on an interactive card. */
function CardLink({ className, ...props }: React.ComponentProps<typeof Link>) {
  return (
    <Link
      data-slot="card-link"
      className={cn("outline-none after:absolute after:inset-0 after:rounded-lg", className)}
      {...props}
    />
  );
}

export { Card, CardContent, CardDescription, CardFooter, CardHeader, CardLink, CardTitle, cardVariants };
