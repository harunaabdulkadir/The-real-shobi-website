"use client";
import { useEffect,useState } from "react";
import { getCategories,getProducts } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase";
import type {Category,Product} from "@/lib/types";
import ProductsClient from "@/components/ProductsClient";
export default function ProductsPage(){
 const [products,setProducts]=useState<Product[]>([]),[categories,setCategories]=useState<Category[]>([]),[loading,setLoading]=useState(true);
 useEffect(()=>{Promise.all([getProducts(),getCategories()]).then(([p,c])=>{setProducts(p);setCategories(c)}).catch(console.error).finally(()=>setLoading(false))},[]);
 return <main className="page container"><span className="eyebrow">OUR CATALOGUE</span><h1>Products & materials</h1><p className="lead">Explore our range of building materials and supplies. Contact us to confirm details and availability.</p>{!isSupabaseConfigured&&<div className="notice">The catalogue will appear here after the website database is connected. The homepage currently includes illustrative sample content.</div>}{loading?<p>Loading catalogue…</p>:<ProductsClient products={products} categories={categories}/>}</main>;
}
