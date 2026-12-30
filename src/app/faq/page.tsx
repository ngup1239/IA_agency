import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";
import { CtaBand } from "@/components/ui";
import { faqs } from "@/lib/site-data";

export const metadata: Metadata = { title: "Frequently Asked Questions", description: "Answers to common questions about Enqodex AI, automation, service delivery, and inquiries." };

export default function FaqPage() {
  return <>
    <PageHero eyebrow="FAQ" title="Good questions deserve clear answers." text="Learn more about our services, approach, and what to expect when you get in touch." />
    <section className="container section-tight"><div className="faq-list">{faqs.map((faq) => <details className="faq-item" key={faq.question}><summary>{faq.question}<span aria-hidden="true">＋</span></summary><p>{faq.answer}</p></details>)}</div></section>
    <CtaBand title="Still have a question?" text="Send it our way and we’ll be glad to help you find an answer." />
  </>;
}
