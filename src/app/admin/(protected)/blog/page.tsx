"use client";

import { useEffect, useState, type FormEvent } from "react";
import { FilePlus2, Save } from "lucide-react";

type BlogPost = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  status: "DRAFT" | "PUBLISHED";
  publishedAt: string | null;
  updatedAt: string;
};

type EditorState = Omit<BlogPost, "id" | "publishedAt" | "updatedAt">;
const emptyPost: EditorState = { slug: "", title: "", summary: "", content: "", status: "DRAFT" };

export default function AdminBlogPage() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editor, setEditor] = useState<EditorState>(emptyPost);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function load() {
    setError("");
    try {
      const response = await fetch("/api/admin/blog", { cache: "no-store" });
      const result = await response.json() as { posts?: BlogPost[]; error?: string };
      if (!response.ok) throw new Error(result.error ?? "Posts could not be loaded.");
      setPosts(result.posts ?? []);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Posts could not be loaded.");
    }
  }

  useEffect(() => { void load(); }, []);

  function editField<Key extends keyof EditorState>(key: Key, value: EditorState[Key]) {
    setEditor((current) => ({ ...current, [key]: value }));
    setMessage("");
  }

  function selectPost(post: BlogPost) {
    setSelectedId(post.id);
    setEditor({ slug: post.slug, title: post.title, summary: post.summary, content: post.content, status: post.status });
    setMessage("");
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch(selectedId ? `/api/admin/blog/${selectedId}` : "/api/admin/blog", {
        method: selectedId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editor),
      });
      const result = await response.json() as { post?: BlogPost; error?: string };
      if (!response.ok || !result.post) throw new Error(result.error ?? "Post could not be saved.");
      setPosts((current) => [result.post!, ...current.filter((post) => post.id !== result.post!.id)]);
      setSelectedId(result.post.id);
      setMessage(editor.status === "PUBLISHED" ? "Post published." : "Draft saved.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Post could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  return <div>
    <div className="admin-panel-heading"><div><span className="eyebrow">Editorial</span><h1 className="admin-heading">Blog publishing</h1></div><button className="button button-secondary button-small" type="button" onClick={() => { setSelectedId(null); setEditor(emptyPost); setMessage(""); }}><FilePlus2 size={15} /> New post</button></div>
    <p className="muted">Draft and publish articles. Published posts appear under the public Insights page.</p>
    {error && <p className="form-status error" role="alert">{error}</p>}
    {message && <p className="form-status success" role="status">{message}</p>}
    <div className="admin-blog-layout">
      <aside className="admin-panel"><h2>Recent posts</h2>{posts.length === 0 ? <p className="muted">No posts yet.</p> : <div className="admin-post-list">{posts.map((post) => <button type="button" className={`admin-post-option ${selectedId === post.id ? "active" : ""}`} key={post.id} onClick={() => selectPost(post)}><strong>{post.title}</strong><small>{post.status.toLowerCase()} · {post.slug}</small></button>)}</div>}</aside>
      <form className="admin-panel admin-blog-editor" onSubmit={save}>
        <span className="eyebrow">{selectedId ? "Edit post" : "New post"}</span>
        <div className="form-grid" style={{ marginTop: 15 }}>
          <div className="field"><label htmlFor="post-title">Title *</label><input id="post-title" value={editor.title} maxLength={160} onChange={(event) => editField("title", event.target.value)} required /></div>
          <div className="field"><label htmlFor="post-slug">URL slug *</label><input id="post-slug" value={editor.slug} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={100} onChange={(event) => editField("slug", event.target.value)} required /></div>
          <div className="field field-full"><label htmlFor="post-summary">Summary *</label><textarea id="post-summary" value={editor.summary} maxLength={500} onChange={(event) => editField("summary", event.target.value)} required /></div>
          <div className="field field-full"><label htmlFor="post-content">Article body * (plain text; line breaks are preserved)</label><textarea id="post-content" className="admin-long-text" value={editor.content} maxLength={20000} onChange={(event) => editField("content", event.target.value)} required /></div>
          <div className="field"><label htmlFor="post-status">Status</label><select id="post-status" value={editor.status} onChange={(event) => editField("status", event.target.value as EditorState["status"])}><option value="DRAFT">Draft</option><option value="PUBLISHED">Publish now</option></select></div>
        </div>
        <button className="button button-primary" style={{ marginTop: 18 }} type="submit" disabled={saving}>{saving ? "Saving…" : <><Save size={16} /> {editor.status === "PUBLISHED" ? "Save and publish" : "Save draft"}</>}</button>
      </form>
    </div>
  </div>;
}
