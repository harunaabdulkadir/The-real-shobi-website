
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { cache } from "react";

import { supabase } from "@/lib/supabase";
import ProductCard from "@/components/ProductCard";
import CategoryShare from "@/components/CategoryShare";

const getCategory = cache(async (slug: string) => {
  const db = supabase();
  if (!db) return null;

  const { data, error } = await db
    .from("categories")
    .select("*")
    .eq("slug", slug)
    .single();

  if (error) return null;

  return data;
});

const getCategoryProducts = cache(async (categoryId: string) => {
  const db = supabase();
  if (!db) return [];

  const { data, error } = await db
    .from("products")
    .select("*")
    .eq("category_id", categoryId)
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Category products error:", error);
    return [];
  }

  return data || [];
});

// Generate unique social-sharing metadata for each category.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategory(slug);

  if (!category) {
    return { title: "Category not found" };
  }

  const products = await getCategoryProducts(category.id);

  const description =
    category.description ||
    `Explore ${category.name} from Shobi Building Materials in Gombe, Nigeria.`;

  const image =
    category.image_url ||
    products[0]?.image_url ||
    products[0]?.images?.[0];

  const categoryUrl = `/categories/${category.slug}`;

  return {
    title: `${category.name} in Gombe`,
    description: description.slice(0, 200),

    alternates: {
      canonical: categoryUrl,
    },

    openGraph: {
      type: "website",
      title: `${category.name} in Gombe | Shobi Building Materials`,
      description: description.slice(0, 200),
      url: categoryUrl,
      siteName: "Shobi Building Materials",
      locale: "en_NG",
      images: image
        ? [{
            url: image,
            alt: category.name,
          }]
        : [],
    },

    twitter: {
      card: "summary_large_image",
      title: `${category.name} | Shobi Building Materials`,
      description: description.slice(0, 200),
      images: image ? [image] : [],
    },
  };
}

export const dynamic = "force-dynamic";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const category = await getCategory(slug);

  if (!category) notFound();

  const products = await getCategoryProducts(category.id);

  const description =
    category.description ||
    `Explore our ${category.name} collection at Shobi Building Materials.`;

  return (
    <main className="page container">

      <div className="category-breadcrumbs">
        <Link href="/">Home</Link>
        <span> / </span>
        <Link href="/products">Products</Link>
        <span> / </span>
        <span>{category.name}</span>
      </div>


<section className="category-hero">

  <div className="category-hero-content">

    <span className="eyebrow">EXPLORE OUR CATEGORIES</span>

    <h1>{category.name}</h1>

    <p className="lead">{description}</p>

    <CategoryShare
      name={category.name}
      description={description}
    />

  </div>

  <div className="category-hero-image">

    {category.image_url ? (
      <img
        src={category.image_url}
        alt={`${category.name} at Shobi Building Materials`}
      />
    ) : (
      <div className="category-photo-placeholder">
        <span>SHOBI</span>
        <small>PHOTOGRAPH COMING SOON</small>
      </div>
    )}

  </div>

</section>


      <section className="category-products-section">

        <div className="section-heading">
          <div>
            <span className="eyebrow">SHOBI PRODUCT COLLECTION</span>
            <h2>Products in this category</h2>
          </div>

          <span className="category-product-count">
            {products.length} products
          </span>
        </div>

        {products.length > 0 ? (
          <div className="product-grid">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            No published products in this category yet.
            Please check back soon.
          </div>
        )}

      </section>

      <div className="category-back-link">
        <Link href="/products" className="text-link">
          ← Browse all products
        </Link>
      </div>

    </main>
  );
}
