"use client";

import { Menu, UserRound, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ThemeToggle } from "./ThemeToggle";
import type { MenuList } from "@/types/content";

function menuHref(item: MenuList["results"][number]) {
  if (item.page_slug) return `/pages/${encodeURIComponent(item.page_slug)}`;
  if (item.url.startsWith("/") && !item.url.startsWith("//")) return item.url;
  if (/^https?:\/\//i.test(item.url)) return item.url;
  return "";
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [cmsItems, setCmsItems] = useState<MenuList["results"]>([]);
  const [menuError, setMenuError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/content/menus", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Navigation links could not be loaded.");
        const data = await response.json() as MenuList;
        if (active) setCmsItems(data.results);
      })
      .catch(() => { if (active) setMenuError("Some navigation links are temporarily unavailable."); });
    return () => { active = false; };
  }, []);

  const cmsNavigation = cmsItems
    .map((item) => ({ item, href: menuHref(item) }))
    .filter(({ href }) => href);
  const cmsLabels = new Set(cmsNavigation.map(({ item }) => item.name.toLowerCase()));
  const cmsHrefs = new Set(cmsNavigation.map(({ href }) => href));
  const defaultContentLinks = [
    { href: "/pages/about", label: "About" },
    { href: "/pages/services", label: "Services" },
    { href: "/blog", label: "Journal" },
    { href: "/pages/contact", label: "Contact" },
  ].filter(({ href, label }) => !cmsHrefs.has(href) && !cmsLabels.has(label.toLowerCase()));

  function renderContentLinks(mobile = false) {
    return (
      <>
        {cmsNavigation.map(({ item, href }) => {
          if (/^https?:\/\//i.test(href)) {
            return <a key={item.id} href={href} target="_blank" rel="noopener noreferrer" onClick={mobile ? () => setMenuOpen(false) : undefined}>{item.name}</a>;
          }
          return <Link key={item.id} href={href} onClick={mobile ? () => setMenuOpen(false) : undefined}>{item.name}</Link>;
        })}
        {defaultContentLinks.map(({ href, label }) => (
          <Link key={href} href={href} onClick={mobile ? () => setMenuOpen(false) : undefined}>{label}</Link>
        ))}
        {menuError && <span className="nav-content-error" role="status">{menuError}</span>}
      </>
    );
  }

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="brand" aria-label="Domus home">
          <span className="brand-mark" aria-hidden="true">
            <span className="brand-mark-top" />
            <span className="brand-mark-bottom" />
          </span>
          <span>DOMUS</span>
        </Link>

        <nav className="desktop-nav" aria-label="Main navigation">
          <Link href="/properties">Properties</Link>
          <Link href="/properties?listing_type=FOR_SALE">Buy</Link>
          <Link href="/properties?listing_type=TO_RENT">Rent</Link>
          {renderContentLinks()}
        </nav>

        <div className="header-actions">
          <Link href="/login" className="login-link">
            <UserRound size={17} />
            <span>Login</span>
          </Link>
          <Link href="/register" className="register-link">Register</Link>
          <ThemeToggle />
          <button
            className="menu-button"
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          <Link href="/properties" onClick={() => setMenuOpen(false)}>Properties</Link>
          <Link href="/properties?listing_type=FOR_SALE" onClick={() => setMenuOpen(false)}>Buy</Link>
          <Link href="/properties?listing_type=TO_RENT" onClick={() => setMenuOpen(false)}>Rent</Link>
          <Link href="/pages" onClick={() => setMenuOpen(false)}>Information</Link>
          {renderContentLinks(true)}
          <Link href="/login" onClick={() => setMenuOpen(false)}>Login</Link>
          <Link className="mobile-register" href="/register" onClick={() => setMenuOpen(false)}>Register</Link>
        </nav>
      )}
    </header>
  );
}
