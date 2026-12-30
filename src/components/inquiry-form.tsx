"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpRight, LoaderCircle } from "lucide-react";
import { services } from "@/lib/site-data";

type InquiryFormProps = { kind: "contact" | "consultation" | "demo"; initialService?: string };

export function InquiryForm({ kind, initialService = "" }: InquiryFormProps) {
  const [pending, setPending] = useState(false);
  const [minimumDate, setMinimumDate] = useState("");
  const [status, setStatus] = useState<{ kind: "error" | "success"; text: string } | null>(null);

  useEffect(() => {
    const today = new Date();
    setMinimumDate(`${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`);
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setStatus(null);
    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());
    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, kind }),
      });
      const result = await response.json() as { success?: boolean; error?: string; message?: string };
      if (!response.ok || !result.success) {
        throw new Error(result.error ?? "We couldn’t send your message. Please try again or contact us by email.");
      }
      form.reset();
      setStatus({ kind: "success", text: result.message ?? "Thanks for reaching out. Your inquiry has been recorded." });
    } catch (error) {
      setStatus({ kind: "error", text: error instanceof Error ? error.message : "We couldn’t send your message. Please try again." });
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="form-card" onSubmit={submit}>
      <h2 style={{ fontSize: "1.75rem" }}>{kind === "consultation" ? "Let’s find a time to talk." : kind === "demo" ? "What would you like to see?" : "Tell us what you’re working on."}</h2>
      <p className="muted" style={{ fontSize: ".92rem" }}>A few details help us prepare a useful first conversation.</p>
      <div className="form-grid">
        <div className="field">
          <label htmlFor={`${kind}-name`}>Your name *</label>
          <input id={`${kind}-name`} name="name" autoComplete="name" maxLength={100} required />
        </div>
        <div className="field">
          <label htmlFor={`${kind}-business`}>Business name *</label>
          <input id={`${kind}-business`} name="business" autoComplete="organization" maxLength={120} required />
        </div>
        <div className="field">
          <label htmlFor={`${kind}-email`}>Work email *</label>
          <input id={`${kind}-email`} name="email" type="email" autoComplete="email" maxLength={254} required />
        </div>
        <div className="field">
          <label htmlFor={`${kind}-phone`}>Phone (optional)</label>
          <input id={`${kind}-phone`} name="phone" type="tel" autoComplete="tel" maxLength={30} />
        </div>
        {kind === "consultation" && <div className="field field-full">
          <label htmlFor={`${kind}-preferred-date`}>Preferred day to talk (optional)</label>
          <input id={`${kind}-preferred-date`} name="preferredDate" type="date" min={minimumDate} />
        </div>}
        {kind === "consultation" && <div className="field field-full">
          <label htmlFor={`${kind}-preferred-time`}>Preferred time window (optional)</label>
          <select id={`${kind}-preferred-time`} name="preferredTime" defaultValue="">
            <option value="">No preference</option>
            <option value="Morning">Morning</option>
            <option value="Afternoon">Afternoon</option>
          </select>
        </div>}
        <div className="field field-full">
          <label htmlFor={`${kind}-service`}>What are you interested in?</label>
          <select id={`${kind}-service`} name="service" defaultValue={initialService}>
            <option value="">Not sure yet / something else</option>
            {services.map((service) => <option key={service.slug} value={service.name}>{service.name}</option>)}
          </select>
        </div>
        <div className="field field-full">
          <label htmlFor={`${kind}-requirements`}>What would you like to improve? *</label>
          <textarea id={`${kind}-requirements`} name="requirements" maxLength={3000} required placeholder="A short overview is perfect. Please don't include sensitive personal or confidential information." />
        </div>
        <div className="visually-hidden" aria-hidden="true">
          <label htmlFor={`${kind}-website`}>Leave this field empty</label>
          <input id={`${kind}-website`} name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <input type="hidden" name="source" value={kind} />
      </div>
      <button className="button button-primary" style={{ marginTop: 20 }} type="submit" disabled={pending}>
        {pending ? <><LoaderCircle size={17} className="animate-spin" /> Sending…</> : <>Send inquiry <ArrowUpRight size={16} /></>}
      </button>
      <p className="form-note">By submitting, you agree we may use these details to respond to your inquiry. Please see our <a href="/privacy" style={{ textDecoration: "underline" }}>Privacy Policy</a>.</p>
      {status && <p className={`form-status ${status.kind}`} role="status" aria-live="polite">{status.text}</p>}
    </form>
  );
}
