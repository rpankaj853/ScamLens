import { test, expect } from "@playwright/test";
for (const width of [320, 1280]) {
  test("analysis at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("http://127.0.0.1:5178/");
    const submit = page.getByRole("button", { name: "Analyze message" });
    await expect(submit).toBeDisabled();
    await page.getByText("Bank KYC").click();
    await submit.click();
    await expect(page.locator("#result")).toContainText("High risk");
    await page.getByLabel("Explanation language").selectOption("hi");
    await expect(page.locator("#result")).toContainText("उच्च जोखिम");
    await page.getByText("Edit original message").click();
    await page.locator("textarea").fill("🔔 कृपया ओटीपी भेजें");
    await submit.click();
    await expect(page.locator("#result mark")).toHaveText("ओटीपी भेजें");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await page.getByRole("button", { name: "Clear", exact: true }).click();
    await expect(page.locator("#result")).toHaveCount(0);
    await page.route("**/api/v1/analyses", (r) => r.abort());
    await page.getByText("Job offer").click();
    await submit.click();
    await expect(page.getByRole("alert")).toBeVisible();
  });
}
test("private details masked in context, editable and cleared", async ({
  page,
}) => {
  await page.goto("http://127.0.0.1:5178/");
  const text =
    "🔔 OTP: 123456\nShare your OTP at https://test.invalid/?token=private";
  await page.locator("textarea").fill(text);
  await page.getByRole("button", { name: "Analyze message" }).click();
  await expect(page.locator("blockquote")).toHaveText(
    "🔔 OTP: ••••\nShare your OTP at ••••",
  );
  await expect(page.locator("body")).not.toContainText("123456");
  await expect(page.locator("#result")).not.toContainText("test.invalid");
  await expect(page.locator("textarea")).toHaveCount(0);
  await page.getByText("Edit original message").click();
  await expect(page.locator("textarea")).toHaveValue(text);
  await page.getByRole("button", { name: "Clear", exact: true }).click();
  await expect(page.locator("textarea")).toHaveValue("");
});
test("context, evidence selection and India help", async ({ page }) => {
  await page.goto("http://127.0.0.1:5178/");
  await page.getByText("Delivery fee").click();
  await page.getByRole("button", { name: "Analyze message" }).click();
  const result = page.locator("#result");
  await expect(result).toContainText("courier app");
  const card = result.getByRole("button", { name: /Delivery pretext/ });
  await card.click();
  await expect(result.locator("mark.selected")).toHaveText("Parcel");
  await card.click();
  await expect(result.locator("mark.selected")).toHaveCount(0);
  await result.locator("summary").click();
  await expect(result.locator('a[href="tel:1930"]')).toBeVisible();
  await expect(
    result.locator('a[href="https://cybercrime.gov.in/"]'),
  ).toBeVisible();
});

test("secrecy evidence and per-message context choice", async ({ page }) => {
  await page.route("**/api/v1/features", (route) =>
    route.fulfill({ json: { context: true } }),
  );
  await page.goto("http://127.0.0.1:5178/");
  await page.getByText("Secret payment").click();
  const consent = page.getByRole("checkbox");
  await expect(consent).not.toBeChecked();
  await consent.check();
  await page.locator("textarea").fill("Kisi ko mat batao. Pay ₹100");
  await expect(consent).not.toBeChecked();
  await page.getByRole("button", { name: "Analyze message" }).click();
  await expect(page.locator("#result")).toContainText("Isolation");
  await expect(page.locator("#result")).toContainText("High risk");
});
