import { test, expect } from "@playwright/test";
for (const width of [320, 1280]) {
  test("private recovery plan " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("http://127.0.0.1:5178/");
    const requests: string[] = [];
    page.on("request", (r) => {
      if (
        r.method() === "POST" ||
        !r.url().startsWith("http://127.0.0.1:5178/")
      )
        requests.push(r.url());
    });
    const panel = page.locator(".recovery");
    const language = panel.locator("summary select");
    await expect(language).toBeVisible();
    await language.selectOption("1");
    await expect(panel).not.toHaveAttribute("open", "");
    await language.selectOption("0");
    await panel.locator("summary").click();
    await expect(panel.locator('a[href="tel:1930"]')).toBeVisible();
    await expect(panel.locator("input:not([type=checkbox])")).toHaveCount(0);
    const choices = panel.getByRole("checkbox");
    await expect(choices).toHaveCount(6);
    for (const box of await choices.all()) await box.check();
    const plan = panel.locator("li");
    await expect(plan).toHaveCount(7);
    await expect(plan.first()).toContainText("Disconnect");
    await expect(plan.nth(1)).toContainText("1930");
    await expect(
      plan.filter({ hasText: "Contact your bank immediately" }),
    ).toHaveCount(1);
    for (const lang of ["1", "2", "0"]) {
      await panel.locator("select").selectOption(lang);
      await expect(panel.locator(".urgentHelp")).toBeVisible();
      expect(
        await language.evaluate((el) => {
          const title = el
            .parentElement!.querySelector("span")!
            .getBoundingClientRect();
          const rect = el.getBoundingClientRect();
          return (
            rect.left >= title.right &&
            Math.abs(
              rect.top + rect.height / 2 - title.top - title.height / 2,
            ) < 2
          );
        }),
      ).toBe(true);
      await expect(panel.locator("input:checked")).toHaveCount(6);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
    }
    await panel.getByRole("button", { name: "Reset" }).click();
    await expect(plan).toHaveCount(0);
    await choices.first().check();
    await panel.locator("summary").click();
    await expect(panel.locator("input:checked")).toHaveCount(0);
    expect(requests).toEqual([]);
  });
}
