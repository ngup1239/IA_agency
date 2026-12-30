import { NextResponse } from "next/server";
import { adminApiDenied, databaseUnavailable } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = await adminApiDenied();
  if (denied) return denied;
  if (!process.env.DATABASE_URL) return databaseUnavailable();

  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Submit a valid status update." }, { status: 400 });
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return NextResponse.json({ error: "Submit a valid status update." }, { status: 400 });
  }
  const status = (input as Record<string, unknown>).status;
  if (status !== "NEW" && status !== "IN_PROGRESS" && status !== "RESOLVED") {
    return NextResponse.json({ error: "Choose a valid inquiry status." }, { status: 400 });
  }

  try {
    const { id } = await params;
    const inquiry = await prisma.inquiry.update({ where: { id }, data: { status } });
    return NextResponse.json({ inquiry: { id: inquiry.id, status: inquiry.status } }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not update inquiry status", error);
    return NextResponse.json({ error: "The inquiry status could not be updated." }, { status: 404 });
  }
}
