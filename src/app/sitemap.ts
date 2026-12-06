import type { MetadataRoute } from "next";
import { hrefFor, loadAll } from "@/lib/content";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = ["/", "/work", "/notes", "/playground", "/about", "/contact"];
  // Drafts are excluded in production by loadAll, so only published pieces are listed.
  const pieces = loadAll(undefined, { includeDrafts: false });
  return [
    ...staticRoutes.map((path) => ({ url: `${siteUrl}${path}` })),
    ...pieces.map((p) => ({ url: `${siteUrl}${hrefFor(p)}`, lastModified: p.date })),
  ];
}
