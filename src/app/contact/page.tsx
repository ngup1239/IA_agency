import type { Metadata } from "next";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { InquiryForm } from "@/components/inquiry-form";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Contact Enqodex", description: "Get in touch with Enqodex about AI, automation, and digital technology solutions." };

const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "enqodex@gmail.com";
const secondaryEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL_SECONDARY ?? "nikhil@spostartup.onmicrosoft.com";
const phone = process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "+919899364743";
const whatsapp = phone.replace(/\D/g, "");

export default function ContactPage() {
  return <>
    <PageHero eyebrow="Contact us" title="Tell us what you’d like to make better." text="Share a little about your business and the challenge on your mind. We’ll use it to prepare a more useful first conversation." />
    <section className="container section-tight"><div className="contact-layout">
      <aside className="card">
        <span className="eyebrow">Other ways to reach us</span>
        <h2 style={{ marginTop: 14, fontSize: "1.8rem" }}>We&apos;re happy to hear from you.</h2>
        <div className="contact-method"><span className="card-icon"><Mail size={19} /></span><div><strong>Email</strong><p><a href={`mailto:${email}`}>{email}</a><br /><a href={`mailto:${secondaryEmail}`}>{secondaryEmail}</a></p></div></div>
        <div className="contact-method"><span className="card-icon"><Phone size={19} /></span><div><strong>Phone</strong><p><a href={`tel:${phone.replace(/[^\d+]/g, "")}`}>{phone}</a></p></div></div>
        <div className="contact-method"><span className="card-icon"><MessageCircle size={19} /></span><div><strong>WhatsApp</strong><p><a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer">Message Enqodex</a></p></div></div>
        <p className="form-note" style={{ marginTop: 20 }}>Please don&apos;t include sensitive personal, financial, medical, or confidential information in this form.</p>
      </aside>
      <InquiryForm kind="contact" />
    </div></section>
  </>;
}
