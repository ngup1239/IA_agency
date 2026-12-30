import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/admin-auth";

export async function adminApiDenied() {
  if (await getAdminSession()) return null;
  return NextResponse.json({ error: "Please sign in to continue." }, { status: 401 });
}

export function databaseUnavailable() {
  return NextResponse.json({ error: "The admin database is not configured. Set DATABASE_URL, run migrations, and seed the initial catalog." }, { status: 503 });
}
