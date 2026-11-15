"use client";

import { usePathname } from "next/navigation";
import { cn } from "cn";

import { departmentOf } from "@/lib/site";

/** Wraps the whole site and turns it to night while the Men's department is on show. */
export function DepartmentTheme({ children }: { children: React.ReactNode }) {
  const night = departmentOf(usePathname()) === "men";
  return (
    <div
      className={cn(
        "flex min-h-full flex-1 flex-col bg-background text-foreground transition-colors duration-700",
        night && "theme-runway",
      )}
    >
      {children}
    </div>
  );
}
