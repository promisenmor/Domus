import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight, FileText } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ContentError } from "@/components/content/ContentError";
import { getCmsPages } from "@/lib/api/content";

export const metadata: Metadata = {
  title: "Explore Domus | Information and guides",
  description: "Explore information, services and useful guides from Domus.",
};

export default async function CmsPagesIndex({ searchParams }: PageProps<"/pages">) {
  const params = await searchParams;
  const pageValue = typeof params.page === "string" ? Number(params.page) : 1;
  const currentPage = Number.isInteger(pageValue) && pageValue > 0 ? pageValue : 1;
  let pages;
  try {
    pages = await getCmsPages(currentPage);
  } catch (cause) {
    return (
      <>
        <Header />
        <main className="content-page"><div className="content-container"><ContentError message={cause instanceof Error ? cause.message : "Pages are temporarily unavailable."} /></div></main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="content-page">
        <div className="content-container">
          <header className="content-hero content-hero-compact">
            <p className="content-eyebrow">MORE FROM DOMUS</p>
            <h1>Information and guides.</h1>
            <p>Learn more about our services and how we can help you find your next place.</p>
          </header>
          {pages.results.length ? (
            <div className="cms-page-grid">
              {pages.results.map((page) => (
                <Link className="cms-page-card" href={`/pages/${encodeURIComponent(page.slug)}`} key={page.slug}>
                  <span><FileText size={19} /></span>
                  <div><h2>{page.title}</h2><p>Explore this Domus guide.</p></div>
                  <ArrowRight size={17} />
                </Link>
              ))}
            </div>
          ) : (
            <div className="content-empty"><FileText size={25} /><h2>No pages published yet</h2><p>Check back soon for more information from Domus.</p></div>
          )}
          {(pages.next || pages.previous) && (
            <nav className="content-pagination" aria-label="Information pages">
              {pages.previous ? <Link href={`/pages?page=${currentPage - 1}`}><ArrowLeft size={15} /> Previous</Link> : <span />}
              <span>Page {currentPage}</span>
              {pages.next ? <Link href={`/pages?page=${currentPage + 1}`}>Next <ArrowRight size={15} /></Link> : <span />}
            </nav>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
