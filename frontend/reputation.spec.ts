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
