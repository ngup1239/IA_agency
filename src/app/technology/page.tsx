import type { Metadata } from "next";
import { ArrowRight, Blocks, Braces, Database, Fingerprint, Network, Workflow } from "lucide-react";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { CtaBand } from "@/components/ui";

export const metadata: Metadata = {
  title: "Technology & Innovation",
  description: "Learn how Enqodex approaches AI, integrations, automation, privacy, and digital technology.",
};

const capabilities = [
  { icon: Braces, title: "AI applications", text: "Conversational experiences, knowledge tools, and task-focused AI concepts shaped around the right information and review boundaries." },
  { icon: Workflow, title: "Automation and orchestration", text: "Workflow design that connects systems and teams while making exceptions, ownership, and handoffs visible." },
  { icon: Network, title: "Integration thinking", text: "Consider how APIs, business software, and existing data flows can work together before committing to an architecture." },
  { icon: Database, title: "Data and analytics", text: "Explore data preparation, reporting, and analysis with attention to quality, permissions, and how outputs are used." },
  { icon: Fingerprint, title: "Privacy and security", text: "Discuss data access, deployment options, retention, and governance in the context of each solution and its risk." },
  { icon: Blocks, title: "Digital products", text: "Build accessible web experiences and applications that can serve as a strong foundation for future capabilities." },
];

export default function TechnologyPage() {
  return <>
    <PageHero eyebrow="Technology & innovation" title="Use the right technology, in the right way." text="We work across AI, automation, integration, data, and digital product design. Architecture choices should follow your requirements—not the other way around." />
    <section className="container section-tight"><div className="grid-3">{capabilities.map(({ icon: Icon, ...item }) => <article className="card" key={item.title}><span className="card-icon"><Icon size={22} /></span><h2 style={{ fontSize: "1.45rem" }}>{item.title}</h2><p>{item.text}</p></article>)}</div></section>
    <section className="container section-tight"><div className="split-panel"><div><span className="eyebrow">Technology is contextual</span><h2 style={{ marginTop: 14 }}>Fit, governance, and people matter as much as the model.</h2><p className="muted">We don’t claim every solution needs generative AI, that a particular model is right for every workload, or that a technology choice removes the need for human accountability.</p></div><ul className="benefit-list"><li><Fingerprint size={18} /><span>Identify sensitive information and access boundaries early.</span></li><li><Database size={18} /><span>Understand data quality, ownership, and retention needs.</span></li><li><Workflow size={18} /><span>Make failures, exceptions, and human review part of the design.</span></li><li><Network size={18} /><span>Plan integrations and operational support realistically.</span></li></ul></div></section>
    <section className="container section-tight"><h2>Explore related solutions</h2><div className="grid-3" style={{ marginTop: 25 }}><Link className="card" href="/ai-solutions"><h3>AI solutions</h3><p>Customer experiences, knowledge tools, and custom AI.</p><span className="card-link">Explore AI <ArrowRight size={15} /></span></Link><Link className="card" href="/business-automation"><h3>Business automation</h3><p>Practical workflows with clear handoffs and human oversight.</p><span className="card-link">Explore automation <ArrowRight size={15} /></span></Link><Link className="card" href="/digital-solutions"><h3>Digital solutions</h3><p>Web, application, and digital transformation capabilities.</p><span className="card-link">Explore digital <ArrowRight size={15} /></span></Link></div></section>
    <CtaBand title="Let’s explore the technology behind your next step." />
  </>;
}
