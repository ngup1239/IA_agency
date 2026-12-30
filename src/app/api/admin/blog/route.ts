import { NextResponse } from "next/server";
import { adminApiDenied, databaseUnavailable } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function GET() {
  const denied = await adminApiDenied();
  if (denied) return denied;
  if (!process.env.DATABASE_URL) return databaseUnavailable();

  try {
    const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
    return NextResponse.json({ posts }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not load blog posts", error);
    return NextResponse.json({ error: "Blog posts could not be loaded. Check the database connection." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const denied = await adminApiDenied();
  if (denied) return denied;
  if (!process.env.DATABASE_URL) return databaseUnavailable();

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Submit a valid blog post." }, { status: 400 });
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return NextResponse.json({ error: "Submit a valid blog post." }, { status: 400 });
  }

  const record = input as Record<string, unknown>;
  const slug = typeof record.slug === "string" ? record.slug.trim() : "";
  const title = typeof record.title === "string" ? record.title.trim() : "";
  const summary = typeof record.summary === "string" ? record.summary.trim() : "";
  const content = typeof record.content === "string" ? record.content.trim() : "";
  const status = record.status;
  if (!slugPattern.test(slug) || slug.length > 100) return NextResponse.json({ error: "Use a lowercase URL slug with letters, numbers, and single hyphens." }, { status: 400 });
  if (!title || title.length > 160 || !summary || summary.length > 500 || !content || content.length > 20_000) {
    return NextResponse.json({ error: "Title (1–160), summary (1–500), and article (1–20,000 characters) are required." }, { status: 400 });
  }
  if (status !== "DRAFT" && status !== "PUBLISHED") return NextResponse.json({ error: "Choose draft or published status." }, { status: 400 });

  try {
    const post = await prisma.blogPost.create({
      data: { slug, title, summary, content, status, publishedAt: status === "PUBLISHED" ? new Date() : null },
    });
    return NextResponse.json({ post }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not create blog post", error);
    return NextResponse.json({ error: "The post could not be created. Check whether its slug is already in use." }, { status: 409 });
  }
}
