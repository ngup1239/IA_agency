import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { CtaBand, SectionHeading, ServiceCard } from "@/components/ui";
import { getPublishedServices } from "@/lib/service-catalog";

export const metadata: Metadata = { title: "AI Solutions", description: "Discover practical AI customer experience, marketing, agent, analytics, and integration solutions from Enqodex." };

const picks = ["ai-voice-agents", "ai-receptionists", "ai-chatbots", "whatsapp-ai-assistants", "ai-knowledge-assistants", "custom-ai-agents", "ai-powered-data-analysis", "ai-consulting-strategy"];

export const dynamic = "force-dynamic";

export default async function AiSolutionsPage() {
  const services = await getPublishedServices();
  return <>
    <PageHero eyebrow="AI solutions" title="Put AI to work where it can make a difference." text="Explore customer-facing assistants, team knowledge tools, AI-enabled workflows, analytics, and custom solutions—designed with your data, people, and responsibilities in mind." />
    <section className="container section-tight"><div className="split-panel"><div><span className="eyebrow">Designed with purpose</span><h2 style={{ marginTop: 14 }}>Start with a real business question.</h2><p className="muted">AI is not the right answer to every challenge. We help you assess fit, define boundaries, and select a sensible approach before moving into implementation.</p></div><ul className="benefit-list"><li>✓ <span>Understand the task, audience, and source information.</span></li><li>✓ <span>Set review, privacy, and escalation expectations.</span></li><li>✓ <span>Test with representative scenarios before expanding.</span></li><li>✓ <span>Agree how the solution will be monitored and improved.</span></li></ul></div></section>
    <section className="container section-tight"><SectionHeading eyebrow="Explore AI services" title="Useful AI, built around the work" /><div className="grid-3">{services.filter((service) => picks.includes(service.slug)).map((service) => <ServiceCard key={service.slug} service={service} />)}</div><p className="muted" style={{ marginTop: 25 }}>See also <Link href="/business-automation" className="card-link">Business automation <span aria-hidden="true">→</span></Link> and <Link href="/digital-solutions" className="card-link">Digital solutions <span aria-hidden="true">→</span></Link>.</p></section>
    <CtaBand title="Explore where AI could fit in your business." />
  </>;
}
