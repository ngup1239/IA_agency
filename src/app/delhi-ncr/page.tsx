import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { CtaBand, SectionHeading } from "@/components/ui";

export const metadata: Metadata = {
  title: "AI & Business Automation Services in Delhi NCR",
  description: "Explore AI assistants, business automation, and digital solutions for businesses across Delhi NCR with Enqodex.",
};

const solutions = [
  { title: "Customer conversations", text: "Explore AI receptionists, chatbots, and appointment workflows to help your team handle common questions and route requests.", href: "/ai-solutions" },
  { title: "Everyday operations", text: "Connect repeatable tasks such as follow-ups, document handling, and CRM updates, with people reviewing exceptions.", href: "/business-automation" },
  { title: "Digital experiences", text: "Build or improve websites and online experiences that help customers understand your business and get in touch.", href: "/digital-solutions" },
];

const examples = [
  { title: "Restaurants and hospitality", text: "Help guests find menu information or send reservation requests to your team.", href: "/industries/restaurants-hospitality" },
  { title: "Clinics and healthcare", text: "Organize appointment inquiries and routine administrative questions while keeping care decisions with qualified staff.", href: "/industries/healthcare-clinics" },
  { title: "Retail and e-commerce", text: "Guide shoppers toward product information and route questions to the right person.", href: "/industries/retail-ecommerce" },
];

export default function DelhiNcrPage() {
  return <>
    <PageHero eyebrow="Serving Delhi NCR" title="Practical AI and technology for businesses across Delhi NCR." text="Enqodex helps local businesses explore AI, automation, and digital solutions shaped around their customers, teams, and day-to-day work." />
    <section className="container section-tight">
      <SectionHeading eyebrow="Where we work" title="Supporting businesses across the National Capital Region" text="We serve businesses across Delhi NCR, including Delhi, Noida, Greater Noida, Gurugram, and Ghaziabad. Contact us to discuss your location and requirements." />
    </section>
    <section className="container section-tight">
      <SectionHeading eyebrow="Local solutions" title="Start with the work you want to improve" text="The right solution depends on your processes, existing tools, and the role your people need to play." />
      <div className="grid-3">{solutions.map((solution) => <Link className="card card-hover" href={solution.href} key={solution.title}><h3>{solution.title}</h3><p>{solution.text}</p><span className="card-link">Explore solutions <ArrowRight size={15} /></span></Link>)}</div>
    </section>
    <section className="container section-tight">
      <SectionHeading eyebrow="Practical examples" title="Ideas for local businesses" text="These are illustrative possibilities, not claims about completed client projects." />
      <div className="grid-3">{examples.map((example) => <Link className="card card-hover" href={example.href} key={example.title}><h3>{example.title}</h3><p>{example.text}</p><span className="card-link">Explore industry <ArrowRight size={15} /></span></Link>)}</div>
    </section>
    <CtaBand title="Talk to us about your business in Delhi NCR." text="Tell us what you want to improve and we’ll explore practical options together." />
  </>;
}
