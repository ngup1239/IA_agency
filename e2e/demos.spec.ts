import { test, expect } from "@playwright/test";
import { isolate } from "./helpers";

test.beforeEach(async ({ page }) => { await isolate(page); await page.goto("/demos"); });

async function open(page: import("@playwright/test").Page, name: string) {
  await page.getByRole("button", { name, exact: false }).first().click();
}

test("AI chatbot demo returns a generated reply", async ({ page }) => {
  await page.getByLabel("Ask the sample café assistant").fill("When are you open?");
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await expect(page.getByText(/Maple Street Café is open Monday-Saturday/)).toBeVisible();
});

test("AI receptionist demo returns a reply and a handoff", async ({ page }) => {
  await open(page, "AI receptionist");
  await page.getByLabel("Caller message").fill("I want a table Friday");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText(/Receptionist: Could I have your name/)).toBeVisible();
  await page.getByLabel("Caller message").fill("Sam, 9876543210");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText(/Handoff for a team member/)).toBeVisible();
});

test("call center, automation, documents, marketing, video and web demos show generated results", async ({ page }) => {
  await open(page, "Call center flow");
  await page.getByLabel("Customer message").fill("Where is my order? It is very late.");
  await page.getByRole("button", { name: /Analyze and route/ }).click();
  await expect(page.getByText(/Order status · order · high urgency/)).toBeVisible();

  await open(page, "Business automation");
  await page.getByLabel("Customer inquiry").fill("Hi I'm Priya from Acme, we want a chatbot.");
  await page.getByRole("button", { name: /Run workflow/ }).click();
  await expect(page.getByText("Missing: Timeframe")).toBeVisible();
  await expect(page.getByText("Thanks Priya. When would you like to start?")).toBeVisible();

  await open(page, "Document processing");
  await page.getByRole("button", { name: /Extract fields/ }).click();
  await expect(page.getByText("Reference: INV-2048")).toBeVisible();

  await open(page, "Marketing creative");
  await page.getByLabel("Business").fill("Café");
  await page.getByLabel("Audience").fill("Locals");
  await page.getByLabel("Offer or message").fill("Seasonal blend");
  await page.getByRole("button", { name: /Generate concepts/ }).click();
  await expect(page.getByText("Seasonal blend is here")).toBeVisible();

  await open(page, "Video clipping");
  await page.getByRole("button", { name: /Suggest clips/ }).click();
  await expect(page.getByText("The most common question")).toBeVisible();

  await open(page, "Website concepts");
  await page.getByLabel("Business description").fill("A bakery in Noida");
  await page.getByRole("button", { name: /Draft concept/ }).click();
  await expect(page.getByText("A better morning starts here")).toBeVisible();
});

test("invalid input is blocked and malformed AI output is reported, never fabricated", async ({ page, request }) => {
  const tooShort = await request.post("/api/demos/documents", { data: { text: "hi" }, headers: { "x-forwarded-for": "10.251.1.1" } });
  expect(tooShort.status()).toBe(400);
  const unknown = await request.post("/api/demos/nope", { data: {}, headers: { "x-forwarded-for": "10.251.1.1" } });
  expect(unknown.status()).toBe(404);
  await open(page, "Call center flow");
  await page.getByLabel("Customer message").fill("__bad_json__ hello");
  await page.getByRole("button", { name: /Analyze and route/ }).click();
  await expect(page.getByRole("alert").filter({ hasText: "couldn’t read" })).toBeVisible();
  await expect(page.locator(".route-step")).toHaveCount(0);
});

test("demos are labelled unavailable, not simulated, when the AI service is not configured", async ({ page }) => {
  await page.route("**/api/demos/chatbot", (route) => route.request().method() === "GET" ? route.fulfill({ json: { available: false } }) : route.continue());
  await page.goto("/demos");
  await expect(page.getByText("Unavailable · AI service not configured")).toBeVisible();
  await expect(page.getByLabel("Ask the sample café assistant")).toBeDisabled();
});

test("demo API rate limits excessive use", async ({ request }) => {
  const statuses: number[] = [];
  for (let index = 0; index < 8; index += 1) statuses.push((await request.post("/api/demos/web", { data: { business: "A bakery" }, headers: { "x-forwarded-for": "10.251.9.9" } })).status());
  expect(statuses.slice(0, 6).every((status) => status === 200)).toBe(true);
  expect(statuses).toContain(429);
});
