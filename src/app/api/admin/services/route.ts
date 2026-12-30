import { NextResponse } from "next/server";
import { adminApiDenied, databaseUnavailable } from "@/lib/admin-guard";
import { serviceBySlug } from "@/lib/site-data";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET() {
  const denied = await adminApiDenied();
  if (denied) return denied;
  if (!process.env.DATABASE_URL) return databaseUnavailable();

  try {
    const services = await prisma.serviceContent.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] });
    return NextResponse.json({ services }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not load service catalog", error);
    return NextResponse.json({ error: "The service catalog could not be loaded. Check the database and seed data." }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  const denied = await adminApiDenied();
  if (denied) return denied;
  if (!process.env.DATABASE_URL) return databaseUnavailable();

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Submit a valid service update." }, { status: 400 });
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return NextResponse.json({ error: "Submit a valid service update." }, { status: 400 });
  }

  const record = input as Record<string, unknown>;
  const slug = record.slug;
  const name = record.name;
  const short = record.short;
  const published = record.published;
  const sortOrder = record.sortOrder;
  if (typeof slug !== "string" || !serviceBySlug[slug]) return NextResponse.json({ error: "Choose a service from the catalog." }, { status: 400 });
  if (typeof name !== "string" || !name.trim() || name.trim().length > 100) return NextResponse.json({ error: "Service name must be 1–100 characters." }, { status: 400 });
  if (typeof short !== "string" || !short.trim() || short.trim().length > 500) return NextResponse.json({ error: "Service summary must be 1–500 characters." }, { status: 400 });
  if (typeof published !== "boolean" || typeof sortOrder !== "number" || !Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 1000) {
    return NextResponse.json({ error: "Choose a valid publish setting and display order." }, { status: 400 });
  }

  try {
    const service = await prisma.serviceContent.update({
      where: { slug },
      data: { name: name.trim(), short: short.trim(), published, sortOrder },
    });
    return NextResponse.json({ service }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not update service", error);
    return NextResponse.json({ error: "The service could not be updated. Ensure the initial service catalog has been seeded." }, { status: 503 });
  }
}
