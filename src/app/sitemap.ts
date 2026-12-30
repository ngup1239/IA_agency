import type { MetadataRoute } from "next";
import { industries } from "@/lib/site-data";
import { getPublishedBlogPosts } from "@/lib/public-content";
import { getPublishedServices } from "@/lib/service-catalog";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://your-production-domain.example";
  const pages = ["", "/about", "/services", "/ai-solutions", "/business-automation", "/digital-solutions", "/industries", "/delhi-ncr", "/how-it-works", "/contact", "/consultation", "/faq", "/privacy", "/terms", "/demos", "/portfolio", "/technology", "/insights"];
  const [services, posts] = await Promise.all([getPublishedServices(), getPublishedBlogPosts()]);
  return [
    ...pages.map((page) => ({ url: `${baseUrl}${page}`, lastModified: new Date() })),
    ...services.map((service) => ({ url: `${baseUrl}/services/${service.slug}`, lastModified: new Date() })),
    ...industries.map((industry) => ({ url: `${baseUrl}/industries/${industry.slug}`, lastModified: new Date() })),
    ...posts.map((post) => ({ url: `${baseUrl}/insights/${post.slug}`, lastModified: post.publishedAt ?? new Date() })),
  ];
}
