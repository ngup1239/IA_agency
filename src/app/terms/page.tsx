import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Terms of Service", description: "Terms for using the Enqodex website and submitting inquiries." };

export default function TermsPage() {
  return <>
    <PageHero eyebrow="Legal" title="Terms of service" text="These terms describe basic conditions for using this informational website." />
    <article className="container section-tight" style={{ maxWidth: 860 }}>
      <p className="form-note">Effective date: December 30, 2026. This draft is informational and should be reviewed by qualified counsel before publication.</p>
      <h2 style={{ marginTop: 35, fontSize: "1.65rem" }}>Website information</h2><p className="muted">Website content is provided for general information about Enqodex and its services. It is not professional, legal, financial, medical, or other regulated advice. Service descriptions and illustrative examples are not guarantees of availability, suitability, or results.</p>
      <h2 style={{ marginTop: 30, fontSize: "1.65rem" }}>No client results implied</h2><p className="muted">Examples on this site explain possible use cases and are not representations of actual client projects or achieved outcomes unless explicitly identified as such. No specific savings, performance, search ranking, or business result is promised.</p>
      <h2 style={{ marginTop: 30, fontSize: "1.65rem" }}>Inquiries and engagement terms</h2><p className="muted">Submitting a form or contacting Enqodex does not create a client relationship or obligate either party to proceed. Any services will be governed by a separate written agreement describing scope, responsibilities, fees, and applicable terms.</p>
      <h2 style={{ marginTop: 30, fontSize: "1.65rem" }}>Acceptable use</h2><p className="muted">You agree not to misuse the website, interfere with its operation, attempt unauthorized access, or submit unlawful, harmful, or misleading material. Do not submit sensitive personal data through website inquiry forms.</p>
      <h2 style={{ marginTop: 30, fontSize: "1.65rem" }}>Changes and contact</h2><p className="muted">Enqodex may update website content and these terms as services evolve. Questions may be directed to <a href={`mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "enqodex@gmail.com"}`} style={{ textDecoration: "underline" }}>{process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "enqodex@gmail.com"}</a>.</p>
    </article>
  </>;
}
