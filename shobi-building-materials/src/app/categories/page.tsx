
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";

import { getCategories } from "@/lib/data";
import type { Category } from "@/lib/types";

export const metadata: Metadata = {
  title: "All Building Materials Categories",
  description:
    "Explore all building materials categories available from Shobi Building Materials in Gombe, Nigeria.",

  openGraph: {
    title: "All Categories | Shobi Building Materials",
    description:
      "Explore our complete range of building materials and supplies.",
    type: "website",
  },
};

export const dynamic = "force-dynamic";

export default async function CategoriesPage() {
  let categories: Category[] = [];
  let loadFailed = false;

  try {
    categories = await getCategories();
  } catch (error) {
    console.error("Could not load categories:", error);
    loadFailed = true;
  }

  return (
    <main className="page container">

      <div className="category-breadcrumbs">
        <Link href="/">Home</Link>
        <span>/</span>
        <span>All Categories</span>
      </div>

      <section className="category-directory-heading">
        <span className="eyebrow">EXPLORE SHOBI</span>

        <h1>All Product Categories</h1>

        <p className="lead">
          Discover our range of building materials and construction
          supplies. Browse a category to explore its available products.
        </p>

        <span className="category-product-count">
          {categories.length} product categories
        </span>
      </section>

      {loadFailed ? (
        <div className="empty-state">
          We couldn't load the categories. Please refresh the page.
        </div>
      ) : categories.length > 0 ? (

        <section className="category-directory-grid">

          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/categories/${category.slug}`}
              className="category-photo-card"
            >
              <div className="category-photo">

                {category.image_url ? (
                  <img
                    src={category.image_url}
                    alt={category.name}
                  />
                ) : (
                  <div className="category-photo-placeholder">
                    <span>SHOBI</span>
                    <small>PHOTOGRAPH COMING SOON</small>
                  </div>
                )}

                <div className="category-photo-overlay">
                  <span>EXPLORE CATEGORY</span>
                </div>

              </div>

              <div className="category-photo-title">
                <div>
                  <h3>{category.name}</h3>
                  {category.description && (
                    <p>{category.description}</p>
                  )}
                </div>

                <ArrowRight size={18} />
              </div>

            </Link>
          ))}

        </section>

      ) : (
        <div className="empty-state">
          No categories are currently available.
        </div>
      )}

      <div className="category-back-link">
        <Link href="/" className="text-link">
          ← Back to homepage
        </Link>
      </div>

    </main>
  );
}
