import type { Metadata } from "next";
import { ArrowUpRight, Blocks, Workflow, MessagesSquare } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { CtaBand } from "@/components/ui";

export const metadata: Metadata = {
  title: "Portfolio & Case Study Concepts",
  description: "Explore clearly labeled illustrative concepts showing how Enqodex approaches business technology challenges.",
};

const concepts = [
  {
    icon: MessagesSquare,
    category: "Customer experience concept",
    title: "A more organized appointment inquiry",
    context: "Illustrative clinic scenario",
    challenge: "A small clinic team wants a more consistent way to collect appointment requests and common questions.",
    approach: "Explore an approved-information assistant, structured request capture, and a human confirmation step.",
    measure: "Potential evaluation areas: request completeness, routing clarity, and staff review effort.",
  },
  {
    icon: Workflow,
    category: "Operations concept",
    title: "An invoice review workflow",
    context: "Illustrative operations scenario",
    challenge: "A team spends time moving invoice details from documents into a review queue.",
    approach: "Consider field extraction with validation, exception routing, and a person approving records before use.",
    measure: "Potential evaluation areas: extraction quality on representative samples, exceptions, and review time.",
  },
  {
    icon: Blocks,
    category: "Digital experience concept",
    title: "A clearer product discovery journey",
    context: "Illustrative retail scenario",
    challenge: "Customers need help finding the right product information across a growing catalog.",
    approach: "Map a simpler discovery experience and assess whether a knowledge-grounded assistant is appropriate.",
    measure: "Potential evaluation areas: findability, answer quality, accessibility, and helpful support handoffs.",
  },
];

export default function PortfolioPage() {
  return <>
    <PageHero eyebrow="Portfolio & case study concepts" title="A transparent look at how we think through a challenge." text="These illustrative concepts demonstrate our approach. They are not client projects, testimonials, or evidence of results achieved." />
    <section className="container section-tight"><div className="grid-3">{concepts.map(({ icon: Icon, ...concept }) => <article className="card" key={concept.title}><span className="card-icon"><Icon size={22} /></span><span className="eyebrow">{concept.category}</span><h2 style={{ marginTop: 14, fontSize: "1.55rem" }}>{concept.title}</h2><p className="service-pill" style={{ display: "inline-block", margin: "0 0 14px" }}>{concept.context}</p><p><strong>Challenge</strong><br /><span className="muted">{concept.challenge}</span></p><p><strong>Possible approach</strong><br /><span className="muted">{concept.approach}</span></p><p><strong>What to evaluate</strong><br /><span className="muted">{concept.measure}</span></p></article>)}</div></section>
    <section className="container section-tight"><div className="split-panel"><div><span className="eyebrow">How we think about outcomes</span><h2 style={{ marginTop: 14 }}>Evidence before a success story.</h2><p className="muted">Real project results depend on the baseline, implementation, adoption, and the measures that matter to each business. We don’t publish fabricated metrics or imply that these concepts are completed engagements.</p></div><ul className="benefit-list"><li><ArrowUpRight size={18} /><span>Agree measurable goals before development begins.</span></li><li><ArrowUpRight size={18} /><span>Test with representative situations and users.</span></li><li><ArrowUpRight size={18} /><span>Review limitations, exceptions, and operational fit.</span></li><li><ArrowUpRight size={18} /><span>Share outcomes only when they can be supported accurately.</span></li></ul></div></section>
    <CtaBand title="Have a challenge that needs its own approach?" />
  </>;
}
