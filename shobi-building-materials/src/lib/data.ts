import { supabase } from "./supabase";
import type { Category, Product, GalleryImage } from "./types";

export async function getCategories(): Promise<Category[]> {
  const db = supabase(); if (!db) return [];
  const { data, error } = await db.from("categories").select("*").order("sort_order");
  if (error) throw error; return data || [];
}
export async function getProducts(includeUnpublished = false): Promise<Product[]> {
  const db = supabase(); if (!db) return [];
  let query = db.from("products").select("*").order("created_at", { ascending: false });
  if (!includeUnpublished) query = query.eq("published", true);
  const { data, error } = await query; if (error) throw error; return data || [];
}
export async function getGallery(): Promise<GalleryImage[]> {
  const db = supabase(); if (!db) return [];
  const { data, error } = await db.from("gallery").select("*").eq("active", true).order("sort_order");
  if (error) throw error; return data || [];
}
