"use client";

import { Menu, UserRound, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "./ThemeToggle";
import type { MenuList } from "@/types/content";
import { localizedHref, messages } from "@/lib/i18n";
import { useSiteLocale } from "./SiteLocaleProvider";

function menuHref(item: MenuList["results"][number], locale: "en" | "fr") {
  if (item.page_slug) return localizedHref(`/pages/${encodeURIComponent(item.page_slug)}`, locale);
  if (item.url.startsWith("/") && !item.url.startsWith("//")) return localizedHref(item.url, locale);
  if (/^https?:\/\//i.test(item.url)) return item.url;
  return "";
}

export function Header() {
  const pathname = usePathname();
  const locale = useSiteLocale();
  const text = messages[locale].header;
  const [menuOpen, setMenuOpen] = useState(false);
  const [cmsItems, setCmsItems] = useState<MenuList["results"]>([]);
  const [menuError, setMenuError] = useState("");
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let active = true;
    fetch(`/api/content/menus${locale === "fr" ? "?language=fr" : ""}`, { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) throw new Error("Navigation links could not be loaded.");
        const data = await response.json() as MenuList;
        if (active) setCmsItems(data.results);
      })
      .catch(() => { if (active) setMenuError(text.navError); });
    return () => { active = false; };
  }, [locale, text.navError]);

  const cmsNavigation = cmsItems
    .map((item) => ({ item, href: menuHref(item, locale) }))
    .filter(({ href }) => href);
  const cmsLabels = new Set(cmsNavigation.map(({ item }) => item.name.toLowerCase()));
  const cmsHrefs = new Set(cmsNavigation.map(({ href }) => href));
  const defaultContentLinks = [
    { href: localizedHref("/pages/about", locale), label: locale === "fr" ? "À propos" : "About" },
    { href: localizedHref("/pages/services", locale), label: messages[locale].footer.services },
    { href: localizedHref("/blog", locale), label: messages[locale].footer.journal },
    { href: localizedHref("/pages/contact", locale), label: messages[locale].footer.contact },
  ].filter(({ href, label }) => !cmsHrefs.has(href) && !cmsLabels.has(label.toLowerCase()));
  const currentPath = locale === "fr" && !pathname.startsWith("/fr")
    ? localizedHref(pathname, "fr")
    : pathname;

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
    <>
      <a className="skip-link" href="#main-content">{text.skip}</a>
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
            <Link href={localizedHref("/properties", locale)}>{text.properties}</Link>
            <Link href={localizedHref("/properties?listing_type=FOR_SALE", locale)}>{text.buy}</Link>
            <Link href={localizedHref("/properties?listing_type=TO_RENT", locale)}>{text.rent}</Link>
            {renderContentLinks()}
          </nav>

          <div className="header-actions">
            <Link className="locale-switch" href={localizedHref(currentPath, locale === "fr" ? "en" : "fr")} lang={locale === "fr" ? "en" : "fr"} aria-label={locale === "fr" ? "Switch language to English" : "Passer le site en français"}>{text.language}</Link>
            <Link href="/login" className="login-link">
              <UserRound size={17} />
              <span>{text.login}</span>
            </Link>
            <Link href="/register" className="register-link">{text.register}</Link>
            <ThemeToggle />
            <button
              ref={menuButtonRef}
              className="menu-button"
              type="button"
              aria-label={menuOpen ? text.close : text.open}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        <nav
          className="mobile-nav"
          id="mobile-navigation"
          aria-label="Mobile navigation"
          hidden={!menuOpen}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setMenuOpen(false);
              menuButtonRef.current?.focus();
            }
          }}
        >
          <Link href={localizedHref("/properties", locale)} onClick={() => setMenuOpen(false)}>{text.properties}</Link>
          <Link href={localizedHref("/properties?listing_type=FOR_SALE", locale)} onClick={() => setMenuOpen(false)}>{text.buy}</Link>
          <Link href={localizedHref("/properties?listing_type=TO_RENT", locale)} onClick={() => setMenuOpen(false)}>{text.rent}</Link>
          <Link href={localizedHref("/pages", locale)} onClick={() => setMenuOpen(false)}>{locale === "fr" ? "Informations" : "Information"}</Link>
          {renderContentLinks(true)}
          <Link href="/login" onClick={() => setMenuOpen(false)}>{text.login}</Link>
          <Link className="mobile-register" href="/register" onClick={() => setMenuOpen(false)}>{text.register}</Link>
        </nav>
      </header>
    </>
  );
}
