
"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, MessageCircle, X } from "lucide-react";
import { site } from "@/lib/site";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  const wa = site.phone
    ? `https://wa.me/${site.phone.replace(/\D/g, "")}`
    : "/contact";

  const closeMenu = () => setMenuOpen(false);

  const links = [
    { label: "Home", href: "/" },
    { label: "Products", href: "/products" },
    { label: "Gallery", href: "/gallery" },
    { label: "About", href: "/about" },
    { label: "Bulk Supply", href: "/bulk-supply" },
    { label: "Contact", href: "/contact" },
  ];

  return (
    <header className="header">
      <div className="container nav">
        <Link href="/" className="brand" onClick={closeMenu}>
          <span className="brand-mark">S</span>
          <span>
            SHOBI
            <small>BUILDING MATERIALS</small>
          </span>
        </Link>

        <nav
          id="main-navigation"
          className={`navlinks ${menuOpen ? "navlinks-open" : ""}`}
          aria-label="Main navigation"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={closeMenu}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>

          <a
            className="button button-small"
            href={wa}
            target={site.phone ? "_blank" : undefined}
            rel="noreferrer"
          >
            <MessageCircle size={16} />
            Enquire
          </a>
        </div>
      </div>
    </header>
  );
}
