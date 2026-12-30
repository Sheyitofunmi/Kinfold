# CLAUDE.md

## Stack

- Next.js (App Router)
- TypeScript in strict mode
- Tailwind CSS v4 (theme lives in `app/globals.css`)
- shadcn/ui for components

## How to work

- Before any big change, state your plan in 5 lines and wait for my go-ahead.
- Work in small steps. One feature at a time.
- Do not touch files I did not mention. If another file must change, ask first.
- Do not add new packages without asking. Say what it is for and what it costs in bundle size.
- If something is unclear, ask. Do not guess.

## Code rules

**TypeScript**
- No `any` types. Use `unknown` and narrow it, or write a proper type.
- No `@ts-ignore` or `@ts-expect-error` to hide a problem. Fix the type.

**Styling**
- Style only with Tailwind classes. No inline styles, no CSS modules.
- Colors, fonts, and spacing come from the theme in `globals.css`.
- No random hex values or arbitrary values like `bg-[#1a2b3c]` or `p-[13px]`.
- If the theme is missing a token, ask before adding one.

**Components**
- Use shadcn/ui first. Build a custom component only if none fits, and say why.
- Use Server Components by default. Add `"use client"` only when the component needs state, effects, or browser APIs.

**Accessibility**
- Every component works with a keyboard: reachable by Tab, usable with Enter/Space, visible focus ring.
- Every component works with screen readers: semantic HTML first, ARIA only when HTML is not enough.
- Every input has a label. Every image has alt text. Every icon-only button has an accessible name.

## Security rules

- No secrets in code. Use environment variables.
- Only variables meant for the browser get the `NEXT_PUBLIC_` prefix. Never put a secret behind it.
- Check and clean all user input on the server. Client checks are for UX only.
- Every private route checks login on the server: pages, layouts, route handlers, and Server Actions.
- Never turn off a security setting to make something work. If one blocks you, stop and tell me.

## Review checklist

Run through this before you say a change is finished:

- [ ] **Accessibility:** keyboard works, focus is visible, labels and alt text are in place.
- [ ] **Security:** no secrets, input is checked on the server, private routes check login.
- [ ] **Mobile layout:** looks right at 375px wide, no sideways scroll, tap targets are big enough.
- [ ] **Unused code:** no dead imports, variables, files, commented-out code, or stray `console.log`.
- [ ] Type check and lint pass with no errors.

## When done

After each change, tell me:

1. **What changed:** the files touched and what each change does.
2. **How to test it:** exact steps or commands.
3. **What could break:** the risks, and what you did not test.

---

# KINFOLD: project brief and handover

Everything above is the starter's standing rules. Everything below is specific to this project. Read all of it before changing anything. It is written so that a new session, or a different model, can carry on with no other context.

## 1. What this is

**KINFOLD** is a clothing store website for **women, men and children**. It is a concept and portfolio piece: it must look premium and unlike any template. **It shows garments only: there are no people, avatars or models anywhere on the site.**

The idea came from a set of "hero recreation" prompts the owner collected (kept in `docs/reference-prompts/`). The owner's instruction is to **combine their ideas into something new, never to copy them**.

## 2. Hard rules from the owner (do not break these)

1. **Nothing may look copied from the reference prompts' design.** Not their background colours, fonts, header or navbar style, page layout, brand names or copy. Take *mechanics* (how something moves or works) and re-design the look. **Exception, chosen by the owner (Nov 2026): the garment pictures from the prompts' sheets ARE used as KINFOLD's clothes** (see section 3, Garments).
2. **No real or other brands.** No Nike content, and no garment printed with another site's name (the "OFFCUT" tees and hoodie were deliberately left out).
3. **Garments only. No people at all.** The owner first planned an avatar try-on and model line-ups, then dropped both. Do not add avatars, models, mannequins with faces, or photos of people from anywhere. If a feature idea needs a person, re-design it around the garment. **One exception, chosen by the owner (Dec 2026): the fitting room (`/fitting/[piece]`).** There, a shopper's own photo is shown only to that shopper, on that page, and this site never stores it. Nothing else on the site may show a person.
4. **No children are pictured**, for the same reason: garments and illustration only.
5. **Ask before deciding.** Every question to the owner is asked as a set of options, each with a short description, with your expert recommendation marked "(Recommended)" and listed first. Do not make design or scope decisions silently.
6. **Premium and spectacular, never generic or "AI-looking".** Real 3D, physical motion (springs, sway, inertia, throws), considered detail in fonts, icons, spacing and colour. The reference prompts are a starting point only; invent beyond them.
7. **Beautiful clothes.** The owner asked for gowns and beautiful women's wear, real shirts and tees for men (not random jackets), and pretty children's wear.
8. **Git:** commits are authored by the owner only (GitHub user `Sheyitofunmi`, email `oluwaseyijoy22@gmail.com`). Never add "Co-Authored-By" or session trailers, and never list an AI as author or contributor.
9. **Plain language** in everything written for the owner.

