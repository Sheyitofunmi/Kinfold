# KINFOLD

A clothing store for women, men and children, built on the Next.js starter described below. **Read `CLAUDE.md` first**: it holds the project brief, every decision made so far, what is built and what comes next. Image prompts are in `docs/image-prompts.md`.

---

# Starter

A Next.js starter for small websites: a home page, a contact form and a set of styled components, with security settings already in place.

It uses Next.js (App Router), TypeScript in strict mode, Tailwind CSS v4 and shadcn/ui.

## Who it is for

Developers who want to start a marketing site or small product site without setting up the same things again: theme, layout, SEO, security headers, a protected contact form and a deploy checklist.

You should be comfortable with React and TypeScript. You do not need to know Tailwind v4 or shadcn/ui in depth.

## What is included

- **Theme** in `app/globals.css`: colors, fonts, spacing and radius for light and dark mode. Components use these tokens only.
- **Components**: Button, Input, Textarea, Select, Dialog, Dropdown menu, Tabs, Accordion, Card, Navbar with a mobile menu, Footer, and page sections (Hero, Pricing, Testimonials, FAQ, CTA banner).
- **Pages**: home, contact, 404 and an error page.
- **SEO**: page metadata helper, Open Graph tags, `sitemap.xml` and `robots.txt`.
- **Contact form** with server-side checks, rate limiting, a honeypot, a signed form token and optional Cloudflare Turnstile. It does not send email yet; see "Before you launch".
- **API error handling**: a wrapper that turns errors into consistent JSON.
- **Security headers**, including a Content Security Policy with a fresh nonce on every request.

## Install and run

You need Node.js 22 or newer and pnpm 10.

```bash
pnpm install
cp .env.example .env.local   # then fill in NEXT_PUBLIC_SITE_URL
pnpm dev
```

Open http://localhost:3000. In development you can also see every component at `/components-preview`.

Other commands:

| Command | What it does |
|---|---|
| `pnpm dev` | Runs the site locally with live reload. |
| `pnpm check` | Checks environment variables, then runs lint and the type check. |
| `pnpm build` | Builds for production. |
| `pnpm start` | Runs the production build locally. |

## Folder structure

```
app/                     Pages and routes (Next.js App Router)
  layout.tsx             Shell for every page: navbar, main, footer
  page.tsx               Home page
  contact/               Contact page and its server action
  components-preview/    Every component and state (development only)
  api/example/           Example API route (development only)
  globals.css            Theme: colors, fonts, spacing, radius
  sitemap.ts, robots.ts  SEO files
components/
  ui/                    Base components (Button, Input, Dialog...)
  sections/              Page sections (Hero, Pricing, FAQ...)
  navbar.tsx, footer.tsx Site header and footer
  README.md              Usage examples for every component
lib/
  site.ts                Site name, URL, nav links, footer links, sitemap list
  metadata.ts            createMetadata() for page titles and share tags
  validation/            Zod schemas for user input
  api/                   API error handling
  rate-limit.ts          Rate limiter
  ...                    Other server helpers (signing, Turnstile, logging)
proxy.ts                 Sets the Content Security Policy on each request
next.config.ts           Security headers for every response
scripts/check-env.mjs    Environment check that runs before each build
types/                   Shared TypeScript types
public/                  Static files served as is
```

## How to add a page

1. Create a folder in `app/` with a `page.tsx` file. The folder name is the URL. For example, `app/about/page.tsx` is `/about`.
2. Add metadata with the helper:

   ```tsx
   import { createMetadata } from "@/lib/metadata";

   export const metadata = createMetadata({
     title: "About",
     description: "Who we are.",
     path: "/about",
   });

   export default function AboutPage() {
     return (
       <div className="mx-auto w-full max-w-page px-gutter py-section">
         <h1 className="text-4xl font-semibold">About</h1>
       </div>
     );
   }
   ```

