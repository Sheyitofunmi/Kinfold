# KINFOLD

A concept clothing store for women, men and children, where every department is a different physical stage: a fitting-room rail, a dry cleaner's conveyor in the dark, and a nursery mobile that turns on its own.

There are no models. The garments hang, swing, turn and fall onto their hooks, and the whole site is built around that.

![Women: the fitting room](docs/screenshots/women.webp)

**Live: [kinfold-store.vercel.app](https://kinfold-store.vercel.app)**

> A concept and portfolio piece. Nothing is charged and nothing ships.

---

## The three stages

| Women: the fitting room | Men: the night shift | Children: the mobile |
|---|---|---|
| ![Women](docs/screenshots/women.webp) | ![Men](docs/screenshots/men.webp) | ![Children](docs/screenshots/children.webp) |
| Sixteen pieces on a sideways-scrolling rail. Pick one and it flies off the rail in an arc onto a long hook, while the swing tag turns over to the new name and price. | A conveyor runs round an oval track. Drag to spin it: it coasts, then settles on a piece. The far garments dim and blur with depth. | Seventeen pieces on threads hang from a ring that drifts round by itself. Throw it to spin it faster; it slows back to a lazy turn. |

Switching department doesn't just load a page. The old stage slides away in a blur and the colours fade to night (for Men) or back to sage. Then the new stage builds itself: the rail draws across, the oval and the ring open out of a flat line, and the garments drop onto their hooks one after another.

## More of the store

| Product page | Looks | The bag |
|---|---|---|
| ![Product page](docs/screenshots/product.webp) | ![Looks](docs/screenshots/looks.webp) | ![Receipt](docs/screenshots/receipt.webp) |
| The piece turns in real 3D on its hanger. Drag it round to see the back, look closer with a magnifying glass, and pick your size from the measurement table. | Six whole outfits. Each one dresses itself as it scrolls into view, with numbered pins for every piece and one button to add the whole look, 10% off. | The bag is a printed receipt that feeds out in stepped jerks, with a torn edge, quantity steppers, the whole-look saving and a barcode. |

| Saved | On a phone |
|---|---|
| ![Saved](docs/screenshots/saved.webp) | ![Phone](docs/screenshots/phone.webp) |
| Hearted pieces wait on a rail of their own, each with a paper tag. | Every stage works at 375px. On phones the receipt feeds up from the bottom of the screen, like paper from a till. |

## How it is built

- **Next.js 16** (App Router), **React 19**, **TypeScript** in strict mode, **Tailwind CSS v4**, **shadcn/ui** (Radix) for the dialog and form parts. No animation or 3D library: every effect is written by hand.
- **Depth by hand.** The conveyor and the mobile work out each garment's position, size, stacking order, dimming and blur from its angle on the track, instead of using browser 3D, because 3D planes slice through each other when garments cross. Each garment still turns in its own 3D space.
- **Physical motion.** Springs (critically damped for the conveyor, underdamped for a garment swinging back on its hanger), drag with release speed, coasting, and a gentle sway that follows the speed.
- **View Transitions** carry the old stage out when you switch department; the **Web Animations API** builds the new one.
- **Colourways.** Every real colour has its own picture. Mid-tone pieces also get three extra colours tinted in the browser.
- **The bag** and the saved list are kept in the browser's local storage and checked when they load, so a damaged or old saved bag can't break the page.
- **Share images.** Every department and every piece gets its own link-preview card, drawn with `next/og` while the site builds.
- **Security** carried over from my [Next.js starter](https://github.com/Sheyitofunmi/nextjs-starter): a Content Security Policy with a fresh nonce on every request, security headers, and a contact form that is checked on the server, rate-limited and protected against bots.

### Accessibility

- Every stage works with the keyboard: arrow keys move the rail, conveyor and mobile; every control has a visible focus ring and a tap target of at least 44px.
- Screen readers get proper names for every control, and the bag reads out quantity changes.
- With "reduce motion" turned on, autoplay, swings and transitions are switched off or replaced by a short fade.
- Checked with axe on every page at desktop and phone size, and in WebKit (Safari's engine) at desktop, tablet and phone size.

## Run it locally

You need Node.js 22 or newer and pnpm 10.

```bash
pnpm install
cp .env.example .env.local   # set NEXT_PUBLIC_SITE_URL=http://localhost:3000
pnpm dev
```

Then open http://localhost:3000.

| Command | What it does |
|---|---|
| `pnpm dev` | Runs the site with live reload. |
| `pnpm check` | Checks the environment variables, then runs lint and the type check. |
| `pnpm build` | Builds for production. |
| `pnpm start` | Runs the production build. |

## Where things are

```
app/                      Pages: / (Women), /men, /children, /looks, /saved, product pages
components/stage/         The three stages and the department-switch arrival
components/piece/         Product page: 3D hanger, magnifying glass, size table
components/looks/         The outfits that dress themselves
components/bag/           The receipt
components/garment/       Draws any garment on its hanger at true relative length
lib/catalog.ts            Every piece: name, price, story, cloth notes, colours, pictures
lib/looks.ts              The six outfits
lib/bag.ts                Bag and saved list
lib/share-image.tsx       Link-preview cards
public/garments/          The garment pictures (transparent WebP)
docs/                     Tools, screenshots and the original reference prompts
```

`CLAUDE.md` holds the full project brief: every design decision, the design system and how each part works.

## Deploy

The project is set up for Vercel. Import the repo, then add these environment variables:

| Variable | What it is |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | The site's address, with no slash at the end. |
| `APP_SECRET` | A random string of at least 32 characters (`openssl rand -base64 32`). |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | From a free Upstash Redis database; the contact form's rate limit needs them. |

`DEPLOY.md` has the full checklist.

## Credits

- Fonts: [Anybody](https://fonts.google.com/specimen/Anybody), [Fraunces](https://fonts.google.com/specimen/Fraunces), [Geist and Geist Mono](https://vercel.com/font), all under the SIL Open Font Licence.
- Icons: [Lucide](https://lucide.dev).
- Garment pictures: cut out from design reference sheets for this concept. KINFOLD is not a real shop, and no other brand is shown.

## Author

Designed and built by **Seyi Ajewole**, frontend developer.
[Portfolio](https://seyidev.com) · [LinkedIn](https://www.linkedin.com/in/ajewole-seyi/) · [GitHub](https://github.com/Sheyitofunmi)
