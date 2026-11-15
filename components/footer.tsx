import Link from "next/link";

import { footerGroups, footerNote, siteConfig, type NavLink } from "@/lib/site";

type FooterProps = {
  groups?: { title: string; links: NavLink[] }[];
  /** Small line at the very bottom. */
  note?: string;
};

const label = "font-mono text-xs tracking-widest uppercase text-muted-foreground";

/**
 * The foot of every page: link groups on a hairline, the house line, then the wordmark set
 * huge in outline, cut off by the bottom edge like a name painted on a shop floor.
 */
export function Footer({ groups = footerGroups, note = footerNote }: FooterProps) {
  return (
    <footer className="overflow-hidden border-t border-foreground">
      <div className="flex flex-col gap-10 px-gutter pt-12 md:flex-row md:justify-between md:px-10">
        <p className="max-w-xs font-serif text-2xl leading-snug font-light text-balance italic">
          {siteConfig.description}
        </p>
        <div className="grid grid-cols-2 gap-x-12 gap-y-8 sm:flex sm:gap-16">
          {groups.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <p className={label}>{group.title}</p>
              <ul className="mt-2 flex flex-col">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="inline-flex min-h-11 items-center rounded-sm font-heading text-xs font-medium tracking-widest uppercase underline-offset-8 font-stretch-expanded hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className={`${label} mt-12 flex flex-col gap-1 border-t border-dashed border-foreground/40 px-gutter py-4 sm:flex-row sm:justify-between md:px-10`}>
        <p>{note}</p>
        <p>
          © {new Date().getFullYear()} {siteConfig.name}
        </p>
      </div>

      <p
        aria-hidden="true"
        className="-mb-6 translate-y-1/4 text-center font-heading text-8xl leading-none font-black tracking-tight whitespace-nowrap outline-type select-none font-stretch-150% sm:text-9xl md:-mb-10"
      >
        {siteConfig.name}
      </p>
    </footer>
  );
}
