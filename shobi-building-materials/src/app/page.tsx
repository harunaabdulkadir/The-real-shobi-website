"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ShieldCheck, Truck, PackageCheck } from "lucide-react";
import { getCategories, getGallery, getProducts } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase";
import type { Category, GalleryImage, Product } from "@/lib/types";
import ProductCard from "@/components/ProductCard";

const demoProducts: Product[] = [
 {id:"d1",name:"Quality Timber & Planks",slug:"quality-timber-planks",description:"Timber and planks for construction, roofing and carpentry projects.",category_id:null,image_url:"https://images.unsplash.com/photo-1513467655676-561b7d489a88?w=900",images:[],specifications:{},published:true,featured:true},
 {id:"d2",name:"Roofing Sheets & Accessories",slug:"roofing-sheets-accessories",description:"Roofing materials and accessories for building projects.",category_id:null,image_url:"https://images.unsplash.com/photo-1635424710928-6d8e6c4a2f0b?w=900",images:[],specifications:{},published:true,featured:true},
 {id:"d3",name:"Building & Finishing Materials",slug:"building-finishing-materials",description:"Selected materials for construction, renovation and finishing.",category_id:null,image_url:"https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=900",images:[],specifications:{},published:true,featured:true}
];
export default function Home() {
 const [products,setProducts]=useState<Product[]>(demoProducts),[gallery,setGallery]=useState<GalleryImage[]>([]),[index,setIndex]=useState(0),[categories,setCategories]=useState<Category[]>([]);
 useEffect(()=>{ if(!isSupabaseConfigured)return; Promise.all([getProducts(),getGallery(),getCategories()]).then(([p,g,c])=>{setProducts(p.filter(x=>x.featured).slice(0,3));setGallery(g);setCategories(c)}).catch(console.error); },[]);
 const slides=gallery.length?gallery: [{id:"sample",image_url:"https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1600",caption:"Materials for projects of every scale",sort_order:0,active:true}];
 useEffect(()=>{const t=setInterval(()=>setIndex(i=>(i+1)%slides.length),6000);return()=>clearInterval(t)},[slides.length]);
 return <main>
  <section className="hero"><div className="hero-copy"><span className="eyebrow light">YOUR BUILDING MATERIALS PARTNER</span><h1>Build with confidence.<br/><em>Build with Shobi.</em></h1><p>Explore quality building materials and supplies for homes, businesses and construction projects in Gombe.</p><div className="hero-actions"><Link className="button" href="/products">Explore products <ArrowRight size={17}/></Link><Link className="button button-outline" href="/contact">Contact us</Link></div><div className="hero-note"><span/> {`Serving Gombe, Gombe State`}</div></div>
   <div className="hero-visual"><img key={slides[index]?.id} src={slides[index]?.image_url || ""} alt={slides[index]?.caption || "Building materials"} className="hero-slide"/><div className="slide-caption">{slides[index]?.caption || "Quality products for your project"}</div><div className="slide-controls"><button onClick={()=>setIndex((index-1+slides.length)%slides.length)} aria-label="Previous slide">‹</button><span>{index+1} / {slides.length}</span><button onClick={()=>setIndex((index+1)%slides.length)} aria-label="Next slide">›</button></div></div>
  </section>
  <section className="trust-strip"><div><ShieldCheck/><span>Quality-focused products</span></div><div><PackageCheck/><span>Wide product selection</span></div><div><Truck/><span>Enquiries for local delivery</span></div></section>
  <section className="section container"><div className="section-heading"><div><span className="eyebrow">WHAT WE OFFER</span><h2>Materials for every stage of your project</h2></div><Link className="text-link" href="/products">View all products <ArrowRight size={16}/></Link></div>


<div className="category-card-grid">

  {categories
    .filter((category) => category.featured)
    .slice(0, 6)
    .map((category) => (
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
          <h3>{category.name}</h3>
          <ArrowRight size={18} />
        </div>
      </Link>
    ))}

</div>

<div className="all-categories-link">
  <Link href="/categories" className="button">
    View All Categories <ArrowRight size={16} />
  </Link>
</div>
  </section>
  <section className="section soft"><div className="container"><div className="section-heading"><div><span className="eyebrow">FEATURED SELECTION</span><h2>Explore our products</h2><p>Get in touch to confirm specifications and availability.</p></div><Link className="text-link" href="/products">Browse catalogue <ArrowRight size={16}/></Link></div><div className="product-grid">{products.map(p=><ProductCard key={p.id} product={p}/>)}</div></div></section>
  <section className="cta-band container"><div><span className="eyebrow light">PLANNING A PROJECT?</span><h2>Tell us what you need.</h2><p>Contact our team about products, supply requirements and bulk enquiries.</p></div><Link className="button button-light" href="/bulk-supply">Make an enquiry <ArrowRight size={16}/></Link></section>
 </main>;
}
