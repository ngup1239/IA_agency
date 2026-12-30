import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { CtaBand, SectionHeading, ServiceCard } from "@/components/ui";
import { getPublishedServices } from "@/lib/service-catalog";

export const metadata: Metadata = { title: "Digital Solutions", description: "Explore website, e-commerce, application, SEO, and digital transformation services from Enqodex." };
const picks = ["professional-website-development", "e-commerce-development", "landing-page-development", "website-redesign", "seo-optimization", "web-application-development", "website-maintenance", "digital-transformation-consulting"];

export const dynamic = "force-dynamic";

export default async function DigitalSolutionsPage() {
  const services = await getPublishedServices();
  return <>
    <PageHero eyebrow="Digital solutions" title="Build digital experiences that move your business forward." text="Websites and software are part of a broader technology picture. We create useful digital foundations that support your customers, teams, and future plans." />
    <section className="container section-tight"><div className="split-panel"><div><span className="eyebrow">Digital, connected</span><h2 style={{ marginTop: 14 }}>Your digital experience is more than a homepage.</h2><p className="muted">We consider discoverability, content, accessibility, customer journeys, and the systems behind the screen—not just the visual design.</p></div><ul className="benefit-list"><li>✓ <span>Responsive, accessible customer experiences.</span></li><li>✓ <span>Web systems connected to your business needs.</span></li><li>✓ <span>Practical foundations for future integrations.</span></li><li>✓ <span>Clear advice on priorities and ongoing care.</span></li></ul></div></section>
    <section className="container section-tight"><SectionHeading eyebrow="Explore digital services" title="Create a stronger digital foundation" /><div className="grid-3">{services.filter((service) => picks.includes(service.slug)).map((service) => <ServiceCard key={service.slug} service={service} />)}</div></section>
    <CtaBand title="Have a digital project in mind?" />
  </>;
}