## 3. Decisions already made

| Topic | Decision |
|---|---|
| Name | KINFOLD (kin + fold). Note: a US company holds a KINFOLD trademark filing for personal stylist services, and a clothing label called Kinfolk exists. Fine for a concept site; needs a proper trademark search before real trading. |
| Departments | Women (home page `/`), Men (`/men`), Children (`/children`). Each has its own signature stage. |
| Women | 16 pieces: gathered satin gown, pleated chiffon gown, three silk slip gowns, two belted trench coats, satin wrap coat-dress, powder long coat, feather jacket, two blazers, billow blouse, sculpted ruffle top, pleated maxi skirt, satin wide trouser. The 8 hung pieces have real **back** pictures. |
| Men | 12 pieces: poplin stripe shirt, linen camp shirt, hoop rugby shirt, rollneck knit, cord sport coat, cord trucker, varsity jacket, zip hoodie, heavy tee (black and white), winged tee, chain heart tee, pleated wool trouser. Dark "night shift" chapter. |
| Children | 17 pieces: 12 dresses, pinafores, blouses, knits and a vest on little wooden hangers, plus 5 basics (dungarees, knit romper, pocket tee, button cardigan, bucket hat) that each come in 4 real colours (Peach, Rose, Sage, Butter). Thin line doodles and oversized pale type. |
| Garments | **The owner chose (Nov 2026) to use the clothes from her prompt sheets**, cut out by us into individual transparent WebP files in `public/garments/{women,men,children}/`. Sheets used: Maison Verrel (front + back), Maison Vell products, Offcut (only unbranded tees, varsity, zip hoodie), NOWHERE product sheets (shirts, knits, tailoring), HINA, BUNTO. The cutting scripts are in `docs/tools/`. The earlier plan to generate new garments is optional now (`docs/image-prompts.md` still works for replacing or adding pieces). |
| Colours | Real colours first (each with its own picture). Pieces that are mid-tone also get three **tinted** colours made in the browser with a CSS filter (Moss, Clay, Plum; `colourways()` in `lib/catalog.ts`). Very dark or very light pieces get no tints (they do not tint well). |
| Mood | Light studio (Women, Children), one dark chapter (Men). |
| Palette | "Sage plaster": soft grey-green walls, forest-black ink. **Ink only, no accent colour.** The garments supply the colour. Men uses the same tokens turned to night (`.theme-runway`). |
| Fonts | **Anybody** (wide grotesque, width axis) for wordmark and labels; **Fraunces** italic for product names; **Geist** for body; **Geist Mono** for small labels. |
| Site structure | A spine down the left edge (wordmark, Women / Men / Children, saved, bag). Each department is its own stage page; every piece has a product page at `/{department}/{id}`. |
| Bag | A **printed receipt** that prints down in stepped jerks, torn zig-zag edge, barcode, totals. Checkout stops at the bag with a "concept store" note. No payments. |
| Features | Size picker, colour swatches, fly-to-bag, saved items (hearts). Still to do: shop-the-look bundle with a "whole fit" discount line and numbered pins. |
| Currency | US dollars |
| Copy voice | **Quiet and tactile** (chosen Nov 2026): one or two short, calm sentences about the cloth, its weight and how it moves; no hype, no exclamation marks, no "you deserve". Example: "Silk cut on the bias, so it follows the body and falls clean to the ankle." Write every new story line and note this way. |
| Price level | **Premium, kept at today's level** (chosen Nov 2026): women's gowns $420–$1,160, coats and blazers $460–$980; men's shirts and knits $118–$168, tailoring and outerwear $210–$440, tees $48–$64; children's $24–$68. Keep new pieces inside these ranges and priced by cloth (silk and wool above cotton). |
| Build | This Next.js starter (App Router, TypeScript strict, Tailwind v4, shadcn/ui, pnpm). |
| Live site | **https://kinfold-store.vercel.app** on Vercel (project `kinfold`, team "sheyitofunmi's projects", Hobby). Every push to `main` deploys. Also answers on `kinfold-lyart.vercel.app` (Vercel's first address). Variables set in Vercel: `NEXT_PUBLIC_SITE_URL` (type Config, Production and Preview), `APP_SECRET`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (type Secret). Rate-limit store: Upstash Redis database `kinfold`, free plan, AWS us-east-1, on the owner's Upstash account. |
| Icon | A wire hanger in ink on the sage wall (same proportions as `hangerPath`): `app/icon.svg`, `app/favicon.ico` (16/32/48) and `app/apple-icon.png` (180, no rounded corners; iOS rounds it). |
| Repo | `github.com/Sheyitofunmi/Kinfold` (capital K). The owner also keeps a copy in her Documents/personal-project folder. **pnpm only**: do not commit a `package-lock.json` (one appeared after an `npm install` and was removed). |

