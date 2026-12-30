import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/page-hero";
import { CtaBand } from "@/components/ui";
import { getPublishedBlogPost } from "@/lib/public-content";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedBlogPost(slug);
  return post ? { title: post.title, description: post.summary } : {};
}

export default async function InsightPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getPublishedBlogPost(slug);
  if (!post) notFound();
  return <>
    <PageHero eyebrow={`Insight · ${post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : ""}`} title={post.title} text={post.summary} breadcrumbs={[{ label: "Insights", href: "/insights" }, { label: post.title }]} />
    <article className="container section-tight article-body"><p>{post.content}</p></article>
    <CtaBand title="Want to discuss what this could mean for your business?" />
  </>;
}
