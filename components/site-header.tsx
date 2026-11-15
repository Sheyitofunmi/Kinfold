"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HeartIcon } from "lucide-react";

import { Receipt } from "@/components/bag/receipt";
import { DepartmentSwitch } from "@/components/department-switch";
import { useBag } from "@/lib/bag";
import { siteConfig } from "@/lib/site";

const focusRing = "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
const tally = "flex items-center gap-1 text-xs tabular-nums md:flex-col";

/**
 * The spine. On wide screens it runs down the left edge: wordmark, departments, saved and bag.
 * On phones it lies flat as a slim bar across the top.
 */
export function SiteHeader() {
  const { saved } = useBag();
  const pathname = usePathname();

  return (
    <header className="relative z-20 flex h-header items-center justify-between border-b bg-card px-gutter md:fixed md:inset-y-0 md:left-0 md:h-auto md:w-spine md:flex-col md:border-r md:border-b-0 md:px-0 md:py-7">
      <Link
        href="/"
        className={`font-heading text-xl font-black tracking-tight font-stretch-150% md:spine-text md:text-2xl ${focusRing}`}
      >
        {siteConfig.name}
      </Link>

      <nav aria-label="Departments" className="hidden md:block">
        <DepartmentSwitch vertical />
      </nav>

      <div className="flex items-center gap-4 md:flex-col md:gap-5">
        <Link
          href="/saved"
          aria-label={`Saved, ${saved.length} ${saved.length === 1 ? "piece" : "pieces"}`}
          aria-current={pathname === "/saved" ? "page" : undefined}
          className={`${tally} min-h-11 min-w-11 justify-center transition-colors hover:bg-accent ${focusRing}`}
        >
          <HeartIcon aria-hidden="true" className={`size-5 ${pathname === "/saved" ? "fill-current" : ""}`} strokeWidth={1.5} />
          <span aria-hidden="true">{saved.length}</span>
        </Link>
        <Receipt />
      </div>
    </header>
  );
}
