import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { ContentBody } from "@/components/content/ContentBody";
import { ContentError } from "@/components/content/ContentError";
import { ContentNotFoundError, getBlogPost } from "@/lib/api/content";
import type { BlogPost } from "@/types/content";

async function loadPost(slug: string): Promise<BlogPost> {
  return getBlogPost(slug);
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  let post: BlogPost;
  try {
    post = await getBlogPost(slug);
  } catch (cause) {
    if (cause instanceof ContentNotFoundError) notFound();
    return { title: "Domus Journal", description: "Ideas, advice and inspiration from Domus." };
  }
  return {
    title: post.meta_title || `${post.title} | Domus Journal`,
    description: post.meta_description || undefined,
    alternates: post.canonical_url ? { canonical: post.canonical_url } : undefined,
    openGraph: {
      title: post.meta_title || post.title,
      description: post.meta_description || undefined,
      type: "article",
      publishedTime: post.created_at,
      modifiedTime: post.updated_at,
      images: post.image ? [post.image] : undefined,
    },
  };
}

export default async function BlogPostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  let post: BlogPost;
  try {
    post = await loadPost(slug);
  } catch (cause) {
    if (cause instanceof ContentNotFoundError) notFound();
    return (
      <>
        <Header />
        <main className="content-page"><div className="content-container"><ContentError message={cause instanceof Error ? cause.message : "This article is temporarily unavailable."} /></div></main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="content-page blog-article-page">
        <article className="content-container">
          <Link href="/blog" className="content-back-link"><ArrowLeft size={16} /> Back to journal</Link>
          <header className="article-heading">
            <p className="content-eyebrow">THE DOMUS JOURNAL</p>
            <h1>{post.title}</h1>
            <time dateTime={post.created_at}>{new Intl.DateTimeFormat("en", { day: "numeric", month: "long", year: "numeric" }).format(new Date(post.created_at))}</time>
          </header>
          {post.image && <div className="article-cover"><Image src={post.image} alt="" width={1440} height={850} priority unoptimized /></div>}
          <ContentBody html={post.content} className="article-content" />
        </article>
      </main>
      <Footer />
    </>
  );
}
