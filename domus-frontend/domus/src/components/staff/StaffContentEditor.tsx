"use client";

import { ArrowLeft, ImagePlus, Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { staffRequest } from "@/lib/api/staff";
import type { StaffBlogPost, StaffPage } from "@/types/staff";

type Props = { kind: "pages" | "blog-posts"; id?: string };
type EditorData = {
  title: string; slug: string; body: string; is_active: boolean;
  content: string; published: boolean; meta_title: string; meta_description: string;
  fr_title: string; fr_slug: string; fr_body: string; fr_content: string;
  fr_meta_title: string; fr_meta_description: string; image: File | null;
  canonical_url: string; fr_canonical_url: string;
};

const emptyData: EditorData = {
  title: "", slug: "", body: "", is_active: false, content: "", published: false,
  meta_title: "", meta_description: "", fr_title: "", fr_slug: "", fr_body: "",
  fr_content: "", fr_meta_title: "", fr_meta_description: "", image: null,
  canonical_url: "", fr_canonical_url: "",
};

export function StaffContentEditor({ kind, id }: Props) {
  const router = useRouter();
  const [data, setData] = useState<EditorData>(emptyData);
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const isPage = kind === "pages";
  const collectionLabel = isPage ? "Page" : "Journal article";
  const collectionPath = isPage ? "/staff/pages" : "/staff/blog";
  const endpoint = isPage ? "pages" : "blog-posts";

  useEffect(() => {
    if (!id) return;
    let active = true;
    staffRequest<StaffPage | StaffBlogPost>(`${endpoint}/${id}`)
      .then((item) => {
        if (!active) return;
        const translation = item.translations?.find((entry) => entry.language === "fr");
        setData({
          ...emptyData,
          title: item.title,
          slug: item.slug,
          body: "body" in item ? item.body : "",
          is_active: "is_active" in item ? item.is_active : false,
          content: "content" in item ? item.content : "",
          published: "published" in item ? item.published : false,
          meta_title: item.meta_title,
          meta_description: item.meta_description,
          fr_title: translation?.title ?? "",
          fr_slug: translation?.slug ?? "",
          fr_body: translation?.body ?? "",
          fr_content: translation?.content ?? "",
          fr_meta_title: translation?.meta_title ?? "",
          fr_meta_description: translation?.meta_description ?? "",
          canonical_url: item.canonical_url,
          fr_canonical_url: translation?.canonical_url ?? "",
        });
      })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : `Unable to load this ${collectionLabel.toLowerCase()}.`); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [endpoint, id, collectionLabel]);

  function update<K extends keyof EditorData>(field: K, value: EditorData[K]) {
    setData((current) => ({ ...current, [field]: value }));
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (Boolean(data.fr_title.trim()) !== Boolean((isPage ? data.fr_body : data.fr_content).trim())) {
      setError("Enter both a French title and French content, or leave both blank.");
      return;
    }
    setSaving(true);
    try {
      const translations = data.fr_title.trim() ? [{
        language: "fr",
        title: data.fr_title,
        slug: data.fr_slug,
        ...(isPage ? { body: data.fr_body } : { content: data.fr_content }),
        meta_title: data.fr_meta_title,
        meta_description: data.fr_meta_description,
        canonical_url: data.fr_canonical_url,
      }] : [];
      const payload = {
        title: data.title,
        slug: data.slug,
        ...(isPage ? { body: data.body, is_active: data.is_active } : { content: data.content, published: data.published }),
        meta_title: data.meta_title,
        meta_description: data.meta_description,
        canonical_url: data.canonical_url,
        translations,
      };
      const item = await staffRequest<StaffPage | StaffBlogPost>(id ? `${endpoint}/${id}` : endpoint, {
        method: id ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });
      if (!isPage && data.image) {
        const formData = new FormData();
        formData.set("image", data.image);
        await staffRequest<StaffBlogPost>(`${endpoint}/${item.id}`, { method: "PATCH", body: formData });
      }
      router.push(collectionPath);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : `Unable to save this ${collectionLabel.toLowerCase()}.`);
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!id || !window.confirm(`Delete this ${collectionLabel.toLowerCase()} permanently?`)) return;
    setDeleting(true);
    setError("");
    try {
      await staffRequest(`${endpoint}/${id}`, { method: "DELETE" });
      router.push(collectionPath);
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : `Unable to delete this ${collectionLabel.toLowerCase()}.`);
      setDeleting(false);
    }
  }

  if (loading) return <div className="account-skeleton" aria-label={`Loading ${collectionLabel.toLowerCase()}`} />;

  return (
    <>
      <div className="account-page-heading staff-heading">
        <div><p className="account-eyebrow">{isPage ? "WEBSITE CONTENT" : "DOMUS JOURNAL"}</p><h1>{id ? `Edit ${collectionLabel.toLowerCase()}` : `Create ${collectionLabel.toLowerCase()}`}</h1><p>Write English content and optionally add its French translation.</p></div>
        <Link className="staff-back-link" href={collectionPath}><ArrowLeft size={16} />Back to {isPage ? "pages" : "articles"}</Link>
      </div>
      {error && <div className="account-error" role="alert">{error}</div>}
      <form className="account-form-card staff-editor" onSubmit={save}>
        <section className="staff-editor-section">
          <div className="staff-editor-heading"><span>EN</span><div><h2>English content</h2><p>This is the primary version shown by default.</p></div></div>
          <div className="account-form-grid">
            <label>Title<input required value={data.title} onChange={(event) => update("title", event.target.value)} /></label>
            <label>URL slug<input required pattern="[A-Za-z0-9_-]+" value={data.slug} onChange={(event) => update("slug", event.target.value)} /><small>Letters, numbers, hyphens and underscores.</small></label>
            <label className="full-width">{isPage ? "Page content (HTML supported)" : "Article content (HTML supported)"}<textarea required rows={10} value={isPage ? data.body : data.content} onChange={(event) => update(isPage ? "body" : "content", event.target.value)} /></label>
            <label>SEO title<input value={data.meta_title} onChange={(event) => update("meta_title", event.target.value)} /></label>
            <label>SEO description<textarea rows={3} value={data.meta_description} onChange={(event) => update("meta_description", event.target.value)} /></label>
            <label className="full-width">Canonical URL<input type="url" value={data.canonical_url} onChange={(event) => update("canonical_url", event.target.value)} /></label>
            {!isPage && <label className="full-width staff-file-label"><ImagePlus size={17} />Cover image<input type="file" accept="image/*" onChange={(event) => update("image", event.target.files?.[0] ?? null)} />{data.image && <small>{data.image.name}</small>}</label>}
          </div>
        </section>
        <section className="staff-editor-section">
          <div className="staff-editor-heading"><span>FR</span><div><h2>French translation</h2><p>Leave the title and content blank to use the English version.</p></div></div>
          <div className="account-form-grid">
            <label>French title<input value={data.fr_title} onChange={(event) => update("fr_title", event.target.value)} /></label>
            <label>French URL slug<input value={data.fr_slug} onChange={(event) => update("fr_slug", event.target.value)} /></label>
            <label className="full-width">French content (HTML supported)<textarea rows={9} value={isPage ? data.fr_body : data.fr_content} onChange={(event) => update(isPage ? "fr_body" : "fr_content", event.target.value)} /></label>
            <label>French SEO title<input value={data.fr_meta_title} onChange={(event) => update("fr_meta_title", event.target.value)} /></label>
            <label>French SEO description<textarea rows={3} value={data.fr_meta_description} onChange={(event) => update("fr_meta_description", event.target.value)} /></label>
            <label className="full-width">French canonical URL<input type="url" value={data.fr_canonical_url} onChange={(event) => update("fr_canonical_url", event.target.value)} /></label>
          </div>
        </section>
        <div className="staff-editor-footer">
          <label className="staff-publish-toggle"><input type="checkbox" checked={isPage ? data.is_active : data.published} onChange={(event) => update(isPage ? "is_active" : "published", event.target.checked)} />{isPage ? "Visible on the website" : "Published on the website"}</label>
          <div className="staff-editor-actions">
            {id && <button type="button" className="staff-delete-button" disabled={deleting || saving} onClick={() => void remove()}>Delete</button>}
            <button type="submit" className="account-primary-button" disabled={saving || deleting}><Save size={16} />{saving ? "Saving…" : "Save changes"}</button>
          </div>
        </div>
      </form>
    </>
  );
}
