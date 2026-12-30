import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { CtaBand } from "@/components/ui";
import { DemoCenter } from "@/components/demo-center";

export const metadata: Metadata = {
  title: "Interactive Demo Center",
  description: "Explore clearly labeled interactive simulations of AI, automation, document processing, marketing, video, and web concepts.",
};

export default function DemosPage() {
  return <>
    <PageHero eyebrow="Interactive demo center" title="See the idea. Understand the workflow." text="Explore hands-on examples of what AI and digital technology could look like in practice. Every experience here is a local simulation using sample content—not a live AI service or a production integration." />
    <section className="container section-tight"><DemoCenter /></section>
    <section className="container section-tight"><div className="card"><span className="eyebrow">A note about these demos</span><h2 style={{ marginTop: 14, fontSize: "1.8rem" }}>Designed to explain, not to overpromise.</h2><p className="muted">The interactions use scripted replies, fictional sample data, and browser-only state. They don’t transmit demo input to an AI provider, connect to a phone system, process uploaded documents, or represent client results. A real solution would need discovery, appropriate integrations, testing, and human oversight.</p></div></section>
    <CtaBand title="Have a use case you’d like to explore?" text="Tell us about your context and we can discuss what a tailored, clearly scoped demonstration could include." />
  </>;
}
