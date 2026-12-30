import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { isolate } from "./helpers";

const routes = ["/", "/about", "/services", "/services/ai-chatbots", "/industries", "/industries/healthcare-clinics", "/ai-solutions", "/business-automation", "/digital-solutions", "/technology", "/how-it-works", "/portfolio", "/demos", "/insights", "/faq", "/contact", "/consultation", "/consultation?service=ai-voice-agents", "/delhi-ncr", "/privacy", "/terms", "/admin/login", "/does-not-exist"];
const widths = [320, 375, 768, 1024, 1440, 1920];

async function track(page: Page) {
  const problems: string[] = [];
  page.on("console", (message) => { if (message.type() === "error" && !page.url().includes("/does-not-exist")) problems.push(`console: ${message.text()}`); });
  page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
  page.on("response", (response) => { if (response.status() >= 400 && !response.url().includes("/does-not-exist")) problems.push(`http ${response.status()}: ${response.url()}`); });
  return problems;
}

for (const width of widths) {
  test(`pages render without errors or overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await isolate(page);
    const problems = await track(page);
    for (const route of routes) {
      await page.goto(route, { waitUntil: "networkidle" });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (overflow > 0) problems.push(`overflow ${overflow}px on ${route}`);
      const brokenLinks = await page.$$eval("a[href^='/']", (anchors) => [...new Set(anchors.map((a) => (a as HTMLAnchorElement).getAttribute("href")!))]);
      for (const href of brokenLinks) {
        const response = await page.request.get(href.split("#")[0] || "/");
        if (response.status() >= 400) problems.push(`broken link ${href} on ${route} (${response.status()})`);
      }
    }
    expect(problems, problems.join("\n")).toEqual([]);
  });
}

test("axe accessibility on all routes (desktop and mobile)", async ({ page }) => {
  const violations: string[] = [];
  for (const width of [375, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      await page.goto(route, { waitUntil: "networkidle" });
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      for (const v of results.violations) violations.push(`${width}px ${route}: ${v.id} (${v.impact}) x${v.nodes.length} ${v.nodes[0]?.target.join(" ")}`);
    }
  }
  expect(violations, violations.join("\n")).toEqual([]);
});
