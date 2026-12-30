"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, LoaderCircle } from "lucide-react";

export function AdminLoginForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.get("email"), password: form.get("password") }),
      });
      const result = await response.json() as { success?: boolean; error?: string };
      if (!response.ok || !result.success) throw new Error(result.error ?? "Sign-in failed.");
      router.replace("/admin");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Sign-in failed. Try again.");
    } finally {
      setPending(false);
    }
  }

  return <form className="form-card" onSubmit={submit}>
    <span className="eyebrow">Enqodex workspace</span>
    <h1 style={{ marginTop: 15, fontSize: "2.15rem" }}>Admin sign in</h1>
    <p className="muted">Use the administrator credentials configured for this deployment.</p>
    {!configured && <p className="form-status error" role="status">Admin sign-in is not configured yet. Add the required environment settings as described in the project README.</p>}
    <div className="form-grid" style={{ marginTop: 20 }}>
      <div className="field field-full"><label htmlFor="admin-email">Admin email</label><input id="admin-email" name="email" type="email" autoComplete="username" maxLength={254} required disabled={!configured} /></div>
      <div className="field field-full"><label htmlFor="admin-password">Password</label><input id="admin-password" name="password" type="password" autoComplete="current-password" maxLength={256} required disabled={!configured} /></div>
    </div>
    <button className="button button-primary" style={{ marginTop: 20 }} type="submit" disabled={!configured || pending}>
      {pending ? <><LoaderCircle size={17} className="animate-spin" /> Signing in…</> : <>Sign in <ArrowRight size={16} /></>}
    </button>
    {error && <p className="form-status error" role="alert">{error}</p>}
  </form>;
}
