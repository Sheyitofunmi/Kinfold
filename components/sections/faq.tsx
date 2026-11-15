import type { ReactNode } from "react";

import { SectionHeading } from "@/components/sections/section-heading";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export type FaqItem = { question: string; answer: ReactNode };

type FaqProps = {
  id?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  items: FaqItem[];
};

export function Faq({ id = "faq-title", eyebrow, title, description, items }: FaqProps) {
  return (
    <section
      aria-labelledby={id}
      className="mx-auto grid w-full max-w-page gap-10 px-gutter py-section lg:grid-cols-3"
    >
      <SectionHeading id={id} eyebrow={eyebrow} title={title} description={description} />
      <Accordion type="single" collapsible className="lg:col-span-2">
        {items.map((item) => (
          <AccordionItem key={item.question} value={item.question}>
            <AccordionTrigger>{item.question}</AccordionTrigger>
            <AccordionContent>{item.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
