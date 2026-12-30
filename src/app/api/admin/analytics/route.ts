import { NextResponse } from "next/server";
import { adminApiDenied, databaseUnavailable } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";

export async function GET() {
  const denied = await adminApiDenied();
  if (denied) return denied;
  if (!process.env.DATABASE_URL) return databaseUnavailable();

  try {
    const [total, newCount, inProgress, resolved, serviceCount, publishedPosts, recent] = await Promise.all([
      prisma.inquiry.count(),
      prisma.inquiry.count({ where: { status: "NEW" } }),
      prisma.inquiry.count({ where: { status: "IN_PROGRESS" } }),
      prisma.inquiry.count({ where: { status: "RESOLVED" } }),
      prisma.serviceContent.count({ where: { published: true } }),
      prisma.blogPost.count({ where: { status: "PUBLISHED", publishedAt: { lte: new Date() } } }),
      prisma.inquiry.findMany({
        where: { createdAt: { gte: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000) } },
        select: { createdAt: true },
      }),
    ]);

    const days = Array.from({ length: 7 }, (_, index) => {
      const day = new Date();
      day.setHours(0, 0, 0, 0);
      day.setDate(day.getDate() - (6 - index));
      const key = day.toISOString().slice(0, 10);
      return { date: key, count: recent.filter((item) => item.createdAt.toISOString().slice(0, 10) === key).length };
    });
    return NextResponse.json({
      total,
      newCount,
      inProgress,
      resolved,
      serviceCount,
      publishedPosts,
      days,
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Could not load admin analytics", error);
    return NextResponse.json({ error: "Analytics could not be loaded. Check the database connection and migrations." }, { status: 503 });
  }
}
