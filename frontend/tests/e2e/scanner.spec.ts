import { expect, test } from "@playwright/test";
import { registerUser, uniqueId } from "./helpers";

test.describe("Unified Scanner", () => {
  test("masks PII, renders extracted URLs as non-clickable code, and displays multilingual scam verdict", async ({
    page,
  }) => {
    await registerUser(page, {
      name: "Scanner Tester",
      email: `${uniqueId("scanner")}@example.test`,
      password: "Password123!",
    });

    const scamUrl = "https://bkash-verify.support/login";
    const payload = `Urgent বিকাশ alert! Your OTP is 482910. Call 01712345678 or verify at ${scamUrl}`;

    await page.getByLabel("Suspicious content").fill(payload);
    await page.getByRole("button", { name: "Analyze for Scams" }).click();

    await expect(page.getByText(/^(?:HIGH|MEDIUM) RISK$/)).toBeVisible();
    await expect(page.getByText("[REDACTED_OTP]")).toBeVisible();
    await expect(page.getByText("[REDACTED_PHONE]")).toBeVisible();

    await expect(page.getByRole("link", { name: scamUrl })).toHaveCount(0);
    const urlCode = page.getByText(scamUrl, { exact: true });
    await expect(urlCode).toBeVisible();
    expect(await urlCode.evaluate((el) => el.tagName)).toBe("CODE");

    await expect(page.getByRole("heading", { name: "What raised a red flag" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Your next safe steps" })).toBeVisible();
  });

  test("prevents submitting empty or whitespace-only scan content", async ({ page }) => {
    await registerUser(page, {
      name: "Validation Tester",
      email: `${uniqueId("scanner-empty")}@example.test`,
      password: "Password123!",
    });

    let apiCalled = false;
    await page.route("**/api/v1/scans", (route) => {
      if (route.request().method() === "POST") {
        apiCalled = true;
      }
      return route.continue();
    });

    const submitButton = page.getByRole("button", { name: "Analyze for Scams" });
    await expect(submitButton).toBeDisabled();

    await page.getByLabel("Suspicious content").fill("   \n\t  ");
    await expect(submitButton).toBeDisabled();
    expect(apiCalled).toBe(false);
  });
});
