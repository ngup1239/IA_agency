import Link from "next/link";
import { Cpu } from "lucide-react";

const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "enqodex@gmail.com";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-intro">
            <Link className="brand" href="/">
              <span className="brand-mark"><Cpu size={20} /></span>
              <span>enqo<span>dex</span></span>
            </Link>
            <p>Thoughtful AI, automation, and digital technology for the way your business works.</p>
          </div>
          <div className="footer-links">
            <strong>Explore</strong>
            <Link href="/services">All solutions</Link>
            <Link href="/ai-solutions">AI solutions</Link>
            <Link href="/business-automation">Business automation</Link>
            <Link href="/digital-solutions">Digital solutions</Link>
            <Link href="/demos">Interactive demos</Link>
          </div>
          <div className="footer-links">
            <strong>Enqodex</strong>
            <Link href="/about">About us</Link>
            <Link href="/industries">Industries</Link>
            <Link href="/delhi-ncr">Delhi NCR businesses</Link>
            <Link href="/how-it-works">How it works</Link>
            <Link href="/technology">Technology</Link>
            <Link href="/portfolio">Concept portfolio</Link>
            <Link href="/faq">FAQs</Link>
            <Link href="/admin/login">Admin sign in</Link>
          </div>
          <div className="footer-links">
            <strong>Get in touch</strong>
            <Link href="/contact">Contact us</Link>
            <Link href="/consultation">Book a consultation</Link>
            <a href={`mailto:${email}`}>{email}</a>
            <Link href="/privacy">Privacy policy</Link>
            <Link href="/terms">Terms of service</Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Enqodex. Thoughtfully built for what&apos;s next.</span>
          <span>AI supports people. People make the decisions.</span>
        </div>
      </div>
    </footer>
  );
}
