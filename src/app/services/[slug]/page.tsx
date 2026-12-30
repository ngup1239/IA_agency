import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { CtaBand, ServiceVisual } from "@/components/ui";
import { faqs } from "@/lib/site-data";
import { getPublishedService, getPublishedServices } from "@/lib/service-catalog";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const service = await getPublishedService(slug);
  return service ? { title: service.name, description: service.short } : {};
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = await getPublishedService(slug);
  if (!service) notFound();
  const services = await getPublishedServices();
  const related = services.filter((item) => item.category === service.category && item.slug !== service.slug).slice(0, 3);
  return <>
    <PageHero eyebrow={service.category} title={service.name} text={service.short} breadcrumbs={[{ label: "Solutions", href: "/services" }, { label: service.name }]} />
    <section className="container section-tight">
      <div className="detail-layout">
        <div>
          <h2>What this solution is</h2>
          <p className="lead">{service.short} We shape the approach around your current systems, the people who use them, and the outcomes that matter to your business.</p>
          <ServiceVisual service={service} />
          <h2 style={{ marginTop: 48 }}>Problems it can help address</h2>
          <ul className="check-list">{service.problems.map((item) => <li key={item}><Check size={17} />{item}</li>)}</ul>
          <h2 style={{ marginTop: 48 }}>Key capabilities</h2>
          <div className="grid-2">{service.features.map((feature, index) => <div className="card" key={feature}><span className="eyebrow">Capability 0{index + 1}</span><h3 style={{ marginTop: 14 }}>{feature}</h3><p>Scoped to your workflows, with clear ownership and appropriate human review.</p></div>)}</div>
          <h2 style={{ marginTop: 48 }}>Real-world use cases</h2>
          <ul className="check-list">{service.useCases.map((item) => <li key={item}><Check size={17} />{item}</li>)}</ul>
          <h2 style={{ marginTop: 48 }}>Potential business benefits</h2>
          <p className="muted">Depending on your processes and implementation, this service may help with:</p>
          <ul className="check-list">{service.benefits.map((item) => <li key={item}><Check size={17} />{item}</li>)}</ul>
          <h2 style={{ marginTop: 48 }}>How it works</h2>
          <p className="muted">{service.process} We agree on success measures and review the result before deciding what to do next.</p>
          <div className="card" style={{ marginTop: 25 }}>
            <span className="eyebrow">Illustrative concept</span>
            <h3 style={{ marginTop: 13 }}>A practical workflow, designed around your team</h3>
            <p>Understand the request → apply agreed rules → route the next step → invite a person to review when needed.</p>
            <p className="form-note">This is a conceptual example, not a live integration or a claim of customer results.</p>
          </div>
        </div>
        <aside className="detail-sidebar">
          <span className="eyebrow">Explore this service</span>
          <h3 style={{ marginTop: 13 }}>Let&apos;s talk about your requirements.</h3>
          <p className="muted" style={{ fontSize: ".9rem" }}>A first conversation helps us understand what would make this useful for your business.</p>
          <Link className="button button-primary" href={`/consultation?service=${service.slug}`} style={{ width: "100%" }}>Request a consultation <ArrowRight size={15} /></Link>
          <p className="form-note">No guaranteed outcomes. Scope and suitability depend on your needs.</p>
        </aside>
      </div>
    </section>
    {related.length > 0 && <section className="container section-tight"><span className="eyebrow">Related services</span><h2 style={{ marginTop: 14 }}>Explore more in {service.category}</h2><div className="grid-3" style={{ marginTop: 25 }}>{related.map((item) => <Link className="card" href={`/services/${item.slug}`} key={item.slug}><h3>{item.name}</h3><p>{item.short}</p><span className="card-link">Explore solution <ArrowRight size={15} /></span></Link>)}</div></section>}
    <section className="container section-tight"><span className="eyebrow">FAQs</span><h2 style={{ marginTop: 14 }}>Questions about {service.name}</h2><div className="faq-list">{faqs.slice(0, 3).map((faq) => <details className="faq-item" key={faq.question}><summary>{faq.question}<span aria-hidden="true">＋</span></summary><p>{faq.answer}</p></details>)}</div></section>
    <CtaBand title={`Ready to explore ${service.name}?`} />
  </>;
}
