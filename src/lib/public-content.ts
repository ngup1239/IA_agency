import { prisma } from "@/lib/prisma";

export async function getContentBlock(key: string) {
  if (!process.env.DATABASE_URL) return null;
  return prisma.contentBlock.findUnique({ where: { key }, select: { body: true } });
}

export async function getPublishedBlogPosts() {
  if (!process.env.DATABASE_URL) return [];
  return prisma.blogPost.findMany({
    where: { status: "PUBLISHED", publishedAt: { lte: new Date() } },
    orderBy: { publishedAt: "desc" },
    select: { slug: true, title: true, summary: true, content: true, publishedAt: true },
  });
}

export async function getPublishedBlogPost(slug: string) {
  if (!process.env.DATABASE_URL) return null;
  return prisma.blogPost.findFirst({
    where: { slug, status: "PUBLISHED", publishedAt: { lte: new Date() } },
    select: { slug: true, title: true, summary: true, content: true, publishedAt: true },
  });
}
