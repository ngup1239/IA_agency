import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ChatWidget } from "@/components/chat-widget";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

export const metadata: Metadata = {
  ...(siteUrl ? { metadataBase: new URL(siteUrl) } : {}),
  title: {
    default: "EnqodeX | AI & Technology Solutions for Business",
    template: "%s | EnqodeX",
  },
  description: "EnqodeX helps businesses explore AI, automation, customer experience, and digital technology solutions designed around their goals.",
  openGraph: {
    type: "website",
    siteName: "EnqodeX",
    title: "EnqodeX | Intelligent Technology. Smarter Business.",
    description: "AI, automation, and digital solutions for businesses ready to move forward.",
  },
  icons: { icon: "/enqodex-logo.svg", shortcut: "/enqodex-logo.svg", apple: "/enqodex-logo.svg" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <SiteHeader />
        <main id="main-content">{children}</main>
        <SiteFooter />
        <ChatWidget whatsappHref={`https://wa.me/${(process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "+919899364743").replace(/\D/g, "")}`} />
      </body>
    </html>
  );
}