## 4. Design system

All tokens live in `app/globals.css`. Use tokens, never raw values, in components.

- **Colours:** `background` #d4dacf (sage wall), `foreground` #1c2620 (ink), `card` #e7ebe2 (spine), `paper` #f6f7f2 (tag, receipt), `muted-foreground` #48544b, `accent` #c4ccbd, `runway` #0e1512 and `runway-foreground` #eef1ea. The class `.theme-runway` (in `globals.css`) re-points every token to night; `components/department-theme.tsx` puts it on the whole site while the path starts with `/men`. Dialogs (the receipt) render outside it and stay paper-white.
- **Type classes:** `font-heading` (Anybody), `font-serif` (Fraunces), `font-sans` (Geist), `font-mono` (Geist Mono).
  - Wordmark: `font-heading font-black font-stretch-150% tracking-tight`.
  - Labels: `font-heading text-xs font-medium tracking-widest uppercase font-stretch-expanded`.
  - Product names: `font-serif font-light italic`.
  - Small captions: `font-mono text-xs tracking-widest uppercase text-muted-foreground`.
- **Shape:** radius 2px base; pills are `rounded-full`; 1px hairlines in ink; no drop shadows.
- **Motion:** `ease-soft` for almost everything. Animations sit behind `motion-safe:` and everything respects `prefers-reduced-motion`.
- **Custom utilities** (in `globals.css`): `h-stage`, `spine-text` (vertical text; do not name a utility `text-…`, the `cn` helper drops it as a clash with text size), `sheen` (a band of light), `receipt-edge`, `receipt-edge-top`, `barcode`, `no-scrollbar`, `outline-type` (outlined numbers on the Looks page), `animate-rail-in`, `animate-print`, `animate-print-up`, `animate-badge-pop`, `animate-drift`, `animate-breathe` (a slow ±0.6° sway for a dressed look).
- **Spacing tokens added:** `--spacing-spine` (4.5rem).

## 5. Agreed exceptions to the starter rules

- **Inline styles are allowed only in** `components/stage/*`, `components/piece/*`, `components/garment/*` and `components/looks/*` (measured layouts, garment pictures, frame-by-frame motion). Everywhere else: Tailwind classes only.
- **Hex values** are allowed in `app/globals.css` (the theme file), as colour-swatch data in `lib/catalog.ts`, and in `lib/share-image.tsx` (the share-image renderer cannot read CSS variables; keep its colours in step with `globals.css`). `lib/share-image.tsx` also uses inline styles, which is the only way that renderer is styled.
- **No outside image hosts.** All pictures are in `/public`; the CSP in `proxy.ts` allows images from `'self'` only.
- Removed from the starter: `components/navbar.tsx`, `components/theme-toggle.tsx`, `lib/theme.ts`, `app/components-preview/`. There is no dark/light toggle. Still present and untouched: contact page and form, API example, security setup. The footer was rewritten for KINFOLD (see section 6).

