import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { CtaBand } from "@/components/ui";
import { getPublishedBlogPosts } from "@/lib/public-content";

export const metadata: Metadata = { title: "Insights", description: "Ideas and perspectives on AI, automation, and digital technology from Enqodex." };
export const dynamic = "force-dynamic";

export default async function InsightsPage() {
  const posts = await getPublishedBlogPosts();
  return <>
    <PageHero eyebrow="Insights" title="Ideas for thoughtful technology adoption." text="Explore published perspectives on AI, automation, customer experience, and digital transformation." />
    <section className="container section-tight">
      {posts.length === 0 ? <div className="card"><h2 style={{ fontSize: "1.5rem" }}>Fresh perspectives are on the way.</h2><p className="muted">No articles are published yet. Check back later for new insights from Enqodex.</p></div> :
        <div className="grid-3">{posts.map((post) => <Link className="card" href={`/insights/${post.slug}`} key={post.slug}><span className="eyebrow">{post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : "Insight"}</span><h2 style={{ marginTop: 14, fontSize: "1.5rem" }}>{post.title}</h2><p>{post.summary}</p><span className="card-link">Read article <ArrowRight size={15} /></span></Link>)}</div>}
    </section>
    <CtaBand title="Have a question about your next step?" />
  </>;
}
