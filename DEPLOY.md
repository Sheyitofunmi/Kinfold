# Deploy to Vercel

## Before you deploy

Run these locally. All three must pass.

```bash
pnpm install
pnpm check   # environment variables, lint, type check
pnpm build
```

## Environment variables

Set these in Vercel under Project Settings > Environment Variables. `.env.example` lists the same names with notes.

- [ ] `NEXT_PUBLIC_SITE_URL` (required): your live address, such as `https://example.com`. Use `https`, with no path.
- [ ] `APP_SECRET` (required): at least 32 random characters. Make one with `openssl rand -base64 32`. Use a different value for Preview and Production.
- [ ] `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (required on Vercel): the shared store for the contact form rate limit. Create a free Redis database at Upstash and copy its REST URL and token.
- [ ] `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` (optional, recommended): Cloudflare Turnstile keys for the contact form CAPTCHA.
- [ ] `SHOW_INTERNAL_PAGES=1` (optional): set it for the Preview environment only, to see `/components-preview`.
- [ ] `TRUSTED_IP_HEADER`: not needed on Vercel. On another host, the header your proxy sets with the visitor's IP, or `none`.

Rules:

- Never commit a `.env` file with real values.
- A name that starts with `NEXT_PUBLIC_` is sent to the browser. Never put a secret behind it.
- Added a variable? Add it to this list, to `.env.example` and to `scripts/check-env.mjs`.
- On a host other than Vercel, set `CHECK_ENV_STRICT=1` in the build so a missing variable fails the build.

## Steps

1. Push the project to GitHub.
2. In Vercel, choose Add New > Project and import the repository.
3. Leave the framework and build settings alone. `vercel.json` sets the build command.
4. Add the environment variables from the list above.
5. Click Deploy.
6. Add your domain under Project Settings > Domains, then make sure `NEXT_PUBLIC_SITE_URL` matches it and redeploy.

## What the build checks

Every Vercel build runs `pnpm check && pnpm build`:

1. Environment variables: a production build fails if a required one is missing or wrong. Preview builds only warn. Values are never printed.
2. Lint.
3. Type check.
4. Build.

If any step fails, the deploy stops and the last good version stays live.

## After you deploy

- [ ] The home page and `/contact` load.
- [ ] A made-up address shows the 404 page.
- [ ] `/robots.txt` and `/sitemap.xml` show your real domain, not `localhost`.
- [ ] The contact form shows errors when sent empty and a thank-you when valid.
- [ ] The response headers include `Content-Security-Policy` (browser dev tools > Network).

## Known limits

- The contact form does not send anything yet. Wire up `lib/send-message.ts` first.
- Without the Turnstile keys, the contact form relies on a honeypot, a signed form token and rate limits.
- Every page is rendered per request, because the Content Security Policy uses a fresh nonce each time (`proxy.ts`). Pages are not cached at the edge.
- `/components-preview` and `/api/example` return 404 unless you run `pnpm dev` or set `SHOW_INTERNAL_PAGES=1`. Delete them when you no longer need them.
- Install with a frozen lockfile in any other CI: `pnpm install --frozen-lockfile`. Vercel does this by default.
