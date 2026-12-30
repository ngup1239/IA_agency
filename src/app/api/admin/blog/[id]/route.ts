import { NextResponse } from "next/server";
import { adminApiDenied, databaseUnavailable } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await adminApiDenied();
  if (denied) return denied;
  if (!process.env.DATABASE_URL) return databaseUnavailable();

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Submit a valid blog update." }, { status: 400 });
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return NextResponse.json({ error: "Submit a valid blog update." }, { status: 400 });
  }

  const record = input as Record<string, unknown>;
  const slug = typeof record.slug === "string" ? record.slug.trim() : "";
  const title = typeof record.title === "string" ? record.title.trim() : "";
  const summary = typeof record.summary === "string" ? record.summary.trim() : "";
  const content = typeof record.content === "string" ? record.content.trim() : "";
  const status = record.status;
  if (!slugPattern.test(slug) || slug.length > 100 || !title || title.length > 160 || !summary || summary.length > 500 || !content || content.length > 20_000) {
    return NextResponse.json({ error: "Check the slug, title, summary, and article length." }, { status: 400 });
  }
  if (status !== "DRAFT" && status !== "PUBLISHED") return NextResponse.json({ error: "Choose draft or published status." }, { status: 400 });

  try {
    const { id } = await params;
    const post = await prisma.blogPost.update({
      where: { id },
      data: {
        slug,
        title,
        summary,
        content,
        status,
        publishedAt: status === "PUBLISHED" ? new Date() : null,
      },
    });
    return NextResponse.json({ post }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not update blog post", error);
    return NextResponse.json({ error: "The post could not be updated. Check whether the slug is already in use." }, { status: 409 });
  }
}
