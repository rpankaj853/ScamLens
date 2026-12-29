import { test, expect } from "@playwright/test";
test("hybrid choice is explicit and scoped to the current draft", async ({
  page,
}) => {
  const bodies: Record<string, unknown>[] = [];
  await page.route("**/api/v1/features", (r) =>
    r.fulfill({ json: { hybrid: true, context: true } }),
  );
  await page.route("**/api/v1/analyses", async (r) => {
    const body = r.request().postDataJSON();
    bodies.push(body);
    expect(r.request().headers()["x-scamlens-ai"]).toBe(body.allow_hybrid ? "1" : undefined);
    const local = await r.fetch({
      postData: { ...body, allow_context: false, allow_hybrid: false },
    });
    const data = await local.json();
    if (body.allow_hybrid) {
      data.classified = true;
      data.ai_status = "applied";
      data.mode = "hybrid";
    }
    await r.fulfill({ json: data });
  });
  await page.goto("http://127.0.0.1:5178/");
  await page.locator("#message").fill("Pay ₹10 now");
  const option = page.getByRole("checkbox", { name: /Use hybrid analysis/ });
  await expect(option).not.toBeChecked();
  await option.check();
  await page.locator(".primary").click();
  await expect(page.locator("#result")).toContainText("Hybrid check");
  expect(bodies[0]).toMatchObject({ allow_hybrid: true, allow_context: false });
  await page.getByText("Edit original message").click();
  await expect(option).not.toBeChecked();
  await page.locator(".primary").click();
  await expect(page.locator("#result")).toContainText("Rules only");
  expect(bodies[1]).toMatchObject({
    allow_hybrid: false,
    allow_context: false,
  });
});
