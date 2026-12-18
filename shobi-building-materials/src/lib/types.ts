export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  featured: boolean;
};
export type Product = {
  id: string; name: string; slug: string; description: string; category_id: string | null;
  image_url: string | null; images: string[]; specifications: Record<string,string>;
  published: boolean; featured: boolean; created_at?: string;
};
export type GalleryImage = {
  id: string; image_url: string; caption: string | null; sort_order: number; active: boolean;
};

export type WhatsAppContact = {
  id: string;
  label: string;
  phone_number: string;
  purpose: "general" | "product" | "bulk" | "all";
  is_primary: boolean;
  active: boolean;
  sort_order: number;
  created_at?: string;
};
