import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Compass, MessagesSquare, Rocket, ScanSearch } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { CtaBand } from "@/components/ui";

export const metadata: Metadata = { title: "How It Works", description: "See how Enqodex moves from business discovery to thoughtful AI and technology delivery." };

const phases = [
  { icon: MessagesSquare, title: "Listen and understand", text: "We discuss the people, processes, systems, and outcomes involved. A clear problem helps avoid building technology in search of a purpose." },
  { icon: ScanSearch, title: "Explore the options", text: "We consider where AI, automation, or a simpler digital improvement may fit—and surface dependencies, risks, and constraints early." },
  { icon: Compass, title: "Agree the approach", text: "Together, we define scope, responsibilities, review points, and realistic measures for the work." },
  { icon: Rocket, title: "Build and learn", text: "We implement in manageable steps, review with stakeholders, and identify what to adjust before moving forward." },
];

export default function HowItWorksPage() {
  return <>
    <PageHero eyebrow="How it works" title="A clear path from business challenge to considered solution." text="No mystery process, no assumed fit. We collaborate with your team to understand the need and agree what a useful next step looks like." />
    <section className="container section-tight"><div className="grid-2">{phases.map(({ icon: Icon, title, text }, index) => <article className="card" key={title}><span className="card-icon"><Icon size={22} /></span><span className="eyebrow">Step 0{index + 1}</span><h2 style={{ marginTop: 13, fontSize: "1.75rem" }}>{title}</h2><p>{text}</p></article>)}</div></section>
    <section className="container section-tight"><div className="split-panel"><div><span className="eyebrow">Clear expectations</span><h2 style={{ marginTop: 14 }}>What you can expect from us.</h2><p className="muted">Every engagement is different, but the principles stay consistent: shared context, transparent scope, and a clear human owner for decisions.</p></div><ul className="benefit-list"><li><Check size={18} /><span>Plain-language explanations of options and trade-offs.</span></li><li><Check size={18} /><span>Agreement on success measures before the work begins.</span></li><li><Check size={18} /><span>Visibility into what is automated and what needs review.</span></li><li><Check size={18} /><span>A chance to assess fit before committing to a broader roadmap.</span></li></ul></div></section>
    <section className="container section-tight"><p className="muted">We do not guarantee specific performance, savings, rankings, or business results. Outcomes depend on your data, systems, users, and implementation decisions.</p><Link href="/services" className="card-link">Explore our solutions <ArrowRight size={15} /></Link></section>
    <CtaBand title="Start with a conversation about your goals." />
  </>;
}
