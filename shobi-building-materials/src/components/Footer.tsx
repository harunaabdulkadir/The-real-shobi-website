
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MapPin, Phone, Mail, MessageCircle } from "lucide-react";

import { site } from "@/lib/site";
import { supabase } from "@/lib/supabase";

type PublicContact = {
  label: string;
  phone_number: string;
};

export default function Footer() {
  const [contact, setContact] = useState<PublicContact | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadPrimaryContact() {
      const db = supabase();

      if (!db) return;

      const { data, error } = await db
        .from("whatsapp_contacts")
        .select("label, phone_number, is_primary, sort_order")
        .eq("active", true)
        .order("is_primary", { ascending: false })
        .order("sort_order", { ascending: true })
        .limit(1)
        .maybeSingle();

      if (error) {
        console.error("Footer contact loading error:", error);
        return;
      }

      if (!cancelled && data) {
        setContact({
          label: data.label,
          phone_number: data.phone_number,
        });
      }
    }

    void loadPrimaryContact();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <footer className="footer">

      <div className="container footer-grid">

        <div>
          <div className="brand footer-brand">
            <span className="brand-mark">S</span>
            <span>
              SHOBI
              <small>BUILDING MATERIALS</small>
            </span>
          </div>

          <p>{site.tagline}</p>

          <p>
            Building materials and supplies in Gombe, Nigeria.
          </p>
        </div>

        <div>
          <h4>Explore</h4>

          <Link href="/products">Products</Link>
          <Link href="/categories">All Categories</Link>
          <Link href="/gallery">Gallery</Link>
          <Link href="/about">About us</Link>
          <Link href="/bulk-supply">Bulk supply</Link>
        </div>

        <div>
          <h4>Contact</h4>

          <p>
            <MapPin size={15} />
            {site.location}
          </p>

          {contact && (
            <>
              <p>
                <Phone size={15} />
                <a href={`tel:+${contact.phone_number}`}>
                  +{contact.phone_number}
                </a>
              </p>

              <p>
                <MessageCircle size={15} />
                <a
                  href={`https://wa.me/${contact.phone_number}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Chat on WhatsApp
                </a>
              </p>
            </>
          )}

          {!contact && (
            <p>Contact details will be available soon.</p>
          )}

          {site.email && (
            <p>
              <Mail size={15} />
              <a href={`mailto:${site.email}`}>
                {site.email}
              </a>
            </p>
          )}

          <Link href="/contact">Send an enquiry</Link>
        </div>

      </div>

      <div className="container copyright">
        © {new Date().getFullYear()} Shobi Building Materials.
        All rights reserved.
      </div>

    </footer>
  );
}
