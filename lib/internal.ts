/**
 * Internal pages (the components preview, the example API route) are on in development only,
 * or where SHOW_INTERNAL_PAGES=1 is set, such as a Vercel preview environment. Off everywhere else.
 */
export function internalPagesEnabled(): boolean {
  return process.env.NODE_ENV === "development" || process.env.SHOW_INTERNAL_PAGES === "1";
}
