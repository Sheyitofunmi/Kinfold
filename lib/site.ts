const fallbackUrl = "http://localhost:3000";

function getSiteUrl(): string {
  const value = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!value) return fallbackUrl;
  try {
    return new URL(value).origin;
  } catch {
    return fallbackUrl;
  }
}

export const siteConfig = {
  name: "KINFOLD",
  description: "Clothing for women, men and children. Try a piece on before you open it.",
  url: getSiteUrl(),
  locale: "en",
  ogLocale: "en_US",
} as const;

/** Public pages listed in the sitemap. Add a path here when you add a page. */
export const publicRoutes = ["/", "/men", "/children", "/looks", "/contact"] as const;

export type NavLink = { href: string; label: string };

/** The three departments, in the order of the switch in the header. Departments without an `href` are not built yet. */
/** A department in the switch. `href` is null while its page is not built yet. */
export type DepartmentLink = { id: "women" | "men" | "children" | "looks"; label: string; href: string | null };

export const departments: readonly DepartmentLink[] = [
  { id: "women", label: "Women", href: "/" },
  { id: "men", label: "Men", href: "/men" },
  { id: "children", label: "Children", href: "/children" },
  { id: "looks", label: "Looks", href: "/looks" },
];

/** Which department a path belongs to. */
/** Which spine link a page belongs to, or null for pages outside the shop (Saved, Contact). */
export function departmentOf(pathname: string): DepartmentLink["id"] | null {
  if (pathname.startsWith("/men")) return "men";
  if (pathname.startsWith("/children")) return "children";
  if (pathname.startsWith("/looks")) return "looks";
  if (pathname === "/" || pathname.startsWith("/women")) return "women";
  return null;
}

/** Link columns in the footer. */
export const footerGroups: { title: string; links: NavLink[] }[] = [
  {
    title: "Shop",
    links: [
      { href: "/", label: "Women" },
      { href: "/men", label: "Men" },
      { href: "/children", label: "Children" },
      { href: "/looks", label: "Looks" },
    ],
  },
  {
    title: "Yours",
    links: [{ href: "/saved", label: "Saved" }],
  },
  {
    title: "Talk to us",
    links: [{ href: "/contact", label: "Contact" }],
  },
];

/** The line at the foot of every page. KINFOLD sells nothing for real. */
export const footerNote = "A concept store. Nothing is charged and nothing ships.";
