import type { Metadata } from "next";
// @ts-ignore - Next.js handles global CSS imports through its bundler.
import "./globals.css";
import { site } from "@/lib/site";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import StructuredData from "@/components/StructuredData";


export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"
  ),

  title: {
    default: "Shobi Building Materials",
    template: "%s | Shobi Building Materials",
  },

  description:
    "Explore quality timber, roofing materials, plumbing supplies, paints and other building materials from Shobi Building Materials in Gombe, Nigeria.",

  applicationName: "Shobi Building Materials",

  openGraph: {
    title: "Shobi Building Materials",
    description:
      "Quality Products. Reliable Service. Explore our building materials and supplies in Gombe, Nigeria.",
    siteName: "Shobi Building Materials",
    locale: "en_NG",
    type: "website",
    url: "/",
  },

  twitter: {
    card: "summary_large_image",
    title: "Shobi Building Materials",
    description:
      "Quality Products. Reliable Service. Building materials and supplies in Gombe, Nigeria.",
  },

  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
  <html lang="en">
    <body>
      <StructuredData />
      <Header />
      {children}
      <Footer />
    </body>
  </html>
);
}
