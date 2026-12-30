import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function PageHero({ eyebrow, title, text, breadcrumbs = [] }: { eyebrow: string; title: string; text: string; breadcrumbs?: { label: string; href?: string }[] }) {
  return (
    <section className="container page-hero">
      {breadcrumbs.length > 0 && <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link><span aria-hidden="true">/</span>
        {breadcrumbs.map((crumb, index) => <span key={`${crumb.label}-${index}`} style={{ display: "contents" }}>
          {crumb.href ? <Link href={crumb.href}>{crumb.label}</Link> : <span aria-current="page">{crumb.label}</span>}
          {index < breadcrumbs.length - 1 && <span aria-hidden="true">/</span>}
        </span>)}
      </nav>}
      <span className="eyebrow">{eyebrow}</span>
      <h1 style={{ marginTop: 16 }}>{title}</h1>
      <p className="lead">{text}</p>
      <Link className="card-link" href="/consultation">Talk through an idea <ArrowRight size={15} /></Link>
    </section>
  );
}