## 6. What is built

### Files

- `app/layout.tsx` — fonts, `DepartmentTheme` wrapper, spine header, footer.
- `app/page.tsx` → `components/stage/rail-stage.tsx` (**Women**), `app/men/page.tsx` → `components/stage/conveyor-stage.tsx` (**Men**), `app/children/page.tsx` → `components/stage/mobile-stage.tsx` (**Children**).
- `app/{women,men,children}/[piece]/page.tsx` → `components/piece/piece-view.tsx` (**product page**). `lib/piece-page.ts` has `pieceHref`, `pieceFor` (404 for an unknown id or the wrong department) and `pieceMetadata`.
- `components/site-header.tsx` — **the spine**. Wide screens: fixed strip down the left edge with vertical wordmark, department links, saved heart (a link to `/saved`; filled while on that page) and the bag button. Phones: a slim bar across the top.
- `lib/site.ts` — `departments`, `departmentOf(pathname)` (women / men / children / looks, or **null** for pages outside the shop such as Saved and Contact), `publicRoutes` (sitemap; `/saved` is left out on purpose), `footerGroups`, `footerNote`.
- `components/saved/saved-view.tsx` + `app/saved/page.tsx` — **Saved**: big "SAVED" title, then the hearted pieces hang on a rail of their own (a 1px line; each piece on its hanger at 2.4 px/cm, sideways scroll with snap). Under each, a paper tag: number, name (link), colour · price, a filled heart to unsave, a size select and Add to bag (flies to the bag). Empty state: an empty hanger and links to the three departments. Saved lives in localStorage, so the page waits for the browser before showing either state. `noIndex`.
- `components/footer.tsx` — **store footer**: the house line in Fraunces italic, link groups (Shop, Yours, Talk to us) from `footerGroups`, a dashed rule with the concept-store note and © year, then KINFOLD set huge in outline (`outline-type`), cut off by the bottom edge.
- **Share images** (`lib/share-image.tsx`, drawn by `next/og` at build time): `app/opengraph-image.tsx` (Women), `app/{men,children,looks}/opengraph-image.tsx`, and `app/{women,men,children}/[piece]/opengraph-image.tsx` (one per piece, `generateStaticParams`, `dynamicParams = false`). Sage or night wall, mono eyebrow, the title in Fraunces italic, price, KINFOLD in Anybody, and the pieces hanging from a rail at one shared scale. Fonts: `assets/fonts/*.woff` (Latin-only copies, SIL Open Font Licence). Pictures: `assets/share/**.png`, PNG copies of the garment fronts (the renderer cannot draw WebP), made by `docs/tools/share-pictures.py` — **re-run it after adding or replacing a garment picture**. `createMetadata` leaves `images` out when none is given, so these files supply the picture, and the Twitter card is always `summary_large_image`.
- `components/department-switch.tsx` — Women / Men / Children / Looks links (from `departments` in `lib/site.ts`; an `href` of null shows "soon").
- `components/garment/garment.tsx` — `Garment` draws any piece at a given scale (pixels per centimetre): its own hanger if the picture has one (`hung`), otherwise a drawn wire hanger (unless `bare`); optional back picture and `sheen` band. Also `pictureStyle`, `pictureMask`, `EmptyHanger`, `hangerPath`.
- `lib/catalog.ts` — every piece: `id`, `department`, `name`, `price`, `height` (cm on the hanger; everything is scaled from it, so a gown hangs twice as long as a tee), `hung`, optional `shoes` (shoes have no hanger, no fit table and no thread) and `sizes` (overrides the department sizes, e.g. 36–41 for shoes), `story`, `notes`, `colours` (real colourways with pictures), optional `back`, `tints`. Helpers: `colourways`, `piecesIn`, `railPieces` (a department without shoes, for the stages), `sizesFor`, `findPiece`, `sizing` (each department's sizes, used by the stages), `chartFor(piece)` (the size chart for a piece: women, women's bottoms, men, men's bottoms, children, women's shoes, men's shoes; columns carry a unit, `cm` or `in`, or none for UK/US sizes), optional `bottoms: true` on trousers and skirts, `departmentPath`, `formatPrice`. Story lines, notes, prices and size charts were **written and approved by the owner (Nov 2026)**.
- `lib/bag.ts` — bag and saved list in localStorage (key `kinfold-bag-v2`; a line is piece id + size + colour name + quantity + optional `look` id), read through `useBag()`; `addToBag`, `addLookToBag(look, pieces)` (adds every piece tagged with the look), `setQuantity(line, n)` (1 to `MAX_QUANTITY` = 9; older saved bags with more are cut back to 9 on load), `removeFromBag`, `toggleSaved`, `bagCount`. Stored data is validated on load.
- `components/bag/receipt.tsx` — **the receipt bag**: the bag button in the spine (`id="bag-button"`, which fly-to-bag aims at) opens a paper slip that prints down from the top in 18 steps on wide screens, and **feeds up from the bottom on phones** (`animate-print-up`, torn edge on top with `receipt-edge-top`). One line per piece with a **quantity stepper** (− / count / +, 44px buttons named "Fewer …" / "More …"; − turns off at 1 and + at 9, and focus moves to the other button when one turns off; the new count is read out through a hidden status line; prices and the total give a small pop when they change), remove (and the look name if it came from one), piece count, subtotal, a "Whole look · name −$x" line (10% of one of each piece, only while every piece of that look is still in the bag; display only, no real discount), total, Checkout (concept-store note), barcode. Built on Radix Dialog parts; focus trapped, Escape closes, focus returns to the bag button.
- `lib/looks.ts` + `components/looks/*` + `app/looks/page.tsx` — **Looks** (see below).
- `public/garments/` — about 77 transparent WebP pictures (women 24 including backs, men 13, children 32 including colours).
- `docs/tools/` — the Python scripts that cut the garments out of the prompt sheets (need Pillow and `rembg` with the `isnet-general-use` model; run in a scratch folder, not in the repo).
- `docs/image-prompts.md` — prompts for generating new garments, if ever wanted.
- `docs/reference-prompts/` — the inspiration prompts. **Inspiration for mechanics only.**

### Women — "the fitting room" (`rail-stage.tsx`)

- A rail (1px ink line) runs across the top right; all 16 pieces hang from it and it **scrolls sideways** (no scrollbar, snap, faded edges). The piece on show hangs large, left of centre, from a long hook off the rail; its place on the rail shows an **empty wire hanger**, and the rail scrolls to keep it in view. The last word of the piece name sits behind in huge pale letters. A paper **swing tag** on a string (right) has number, name, price, colours, sizes, save, Add to bag and "Look closer". Previous / pause / next sit bottom-left.
- **Swap** (`swap(target)`, about 1.3 s): name and price roll out; the piece on show lifts away; a copy of the chosen piece flies off the rail in an arc to the centre, growing; at 350 ms the text changes and the tag swings; at 600 ms the old piece returns to the rail with a little swing; at 980 ms the copy hands over to the piece on the long hook, which sways and settles. Requests during a swap are queued (latest wins).
- Autoplay every 3.4 s (waits while hovering the rail or tag, while the tab is hidden, and for 6 s after any action). Arrow keys, swipe, buttons.
- Phones: department names, rail, the piece, then the tag as a card; controls sit above the tag.

### Men — "the night shift" conveyor (`conveyor-stage.tsx`)

- A dry-cleaner's conveyor in the dark: an oval track, garments hanging round it. **Depth is worked out by hand** (position, size, stacking order and dimming/blur per piece from its angle) rather than with browser 3D, because browser 3D sliced garments where their planes crossed. Each garment still turns in its own 3D space (`perspective-midrange` on the item, `rotateY` on its inner wrapper) and sways with the speed. **The dim and blur `filter` sits on the inner (turning) wrapper, never on the item**: the item is 0 wide and Safari clips a filter to its element's box, which drew the far pieces as thin strips.
- A critically damped spring moves the conveyor; drag to spin it (it coasts a little on release and stops on a piece), click a piece to bring it round, arrows and keys. Autoplay every 3.8 s. Info at the bottom: number, colour, name, price, "Look closer", sizes, colours, Add to bag, previous / pause / next.

### Children — "the mobile" (`mobile-stage.tsx`)

- A nursery mobile: a thin oval ring hangs from one thread and **turns slowly by itself**; the 17 pieces hang from it on threads of slightly different lengths. Throw it to spin faster (it slows back to its lazy turn), click a piece or use the arrows to bring one round (it springs there, rests, then drifts again). Same hand-worked depth as the conveyor. Line doodles (star, bird, cloud, sparkle, wave) drift; "SMALL" in huge pale letters. A paper card (bottom right) with colours, sizes 2Y to 8Y, save, Add to bag (flies to the bag), previous / next, "Look closer".

### Looks — "shop the look" (`/looks`, in the spine)

- Six outfits in `lib/looks.ts` (`looks`, `resolveLook`, `findLook`, `LOOK_DISCOUNT = 0.1`). Each item: piece `id`, optional `colour` index, `x`/`y` offset in cm from the top of the look, `layer` (higher = in front), optional `pin` ([across, down] fraction of the picture, when the default pin spot would be hidden). Looks: Shell and Silk, The Sculpture, Feathers at Dusk (women); The Weekday, The Faculty (men); Little Gardener (children). Shoes added for these: leather mary jane (women), tapered khaki, suede low-top, desert boot (men).
- `components/looks/outfit.tsx`: pieces stacked as layers (`translateZ(layer × 22px)`) inside a tilt wrapper that leans towards the pointer. When the look scrolls into view it **dresses itself**: the top layer drops in from above, the rest rise from below, one after another, with blur. Numbered pins (44px tap targets) sit in an overlay above every layer; hovering or focusing a pin lights its row in the list and the other way round. Slow `breathe` sway and a floor shadow.
- `components/looks/looks-view.tsx`: big outlined look number, name and note, the outfit, then a numbered list (thumbnail, name link to the product page, colour · price, a size select per piece), "Bought separately" struck through, "The whole look · 10% off" total, and **Add the whole look** (flies the outfit to the bag).

### First fitting — "the mirror that speaks" (`/fitting/[piece]`, branch `fitting-room`, Dec 2026)

Built for the HackTheFashion hackathon (must use the Clothsy AI try-on API). Not on `main` yet.

- `app/fitting/[piece]/page.tsx` → `components/piece/fitting-room.tsx`. Step in: choose a photo (scaled to 1600px and redrawn as a JPEG in the browser, which drops location data), read the paper fitting ticket, tick "18 or older" and the consent line, then "Try it on me". The glass: the picture stands in an arched mirror; a chalk line with a swing tag rests on one part at a time (neckline, shoulder and sleeve, body, hem); a vertical tab list moves it (up and down arrows); Play reads every note aloud with the browser's own voice. No add to bag here: the button goes back to the piece to choose a size.
- `app/api/fitting/route.ts`: `POST` makes one try-on (multipart: photo, piece, adult, consent) and answers with the picture; `GET ?piece=id` says whether a piece can be tried on, which is how the product page decides to show the "First fitting" button. Limits: 12 requests per 10 minutes, 2 live try-ons per visitor per day, and a site-wide daily cap (`FITTING_DAILY_CAP`, default 8).
- `lib/fitting/clothsy.ts`: the only file that calls Clothsy (`clothsy-ai` package, key in `CLOTHSY_API_KEY`, server only). Modes: **live** (key set), **practice** (no key, not production: the visitor's own photo is handed back and the page says so), **off** (no key in production: the page is a 404 and the button is hidden).
- `lib/fitting/pieces.ts`: `fittingPictures`, the pieces that have a try-on picture we may publish (files go in `assets/fitting/`). Empty for now. Children's pieces and shoes never enter the room.
- **Be honest about the photo.** Clothsy keeps the photo and the result for up to 90 days and may use them to improve its AI, so the live consent line says exactly that. Never write "not kept" for a live try-on.
- `lib/fitting/notes.ts`: **the reader.** A vision model on Groq (`GROQ_API_KEY`, server only; model in `FITTING_NOTES_MODEL`, default `qwen/qwen3.8-27b`) writes the four notes and says where each part sits, and checks the visitor's photo (one person, upright, head to hips) before a try-on is spent. The notes travel with the picture in the `X-Fitting-Notes` header. Chosen over Gemini's free tier (Dec 2026) because Google may review free-tier prompts and train on them. Rules for the notes, enforced in the prompt and again by a word check: describe where the cloth lands only. No comments on skin, hair, face or body shape, no measurements, no promise about size. Without the key the room still works: practice notes explain the room, and a live try-on gets plain stand-in notes. With the key and no Clothsy key, practice mode describes what the visitor is already wearing, and the consent line says an AI reads the photo.
- Six pieces have try-on pictures (four women's, two men's), made from the shop's own garment pictures.
- Still to do: a first real try-on (Clothsy's service would not start on 30 Dec 2026), a saved sample, README section.

### Department switch — "the stage re-dresses" (`components/stage/arrival.ts`)

- Clicking Women / Men / Children / Looks in the switch tags the navigation `dept-forward` (moving down the spine order) or `dept-back` (Link `transitionTypes`) and calls `markArrival()`.
- **View transition** (React `<ViewTransition>` round each stage's `<section>`, styles at the end of `globals.css`): the old stage slides out sideways in a blur (left going forward, right going back) while the page colours crossfade (700 ms), and the new stage fades in. Other links (product pages, Looks pins) do not animate: `default="none"`.
- **Arrival** (`playArrival`, Web Animations API, runs once the new stage has measured itself, only within 2 s of a switch click): the rail line draws across from the right; the conveyor's oval and the mobile's ring open out of a flat line; the mobile's thread drops; the pieces fall onto their hooks one after another with a slight overshoot. Elements opt in with `data-arrive="line|oval|thread|piece"`. Only `translate`, `scale`, `opacity` and `filter` are animated, so the stages' own frame-by-frame `transform` is untouched.
- Why not a true browser morph of rail → oval: each stage measures the screen before drawing its track, so the track is not in the DOM when the browser captures the new page. The arrival does that part instead, and works in every browser.
- Reduced motion: no slide, no arrival, a 200 ms crossfade. Firefox without view-transition types: normal navigation, the arrival still plays.

### Product page (`piece-view.tsx`)

1. **The piece turning in real 3D on its hanger** (`components/piece/hanger-3d.tsx`): leans towards the pointer, drag to turn it, an underdamped spring swings it back. **Pieces with a back picture turn all the way round** (front and back faces, each `backface-hidden`) and settle on whichever side is nearer; a "See the back / See the front" button turns them. Others turn up to 76°. A band of light crosses the cloth. Arrow keys push it. Name, story, price, colours, sizes, save, Add to bag (fly-to-bag).
2. **Look closer**: a dark room with a magnifying glass (2.6×) that follows the pointer (`components/piece/loupe.tsx`), plus the cloth, lining, hardware and care notes.
3. **Find your size**: the piece's chart from `chartFor` (shoes included); body measurements, with a note on how to measure. Clicking a row picks the size. On phones the table scrolls sideways inside its own box.
4. **Keep turning**: the rest of the department hangs edge-on (`-rotate-y-70`) in a sideways-scrolling row; each turns to face you on hover or focus and links to its page.

## 7. What to build next (in this order unless the owner says otherwise)

Each item is a "big change": state a 5-line plan and get a go-ahead first. Ask open design questions as options with a recommendation.

1. ~~Shop the look~~ — **done** (Nov 2026): a Looks page in the spine with six looks.
2. ~~Department switch that re-dresses the stage~~ — **done** (Nov 2026), see section 6.
3. ~~Receipt improvements~~ — **done** (Nov 2026): quantity steppers, prints up on phones.
4. ~~Saved items, store footer, share images~~ — **done** (Nov 2026). The repo is on GitHub and the README is written (with screenshots in `docs/screenshots/`; retake them if a stage changes). **Deployed** (27 Nov 2026) to https://kinfold-store.vercel.app; the address is in the README. Note: `scripts/check-env.mjs` matches AUTH only as a whole name part, because Vercel adds `NEXT_PUBLIC_VERCEL_GIT_COMMIT_AUTHOR_*` to every build.
5. ~~Edit the placeholder copy and prices~~ — **done** (Nov 2026): all 49 story lines approved; prices adjusted for women (6) and men (3); children's cloth, hardware and care notes rewritten. Size charts approved and live (27 Nov 2026).
6. **Before anything goes public:** ~~WebKit, tablet, axe and keyboard pass~~ — **done** (Nov 2026, see section 9). Still to do: a quick check on a real iPhone and with VoiceOver, and image licensing: the garment pictures come from the owner's own prompt sheets; confirm she has the right to publish them.

## 8. Mechanics worth borrowing from the reference prompts (ideas only)

| Idea | Where it is described |
|---|---|
| Depth line-up with a position table (apply to garments, not models) | `maison-vell-depth.md`, `night-26-runway.md` |
| Spring-driven ring, drag and fling, grid morph | `nowhere-circle-lookbook.md`, `bunto-ring.md` |
| Receipt bundle logic, size pickers, "whole fit" pricing | `nowhere-circle-lookbook.md`, `try-the-look-runway.md` (ignore all Nike content) |
| Pull-out hover on a rail, product tabs | `hina-little-wardrobe.md` |
| Top-to-bottom clip wipe with a scan line (could reveal a colour change) | `vell-character-studio.md` (ignore the character) |
| Stencil-cut display type, strip reveals | `ovra-every-workout.md` |

## 9. Running and checking

- `pnpm install`, then `pnpm dev` (needs `NEXT_PUBLIC_SITE_URL`, see `.env.example`).
- Before saying anything is done: `pnpm lint`, `pnpm typecheck`, `pnpm build`, then look at every page in a browser at 1440×900 and 390×844: no console errors, no sideways scroll.
- **Audit, Nov 2026** (scripts were in the session's scratch folder, not the repo):
  - WebKit (Safari's engine, via Playwright) at 1440×900, 820×1180 and 390×844 on every page: no errors, no sideways scroll; screenshots checked by eye. Fixed: the Men conveyor's far pieces drawing as thin strips (see Men), and stage pieces drawing over the open bag (each stage `<section>` is now `isolate`, so the pieces' z-index up to 1000 stays inside the stage).
  - axe (WCAG checker) on every page at desktop and phone, plus the open receipt: clean apart from the huge pale piece name behind the Women stage, which is decoration (exempt from contrast rules).
  - Keyboard: tabbed through every page; logical order, a visible focus ring on every stop. Fixed: the spine's department links were 16px wide; they are now at least 44px (`min-w-11` in the vertical switch).
  - Testing in WebKit locally: run `next dev` (production `next start` sends HSTS, which WebKit applies to localhost and then fails on https). The Next dev badge sits over the bag button bottom-left; click the bag by script.
- **Responsive pass, 27 Nov 2026** (every page at 320×568, 375×667, 390×844, 768×1024, 820×1180, 1024×768, 1280×800, 1440×900, 1920×1080; a script flags text overflow, overlapping controls and sideways scroll, then screenshots checked by eye). Rules that came out of it:
  - The stages decide phone vs wide layout with `window.matchMedia("(width < 48rem)")`, the same as Tailwind's `md`, **never the stage's own width** (the stage is 72px narrower than the screen once the spine shows, which made iPad Mini mix the two layouts).
  - Women stage: `measure()` reads the swing tag's real box. On phones the piece fills the space between its hook and the controls above the tag; when the screen is too short for a 220px piece the stage grows (`minHeight`) and the page scrolls, rather than hiding the piece. On wide screens the piece either stays in the lane left of the tag or ends above it, whichever is bigger.
  - Men stage: `measure()` reads the info bar's top and sizes the garments to end above it; the info bar goes side by side only from `lg`.
  - Product page, Looks: three columns only from `lg` (4/4/4), the original 3/6/3 and 3/5/4 from `xl`; tablets get the stacked phone layout. "Look closer" and the fit table: two columns from `lg`.
  - Big titles (Looks, Saved): `text-5xl sm:text-7xl md:text-8xl lg:text-9xl`.
- **Still not tested:** a real iPhone/iPad Safari (only the WebKit engine), and a real screen reader (VoiceOver or NVDA); names and roles were checked by axe only.
