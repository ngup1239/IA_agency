import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return <section className="container not-found"><div><span className="eyebrow">404 · Not found</span><h1 style={{ marginTop: 18, fontSize: "3.4rem" }}>This page went off-script.</h1><p className="lead" style={{ marginInline: "auto" }}>The page may have moved, or the address may not be quite right.</p><Link className="button button-primary" href="/"><ArrowLeft size={16} /> Back to home</Link></div></section>;
}
