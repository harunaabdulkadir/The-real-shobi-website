import Link from "next/link";
import type { Product } from "@/lib/types";
import { ArrowUpRight } from "lucide-react";
export default function ProductCard({ product }: { product: Product }) {
  return <Link href={`/products/${product.slug}`} className="product-card">
    <div className="product-image">{product.image_url ? <img src={product.image_url} alt={product.name}/> : <div className="image-placeholder">SHOBI</div>}</div>
    <div className="product-info"><span className="eyebrow">PRODUCT</span><h3>{product.name}</h3><p>{product.description}</p><span className="text-link">View details <ArrowUpRight size={15}/></span></div>
  </Link>;
}
