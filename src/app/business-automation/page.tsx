import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { CtaBand, SectionHeading, ServiceCard } from "@/components/ui";
import { getPublishedServices } from "@/lib/service-catalog";

export const metadata: Metadata = { title: "Business Automation", description: "Explore workflow, CRM, document, reporting, and process automation services from Enqodex." };
const picks = ["business-process-automation", "workflow-automation", "crm-automation", "email-automation", "document-processing-ocr", "invoice-data-entry-automation", "ai-reporting-analytics", "ai-knowledge-assistants"];

export const dynamic = "force-dynamic";

export default async function BusinessAutomationPage() {
  const services = await getPublishedServices();
  return <>
    <PageHero eyebrow="Business automation" title="Give people more room for work that needs them." text="Connect repeatable steps across your tools and teams. We design automation with clear ownership, useful exception handling, and people involved where judgement matters." />
    <section className="container section-tight"><div className="split-panel"><div><span className="eyebrow">Automation, with oversight</span><h2 style={{ marginTop: 14 }}>Make the handoffs visible.</h2><p className="muted">Good automation is more than fewer clicks. It should make responsibilities clear, keep exceptions findable, and fit the way your teams actually work.</p></div><ul className="benefit-list"><li>✓ <span>Map the process before automating it.</span></li><li>✓ <span>Keep humans involved in sensitive or consequential steps.</span></li><li>✓ <span>Design clear errors, escalations, and auditability.</span></li><li>✓ <span>Measure the workflow against agreed operational goals.</span></li></ul></div></section>
    <section className="container section-tight"><SectionHeading eyebrow="Explore automation" title="Practical improvements across everyday operations" /><div className="grid-3">{services.filter((service) => picks.includes(service.slug)).map((service) => <ServiceCard key={service.slug} service={service} />)}</div></section>
    <CtaBand title="Find the friction in your workflows." text="Tell us which tasks or handoffs are taking attention. We’ll help you explore where automation may—or may not—make sense." />
  </>;
}
