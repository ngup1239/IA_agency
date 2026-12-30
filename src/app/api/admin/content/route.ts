import { NextResponse } from "next/server";
import { adminApiDenied, databaseUnavailable } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
const editableBlocks = new Set(["home-intro", "about-intro"]);

export async function GET() {
  const denied = await adminApiDenied();
  if (denied) return denied;
  if (!process.env.DATABASE_URL) return databaseUnavailable();

  try {
    const blocks = await prisma.contentBlock.findMany({ orderBy: { label: "asc" } });
    return NextResponse.json({ blocks }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not load content blocks", error);
    return NextResponse.json({ error: "Content blocks could not be loaded. Check the database and seed data." }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  const denied = await adminApiDenied();
  if (denied) return denied;
  if (!process.env.DATABASE_URL) return databaseUnavailable();

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Submit a valid content update." }, { status: 400 });
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return NextResponse.json({ error: "Submit a valid content update." }, { status: 400 });
  }

  const record = input as Record<string, unknown>;
  const key = record.key;
  const body = record.body;
  if (typeof key !== "string" || !editableBlocks.has(key) || typeof body !== "string" || !body.trim() || body.trim().length > 4000) {
    return NextResponse.json({ error: "Choose an editable block and provide text up to 4,000 characters." }, { status: 400 });
  }

  try {
    const block = await prisma.contentBlock.update({ where: { key }, data: { body: body.trim() } });
    return NextResponse.json({ block }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not update content block", error);
    return NextResponse.json({ error: "Content could not be saved. Ensure the initial content blocks have been seeded." }, { status: 503 });
  }
}
