// Checks environment variables before a build. It prints names only, never values.
// Strict mode fails the build on a problem. It is on for Vercel production builds,
// and anywhere you set CHECK_ENV_STRICT=1 (do that on other hosts). Otherwise it only warns.

const strict = process.env.VERCEL_ENV === "production" || process.env.CHECK_ENV_STRICT === "1";
const onVercel = Boolean(process.env.VERCEL);
const problems = [];
const notes = [];

const value = (name) => process.env[name]?.trim() ?? "";
const isSet = (name) => value(name) !== "";

// 1. Site address.
const siteUrl = value("NEXT_PUBLIC_SITE_URL");
if (!siteUrl) {
  problems.push("NEXT_PUBLIC_SITE_URL is not set. Use your live address, for example https://example.com");
} else if (!/^https:\/\/[^\s/]+\/?$/.test(siteUrl)) {
  problems.push("NEXT_PUBLIC_SITE_URL looks wrong. Use https and no path, for example https://example.com");
}

// 2. Signing secret for form tokens and rate-limit keys.
if (!isSet("APP_SECRET")) {
  problems.push("APP_SECRET is not set. Make one with: openssl rand -base64 32");
} else if (value("APP_SECRET").length < 32) {
  problems.push("APP_SECRET is too short. Use at least 32 characters: openssl rand -base64 32");
}

// 3. Shared rate-limit store. Required on Vercel, where each server instance would count on its own.
const upstash = ["UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN"];
const upstashSet = upstash.filter(isSet);
if (upstashSet.length === 1) {
  problems.push(`Set both ${upstash.join(" and ")}, or neither. Only ${upstashSet[0]} is set.`);
} else if (upstashSet.length === 2 && !value("UPSTASH_REDIS_REST_URL").startsWith("https://")) {
  problems.push("UPSTASH_REDIS_REST_URL must start with https://");
} else if (upstashSet.length === 0) {
  if (onVercel) problems.push(`${upstash.join(" and ")} are required on Vercel, so the rate limit is shared.`);
  else notes.push("No shared rate-limit store. Fine on one server, loose on several.");
}

// 4. Visitor IP. Off Vercel, say which header your proxy sets, or "none".
if (!onVercel && !isSet("TRUSTED_IP_HEADER")) {
  problems.push('TRUSTED_IP_HEADER is not set. Name the header your proxy sets, or use "none" if there is no proxy.');
}

// 5. CAPTCHA: both keys or neither.
const turnstile = ["TURNSTILE_SITE_KEY", "TURNSTILE_SECRET_KEY"];
const turnstileSet = turnstile.filter(isSet);
if (turnstileSet.length === 1) {
  problems.push(`Set both ${turnstile.join(" and ")}, or neither. Only ${turnstileSet[0]} is set.`);
} else if (turnstileSet.length === 0) {
  notes.push("No CAPTCHA. The contact form relies on the honeypot, form token and rate limits.");
}

// 6. Anything starting with NEXT_PUBLIC_ is sent to the browser. Secrets must never use it.
// This is a safety net that goes by name and by well-known key formats. Still review each one by hand.
// AUTH only as a whole part of the name (AUTH_..., ..._AUTH), so Vercel's own public
// NEXT_PUBLIC_VERCEL_GIT_COMMIT_AUTHOR_* variables do not trip it.
const secretName = /(SECRET|TOKEN|PASSWORD|PASSWD|PRIVATE|CREDENTIAL|API_?KEY|_SK(_|$)|(^|_)AUTH(_|$)|SIGNING)/;
const secretValue = /^(sk_(live|test)_|rk_(live|test)_|ghp_|github_pat_|xox[abp]-|AKIA|-----BEGIN)/;
for (const [name, raw] of Object.entries(process.env)) {
  if (!name.startsWith("NEXT_PUBLIC_")) continue;
  if (secretName.test(name) || secretValue.test(raw ?? "")) {
    problems.push(`${name} looks like a secret, but NEXT_PUBLIC_ variables are public. Rename it.`);
  }
}

const list = (items) => items.map((item) => `  - ${item}`).join("\n");
if (notes.length > 0) console.log(`Environment notes:\n${list(notes)}`);

if (problems.length === 0) {
  console.log("Environment check passed.");
} else {
  console.error(`${strict ? "Environment check failed" : "Environment check warnings"}:\n${list(problems)}`);
  if (strict) process.exit(1);
}
