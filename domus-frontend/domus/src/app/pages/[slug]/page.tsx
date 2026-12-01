import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ContentBody } from "@/components/content/ContentBody";
import { ContentError } from "@/components/content/ContentError";
import { ContentNotFoundError, getCmsPage } from "@/lib/api/content";
import type { CmsPage } from "@/types/content";
import { getRequestLocale } from "@/lib/server-locale";
import { localizedHref } from "@/lib/i18n";

async function loadPage(slug: string, locale: "en" | "fr"): Promise<CmsPage> {
  return getCmsPage(slug, locale);
}

export async function generateMetadata({ params }: PageProps<"/pages/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const locale = await getRequestLocale();
  let page: CmsPage;
  try {
    page = await getCmsPage(slug, locale);
  } catch (cause) {
    if (cause instanceof ContentNotFoundError) notFound();
    return { title: "Domus", description: "Discover more from Domus." };
  }
  return {
    title: page.meta_title || `${page.title} | Domus`,
    description: page.meta_description || undefined,
    alternates: {
      canonical: page.canonical_url || localizedHref(`/pages/${encodeURIComponent(page.slug)}`, locale),
    },
  };
}

export default async function CmsPageDetail({ params }: PageProps<"/pages/[slug]">) {
  const { slug } = await params;
  const locale = await getRequestLocale();
  let page: CmsPage;
  try {
    page = await loadPage(slug, locale);
  } catch (cause) {
    if (cause instanceof ContentNotFoundError) notFound();
    return (
      <>
        <Header />
        <main id="main-content" tabIndex={-1} className="content-page"><div className="content-container"><ContentError message={cause instanceof Error ? cause.message : "This page is temporarily unavailable."} /></div></main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1} className="content-page cms-detail-page">
        <article className="content-container cms-article">
          <header className="article-heading"><p className="content-eyebrow">DOMUS</p><h1>{page.title}</h1></header>
          <ContentBody html={page.body} className="cms-article-content" />
        </article>
      </main>
      <Footer />
    </>
  );
}
