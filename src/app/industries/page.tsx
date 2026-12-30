import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { CtaBand, IndustryCard } from "@/components/ui";
import { industries } from "@/lib/site-data";

export const metadata: Metadata = { title: "Industries We Serve", description: "Explore practical AI and technology ideas for hospitality, healthcare, retail, professional services, and more." };

export default function IndustriesPage() {
  return <>
    <PageHero eyebrow="Industries" title="Technology shaped around your world." text="We work across industries, learning the workflows, customer expectations, and practical constraints that make each business different." />
    <section className="container section-tight"><div className="grid-3">{industries.map((industry) => <IndustryCard key={industry.slug} industry={industry} />)}</div></section>
    <CtaBand title="Your business is more than an industry label." text="Share the challenge in your own words and we’ll start with your context." />
  </>;
}
