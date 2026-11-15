import type { Metadata } from "next";
import { Anybody, Fraunces, Geist, Geist_Mono } from "next/font/google";
import { connection } from "next/server";

import { DepartmentTheme } from "@/components/department-theme";
import { Footer } from "@/components/footer";
import { SiteHeader } from "@/components/site-header";
import { siteConfig } from "@/lib/site";

import "./globals.css";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// The width axis gives the very wide cut used for the wordmark and labels.
const anybody = Anybody({
  variable: "--font-anybody",
  subsets: ["latin"],
  axes: ["wdth"],
});

// Soft italic serif for product names.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Render per request, so each response gets the fresh script nonce from proxy.ts.
  await connection();

  return (
    <html
      lang={siteConfig.locale}
      suppressHydrationWarning
      className={`${geist.variable} ${geistMono.variable} ${anybody.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Skip to content
        </a>
        <DepartmentTheme>
          <SiteHeader />
          {/* The spine sits over the left edge on wide screens. The padding is on this wrapper, not on body:
              an open dialog rewrites body padding and would shift the page. */}
          <div className="flex flex-1 flex-col md:pl-spine">
            <main id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">
              {children}
            </main>
            <Footer />
          </div>
        </DepartmentTheme>
      </body>
    </html>
  );
}
