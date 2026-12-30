import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { CtaBand } from "@/components/ui";
import { DemoCenter } from "@/components/demo-center";

export const metadata: Metadata = {
  title: "Interactive Demo Center",
  description: "Try live AI demonstrations of a chatbot, receptionist, call routing, business automation, document extraction, marketing copy, video clipping, and website concepts.",
};

export default function DemosPage() {
  return <>
    <PageHero eyebrow="Interactive demo center" title="See the idea. Understand the workflow." text="Explore hands-on examples of what AI and digital technology could look like in practice. Every demonstration sends the text you enter to a live AI model and shows the result it generates. They are text-based previews, not production integrations." />
    <section className="container section-tight"><DemoCenter /></section>
    <section className="container section-tight"><div className="card"><span className="eyebrow">A note about these demos</span><h2 style={{ marginTop: 14, fontSize: "1.8rem" }}>Designed to explain, not to overpromise.</h2><p className="muted">Results are generated live by an AI model and may contain mistakes, so review them before relying on them. Your input is sent to an external AI provider, so please avoid personal or confidential information. The demos use fictional sample businesses; they don’t connect to a phone system, process audio, video, images, or scanned files, or represent client results. A real solution would need discovery, appropriate integrations, testing, and human oversight.</p></div></section>
    <CtaBand title="Have a use case you’d like to explore?" text="Tell us about your context and we can discuss what a tailored, clearly scoped demonstration could include." />
  </>;
}
