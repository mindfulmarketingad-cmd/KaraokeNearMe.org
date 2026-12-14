import type { MetadataRoute } from "next";
import { findableCities, findPages, listings, services, stateFindPages } from "@/lib/listings";
import { posts } from "@/lib/blog";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: Array<{
    path: string;
    priority: number;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  }> = [
    { path: "/", priority: 1.0, changeFrequency: "weekly" },
    { path: "/states/", priority: 0.9, changeFrequency: "weekly" },
    { path: "/services/", priority: 0.8, changeFrequency: "monthly" },
    { path: "/karaoke-finder/", priority: 0.9, changeFrequency: "monthly" },
    { path: "/find/", priority: 0.8, changeFrequency: "weekly" },
    { path: "/blog/", priority: 0.5, changeFrequency: "weekly" },
    { path: "/partners/", priority: 0.9, changeFrequency: "weekly" },
    { path: "/about/", priority: 0.5, changeFrequency: "yearly" },
    { path: "/contact/", priority: 0.4, changeFrequency: "yearly" },
    { path: "/privacy-policy/", priority: 0.3, changeFrequency: "yearly" },
    { path: "/terms-of-service/", priority: 0.3, changeFrequency: "yearly" },
    { path: "/cookie-policy/", priority: 0.3, changeFrequency: "yearly" },
    { path: "/disclaimer/", priority: 0.3, changeFrequency: "yearly" },
  ];

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((r) => ({
    url: `${site.url}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));

  // Canonical state pages are /find/karaoke-{state}/. /states/{state}/ redirects there.
  const stateEntries: MetadataRoute.Sitemap = stateFindPages().map((s) => ({
    url: `${site.url}/find/${s.findSlug}/`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const cityEntries: MetadataRoute.Sitemap = findableCities().map((c) => ({
    url: `${site.url}/${c.stateSlug}/${c.citySlug}/`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const listingEntries: MetadataRoute.Sitemap = listings.map((l) => ({
    url: `${site.url}/partners/${l.slug}/`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const serviceEntries: MetadataRoute.Sitemap = services.map((s) => ({
    url: `${site.url}/services/${s.slug}/`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  const findEntries: MetadataRoute.Sitemap = findPages().map((c) => ({
    url: `${site.url}/find/${c.findSlug}/`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const blogEntries: MetadataRoute.Sitemap = posts.map((p) => ({
    url: `${site.url}/blog/${p.slug}/`,
    lastModified: new Date(p.dateModified),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [
    ...staticEntries,
    ...stateEntries,
    ...cityEntries,
    ...listingEntries,
    ...serviceEntries,
    ...findEntries,
    ...blogEntries,
  ];
}
