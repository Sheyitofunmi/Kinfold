"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";

import { markArrival } from "@/components/stage/arrival";
import { departmentOf, departments } from "@/lib/site";

type DepartmentSwitchProps = {
  /** Stack the names and turn them to read bottom to top, for the spine. */
  vertical?: boolean;
  className?: string;
};

/** Women, Men, Children. A department that is not built yet is shown but cannot be chosen. */
export function DepartmentSwitch({
  vertical = false,
  className,
}: DepartmentSwitchProps) {
  const current = departmentOf(usePathname());
  const currentIndex = departments.findIndex(
    (department) => department.id === current,
  );
  const text =
    "font-heading text-xs font-medium tracking-widest uppercase font-stretch-expanded";

  return (
    <ul
      className={cn(
        "flex items-center gap-4 sm:gap-5",
        vertical && "flex-col-reverse gap-6",
        className,
      )}
    >
      {departments.map((department, index) => {
        const active = department.id === current;
        return (
          <li key={department.id} className={cn(vertical && "spine-text")}>
            {department.href === null ? (
              <span
                className={cn(
                  text,
                  "flex items-center gap-1.5 text-muted-foreground",
                  !vertical && "h-11",
                )}
              >
                {department.label}
                <span className="font-mono text-xs tracking-normal normal-case">
                  soon
                </span>
              </span>
            ) : (
              <Link
                href={department.href}
                aria-current={active ? "page" : undefined}
                // Tells the view transition which way to carry the old stage out (see globals.css).
                transitionTypes={
                  active
                    ? undefined
                    : [index > currentIndex ? "dept-forward" : "dept-back"]
                }
                onClick={active ? undefined : markArrival}
                className={cn(
                  text,
                  "flex items-center rounded-sm underline-offset-8 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
                  !vertical && "h-11",
                  // In the spine the words run up the page, so give each link a full-size target across.
                  vertical && "min-w-11 justify-center",
                  active
                    ? "text-foreground underline decoration-1"
                    : "text-muted-foreground",
                )}
              >
                {department.label}
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
}
