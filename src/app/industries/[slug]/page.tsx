import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { CtaBand, ServiceCard } from "@/components/ui";
import { industries, services } from "@/lib/site-data";
import { getPublishedServices } from "@/lib/service-catalog";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const industry = industries.find((item) => item.slug === slug);
  return industry ? { title: industry.name, description: `Explore practical AI and technology solutions for ${industry.name.toLowerCase()} with Enqodex.` } : {};
}

export default async function IndustryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const industry = industries.find((item) => item.slug === slug);
  if (!industry) notFound();
  const publishedServices = await getPublishedServices();
  const related = industry.services
    .map((name) => {
      const original = services.find((service) => service.name === name);
      return original ? publishedServices.find((service) => service.slug === original.slug) : undefined;
    })
    .filter((service) => service !== undefined);
  return <>
    <PageHero eyebrow="Industry solutions" title={`Technology for ${industry.name.toLowerCase()}.`} text={industry.challenge} breadcrumbs={[{ label: "Industries", href: "/industries" }, { label: industry.name }]} />
    <section className="container section-tight">
      <div className="grid-2">
        <div className="card"><span className="eyebrow">Common challenge</span><h2 style={{ marginTop: 14, fontSize: "1.7rem" }}>What teams may be navigating</h2><p className="muted">{industry.challenge} The right response depends on your processes, customers, and existing systems.</p></div>
        <div className="card"><span className="eyebrow">Practical use case</span><h2 style={{ marginTop: 14, fontSize: "1.7rem" }}>A starting point to explore</h2><p className="muted">{industry.useCase}</p><p className="form-note">Illustrative example only; not a live product, client result, or guaranteed outcome.</p></div>
      </div>
      <div className="grid-2" style={{ marginTop: 18 }}>
        <div className="card"><span className="eyebrow">Relevant solutions</span><h3 style={{ marginTop: 14 }}>Ideas worth exploring</h3><ul className="check-list">{industry.solutions.map((item) => <li key={item}><Check size={17} />{item}</li>)}</ul></div>
        <div className="card"><span className="eyebrow">Potential operational benefits</span><h3 style={{ marginTop: 14 }}>What a good fit could support</h3><p className="muted">{industry.benefit} Actual outcomes vary with implementation and context; we agree on realistic measures together.</p></div>
      </div>
    </section>
    <section className="container section-tight"><span className="eyebrow">Recommended services</span><h2 style={{ marginTop: 14 }}>A few relevant places to start</h2><div className="grid-3" style={{ marginTop: 24 }}>{related.map((service) => service && <ServiceCard service={service} key={service.slug} />)}</div></section>
    <CtaBand title={`Let's explore what fits ${industry.name.toLowerCase()}.`} />
  </>;
}
