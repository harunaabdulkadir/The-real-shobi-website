"use client";
import {useEffect,useState} from "react";
import {getGallery} from "@/lib/data";
import type {GalleryImage} from "@/lib/types";
export default function Gallery(){const [items,setItems]=useState<GalleryImage[]>([]);useEffect(()=>{getGallery().then(setItems).catch(console.error)},[]);return <main className="page container"><span className="eyebrow">A CLOSER LOOK</span><h1>Gallery</h1><p className="lead">A visual look at our products and building-materials range.</p>{items.length?<div className="gallery-grid">{items.map(x=><figure key={x.id}><img src={x.image_url} alt={x.caption||"Shobi gallery"}/>{x.caption&&<figcaption>{x.caption}</figcaption>}</figure>)}</div>:<div className="empty-state">Our gallery is being prepared. Please check back soon.</div>}</main>}
