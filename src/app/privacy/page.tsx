import type { Metadata } from "next";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Privacy Policy", description: "How Enqodex handles information submitted through this website." };

export default function PrivacyPage() {
  return <>
    <PageHero eyebrow="Legal" title="Privacy policy" text="This notice explains what information this website may collect and how inquiry details are handled." />
    <article className="container section-tight" style={{ maxWidth: 860 }}>
      <p className="form-note">Effective date: December 30, 2026. This draft should be reviewed for your operating location and actual business practices before launch.</p>
      <h2 style={{ marginTop: 35, fontSize: "1.65rem" }}>Information you provide</h2><p className="muted">If you submit an inquiry, the website asks for your name, business name, email address, an optional phone number, a service interest, and a description of your requirements. Please do not submit sensitive personal, financial, medical, or confidential information.</p>
      <h2 style={{ marginTop: 30, fontSize: "1.65rem" }}>How information is used</h2><p className="muted">Inquiry details are used to respond to your request, manage the inquiry, and discuss relevant services. The website does not intentionally collect inquiry form data for advertising or sell it. If email notifications are configured, a notification is sent through Resend, an email delivery provider. Review the provider&apos;s privacy terms and account settings before enabling email delivery.</p>
      <h2 style={{ marginTop: 30, fontSize: "1.65rem" }}>Storage, retention, and security</h2><p className="muted">Submitted inquiries are stored in the configured PostgreSQL database for business follow-up and can be viewed by authorized administrators. If database storage is unavailable, the form reports that it could not record the inquiry. Email notifications may also remain in the email provider and recipient&apos;s mail system. Enqodex should set appropriate database access, retention, and deletion practices and review its hosting providers. No internet transmission or storage method can be guaranteed completely secure.</p>
      <h2 style={{ marginTop: 30, fontSize: "1.65rem" }}>Cookies and local storage</h2><p className="muted">The site does not include advertising or analytics tracking by default. If you select a light or dark appearance, the preference may be saved in your browser&apos;s local storage. Your browser controls local storage.</p>
      <h2 style={{ marginTop: 30, fontSize: "1.65rem" }}>Your choices and contact</h2><p className="muted">Depending on where you live, you may have rights to request access to, correction of, or deletion of personal information. Contact <a href={`mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "enqodex@gmail.com"}`} style={{ textDecoration: "underline" }}>{process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "enqodex@gmail.com"}</a> with a privacy question. This notice should be updated to reflect applicable legal requirements and operational practices.</p>
      <h2 style={{ marginTop: 30, fontSize: "1.65rem" }}>Updates</h2><p className="muted">This policy may be updated as the website and business practices change. The effective date above will be revised when updates are made.</p>
    </article>
  </>;
}
