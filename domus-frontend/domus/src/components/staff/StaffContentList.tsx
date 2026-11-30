"use client";

import { ArrowRight, BookOpen, FileText, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { staffRequest } from "@/lib/api/staff";
import type { StaffBlogPostList, StaffPageList } from "@/types/staff";

type Props = { kind: "pages" | "blog-posts" };

export function StaffContentList({ kind }: Props) {
  const [data, setData] = useState<StaffPageList | StaffBlogPostList | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const isPages = kind === "pages";
  const collectionLabel = isPages ? "Pages" : "Journal articles";
  const createLabel = isPages ? "Create page" : "Write article";
  const basePath = isPages ? "/staff/pages" : "/staff/blog";

  useEffect(() => {
    let active = true;
    staffRequest<StaffPageList | StaffBlogPostList>(kind)
      .then((result) => { if (active) setData(result); })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : "Unable to load content."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [kind]);

  return (
    <>
      <div className="account-page-heading staff-heading">
        <div><p className="account-eyebrow">CONTENT LIBRARY</p><h1>{collectionLabel}</h1><p>Manage English content and its French translation.</p></div>
        <Link className="account-primary-button" href={`${basePath}/new`}><Plus size={16} />{createLabel}</Link>
      </div>
      {error && <div className="account-error" role="alert">{error}</div>}
      {loading ? <div className="account-skeleton" aria-label={`Loading ${collectionLabel.toLowerCase()}`} /> : data?.results.length ? (
        <div className="staff-content-list">
          {data.results.map((item) => {
            const title = item.title || "Untitled";
            const status = "published" in item ? item.published : item.is_active;
            const href = `${basePath}/${item.id}/edit`;
            return (
              <article className="staff-content-row" key={item.id}>
                <span className="staff-content-icon">{isPages ? <FileText size={18} /> : <BookOpen size={18} />}</span>
                <div className="staff-content-info"><Link href={href}>{title}</Link><span>/{item.slug} · Updated {new Date(item.updated_at).toLocaleDateString()}</span></div>
                <span className={`staff-status${status ? " is-live" : ""}`}>{status ? (isPages ? "Live" : "Published") : "Draft"}</span>
                <Link className="staff-row-action" href={href} aria-label={`Edit ${title}`}><ArrowRight size={17} /></Link>
              </article>
            );
          })}
        </div>
      ) : !error ? (
        <div className="staff-empty-state"><span className="staff-content-icon">{isPages ? <FileText size={20} /> : <BookOpen size={20} />}</span><h2>No {collectionLabel.toLowerCase()} yet</h2><p>Create your first item to start building the Domus website.</p><Link className="account-primary-button" href={`${basePath}/new`}><Plus size={16} />{createLabel}</Link></div>
      ) : null}
    </>
  );
}
