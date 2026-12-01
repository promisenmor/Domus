import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, FileText } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ContentError } from "@/components/content/ContentError";
import { getCmsPages } from "@/lib/api/content";
import { getRequestLocale } from "@/lib/server-locale";
import { localizedHref, messages } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  return locale === "fr"
    ? { title: "Découvrir Domus | Informations et guides", description: "Découvrez les services et guides proposés par Domus." }
    : { title: "Explore Domus | Information and guides", description: "Explore information, services and useful guides from Domus." };
}

export default async function CmsPagesIndex({ searchParams }: PageProps<"/pages">) {
  const params = await searchParams;
  const locale = await getRequestLocale();
  const pageValue = typeof params.page === "string" ? Number(params.page) : 1;
  const currentPage = Number.isInteger(pageValue) && pageValue > 0 ? pageValue : 1;
  let pages;
  try {
    pages = await getCmsPages(currentPage, locale);
  } catch (cause) {
    return (
      <>
        <Header />
        <main id="main-content" tabIndex={-1} className="content-page"><div className="content-container"><ContentError message={cause instanceof Error ? cause.message : "Pages are temporarily unavailable."} /></div></main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1} className="content-page">
        <div className="content-container">
          <header className="content-hero content-hero-compact">
            <p className="content-eyebrow">{locale === "fr" ? "DÉCOUVRIR DOMUS" : "MORE FROM DOMUS"}</p>
            <h1>{locale === "fr" ? "Informations et guides." : "Information and guides."}</h1>
            <p>{locale === "fr" ? "Découvrez nos services et comment nous pouvons vous aider à trouver votre prochain lieu de vie." : "Learn more about our services and how we can help you find your next place."}</p>
          </header>
          {pages.results.length ? (
            <div className="cms-page-grid">
              {pages.results.map((page) => (
                <Link className="cms-page-card" href={localizedHref(`/pages/${encodeURIComponent(page.slug)}`, locale)} key={page.slug}>
                  <span><FileText size={19} /></span>
                  <div><h2>{page.title}</h2><p>{locale === "fr" ? "Découvrir ce guide Domus." : "Explore this Domus guide."}</p></div>
                  <ArrowRight size={17} />
                </Link>
              ))}
            </div>
          ) : (
            <div className="content-empty"><FileText size={25} /><h2>{locale === "fr" ? "Aucune page publiée" : "No pages published yet"}</h2><p>{locale === "fr" ? "Revenez bientôt pour découvrir les informations Domus." : "Check back soon for more information from Domus."}</p></div>
          )}
          {(pages.next || pages.previous) && (
            <nav className="content-pagination" aria-label={locale === "fr" ? "Pages d’information" : "Information pages"}>
              {pages.previous ? <Link href={localizedHref(`/pages?page=${currentPage - 1}`, locale)}><ArrowLeft size={15} /> {messages[locale].search.previous}</Link> : <span />}
              <span>{messages[locale].search.page} {currentPage}</span>
              {pages.next ? <Link href={localizedHref(`/pages?page=${currentPage + 1}`, locale)}>{messages[locale].search.next} <ArrowRight size={15} /></Link> : <span />}
            </nav>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
