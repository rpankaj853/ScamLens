import { test, expect } from "@playwright/test";
const url = "http://127.0.0.1:5178/";
for (const lang of ["eng", "hin+eng"]) {
  test("local OCR, review and explicit analysis " + lang, async ({ page }) => {
    const sent: string[] = [];
    page.on("request", (r) => {
      if (r.method() === "POST" || !r.url().startsWith(url)) sent.push(r.url());
    });
    await page.goto(url);
    await page.locator("#message").fill("existing draft");
    await page.getByLabel("Screenshot language").selectOption(lang);
    const sample = await page.evaluate((hindi) => {
      const canvas = document.createElement("canvas");
      canvas.width = 1024;
      canvas.height = 240;
      const c = canvas.getContext("2d")!;
      c.fillStyle = "white";
      c.fillRect(0, 0, 1024, 240);
      c.fillStyle = "black";
      c.font = "48px Arial";
      c.fillText("Share your OTP immediately", 40, 90);
      if (hindi) c.fillText("पैसे भेजें", 40, 175);
      return canvas.toDataURL(hindi ? "image/jpeg" : "image/png").split(",")[1];
    }, lang !== "eng");
    const file = page.locator("input[type=file]");
    await file.setInputFiles({
      name: lang === "eng" ? "sample.png" : "sample.jpg",
      mimeType: lang === "eng" ? "image/png" : "image/jpeg",
      buffer: Buffer.from(sample, "base64"),
    });
    const review = page.locator("#review");
    await expect(review).toHaveValue(/OTP/i, { timeout: 20000 });
    if (lang !== "eng") await expect(review).toHaveValue(/[\u0900-\u097f]/);
    await expect(page.locator("#message")).toHaveValue("existing draft");
    await review.fill("Share your OTP");
    await page.getByText("Replace message").click();
    await expect(page.locator("#message")).toHaveValue("Share your OTP");
    expect(sent).toEqual([]);
    await page.getByRole("button", { name: "Analyze message" }).click();
    await expect(page.locator("#result")).toContainText("High risk");
    expect(sent).toEqual([url + "api/v1/analyses"]);
  });
}
test("reject invalid image and oversized drop", async ({ page }) => {
  await page.goto(url);
  await page
    .locator("input[type=file]")
    .setInputFiles({
      name: "fake.png",
      mimeType: "image/png",
      buffer: Buffer.from("not a png"),
    });
  await expect(page.getByRole("alert")).toContainText("valid PNG");
  await page.locator(".screenshot").evaluate((el) => {
    const dt = new DataTransfer();
    dt.items.add(
      new File([new Uint8Array(5242881)], "too-large.jpg", {
        type: "image/jpeg",
      }),
    );
    el.dispatchEvent(
      new DragEvent("drop", {
        dataTransfer: dt,
        bubbles: true,
        cancelable: true,
      }),
    );
  });
  await expect(page.getByRole("alert")).toContainText("5 MB");
});

test("paste screenshot and discard without changing message", async ({
  page,
}) => {
  await page.goto(url);
  await page.locator("#message").fill("keep this draft");
  await page.evaluate(async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 200;
    const c = canvas.getContext("2d")!;
    c.fillStyle = "white";
    c.fillRect(0, 0, 900, 200);
    c.fillStyle = "black";
    c.font = "48px Arial";
    c.fillText("Your parcel is on hold", 40, 90);
    const png = await new Promise<Blob>((resolve) =>
      canvas.toBlob((blob) => resolve(blob!)),
    );
    const dt = new DataTransfer();
    dt.items.add(new File([png], "paste.png", { type: "image/png" }));
    document.dispatchEvent(
      new ClipboardEvent("paste", { clipboardData: dt, cancelable: true }),
    );
  });
  await expect(page.locator("#review")).toHaveValue(/parcel/i, {
    timeout: 20000,
  });
  await page.getByText("Discard").click();
  await expect(page.locator("#review")).toHaveCount(0);
  await expect(page.locator("#message")).toHaveValue("keep this draft");
});
