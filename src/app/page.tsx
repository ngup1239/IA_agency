import Link from "next/link";
import { ArrowRight, ArrowUpRight, Bot, BrainCircuit, Check, CirclePlay, Sparkles, Workflow } from "lucide-react";
import { CtaBand, CategoryCard, IndustryCard, SectionHeading, ServiceCard } from "@/components/ui";
import { faqs, industries, serviceCategories } from "@/lib/site-data";
import { getContentBlock } from "@/lib/public-content";
import { getPublishedServices } from "@/lib/service-catalog";

const categoryDescriptions = [
  "Make conversations, bookings, and support feel more responsive with thoughtfully designed AI.",
  "Connect repeatable business tasks and reduce manual handoffs with practical automation.",
  "Support creative teams with useful, reviewable AI-assisted marketing workflows.",
  "Build digital foundations that help customers find you, understand you, and take the next step.",
  "Plan custom AI and software around your tools, data, and real business constraints.",
];

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [heroIntro, services] = await Promise.all([getContentBlock("home-intro"), getPublishedServices()]);
  const featured = ["ai-voice-agents", "business-process-automation", "ai-chatbots", "custom-ai-agents"]
    .map((slug) => services.find((service) => service.slug === slug))
    .filter((service) => service !== undefined);
  return (
    <>
      <section className="container hero">
        <div className="hero-grid">
          <div className="hero-copy">
            <span className="eyebrow">AI & technology, made practical</span>
            <h1>Intelligent Technology.<br /><span className="gradient-text">Smarter Business.</span></h1>
            <p className="lead">{heroIntro?.body ?? "We help businesses transform with AI, automation, modern websites, and innovative digital solutions."}</p>
            <div className="hero-actions">
              <Link className="button button-primary" href="/services">Explore our solutions <ArrowRight size={16} /></Link>
              <Link className="button button-secondary" href="/consultation">Book a free consultation <ArrowUpRight size={16} /></Link>
              <Link className="button button-secondary" href="/consultation?request=demo">Request a demo <ArrowUpRight size={16} /></Link>
            </div>
            <p className="hero-note">Thoughtful technology. Human-led decisions. Solutions shaped around your business.</p>
          </div>
          <div className="hero-art" aria-label="Illustration of connected AI business systems">
            <div className="orbit"><span className="orbit-dot" /></div>
            <div className="float-chip chip-one"><Sparkles size={16} /> Intelligent workflows</div>
            <div className="float-chip chip-two"><Workflow size={16} /> Connected operations</div>
            <div className="float-chip chip-three"><BrainCircuit size={16} /> Human-led AI</div>
            <div className="core-card">
              <div className="core-top"><span>ENQODEX · SYSTEMS VIEW</span><span><i className="status-dot" /> Ready</span></div>
              <div className="core-icon"><Bot size={28} /></div>
              <h3>Business, in sync.</h3>
              <p>Helpful technology that brings people, information, and everyday work together.</p>
              <div className="signal-list">
                <div className="signal"><span>Customer experience</span><strong>Considered</strong></div>
                <div className="signal"><span>Business workflows</span><strong>Connected</strong></div>
                <div className="signal"><span>AI and automation</span><strong>Purpose-led</strong></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container trust-strip">
        <strong>One partner for what&apos;s next</strong><span>AI solutions</span><span>Business automation</span><span>Digital experiences</span><span>Technology strategy</span>
      </div>

      <section className="container section">
        <SectionHeading eyebrow="Our solutions" title="Technology that works across your business" text="From the first customer conversation to the workflows behind the scenes, we connect the right capabilities to your goals." />
        <div className="grid-3">
          {serviceCategories.map((category, index) => <CategoryCard key={category.name} name={category.name} count={services.filter((service) => service.category === category.name).length} href={index === 0 || index === 4 ? "/ai-solutions" : index === 1 ? "/business-automation" : index === 3 ? "/digital-solutions" : "/services"} description={categoryDescriptions[index]} />)}
        </div>
        <div style={{ marginTop: 26 }}><Link className="card-link" href="/services">View all 40 solutions <ArrowRight size={15} /></Link></div>
      </section>

      <section className="section" style={{ background: "color-mix(in srgb, var(--bg-elevated) 58%, transparent)", borderBlock: "1px solid var(--line)" }}>
        <div className="container">
          <SectionHeading eyebrow="Featured AI services" title="Start with a business need, not a buzzword" text="Explore focused ways AI can support customers and teams—with clear boundaries and people in control." />
          <div className="grid-2">{featured.map((service) => <ServiceCard key={service.slug} service={service} />)}</div>
          <div style={{ marginTop: 24 }}><Link className="card-link" href="/ai-solutions">Explore AI solutions <ArrowRight size={15} /></Link></div>
        </div>
      </section>

      <section className="container section">
        <div className="split-panel">
          <div><span className="eyebrow">A more thoughtful approach</span><h2 style={{ marginTop: 15 }}>AI should make useful work easier—not make decisions in the dark.</h2><p className="muted">We identify where technology may help, design around your context, and keep review and accountability with the people who know your business.</p><Link className="button button-secondary" href="/how-it-works">How we work <ArrowRight size={15} /></Link></div>
          <ul className="benefit-list">
            <li><Check size={18} /><span><strong>More responsive experiences.</strong> Help customers find answers and next steps across the journeys that matter.</span></li>
            <li><Check size={18} /><span><strong>Less repetitive handling.</strong> Explore automation for recurring tasks without losing visibility or control.</span></li>
            <li><Check size={18} /><span><strong>Better-connected workflows.</strong> Make handoffs between tools and teams more deliberate and consistent.</span></li>
            <li><Check size={18} /><span><strong>Clearer next steps.</strong> Turn a business challenge into a practical, measurable plan.</span></li>
          </ul>
        </div>
      </section>

      <section className="container section">
        <SectionHeading eyebrow="Industries we serve" title="Built around the way your industry works" text="Every business has its own customers, systems, and constraints. We start there—not with a one-size-fits-all AI pitch." />
        <div className="grid-3">{industries.slice(0, 6).map((industry) => <IndustryCard key={industry.slug} industry={industry} />)}</div>
        <div style={{ marginTop: 24 }}><Link className="card-link" href="/industries">See all industries <ArrowRight size={15} /></Link></div>
      </section>

      <section className="section" style={{ background: "color-mix(in srgb, var(--bg-elevated) 58%, transparent)", borderBlock: "1px solid var(--line)" }}>
        <div className="container">
          <SectionHeading eyebrow="How we deliver" title="A clear path from idea to useful technology" text="Start small, learn what fits, and move forward with shared expectations at every stage." />
          <div className="steps">
            {[
              ["01", "Understand", "Get to know your goals, users, tools, and constraints."],
              ["02", "Shape", "Agree on scope, success measures, and a suitable approach."],
              ["03", "Build", "Create and review a solution with the right people involved."],
              ["04", "Improve", "Launch thoughtfully and learn from how it works in practice."],
            ].map(([number, title, text]) => <div className="step" key={number}><div className="step-number">{number}</div><h3>{title}</h3><p>{text}</p></div>)}
          </div>
        </div>
      </section>

      <section className="container section-tight">
        <SectionHeading eyebrow="Common questions" title="A few things you may be wondering" />
        <div className="faq-list">{faqs.slice(0, 3).map((faq) => <details className="faq-item" key={faq.question}><summary>{faq.question}<ArrowUpRight size={17} /></summary><p>{faq.answer}</p></details>)}</div>
        <Link className="card-link" href="/faq" style={{ marginTop: 18 }}>Read all FAQs <ArrowRight size={15} /></Link>
      </section>
      <CtaBand />
      <section className="container section-tight" style={{ paddingTop: 0 }}>
        <div className="card" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20, flexWrap: "wrap" }}>
          <div><span className="eyebrow">Interactive experiences</span><h3 style={{ margin: "12px 0 4px" }}>See what thoughtful AI could look like for your business.</h3><p className="muted" style={{ margin: 0 }}>Try live AI demonstrations of chat, call routing, automation, documents, marketing, and more.</p></div>
          <div className="hero-actions">
            <Link className="button button-secondary" href="/demos">Explore the demo center <CirclePlay size={16} /></Link>
            <Link className="button button-secondary" href="/portfolio">View concept portfolio <ArrowRight size={16} /></Link>
          </div>
        </div>
      </section>
    </>
  );
}
