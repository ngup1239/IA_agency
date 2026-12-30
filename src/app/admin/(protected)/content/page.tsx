"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Save } from "lucide-react";

type ContentBlock = { key: string; label: string; body: string; updatedAt: string };

export default function AdminContentPage() {
  const [blocks, setBlocks] = useState<ContentBlock[]>([]);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const [saving, setSaving] = useState("");

  async function load() {
    setError("");
    try {
      const response = await fetch("/api/admin/content", { cache: "no-store" });
      const result = await response.json() as { blocks?: ContentBlock[]; error?: string };
      if (!response.ok) throw new Error(result.error ?? "Content could not be loaded.");
      setBlocks(result.blocks ?? []);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Content could not be loaded.");
    }
  }

  useEffect(() => { void load(); }, []);

  function update(key: string, body: string) {
    setBlocks((items) => items.map((item) => item.key === key ? { ...item, body } : item));
    setSaved("");
  }

  async function save(event: FormEvent<HTMLFormElement>, block: ContentBlock) {
    event.preventDefault();
    setSaving(block.key);
    setError("");
    setSaved("");
    try {
      const response = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: block.key, body: block.body }),
      });
      const result = await response.json() as { block?: ContentBlock; error?: string };
      if (!response.ok || !result.block) throw new Error(result.error ?? "Content could not be saved.");
      setBlocks((items) => items.map((item) => item.key === block.key ? result.block! : item));
      setSaved(block.key);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Content could not be saved.");
    } finally {
      setSaving("");
    }
  }

  return <div>
    <span className="eyebrow">Site copy</span><h1 className="admin-heading">Content management</h1>
    <p className="muted">Edit the approved homepage and about-page introduction blocks. Changes are published immediately after saving.</p>
    {error && <p className="form-status error" role="alert">{error}</p>}
    {saved && <p className="form-status success" role="status">Content saved and published.</p>}
    {blocks.length === 0 && !error && <div className="admin-panel"><p className="muted">No content blocks loaded yet. Configure PostgreSQL, run migrations, and seed the initial content first.</p></div>}
    <div className="admin-service-list">{blocks.map((block) => <form className="admin-panel" key={block.key} onSubmit={(event) => void save(event, block)}>
      <span className="eyebrow">{block.key}</span><h2>{block.label}</h2>
      <div className="field"><label htmlFor={`block-${block.key}`}>Published copy</label><textarea id={`block-${block.key}`} value={block.body} maxLength={4000} onChange={(event) => update(block.key, event.target.value)} required /></div>
      <p className="form-note">Last updated: {new Date(block.updatedAt).toLocaleString()}</p>
      <button className="button button-secondary button-small" type="submit" disabled={saving === block.key}>{saving === block.key ? "Saving…" : <><Save size={15} /> Save and publish</>}</button>
    </form>)}</div>
  </div>;
}
