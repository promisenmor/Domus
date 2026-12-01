import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ContentError } from "@/components/content/ContentError";
import { getBlogPosts } from "@/lib/api/content";
import sanitizeHtml from "sanitize-html";
import { getRequestLocale } from "@/lib/server-locale";
import { localizedHref, messages } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  return locale === "fr"
    ? { title: "Journal | Domus", description: "Conseils et inspiration pour trouver votre chez-vous." }
    : { title: "Journal | Domus", description: "Ideas, advice and inspiration for finding your place and making it home." };
}

function excerpt(html: string) {
  return sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }).replace(/\s+/g, " ").trim().slice(0, 180);
}

function dateLabel(value: string, locale: "en" | "fr") {
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric" }).format(new Date(value));
}

export default async function BlogPage({ searchParams }: PageProps<"/blog">) {
  const params = await searchParams;
  const locale = await getRequestLocale();
  const text = messages[locale].blog;
  const parsedPage = Number(params.page);
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  let posts;
  try {
    posts = await getBlogPosts(page, locale);
  } catch (cause) {
    return (
      <>
        <Header />
        <main id="main-content" tabIndex={-1} className="content-page">
          <div className="content-container"><ContentError message={cause instanceof Error ? cause.message : "The journal is temporarily unavailable."} /></div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main id="main-content" tabIndex={-1} className="content-page blog-page">
        <div className="content-container">
          <header className="content-hero">
            <p className="content-eyebrow">{text.eyebrow}</p>
            <h1>{text.title}</h1>
            <p>{text.description}</p>
          </header>
          {posts.results.length ? (
            <div className="blog-grid">
              {posts.results.map((post) => (
                <article className="blog-card" key={post.slug}>
                  <Link href={localizedHref(`/blog/${encodeURIComponent(post.slug)}`, locale)} className="blog-card-image" aria-label={`${text.read}: ${post.title}`}>
                    {post.image ? <Image src={post.image} alt="" width={720} height={480} unoptimized /> : <span className="blog-card-placeholder"><BookOpen size={28} /></span>}
                  </Link>
                  <div className="blog-card-content">
                    <p className="blog-date">{dateLabel(post.created_at, locale)}</p>
                    <h2><Link href={localizedHref(`/blog/${encodeURIComponent(post.slug)}`, locale)}>{post.title}</Link></h2>
                    <p className="blog-excerpt">{excerpt(post.content) || text.latest}</p>
                    <Link href={localizedHref(`/blog/${encodeURIComponent(post.slug)}`, locale)} className="content-read-link">{text.read} <ArrowRight size={16} /></Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="content-empty">
              <BookOpen size={25} />
              <h2>{text.coming}</h2>
              <p>{text.empty}</p>
            </div>
          )}
          {(posts.next || posts.previous) && (
            <nav className="content-pagination" aria-label={text.pages}>
              {posts.previous ? <Link href={localizedHref(`/blog?page=${page - 1}`, locale)}><ArrowLeft size={15} /> {text.newer}</Link> : <span />}
              <span>{messages[locale].search.page} {page}</span>
              {posts.next ? <Link href={localizedHref(`/blog?page=${page + 1}`, locale)}>{text.older} <ArrowRight size={15} /></Link> : <span />}
            </nav>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
