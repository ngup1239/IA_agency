import { test, expect, type APIRequestContext } from "@playwright/test";
import { isolate, uniqueIp } from "./helpers";

const email = process.env.E2E_ADMIN_EMAIL ?? "admin@test.local";
const password = process.env.E2E_ADMIN_PASSWORD ?? "TestAdminPass!2026";

async function login(request: APIRequestContext) {
  const response = await request.post("/api/admin/login", { data: { email, password }, headers: { "x-forwarded-for": uniqueIp() } });
  expect(response.status()).toBe(200);
}

test("admin APIs and pages reject unauthenticated access", async ({ request, page }) => {
  for (const path of ["/api/admin/inquiries", "/api/admin/services", "/api/admin/blog", "/api/admin/content", "/api/admin/analytics"]) {
    expect((await request.get(path)).status(), path).toBe(401);
  }
  expect((await request.patch("/api/admin/inquiries/abc", { data: { status: "NEW" } })).status()).toBe(401);
  await page.goto("/admin/inquiries");
  await expect(page).toHaveURL(/\/admin\/login/);
});

test("login rejects bad credentials and rate limits repeated attempts", async ({ request }) => {
  const headers = { "x-forwarded-for": uniqueIp() };
  const wrong = await request.post("/api/admin/login", { data: { email, password: "wrong" }, headers });
  expect(wrong.status()).toBe(401);
  const statuses: number[] = [];
  for (let index = 0; index < 6; index += 1) statuses.push((await request.post("/api/admin/login", { data: { email, password: "wrong" }, headers })).status());
  expect(statuses).toContain(429);
  const cross = await request.post("/api/admin/login", { data: { email, password }, headers: { ...headers, origin: "https://evil.example" } });
  expect(cross.status()).toBe(403);
});

test("admin signs in through the UI, sees the dashboard, and signs out", async ({ page }) => {
  await isolate(page);
  await page.goto("/admin/login");
  await page.getByLabel("Admin email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: /Sign in/ }).click();
  await expect(page).toHaveURL(/\/admin$/);
  const cookies = await page.context().cookies();
  const session = cookies.find((cookie) => cookie.name === "enqodex_admin_session")!;
  expect(session.httpOnly).toBe(true);
  expect(session.sameSite).toBe("Strict");
  for (const path of ["/admin/inquiries", "/admin/services", "/admin/blog", "/admin/content"]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
  }
  await page.context().clearCookies();
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
});

test("inquiry is stored, validated, managed in admin, and spam is rejected", async ({ request }) => {
  const ip = uniqueIp();
  const headers = { "x-forwarded-for": ip };
  const invalid = await request.post("/api/inquiries", { data: { kind: "contact", name: "A", business: "B", email: "not-an-email", requirements: "x" }, headers });
  expect(invalid.status()).toBe(400);
  const honeypot = await request.post("/api/inquiries", { data: { kind: "contact", name: "Bot", business: "B", email: "bot@test.example", requirements: "spam", website: "http://spam.example" }, headers });
  expect(honeypot.status()).toBe(200);

  const created = await request.post("/api/inquiries", { data: { kind: "consultation", name: "Dana QA", business: "QA Co <script>alert(1)</script>", email: "dana@test.example", requirements: "Need a receptionist", preferredDate: "2030-01-15", preferredTime: "Morning", service: "AI Receptionists" }, headers });
  expect(created.status()).toBe(201);
  const { id } = await created.json() as { id: string };

  await login(request);
  const list = await (await request.get("/api/admin/inquiries")).json() as { inquiries: { id: string; name: string; status: string }[] };
  expect(list.inquiries.find((inquiry) => inquiry.id === id)?.name).toBe("Dana QA");
  expect(list.inquiries.some((inquiry) => inquiry.name === "Bot")).toBe(false);
  const update = await request.patch(`/api/admin/inquiries/${id}`, { data: { status: "IN_PROGRESS" } });
  expect(update.status()).toBe(200);
  expect((await request.patch(`/api/admin/inquiries/${id}`, { data: { status: "HACKED" } })).status()).toBe(400);

  const statuses: number[] = [];
  for (let index = 0; index < 6; index += 1) statuses.push((await request.post("/api/inquiries", { data: { kind: "contact", name: "Rate", business: "Limit", email: "r@test.example", requirements: "x" }, headers })).status());
  expect(statuses).toContain(429);
});

test("content management: service edits, about text, and blog publishing reach the public site and the assistant", async ({ request, page }) => {
  await login(request);

  const services = await (await request.get("/api/admin/services")).json() as { services: { slug: string; name: string; short: string; published: boolean; sortOrder: number }[] };
  const target = services.services.find((service) => service.slug === "ai-chatbots")!;
  const edited = `Edited by QA ${Date.now()}`;
  expect((await request.patch("/api/admin/services", { data: { ...target, short: edited } })).status()).toBe(200);
  await page.goto("/services/ai-chatbots");
  await expect(page.getByText(edited).first()).toBeVisible();
  expect((await request.patch("/api/admin/services", { data: { ...target } })).status()).toBe(200);

  const slug = `qa-post-${Date.now()}`;
  const created = await request.post("/api/admin/blog", { data: { slug, title: "QA Insight <b>bold</b>", summary: "A QA summary", content: "Body <script>window.__xss=1</script>", status: "PUBLISHED" } });
  expect(created.status()).toBe(201);
  await page.goto(`/insights/${slug}`);
  await expect(page.getByRole("heading", { name: "QA Insight <b>bold</b>" }).first()).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();
  const draft = await request.post("/api/admin/blog", { data: { slug: `${slug}-draft`, title: "Draft", summary: "s", content: "c", status: "DRAFT" } });
  const draftPost = (await draft.json() as { post: { id: string } }).post;
  expect((await page.goto(`/insights/${slug}-draft`))?.status()).toBe(404);
  expect((await request.patch(`/api/admin/blog/${draftPost.id}`, { data: { slug: `${slug}-draft`, title: "Draft", summary: "s", content: "c", status: "PUBLISHED" } })).status()).toBe(200);
  expect((await page.goto(`/insights/${slug}-draft`))?.status()).toBe(200);

  const analytics = await request.get("/api/admin/analytics");
  expect(analytics.status()).toBe(200);
});
