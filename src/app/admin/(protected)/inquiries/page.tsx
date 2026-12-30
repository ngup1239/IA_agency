"use client";

import { useEffect, useState } from "react";
import { Check, RefreshCw } from "lucide-react";

type Inquiry = {
  id: string;
  kind: "CONTACT" | "CONSULTATION" | "DEMO";
  name: string;
  business: string;
  email: string;
  phone: string | null;
  preferredDate: string | null;
  preferredTime: string | null;
  service: string | null;
  requirements: string;
  status: "NEW" | "IN_PROGRESS" | "RESOLVED";
  createdAt: string;
};

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("ALL");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/inquiries", { cache: "no-store" });
      const result = await response.json() as { inquiries?: Inquiry[]; error?: string };
      if (!response.ok) throw new Error(result.error ?? "Inquiries could not be loaded.");
      setInquiries(result.inquiries ?? []);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Inquiries could not be loaded.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  async function updateStatus(id: string, status: Inquiry["status"]) {
    setError("");
    try {
      const response = await fetch(`/api/admin/inquiries/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Status update failed.");
      setInquiries((items) => items.map((item) => item.id === id ? { ...item, status } : item));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Status update failed.");
    }
  }

  const visible = filter === "ALL" ? inquiries : inquiries.filter((item) => item.status === filter);
  return <div>
    <div className="admin-panel-heading"><div><span className="eyebrow">Customer requests</span><h1 className="admin-heading">Inquiries</h1></div><button className="button button-secondary button-small" type="button" onClick={() => void load()}><RefreshCw size={15} /> Refresh</button></div>
    <div className="admin-toolbar"><label htmlFor="inquiry-filter">Filter by status</label><select id="inquiry-filter" value={filter} onChange={(event) => setFilter(event.target.value)}><option value="ALL">All statuses</option><option value="NEW">New</option><option value="IN_PROGRESS">In progress</option><option value="RESOLVED">Resolved</option></select><span className="muted">{visible.length} of {inquiries.length} recent requests</span></div>
    {error && <p className="form-status error" role="alert">{error}</p>}
    {loading ? <p className="muted">Loading inquiries…</p> : visible.length === 0 ? <div className="admin-panel"><p className="muted">{error ? "Inquiry data is unavailable until the database is configured." : "No inquiries match this view yet."}</p></div> :
      <div className="admin-inquiry-list">{visible.map((inquiry) => <article className="admin-panel admin-inquiry" key={inquiry.id}>
        <div className="admin-inquiry-heading"><div><span className="service-pill">{inquiry.kind.toLowerCase()}</span><h2>{inquiry.name} · {inquiry.business}</h2><p className="muted">{new Date(inquiry.createdAt).toLocaleString()} · <a href={`mailto:${inquiry.email}`}>{inquiry.email}</a></p></div><select aria-label={`Status for ${inquiry.name}`} value={inquiry.status} onChange={(event) => void updateStatus(inquiry.id, event.target.value as Inquiry["status"])}><option value="NEW">New</option><option value="IN_PROGRESS">In progress</option><option value="RESOLVED">Resolved</option></select></div>
        <p>{inquiry.requirements}</p>
        <div className="admin-inquiry-meta"><span>Service: {inquiry.service || "Not specified"}</span>{inquiry.phone && <a href={`tel:${inquiry.phone}`}>Phone: {inquiry.phone}</a>}{inquiry.preferredDate && <span>Preferred: {new Date(inquiry.preferredDate).toLocaleDateString()} · {inquiry.preferredTime || "No time preference"}</span>}</div>
        {inquiry.status === "RESOLVED" && <span className="card-link"><Check size={15} /> Resolved</span>}
      </article>)}</div>}
  </div>;
}
