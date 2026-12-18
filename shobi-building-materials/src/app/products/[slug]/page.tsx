
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { cache } from "react";

import { supabase } from "@/lib/supabase";
import { site } from "@/lib/site";
import ProductImageGallery from "@/components/ProductImageGallery";
import ProductShare from "@/components/ProductShare";

// Retrieve a published product from the website database.
const getProduct = cache(async (slug: string) => {
  const db = supabase();

  if (!db) return null;

  const { data, error } = await db
    .from("products")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .single();

  if (error) return null;

  return data;
});

// Generate social sharing metadata for each product.
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    return {
      title: "Product not found",
    };
  }

  const description =
    product.description ||
    `Explore ${product.name} from Shobi Building Materials in Gombe, Nigeria.`;

  const mainImage =
    product.image_url ||
    product.images?.[0] ||
    null;

  const productUrl = `/products/${product.slug}`;

  return {
    title: `${product.name} in Gombe`,
    description: description.slice(0, 200),

    alternates: {
      canonical: productUrl,
    },

    openGraph: {
      type: "website",
      title: `${product.name} in Gombe | Shobi Building Materials`,
      description: description.slice(0, 200),
      url: productUrl,
      siteName: site.name,
      locale: "en_NG",
      images: mainImage
        ? [
            {
              url: mainImage,
              width: 1200,
              height: 630,
              alt: product.name,
            },
          ]
        : [],
    },

    twitter: {
      card: "summary_large_image",
      title: `${product.name} | Shobi Building Materials`,
      description: description.slice(0, 200),
      images: mainImage ? [mainImage] : [],
    },
  };
}

export const dynamic = "force-dynamic";

// Display the actual product page.
export default async function ProductDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (!supabase()) {
    return (
      <main className="page container">
        <h1>Product catalogue is being prepared</h1>
        <p>Connect the website database to publish product details.</p>
        <Link href="/products">Back to products</Link>
      </main>
    );
  }

  const product = await getProduct(slug);

  if (!product) notFound();

  const images: string[] =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : product.image_url
        ? [product.image_url]
        : [];

  const message = encodeURIComponent(
    `Hello Shobi Building Materials, I am interested in ${product.name}. Please share more information.`
  );

  const whatsappUrl = site.phone
    ? `https://wa.me/${site.phone.replace(/\D/g, "")}?text=${message}`
    : "/contact";

  return (
    <main className="page container">

      <Link href="/products" className="back-link">
        ← Back to products
      </Link>

      <div className="detail-grid">

        <ProductImageGallery
          images={images}
          name={product.name}
        />

        <div className="detail-content">

          <span className="eyebrow">SHOBI PRODUCT</span>

          <h1>{product.name}</h1>

          <p className="lead">
            {product.description}
          </p>

          <p>
            Contact us for product specifications,
            availability and a quotation.
          </p>

          <a
            className="button"
            href={whatsappUrl}
            target={site.phone ? "_blank" : undefined}
            rel="noreferrer"
          >
            Enquire about this product
          </a>

          <ProductShare
            name={product.name}
            description={product.description}
          />

        </div>
      </div>
    </main>
  );
}
