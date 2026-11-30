"use client";

import { ArrowRight, GripVertical, Plus, Save, Trash2 } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { staffRequest } from "@/lib/api/staff";
import type { StaffMenuItem, StaffMenuList, StaffPageList } from "@/types/staff";

type MenuForm = {
  id: number | null;
  name: string;
  url: string;
  page: string;
  order: string;
  is_visible: boolean;
  fr_name: string;
  fr_url: string;
};

const blankForm: MenuForm = { id: null, name: "", url: "", page: "", order: "0", is_visible: true, fr_name: "", fr_url: "" };

export function StaffMenusClient() {
  const [items, setItems] = useState<StaffMenuItem[]>([]);
  const [pages, setPages] = useState<StaffPageList["results"]>([]);
  const [form, setForm] = useState<MenuForm>(blankForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [menuData, pageData] = await Promise.all([
        staffRequest<StaffMenuList>("menus"),
        staffRequest<StaffPageList>("pages"),
      ]);
      setItems(menuData.results);
      setPages(pageData.results);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load navigation settings.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void Promise.resolve().then(load); }, []);

  function edit(item: StaffMenuItem) {
    const translation = item.translations.find((entry) => entry.language === "fr");
    setForm({
      id: item.id,
      name: item.name,
      url: item.url,
      page: item.page ? String(item.page) : "",
      order: String(item.order),
      is_visible: item.is_visible,
      fr_name: translation?.name ?? "",
      fr_url: translation?.url ?? "",
    });
    setNotice("");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const translations = form.fr_name.trim()
        ? [{ language: "fr", name: form.fr_name, url: form.fr_url }]
        : [];
      const payload = {
        name: form.name,
        url: form.page ? "" : form.url,
        page: form.page ? Number(form.page) : null,
        order: Number(form.order),
        is_visible: form.is_visible,
        translations,
      };
      await staffRequest<StaffMenuItem>(form.id ? `menus/${form.id}` : "menus", {
        method: form.id ? "PATCH" : "POST",
        body: JSON.stringify(payload),
      });
      setForm(blankForm);
      setNotice("Navigation item saved.");
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save this navigation item.");
    } finally {
      setSaving(false);
    }
  }

  async function remove(item: StaffMenuItem) {
    if (!window.confirm(`Delete "${item.name}" from the navigation?`)) return;
    setError("");
    setNotice("");
    try {
      await staffRequest(`menus/${item.id}`, { method: "DELETE" });
      if (form.id === item.id) setForm(blankForm);
      setNotice("Navigation item deleted.");
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to delete this navigation item.");
    }
  }

  return (
    <>
      <div className="account-page-heading staff-heading">
        <div><p className="account-eyebrow">WEBSITE STRUCTURE</p><h1>Navigation menus</h1><p>Choose which pages appear in the public navigation, and add French labels.</p></div>
      </div>
      {error && <div className="account-error" role="alert">{error}<button type="button" onClick={() => void load()}>Reload</button></div>}
      {notice && <div className="account-notice" role="status">{notice}</div>}
      <div className="staff-menu-layout">
        <section className="staff-menu-panel">
          <div className="account-section-heading"><div><p className="account-eyebrow">PUBLIC NAVIGATION</p><h2>Items</h2></div><button className="staff-plain-action" type="button" onClick={() => { setForm(blankForm); setNotice(""); }}><Plus size={15} />Add item</button></div>
          {loading ? <div className="account-skeleton" aria-label="Loading navigation items" /> : items.length ? (
            <div className="staff-menu-list">
              {items.map((item) => (
                <article className={`staff-menu-row${form.id === item.id ? " is-selected" : ""}`} key={item.id}>
                  <GripVertical size={17} aria-hidden="true" />
                  <div><strong>{item.name}</strong><span>{item.page ? `Page: ${pages.find((page) => page.id === item.page)?.title ?? item.page}` : item.url || "No destination"}</span></div>
                  <span className={`staff-status${item.is_visible ? " is-live" : ""}`}>{item.is_visible ? "Visible" : "Hidden"}</span>
                  <button type="button" className="staff-row-action" aria-label={`Edit ${item.name}`} onClick={() => edit(item)}><ArrowRight size={17} /></button>
                </article>
              ))}
            </div>
          ) : !error ? <div className="staff-empty-state"><h2>No navigation items</h2><p>Add a page or external link to get started.</p></div> : null}
        </section>

        <form className="account-form-card staff-menu-form" onSubmit={save}>
          <div className="staff-editor-heading"><span>EN</span><div><h2>{form.id ? "Edit item" : "New item"}</h2><p>Choose a page or provide a URL.</p></div></div>
          <div className="staff-menu-fields">
            <label>English label<input required maxLength={100} value={form.name} onChange={(event) => setForm((value) => ({ ...value, name: event.target.value }))} /></label>
            <label>Page destination<select value={form.page} onChange={(event) => setForm((value) => ({ ...value, page: event.target.value }))}><option value="">External URL / custom path</option>{pages.map((page) => <option value={page.id} key={page.id}>{page.title}</option>)}</select></label>
            {!form.page && <label>URL<input value={form.url} placeholder="/properties or https://example.com" onChange={(event) => setForm((value) => ({ ...value, url: event.target.value }))} /></label>}
            <label>Display order<input type="number" min="0" step="1" value={form.order} onChange={(event) => setForm((value) => ({ ...value, order: event.target.value }))} /></label>
            <label className="staff-publish-toggle"><input type="checkbox" checked={form.is_visible} onChange={(event) => setForm((value) => ({ ...value, is_visible: event.target.checked }))} />Visible in public navigation</label>
          </div>
          <div className="staff-editor-heading staff-menu-fr-heading"><span>FR</span><div><h2>French label</h2><p>Leave blank to show the English label.</p></div></div>
          <div className="staff-menu-fields">
            <label>French label<input maxLength={100} value={form.fr_name} onChange={(event) => setForm((value) => ({ ...value, fr_name: event.target.value }))} /></label>
            <label>French URL (optional)<input value={form.fr_url} placeholder="Leave blank to use destination above" onChange={(event) => setForm((value) => ({ ...value, fr_url: event.target.value }))} /></label>
          </div>
          <div className="staff-editor-footer">
            {form.id ? <button type="button" className="staff-delete-button" onClick={() => { const item = items.find((entry) => entry.id === form.id); if (item) void remove(item); }}><Trash2 size={15} />Delete</button> : <button type="button" className="staff-cancel-button" onClick={() => setForm(blankForm)}>Clear</button>}
            <button type="submit" className="account-primary-button" disabled={saving}><Save size={16} />{saving ? "Saving…" : "Save item"}</button>
          </div>
        </form>
      </div>
    </>
  );
}
