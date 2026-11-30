"use client";

import { ArrowRight, BookOpen, FileText, PanelTop, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { staffRequest } from "@/lib/api/staff";
import type { StaffDashboard } from "@/types/staff";

export default function StaffDashboardPage() {
  const [data, setData] = useState<StaffDashboard | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    staffRequest<StaffDashboard>("dashboard")
      .then((result) => { if (active) setData(result); })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : "Unable to load the content dashboard."); });
    return () => { active = false; };
  }, []);

  if (error) return <div className="account-error" role="alert">{error}</div>;
  if (!data) return <div className="account-skeleton" aria-label="Loading content dashboard" />;

  return (
    <>
      <div className="account-page-heading">
        <div><p className="account-eyebrow">DOMUS CONTENT STUDIO</p><h1>Content overview</h1><p>Manage the pages, stories and navigation shown across the Domus website.</p></div>
      </div>
      <section className="account-metrics staff-metrics" aria-label="Content overview">
        <article className="account-metric-card"><span className="metric-icon"><FileText size={18} /></span><strong>{data.pages}</strong><span>Pages <small>({data.published_pages} live)</small></span><Link href="/staff/pages" aria-label="Manage pages"><ArrowRight size={16} /></Link></article>
        <article className="account-metric-card"><span className="metric-icon"><BookOpen size={18} /></span><strong>{data.blog_posts}</strong><span>Articles <small>({data.published_blog_posts} published)</small></span><Link href="/staff/blog" aria-label="Manage blog posts"><ArrowRight size={16} /></Link></article>
        <article className="account-metric-card"><span className="metric-icon"><PanelTop size={18} /></span><strong>{data.menu_items}</strong><span>Navigation items</span><Link href="/staff/menus" aria-label="Manage navigation"><ArrowRight size={16} /></Link></article>
        <article className="account-metric-card metric-action"><span className="metric-icon"><Plus size={18} /></span><strong>Create</strong><span>New page or article</span><Link href="/staff/pages/new" aria-label="Create a content page"><ArrowRight size={16} /></Link></article>
      </section>
      <section className="account-section">
        <div className="account-section-heading"><div><p className="account-eyebrow">QUICK ACTIONS</p><h2>Work on your content</h2></div></div>
        <div className="staff-quick-grid">
          <Link href="/staff/pages/new"><FileText size={21} /><span><strong>Create a page</strong><small>Publish or save a translated content page.</small></span><ArrowRight size={17} /></Link>
          <Link href="/staff/blog/new"><BookOpen size={21} /><span><strong>Write an article</strong><small>Draft a new story for the Domus Journal.</small></span><ArrowRight size={17} /></Link>
          <Link href="/staff/menus"><PanelTop size={21} /><span><strong>Update navigation</strong><small>Manage links and French labels.</small></span><ArrowRight size={17} /></Link>
        </div>
      </section>
    </>
  );
}
