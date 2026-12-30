import type { Metadata } from "next";
import { Check, Compass, Lightbulb, ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { CtaBand } from "@/components/ui";
import { getContentBlock } from "@/lib/public-content";

export const metadata: Metadata = { title: "About Enqodex", description: "Learn about Enqodex and our practical, human-led approach to AI and technology." };
export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const aboutIntro = await getContentBlock("about-intro");
  return <>
    <PageHero eyebrow="About Enqodex" title="Technology should move your business forward—and bring people with it." text={aboutIntro?.body ?? "We help organizations explore AI, automation, and digital technology with a clear view of what matters, what is practical, and where people need to stay involved."} />
    <section className="container section-tight"><div className="split-panel"><div><span className="eyebrow">What guides us</span><h2 style={{ marginTop: 14 }}>Useful first. Impressive second.</h2><p className="muted">Our role is to make complex technology understandable and connect it to a real business need. We favor thoughtful scope, clear communication, and solutions that fit the people who will use them.</p></div><ul className="benefit-list"><li><Compass size={18} /><span><strong>Start with context.</strong> Learn about your goals, users, tools, and constraints.</span></li><li><Lightbulb size={18} /><span><strong>Recommend with care.</strong> Choose technology because it fits—not because it is fashionable.</span></li><li><ShieldCheck size={18} /><span><strong>Design responsibly.</strong> Keep privacy, security, oversight, and limitations in view.</span></li><li><Check size={18} /><span><strong>Work transparently.</strong> Align on scope, expectations, and the next decision.</span></li></ul></div></section>
    <section className="container section-tight"><span className="eyebrow">A broader technology partner</span><h2 style={{ marginTop: 14 }}>From customer experience to the systems behind it.</h2><p className="lead">Enqodex brings together AI solutions, process automation, marketing workflows, software integration, and digital experiences. Website development is part of that picture—not the whole story.</p><p className="muted">We do not claim client results, awards, or years in business on this site. Our focus is on understanding each opportunity and agreeing on an approach that can be evaluated honestly.</p></section>
    <CtaBand title="Have a challenge you’d like to explore?" />
  </>;
}
