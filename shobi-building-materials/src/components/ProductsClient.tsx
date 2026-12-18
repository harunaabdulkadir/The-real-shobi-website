"use client";
import { useMemo, useState } from "react";
import type { Category, Product } from "@/lib/types";
import ProductCard from "./ProductCard";
import { Search } from "lucide-react";
export default function ProductsClient({ products, categories }: { products: Product[]; categories: Category[] }) {
  const [term,setTerm] = useState(""); const [category,setCategory] = useState("all");
  const filtered = useMemo(()=>products.filter(p=>(category==="all"||p.category_id===category) && `${p.name} ${p.description}`.toLowerCase().includes(term.toLowerCase())),[products,category,term]);
  return <><div className="catalog-tools"><label className="searchbox"><Search size={18}/><input value={term} onChange={e=>setTerm(e.target.value)} placeholder="Search products..."/></label><select value={category} onChange={e=>setCategory(e.target.value)}><option value="all">All categories</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
  {filtered.length ? <div className="product-grid">{filtered.map(p=><ProductCard key={p.id} product={p}/>)}</div> : <div className="empty-state">No products found. Please try another search.</div>}</>;
}
