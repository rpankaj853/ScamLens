import { test, expect } from "@playwright/test";
test("review links without navigating or contacting them", async ({ page }) => {
  const external: string[] = [];
  await page.route("**/*", (route) => {
    const url = route.request().url();
    if (new URL(url).hostname !== "127.0.0.1") {
      external.push(url);
      return route.abort();
    }
    return route.continue();
  });
  await page.setViewportSize({ width: 320, height: 880 });
  await page.goto("http://127.0.0.1:5178/");
  await page.getByText("Misleading link").click();
  await page.getByRole("button", { name: "Analyze message" }).click();
  const links = page.locator(".links");
  await expect(links).toContainText("familiar brand");
  await expect(links).toContainText("IP number");
  await expect(links.locator("a")).toHaveCount(0);
  await expect(page.locator("#result")).not.toContainText("192.0.2.15");
  await links.getByRole("button", { name: /Link 2/ }).click();
  await expect(page.locator("#phrase-link1")).toHaveClass("selected");
  await page
    .locator("select[aria-label='Explanation language']")
    .selectOption("hi");
  await expect(links).toContainText("लिंक जाँच");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    320,
  );
  expect(external).toEqual([]);
});

test("plain URL is inconclusive and remains masked and locatable", async ({
  page,
}) => {
  const external: string[] = [];
  await page.route("**/*", (route) => {
    if (new URL(route.request().url()).hostname === "127.0.0.1")
      return route.continue();
    external.push(route.request().url());
    return route.abort();
  });
  await page.goto("http://127.0.0.1:5178/");
  await page
    .locator("#message")
    .fill("https://www.youtube.com/ check this url is good or bad");
  await page.getByRole("button", { name: "Analyze message" }).click();
  const result = page.locator("#result");
  await expect(result.locator("h2")).toHaveText("Inconclusive");
  await expect(result).toContainText("No warning signs found");
  await expect(result).not.toContainText("Warning signs ·");
  await expect(result).not.toContainText("youtube.com");
  await result.getByRole("button", { name: /Link 1 Locate in message/ }).click();
  await expect(result.locator("#phrase-link")).toHaveClass("selected");
  expect(external).toEqual([]);
});
