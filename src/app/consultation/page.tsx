import type { Metadata } from "next";
import { ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { InquiryForm } from "@/components/inquiry-form";
import { PageHero } from "@/components/page-hero";
import { services } from "@/lib/site-data";

export const metadata: Metadata = { title: "Book a Consultation", description: "Request a free introductory consultation about Enqodex AI, automation, and digital solutions." };

export default async function ConsultationPage({ searchParams }: { searchParams: Promise<{ service?: string; request?: string }> }) {
  const query = await searchParams;
  const service = query.service ? services.find((item) => item.slug === query.service) : undefined;
  const kind = query.request === "demo" ? "demo" : "consultation";
  return <>
    <PageHero eyebrow={kind === "demo" ? "Demonstration inquiry" : "Free consultation"} title={kind === "demo" ? "Request a conversation about a tailored demonstration." : "Bring us a challenge. Let’s think it through together."} text={kind === "demo" ? "Try the browser-based simulations in our demo center, then tell us what you’d like to explore. They use sample content and do not connect to live AI or production systems." : "Share what you are hoping to improve. We’ll discuss your context, answer questions, and explore whether there is a useful next step—without pressure."} />
    <section className="container section-tight"><div className="contact-layout">
      <aside className="card"><span className="eyebrow">Your first conversation</span><h2 style={{ marginTop: 14, fontSize: "1.8rem" }}>A thoughtful place to start.</h2><ul className="benefit-list"><li><Check size={18} /><span>Talk through the goals and constraints that matter to you.</span></li><li><Check size={18} /><span>Explore relevant options and questions to consider.</span></li><li><Check size={18} /><span>Agree whether and how to continue.</span></li></ul><p className="form-note" style={{ marginTop: 20 }}>This form requests a consultation; it does not reserve a calendar slot. We’ll follow up to agree on a time. A consultation is an introductory discussion, not a promise of specific results or a substitute for professional advice.</p>{service && <div className="card" style={{ marginTop: 20, padding: 17 }}><span className="eyebrow">You selected</span><h3 style={{ marginTop: 10 }}>{service.name}</h3><p>{service.short}</p></div>}</aside>
      <InquiryForm kind={kind} initialService={service?.name ?? ""} />
    </div><p className="muted" style={{ marginTop: 28 }}>Prefer email? <Link className="card-link" href="/contact">Contact us <ArrowRight size={15} /></Link></p></section>
  </>;
}
