import type { MetadataRoute } from "next";
import { getCategories, getProducts } from "@/lib/db";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://markizatd.ru";
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, priority: 1.0 },
    { url: `${baseUrl}/catalog`, lastModified: now, priority: 0.9 },
    { url: `${baseUrl}/projects`, lastModified: now, priority: 0.8 },
    { url: `${baseUrl}/montazh`, lastModified: now, priority: 0.7 },
    { url: `${baseUrl}/about`, lastModified: now, priority: 0.7 },
    { url: `${baseUrl}/contacts`, lastModified: now, priority: 0.8 },
  ];

  const categories = getCategories(true).map((cat) => ({
    url: `${baseUrl}/catalog/${cat.slug}`,
    lastModified: now,
    priority: 0.85,
  }));

  const products = getProducts({ onlyActive: true }).map((p) => ({
    url: `${baseUrl}/catalog/${p.category_slug}/${p.slug}`,
    lastModified: now,
    priority: 0.8,
  }));

  return [...staticRoutes, ...categories, ...products];
}
