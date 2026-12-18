import type { MetadataRoute } from "next";
import { supabase } from "@/lib/supabase";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ).replace(/\/+$/, "");

  const now = new Date();

  const pages: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: now, priority: 1 },
    { url: `${baseUrl}/products`, lastModified: now, priority: 0.9 },
    { url: `${baseUrl}/categories`, lastModified: now, priority: 0.9 },
    { url: `${baseUrl}/gallery`, lastModified: now, priority: 0.7 },
    { url: `${baseUrl}/about`, lastModified: now, priority: 0.7 },
    { url: `${baseUrl}/bulk-supply`, lastModified: now, priority: 0.8 },
    { url: `${baseUrl}/contact`, lastModified: now, priority: 0.7 },
  ];

  const db = supabase();

  if (!db) return pages;

  const [productsResult, categoriesResult] = await Promise.all([
    db.from("products").select("slug, created_at").eq("published", true),
    db.from("categories").select("slug"),
  ]);

  const productPages: MetadataRoute.Sitemap = (productsResult.data || []).map(
    (product) => ({
      url: `${baseUrl}/products/${product.slug}`,
      lastModified: product.created_at
        ? new Date(product.created_at)
        : now,
      priority: 0.8,
    })
  );

  const categoryPages: MetadataRoute.Sitemap = (categoriesResult.data || []).map(
    (category) => ({
      url: `${baseUrl}/categories/${category.slug}`,
      lastModified: now,
      priority: 0.8,
    })
  );

  return [...pages, ...categoryPages, ...productPages];
}