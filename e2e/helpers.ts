import type { Page } from "@playwright/test";

let counter = 0;
/** Each test gets its own client address so per-IP rate limits don't interfere across tests. */
export function uniqueIp() {
  counter += 1;
  return `10.${Math.floor(Math.random() * 200)}.${counter % 250}.${Math.floor(Math.random() * 250)}`;
}

export async function isolate(page: Page) {
  const ip = uniqueIp();
  await page.setExtraHTTPHeaders({ "x-forwarded-for": ip });
  return ip;
}
