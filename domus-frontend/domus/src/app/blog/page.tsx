import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ContentError } from "@/components/content/ContentError";
import { getBlogPosts } from "@/lib/api/content";
import sanitizeHtml from "sanitize-html";

export const metadata: Metadata = {
  title: "Journal | Domus",
  description: "Ideas, advice and inspiration for finding your place and making it home.",
};

function excerpt(html: string) {
  return sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }).replace(/\s+/g, " ").trim().slice(0, 180);
}

function dateLabel(value: string) {
  return new Intl.DateTimeFormat("en", { day: "numeric", month: "long", year: "numeric" }).format(new Date(value));
}

export default async function BlogPage({ searchParams }: PageProps<"/blog">) {
  const params = await searchParams;
  const parsedPage = Number(params.page);
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  let posts;
  try {
    posts = await getBlogPosts(page);
  } catch (cause) {
    return (
      <>
        <Header />
        <main className="content-page">
          <div className="content-container"><ContentError message={cause instanceof Error ? cause.message : "The journal is temporarily unavailable."} /></div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="content-page blog-page">
        <div className="content-container">
          <header className="content-hero">
            <p className="content-eyebrow">THE DOMUS JOURNAL</p>
            <h1>Thoughtful notes on finding home.</h1>
            <p>Advice, perspectives and inspiration for the places we live and the lives we make in them.</p>
          </header>
          {posts.results.length ? (
            <div className="blog-grid">
              {posts.results.map((post) => (
                <article className="blog-card" key={post.slug}>
                  <Link href={`/blog/${encodeURIComponent(post.slug)}`} className="blog-card-image" aria-label={`Read ${post.title}`}>
                    {post.image ? <Image src={post.image} alt="" width={720} height={480} unoptimized /> : <span className="blog-card-placeholder"><BookOpen size={28} /></span>}
                  </Link>
                  <div className="blog-card-content">
                    <p className="blog-date">{dateLabel(post.created_at)}</p>
                    <h2><Link href={`/blog/${encodeURIComponent(post.slug)}`}>{post.title}</Link></h2>
                    <p className="blog-excerpt">{excerpt(post.content) || "Read the latest from Domus."}</p>
                    <Link href={`/blog/${encodeURIComponent(post.slug)}`} className="content-read-link">Read article <ArrowRight size={16} /></Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="content-empty">
              <BookOpen size={25} />
              <h2>New stories are on their way</h2>
              <p>There are no published journal posts to show just yet.</p>
            </div>
          )}
          {(posts.next || posts.previous) && (
            <nav className="content-pagination" aria-label="Journal pages">
              {posts.previous ? <Link href={`/blog?page=${page - 1}`}><ArrowLeft size={15} /> Newer stories</Link> : <span />}
              <span>Page {page}</span>
              {posts.next ? <Link href={`/blog?page=${page + 1}`}>Older stories <ArrowRight size={15} /></Link> : <span />}
            </nav>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
