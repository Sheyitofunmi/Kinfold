import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/metadata";
import { pieces } from "@/lib/catalog";
import { pieceHref } from "@/lib/piece-page";
import { publicRoutes } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [...publicRoutes, ...pieces.map(pieceHref)];
  return routes.map((route) => ({
    url: absoluteUrl(route),
    changeFrequency: "monthly",
    priority: route === "/" ? 1 : 0.7,
  }));
}
