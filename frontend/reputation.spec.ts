import { readFile } from "node:fs/promises";
import { test, expect } from "@playwright/test";
for (const [status, prefix, expected] of [
  ["possible_threat", "📎 sample", "Possible threat"],
  ["no_match", "📎 sample", "No known threat found"],
  ["unavailable", "📎 sample", "Inconclusive"],
  ["no_match", "Share your OTP", "High risk"],
  ["no_match", "https://other.invalid", "Inconclusive"],
]) {
  test("website reputation " + status + prefix, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 850 });
    const requests: unknown[] = [];
    await page.route("**/api/v1/analyses", async (route) => {
      const response = await route.fetch();
      const data = await response.json();
      for (const report of [data, ...Object.values(data.translations)])
        report.links.at(-1).reputation_check = "available";
      await route.fulfill({ response, json: data });
    });
    await page.route("**/api/v1/reputation", (route) => {
      requests.push(route.request().postDataJSON());
      return route.fulfill({ json: { status } });
    });
    await page.goto("http://127.0.0.1:5178/");
    await page.locator("#message").fill(prefix + " https://demo.invalid/page");
    await page.getByRole("button", { name: "Analyze message" }).click();
    const panel = page.locator(".reputation").last();
    await expect(panel).toContainText("full address");
    expect(requests).toEqual([]);
    await panel.locator("button").click();
    await expect(panel).toHaveAttribute("data-status", status);
    await expect(panel.getByText("Advisory provided by Google")).toHaveCount(
      status === "possible_threat" ? 1 : 0,
    );
    await expect(page.locator("#result h2")).toHaveText(expected, {
      ignoreCase: true,
    });
    if (status !== "unavailable") {
      await page.locator(".openReport").click();
      const sheet = page.locator(".reportSheet");
      await expect(sheet).toContainText(
        status === "possible_threat"
          ? "Possible threat"
          : "No known threat found",
        { timeout: 1500 },
      );
      await expect(sheet).not.toContainText("demo.invalid");
      if (prefix.startsWith("https"))
        await expect(sheet).toContainText("Link 2");
      if (prefix.startsWith("Share"))
        await expect(sheet).toContainText("High risk");
      const [download] = await Promise.all([
        page.waitForEvent("download"),
        page.getByRole("button", { name: "Download .txt" }).click(),
      ]);
      const body = await readFile(await download.path(), "utf8");
      expect(body).toContain(
        status === "possible_threat"
          ? "Possible threat"
          : "No known threat found",
      );
      expect(body).not.toMatch(/demo\.invalid|other\.invalid|Share your OTP/);
      if (status === "possible_threat")
        expect(body).toContain("Advisory provided by Google");
      await page.keyboard.press("Escape");
    }
    await page
      .locator("select[aria-label='Explanation language']")
      .selectOption("hi");
    await expect(panel).toHaveAttribute("data-status", status);
    expect(requests).toEqual([
      { url: "https://demo.invalid/page", consent: true },
    ]);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(320);
  });
}

test("short CVV stays masked in the review across languages", async ({
  page,
}) => {
  await page.goto("http://127.0.0.1:5178/");
  await page.locator("#message").fill("📲 CVV 123 and सीवीवी ४५६");
  await page.locator(".primary").click();
  const review = page.locator("#result blockquote");
  await expect(review).toContainText("CVV ••••");
  await page
    .locator("select[aria-label='Explanation language']")
    .selectOption("hi");
  await expect(review).toContainText("सीवीवी ••••");
  await expect(review).not.toContainText(/123|४५६/);
});
