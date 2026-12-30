import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { CategoryCard, CtaBand, ServiceCard } from "@/components/ui";
import { serviceCategories } from "@/lib/site-data";
import { getPublishedServices } from "@/lib/service-catalog";

export const metadata: Metadata = { title: "AI, Automation & Digital Services", description: "Explore Enqodex AI, business automation, marketing, digital, and advanced technology services." };
export const dynamic = "force-dynamic";

const categoryDetails = [
  "AI-powered customer conversations, support, and sales experiences.",
  "Connected processes that help teams spend less time on repetitive work.",
  "Practical AI assistance for marketing, content, and campaign workflows.",
  "Websites, applications, and digital transformation support.",
  "Custom AI, integrations, private deployment, and enterprise planning.",
];

export default async function ServicesPage() {
  const services = await getPublishedServices();
  return <>
    <PageHero eyebrow="What we do" title="A broad technology toolkit. One thoughtful partner." text={`Explore ${services.length} services across AI, automation, marketing, digital experiences, and custom technology. We shape each engagement around the work you need to improve.`} />
    <section className="container section-tight"><div className="grid-3">{serviceCategories.map((category, index) => <CategoryCard key={category.name} name={category.name} count={services.filter((service) => service.category === category.name).length} href={`#category-${index}`} description={categoryDetails[index]} />)}</div></section>
    {serviceCategories.map((category, index) => <section className="container section-tight" id={`category-${index}`} key={category.name}>
      <span className="eyebrow">{category.name}</span><h2 style={{ marginTop: 14 }}>{category.name}</h2><p className="lead" style={{ marginBottom: 26 }}>{categoryDetails[index]}</p>
      <div className="grid-3">{services.filter((service) => service.category === category.name).map((service) => <ServiceCard key={service.slug} service={service} />)}</div>
    </section>)}
    <CtaBand title="Not sure which solution fits?" text="Tell us about the challenge. We’ll help you explore a suitable next step." />
  </>;
}
