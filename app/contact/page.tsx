import { headers } from "next/headers";

import { ContactForm } from "@/components/contact-form";
import { createFormToken } from "@/lib/form-token";
import { createMetadata } from "@/lib/metadata";
import { turnstileSiteKey } from "@/lib/turnstile";

export const metadata = createMetadata({
  title: "Contact",
  description: "Send us a message.",
  path: "/contact",
});

export default async function ContactPage() {
  const formToken = await createFormToken();
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <div className="mx-auto w-full max-w-page px-gutter py-section">
      <div className="max-w-xl">
        <h1 className="text-4xl font-semibold sm:text-5xl">Contact</h1>
        <p className="mt-5 text-lg text-muted-foreground">Send a message and we will reply by email.</p>
        <div className="mt-10">
          <ContactForm formToken={formToken} turnstileSiteKey={turnstileSiteKey()} nonce={nonce} />
        </div>
      </div>
    </div>
  );
}
