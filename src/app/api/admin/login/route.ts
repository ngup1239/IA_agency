import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { clientAddress, crossSiteRequest, rateLimit } from "@/lib/rate-limit";
import {
  ADMIN_SESSION_COOKIE,
  createAdminSessionToken,
  getAdminSessionLifetime,
  verifyAdminPassword,
} from "@/lib/admin-auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const emailSetting = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const passwordHash = process.env.ADMIN_PASSWORD_HASH;
  const sessionSecret = process.env.ADMIN_SESSION_SECRET;
  if (!emailSetting || !passwordHash || !sessionSecret || Buffer.byteLength(sessionSecret) < 32) {
    return NextResponse.json({ error: "Admin sign-in is not configured. Follow the admin setup in README.md." }, { status: 503 });
  }

  if (crossSiteRequest(request)) return NextResponse.json({ error: "Request not allowed." }, { status: 403 });
  const perAddress = rateLimit("admin-login", clientAddress(request), 5, 60_000);
  const overall = rateLimit("admin-login-all", "all", 60, 600_000);
  if (!perAddress.allowed || !overall.allowed) {
    return NextResponse.json({ error: "Too many sign-in attempts. Wait a minute and try again." }, { status: 429, headers: { "Retry-After": String(perAddress.retryAfterSeconds || overall.retryAfterSeconds) } });
  }

  let input: unknown;
  try {
    if (Number(request.headers.get("content-length") ?? 0) > 1024) {
      return NextResponse.json({ error: "Invalid sign-in request." }, { status: 413 });
    }
    input = await request.json();
  } catch {
    return NextResponse.json({ error: "Please submit a valid sign-in request." }, { status: 400 });
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return NextResponse.json({ error: "Please submit a valid sign-in request." }, { status: 400 });
  }

  const record = input as Record<string, unknown>;
  if (typeof record.email !== "string" || typeof record.password !== "string" || record.password.length > 256) {
    return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  }

  let valid = false;
  try {
    valid = record.email.trim().toLowerCase() === emailSetting && await verifyAdminPassword(record.password, passwordHash);
  } catch (error) {
    console.error("Admin password verification failed", error);
    return NextResponse.json({ error: "Sign-in is temporarily unavailable." }, { status: 503 });
  }
  if (!valid) return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });

  const session = createAdminSessionToken(emailSetting);
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, session.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: getAdminSessionLifetime(),
    expires: new Date(session.expiresAt),
  });

  return NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
}
