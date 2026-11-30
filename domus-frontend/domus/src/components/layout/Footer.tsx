"use client";

import { ArrowUpRight, BriefcaseBusiness, Camera } from "lucide-react";
import Link from "next/link";
import { localizedHref, messages } from "@/lib/i18n";
import { useSiteLocale } from "./SiteLocaleProvider";

export function Footer() {
  const locale = useSiteLocale();
  const text = messages[locale].footer;
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Link href={localizedHref("/", locale)} className="brand brand-light" aria-label="Domus home">
            <span className="brand-mark" aria-hidden="true"><span /></span>
            <span>DOMUS</span>
          </Link>
          <p>{text.tagline}</p>
          <div className="social-links">
            <a href="#" aria-label="Instagram"><Camera size={18} /></a>
            <a href="#" aria-label="LinkedIn"><BriefcaseBusiness size={18} /></a>
          </div>
        </div>

        <div className="footer-column">
          <h3>{text.explore}</h3>
          <Link href={localizedHref("/properties", locale)}>{text.properties}</Link>
          <Link href={localizedHref("/properties?listing_type=TO_RENT", locale)}>{text.rent}</Link>
          <Link href={localizedHref("/properties?listing_type=FOR_SALE", locale)}>{text.sale}</Link>
          <Link href={localizedHref("/pages/about", locale)}>{text.story}</Link>
        </div>

        <div className="footer-column">
          <h3>{text.company}</h3>
          <Link href={localizedHref("/pages/services", locale)}>{text.services}</Link>
          <Link href={localizedHref("/blog", locale)}>{text.journal}</Link>
          <Link href={localizedHref("/pages/contact", locale)}>{text.contact}</Link>
          <Link href="/register">{text.list}</Link>
        </div>

        <div className="footer-contact">
          <h3>{text.talk}</h3>
          <a href="mailto:hello@domus.com">hello@domus.com <ArrowUpRight size={16} /></a>
          <a href="tel:+442079460580">+44 (0)20 7946 0580</a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Domus. All rights reserved.</span>
        <div><Link href="#">{text.privacy}</Link><Link href="#">{text.terms}</Link></div>
      </div>
    </footer>
  );
}
