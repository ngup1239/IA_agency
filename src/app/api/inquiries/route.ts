import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clientAddress, crossSiteRequest, rateLimit, tooManyRequests } from "@/lib/rate-limit";

export const runtime = "nodejs";

type Inquiry = {
  kind: "contact" | "consultation" | "demo";
  name: string;
  business: string;
  email: string;
  phone: string;
  preferredDate: string;
  preferredTime: string;
  service: string;
  requirements: string;
  website: string;
};

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function clean(value: unknown, maxLength: number): string | null {
  if (!isString(value)) return null;
  const normalized = value.trim();
  return normalized.length <= maxLength ? normalized : null;
}

function parseInquiry(value: unknown): Inquiry | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  const kind = input.kind;
  const name = clean(input.name, 100);
  const business = clean(input.business, 120);
  const email = clean(input.email, 254);
  const phone = clean(input.phone ?? "", 30);
  const preferredDate = clean(input.preferredDate ?? "", 10);
  const preferredTime = clean(input.preferredTime ?? "", 20);
  const service = clean(input.service ?? "", 120);
  const requirements = clean(input.requirements, 3000);
  const website = clean(input.website ?? "", 200);

  if (kind !== "contact" && kind !== "consultation" && kind !== "demo") return null;
  if (!name || !business || !email || phone === null || preferredDate === null || preferredTime === null || service === null || !requirements || website === null) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  if (phone && !/^[+()\d.\-\s]{7,30}$/.test(phone)) return null;
  if (preferredDate) {
    const parsedDate = new Date(`${preferredDate}T00:00:00.000Z`);
    if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== preferredDate) return null;
  }
  if (preferredTime && !["Morning", "Afternoon"].includes(preferredTime)) return null;
  return { kind, name, business, email, phone, preferredDate, preferredTime, service, requirements, website };
}

export async function POST(request: Request) {
  if (crossSiteRequest(request)) return NextResponse.json({ error: "Request not allowed." }, { status: 403 });
  const address = clientAddress(request);
  const burst = rateLimit("inquiry-10min", address, 5, 600_000);
  if (!burst.allowed) return tooManyRequests(burst.retryAfterSeconds, "You’ve sent several inquiries recently. Please wait a few minutes or email us directly.");
  const daily = rateLimit("inquiry-day", address, 20, 86_400_000);
  if (!daily.allowed) return tooManyRequests(daily.retryAfterSeconds, "Inquiry limit reached. Please email us directly.");

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 12_000) return NextResponse.json({ error: "Your message is too large. Please shorten it and try again." }, { status: 413 });

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return NextResponse.json({ error: "Please submit a valid inquiry." }, { status: 400 });
  }
  if (new TextEncoder().encode(rawBody).byteLength > 12_000) {
    return NextResponse.json({ error: "Your message is too large. Please shorten it and try again." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(rawBody) as unknown;
  } catch {
    return NextResponse.json({ error: "Please submit a valid inquiry." }, { status: 400 });
  }

  const inquiry = parseInquiry(body);
  if (!inquiry) return NextResponse.json({ error: "Please check the required fields and try again." }, { status: 400 });
  if (inquiry.website) return NextResponse.json({ success: true });
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: "Inquiry storage is not configured yet. Please email Enqodex directly." }, { status: 503 });
  }

  const kinds = { contact: "CONTACT", consultation: "CONSULTATION", demo: "DEMO" } as const;
  let savedInquiry: { id: string };
  try {
    savedInquiry = await prisma.inquiry.create({
      data: {
        kind: kinds[inquiry.kind],
        name: inquiry.name,
        business: inquiry.business,
        email: inquiry.email,
        phone: inquiry.phone || null,
        preferredDate: inquiry.preferredDate ? new Date(`${inquiry.preferredDate}T00:00:00.000Z`) : null,
        preferredTime: inquiry.preferredTime || null,
        service: inquiry.service || null,
        requirements: inquiry.requirements,
      },
      select: { id: true },
    });
  } catch (error) {
    console.error("Could not store website inquiry", error);
    return NextResponse.json({ error: "We couldn’t record your inquiry right now. Please email Enqodex directly." }, { status: 503 });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.INQUIRY_TO_EMAIL ?? process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "enqodex@gmail.com";
  const from = process.env.INQUIRY_FROM_EMAIL;
  const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "enqodex@gmail.com";

  const message = [
    `Inquiry type: ${inquiry.kind}`,
    `Name: ${inquiry.name}`,
    `Business: ${inquiry.business}`,
    `Email: ${inquiry.email}`,
    `Phone: ${inquiry.phone || "Not provided"}`,
    `Preferred consultation: ${inquiry.preferredDate || "No date specified"} · ${inquiry.preferredTime || "No time preference"}`,
    `Service: ${inquiry.service || "Not specified"}`,
    "",
    "Requirements:",
    inquiry.requirements,
  ].join("\n");
  const businessForSubject = inquiry.business.replace(/[\u0000-\u001f\u007f]/g, " ").trim();

  let notificationStatus: "not-configured" | "failed" | "sent" = "not-configured";
  if (apiKey && from) {
    notificationStatus = "failed";
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from,
          to: [to],
          reply_to: inquiry.email,
          subject: `Website ${inquiry.kind} inquiry — ${businessForSubject}`,
          text: message,
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) {
        console.error("Inquiry notification provider returned a non-success response", response.status);
      } else {
        notificationStatus = "sent";
      }
    } catch (error) {
      console.error("Inquiry notification delivery failed", error);
    }
  }

  const messageText = notificationStatus === "sent"
    ? "Thanks for reaching out. Your inquiry was recorded and our team has been notified."
    : notificationStatus === "failed"
      ? `Your inquiry was recorded, but our email notification could not be delivered. Contact us at ${contactEmail} if your request is urgent.`
      : `Your inquiry was recorded. Email notifications are not configured; contact us at ${contactEmail} if your request is urgent.`;
  return NextResponse.json({ success: true, message: messageText, id: savedInquiry.id }, { status: 201 });
}
