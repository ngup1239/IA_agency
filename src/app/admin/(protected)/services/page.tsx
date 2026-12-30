"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Check, RefreshCw, Save } from "lucide-react";

type ServiceRow = {
  slug: string;
  name: string;
  category: string;
  short: string;
  published: boolean;
  sortOrder: number;
};

export default function AdminServicesPage() {
  const [services, setServices] = useState<ServiceRow[]>([]);
  const [filter, setFilter] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState("");
  const [saving, setSaving] = useState("");

  async function load() {
    setError("");
    try {
      const response = await fetch("/api/admin/services", { cache: "no-store" });
      const result = await response.json() as { services?: ServiceRow[]; error?: string };
      if (!response.ok) throw new Error(result.error ?? "Services could not be loaded.");
      setServices(result.services ?? []);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Services could not be loaded.");
    }
  }

  useEffect(() => { void load(); }, []);

  function edit(slug: string, patch: Partial<ServiceRow>) {
    setServices((items) => items.map((item) => item.slug === slug ? { ...item, ...patch } : item));
    setSaved("");
  }

  async function save(event: FormEvent<HTMLFormElement>, service: ServiceRow) {
    event.preventDefault();
    setSaving(service.slug);
    setError("");
    setSaved("");
    try {
      const response = await fetch("/api/admin/services", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(service),
      });
      const result = await response.json() as { service?: ServiceRow; error?: string };
      if (!response.ok || !result.service) throw new Error(result.error ?? "Service could not be saved.");
      setServices((items) => items.map((item) => item.slug === service.slug ? result.service! : item));
      setSaved(service.slug);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Service could not be saved.");
    } finally {
      setSaving("");
    }
  }

  const visible = useMemo(() => services.filter((service) => `${service.name} ${service.category}`.toLowerCase().includes(filter.toLowerCase())), [services, filter]);
  return <div>
    <div className="admin-panel-heading"><div><span className="eyebrow">Public catalog</span><h1 className="admin-heading">Service management</h1></div><button className="button button-secondary button-small" type="button" onClick={() => void load()}><RefreshCw size={15} /> Refresh</button></div>
    <p className="muted">Edit public service titles, summaries, visibility, and display order. Detailed service content remains in the maintained catalog.</p>
    <div className="admin-toolbar"><label htmlFor="service-search">Find a service</label><input id="service-search" value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Search by name or category" /><span className="muted">{visible.length} services</span></div>
    {error && <p className="form-status error" role="alert">{error}</p>}
    {saved && <p className="form-status success" role="status">Service saved. Its public page will use the updated details.</p>}
    {visible.length === 0 && !error ? <div className="admin-panel"><p className="muted">No service records loaded yet. Configure PostgreSQL, run migrations, and seed the catalog first.</p></div> :
      <div className="admin-service-list">{visible.map((service) => <form className="admin-panel admin-service-form" key={service.slug} onSubmit={(event) => void save(event, service)}>
        <div className="admin-service-title"><div><span className="eyebrow">{service.category}</span><h2>{service.name}</h2></div><label className="admin-checkbox"><input type="checkbox" checked={service.published} onChange={(event) => edit(service.slug, { published: event.target.checked })} /> Published</label></div>
        <div className="form-grid">
          <div className="field"><label htmlFor={`service-name-${service.slug}`}>Public name</label><input id={`service-name-${service.slug}`} value={service.name} maxLength={100} onChange={(event) => edit(service.slug, { name: event.target.value })} required /></div>
          <div className="field"><label htmlFor={`service-order-${service.slug}`}>Display order</label><input id={`service-order-${service.slug}`} type="number" min={0} max={1000} value={service.sortOrder} onChange={(event) => edit(service.slug, { sortOrder: Number(event.target.value) })} required /></div>
          <div className="field field-full"><label htmlFor={`service-summary-${service.slug}`}>Public summary</label><textarea id={`service-summary-${service.slug}`} value={service.short} maxLength={500} onChange={(event) => edit(service.slug, { short: event.target.value })} required /></div>
        </div>
        <button className="button button-secondary button-small" type="submit" disabled={saving === service.slug}>{saving === service.slug ? "Saving…" : saved === service.slug ? <><Check size={15} /> Saved</> : <><Save size={15} /> Save service</>}</button>
      </form>)}</div>}
  </div>;
}
