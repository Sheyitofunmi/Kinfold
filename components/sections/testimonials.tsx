import { SectionHeading } from "@/components/sections/section-heading";
import { Card } from "@/components/ui/card";

export type Testimonial = {
  quote: string;
  name: string;
  /** Job title and company, such as "Head of Design, Acme". */
  role?: string;
};

type TestimonialsProps = {
  id?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  /** Use real quotes from real customers only. */
  items: Testimonial[];
};

export function Testimonials({ id = "testimonials-title", eyebrow, title, description, items }: TestimonialsProps) {
  return (
    <section aria-labelledby={id} className="mx-auto w-full max-w-page px-gutter py-section">
      <SectionHeading id={id} eyebrow={eyebrow} title={title} description={description} />
      <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <li key={`${item.name}-${item.quote}`} className="flex">
            <Card className="w-full">
              <figure className="flex h-full flex-col gap-6">
                <blockquote className="border-l-2 border-primary pl-4 text-base">
                  <p>{item.quote}</p>
                </blockquote>
                <figcaption className="mt-auto">
                  <p className="text-sm font-medium">{item.name}</p>
                  {item.role ? <p className="font-mono text-xs text-muted-foreground">{item.role}</p> : null}
                </figcaption>
              </figure>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