3. Add the path to `publicRoutes` in `lib/site.ts` so it appears in the sitemap.
4. To show it in the menu, add it to `navLinks` or `footerGroups` in `lib/site.ts`.

Every page needs exactly one `h1`. If you use the `Hero` section, it renders the `h1` for you.

## How to add a component

First check whether shadcn/ui already has it:

```bash
pnpm dlx shadcn@latest add <name>
```

Then:

1. **If the CLI asks to overwrite `button.tsx` or another existing file, answer no.** Those files are restyled and would lose their changes.
2. If the CLI adds `@import "shadcn/tailwind.css"` to `app/globals.css`, delete that line. The same file is already copied to `app/shadcn.css`.
3. Restyle the new file to match the others: theme tokens only (`bg-primary`, `text-muted-foreground`, `rounded-lg`), a 2px focus outline (`focus-visible:outline-2 focus-visible:outline-ring`), and no shadows.
4. Add it to `/components-preview` and to `components/README.md`.

If shadcn/ui has nothing that fits, build it in `components/ui` (base parts) or `components/sections` (page sections) using the same rules. Every component must work with a keyboard and a screen reader.

Do not add npm packages without agreeing it first. See `CLAUDE.md` for the full project rules.

## Deploy

The project is set up for Vercel. `DEPLOY.md` has the full steps and checklists. In short:

1. Push the project to GitHub and import it in Vercel.
2. Set the environment variables listed in `DEPLOY.md`. A production build fails if a required one is missing.
3. Deploy, then work through the "After you deploy" list in `DEPLOY.md`.

On another host, set `CHECK_ENV_STRICT=1` and `TRUSTED_IP_HEADER` as well.

## Before you launch

- Wire up email in `lib/send-message.ts`. Until then, the contact form accepts messages and throws them away.
- Change the site name and description in `lib/site.ts`, and replace the home page text.
- Delete `app/components-preview` and `app/api/example` once you no longer need them.
- Add a share image to `public/` and pass it to `createMetadata({ image: "/og.png" })`.

## Security notes

What is in place:

- **No secrets in code.** All keys come from environment variables. Only names starting with `NEXT_PUBLIC_` reach the browser, and the build fails if one of them looks like a secret.
- **Headers**: a Content Security Policy with a per-request nonce (`proxy.ts`), plus HSTS, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` and `Cross-Origin-Opener-Policy` (`next.config.ts`).
- **Contact form**: every field is checked and cleaned on the server with zod. It has a per-visitor and site-wide rate limit, a honeypot field, a signed form token that blocks forged and instant posts, and Cloudflare Turnstile when its keys are set.
- **API routes**: `withErrorHandling` and `parseJsonBody` in `lib/api/handler.ts` check content type, body size and shape, and never send internal error details to the caller.
- **Logs**: errors are logged by name and message only.
- **Dependencies**: versions are pinned, and `pnpm audit` was clean when this was written.

What you need to know:

- **There is no login.** If you add private pages, API routes or Server Actions, each one must check the user's session itself. Do not rely on `proxy.ts` alone.
- **Rate limiting** needs the Upstash variables on Vercel. Without them, each server instance counts on its own.
- **Visitor IPs** are trusted only on Vercel, or from the header named in `TRUSTED_IP_HEADER`. Only name a header your proxy sets itself.
- **Every page renders per request**, because the CSP nonce changes each time. Pages are not cached at the edge.
- **Styles still allow inline CSS** (`'unsafe-inline'` in `style-src`). The UI parts need it. Injected CSS cannot run code.
- **Third-party scripts or images** (analytics, embeds, fonts from a CDN) are blocked until you add their origin to the CSP in `proxy.ts`.
- **HSTS** is set without `includeSubDomains`. Add it once every subdomain works on https.
- When you build an HTML email, escape visitor text with `escapeHtml` from `lib/escape-html.ts`, and never use the visitor's address as the sender.

To report a security problem in a site built from this starter, contact its owner directly rather than opening a public issue.
