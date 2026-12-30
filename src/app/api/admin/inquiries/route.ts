import { NextResponse } from "next/server";
import { adminApiDenied, databaseUnavailable } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET() {
  const denied = await adminApiDenied();
  if (denied) return denied;
  if (!process.env.DATABASE_URL) return databaseUnavailable();

  try {
    const inquiries = await prisma.inquiry.findMany({
      orderBy: { createdAt: "desc" },
      take: 200,
      select: {
        id: true,
        kind: true,
        name: true,
        business: true,
        email: true,
        phone: true,
        preferredDate: true,
        preferredTime: true,
        service: true,
        requirements: true,
        status: true,
        createdAt: true,
      },
    });
    return NextResponse.json({ inquiries }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not load admin inquiries", error);
    return NextResponse.json({ error: "Inquiries could not be loaded. Check the database connection and migrations." }, { status: 503 });
  }
}
