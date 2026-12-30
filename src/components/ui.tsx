import Link from "next/link";
import { ArrowRight, ArrowUpRight, Bot, BrainCircuit, Code2, Headphones, Workflow } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Industry, Service, ServiceCategory } from "@/lib/site-data";

export function SectionHeading({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return <div className="section-heading"><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{text && <p>{text}</p>}</div>;
}

const categoryIcons: Record<ServiceCategory, LucideIcon> = {
  "AI Customer Experience": Headphones,
  "Business Automation": Workflow,
  "AI Marketing & Content": BrainCircuit,
  "Web & Digital Solutions": Code2,
  "Advanced AI Solutions": Bot,
};

export function CategoryCard({ name, count, href, description }: { name: ServiceCategory; count: number; href: string; description: string }) {
  const Icon = categoryIcons[name];
  return (
    <Link className="card category-card" href={href}>
      <span className="card-icon"><Icon size={22} /></span>
      <h3>{name}</h3>
      <p>{description}</p>
      <span className="card-link">{count} solutions <ArrowUpRight size={15} /></span>
    </Link>
  );
}

export function ServiceCard({ service }: { service: Service }) {
  return (
    <Link className="card" href={`/services/${service.slug}`}>
      <span className="eyebrow">{service.category}</span>
      <h3 style={{ marginTop: 14 }}>{service.name}</h3>
      <p>{service.short}</p>
      <span className="card-link">Explore solution <ArrowRight size={15} /></span>
    </Link>
  );
}

export function ServiceVisual({ service }: { service: Service }) {
  const Icon = categoryIcons[service.category];
  return (
    <div className="service-visual" role="img" aria-label={`Illustrative workflow concept for ${service.name}; not a live integration`}>
      <div className="visual-glow" />
      <div className="visual-flow">
        <div className="visual-node"><span className="card-icon"><Icon size={21} /></span><strong>Business need</strong><small>People · context · goals</small></div>
        <span className="visual-connector" aria-hidden="true" />
        <div className="visual-node visual-node-active"><span className="card-icon"><BrainCircuit size={21} /></span><strong>{service.name}</strong><small>Thoughtful technology</small></div>
        <span className="visual-connector" aria-hidden="true" />
        <div className="visual-node"><span className="card-icon"><Workflow size={21} /></span><strong>Useful next step</strong><small>Review · learn · improve</small></div>
      </div>
      <span className="visual-caption">Illustrative concept · human oversight stays in the loop</span>
    </div>
  );
}

export function IndustryCard({ industry }: { industry: Industry }) {
  return (
    <Link className="card card-hover" href={`/industries/${industry.slug}`}>
      <span className="card-icon"><ArrowUpRight size={20} /></span>
      <h3>{industry.name}</h3>
      <p>{industry.challenge}</p>
      <span className="card-link">Explore industry <ArrowRight size={15} /></span>
    </Link>
  );
}

export function CtaBand({ title = "Your next step starts with a conversation.", text = "Tell us what you want to improve. We’ll explore practical options together—without pressure or one-size-fits-all promises." }: { title?: string; text?: string }) {
  return (
    <section className="container section-tight">
      <div className="cta-band">
        <span className="eyebrow">Let&apos;s talk</span>
        <h2 style={{ maxWidth: 720, marginTop: 13 }}>{title}</h2>
        <p>{text}</p>
        <div className="hero-actions">
          <Link className="button button-primary" href="/consultation">Book a free consultation <ArrowUpRight size={16} /></Link>
          <Link className="button button-secondary" href="/contact">Contact our team <ArrowRight size={16} /></Link>
        </div>
      </div>
    </section>
  );
}
