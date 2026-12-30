"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, FileText, Mail, Settings2 } from "lucide-react";

type Analytics = {
  total: number;
  newCount: number;
  inProgress: number;
  resolved: number;
  serviceCount: number;
  publishedPosts: number;
  days: { date: string; count: number }[];
};

export default function AdminOverviewPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/analytics", { cache: "no-store" })
      .then(async (response) => {
        const result = await response.json() as Analytics & { error?: string };
        if (!response.ok) throw new Error(result.error ?? "Analytics could not be loaded.");
        setAnalytics(result);
      })
      .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Analytics could not be loaded."));
  }, []);

  const cards = [
    ["Total inquiries", analytics?.total ?? "—", Mail],
    ["Needs attention", analytics?.newCount ?? "—", ArrowRight],
    ["Published services", analytics?.serviceCount ?? "—", Settings2],
    ["Published posts", analytics?.publishedPosts ?? "—", FileText],
  ] as const;

  return <div>
    <span className="eyebrow">Overview</span>
    <h1 className="admin-heading">Business dashboard</h1>
    <p className="muted">Manage incoming inquiries and keep public content up to date.</p>
    {error && <p className="form-status error" role="alert">{error}</p>}
    <div className="admin-stat-grid">{cards.map(([label, value, Icon]) => <article className="admin-stat" key={label}><span className="card-icon"><Icon size={19} /></span><small>{label}</small><strong>{value}</strong></article>)}</div>
    {analytics && <section className="admin-panel">
      <div className="admin-panel-heading"><div><span className="eyebrow">Recent activity</span><h2>Inquiry requests · last 7 days</h2></div><Link className="card-link" href="/admin/inquiries">Review inquiries <ArrowRight size={15} /></Link></div>
      <div className="admin-chart" role="img" aria-label="Inquiry counts for the last seven days">{analytics.days.map((day) => {
        const max = Math.max(1, ...analytics.days.map((item) => item.count));
        return <div className="admin-chart-column" key={day.date}><span>{day.count}</span><i style={{ height: `${Math.max(5, day.count / max * 100)}%` }} /><small>{new Date(`${day.date}T00:00:00`).toLocaleDateString(undefined, { weekday: "short" })}</small></div>;
      })}</div>
      <div className="admin-status-row"><span>New <strong>{analytics.newCount}</strong></span><span>In progress <strong>{analytics.inProgress}</strong></span><span>Resolved <strong>{analytics.resolved}</strong></span></div>
    </section>}
    {error.includes("DATABASE_URL") && <section className="admin-panel"><span className="eyebrow">Database setup needed</span><h2>Connect PostgreSQL to enable management.</h2><p className="muted">Configure DATABASE_URL, run the Prisma migration and seed commands, then refresh this dashboard. See README.md for setup.</p></section>}
  </div>;
}
