
import { site } from "@/lib/site";

export default function StructuredData() {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://example.com"
  ).replace(/\/+$/, "");

  const businessData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: site.name,
    description:
      "Supplier of timber and building materials in Gombe, Gombe State, Nigeria.",
    url: siteUrl,
    slogan: site.tagline,
    areaServed: {
      "@type": "City",
      name: "Gombe",
      containedInPlace: {
        "@type": "State",
        name: "Gombe State",
        containedInPlace: {
          "@type": "Country",
          name: "Nigeria",
        },
      },
    },
  };

  const jsonLd = JSON.stringify(businessData).replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLd }}
    />
  );
}
