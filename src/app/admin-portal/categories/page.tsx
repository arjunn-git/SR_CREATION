"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { Category } from "@/lib/types/database";

const blank = { name: "", slug: "", description: "", is_active: true };

export default function CollectionsPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [id, setId] = useState<string>();
  const [form, setForm] = useState(blank);
  const [message, setMessage] = useState("");
  const [loadError, setLoadError] = useState("");
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setLoadError("");
    setReady(false);
    try {
      const response = await fetch("/api/admin/categories", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load collections.");
      setCategories(data.categories);
      setReady(true);
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : "Could not load collections.");
    }
  };

  useEffect(() => { void load(); }, []);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!ready || busy) return;
    setBusy(true);
    setMessage("");
    try {
      const url = id ? `/api/admin/categories?id=${id}` : "/api/admin/categories";
      const response = await fetch(url, {
        method: id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, slug: form.slug.trim() || undefined }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setForm(blank);
      setId(undefined);
      setMessage("Collection saved.");
      await load();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save collection.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-5 sm:p-8">
      <h1 className="atelier-display text-4xl">Collections</h1>
      {loadError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">
          <p role="alert">{loadError}</p>
          <button type="button" className="atelier-text-link" onClick={() => void load()}>Try again</button>
        </div>
      )}
      {!ready && !loadError && <p role="status" className="text-sm text-[#66545a]">Loading collections…</p>}
      {message && <p role="status" className="rounded border border-[#e2d4c6] bg-white p-3">{message}</p>}
      <div className="grid items-start gap-5 md:grid-cols-2">
        <form onSubmit={save} className="grid gap-4 rounded-xl border border-[#e2d4c6] bg-white p-5">
          <h2 className="text-lg font-semibold">{id ? "Edit collection" : "Add collection"}</h2>
          <label className="grid gap-1">Collection name<input required maxLength={100} className="rounded border border-[#d9c4b5] p-2" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label className="grid gap-1">URL slug<input className="rounded border border-[#d9c4b5] p-2" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} /></label>
          <label className="grid gap-1">Description<textarea maxLength={1000} className="rounded border border-[#d9c4b5] p-2" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} /> Show on the storefront</label>
          <div className="flex flex-wrap gap-3">
            <button disabled={busy || !ready} className="atelier-button disabled:opacity-50">{busy ? "Saving…" : "Save collection"}</button>
            {id && <button type="button" className="atelier-text-link" onClick={() => { setId(undefined); setForm(blank); }}>Cancel edit</button>}
          </div>
        </form>
        <ul className="space-y-2">
          {ready && !categories.length && <li className="owner-panel p-5 text-sm text-[#66545a]">Add your first collection to organize products in the storefront.</li>}
          {categories.map((category) => (
            <li key={category.id} className="flex items-center justify-between gap-3 rounded-lg border border-[#e2d4c6] bg-white p-3">
              <span>{category.name} <small className="text-[#66545a]">{category.is_active ? "Visible" : "Hidden"}</small></span>
              <button type="button" className="atelier-text-link" onClick={() => {
                setId(category.id);
                setForm({ name: category.name, slug: category.slug, description: category.description ?? "", is_active: category.is_active });
              }}>Edit<span className="sr-only"> {category.name}</span></button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
