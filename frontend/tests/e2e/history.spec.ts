import { expect, test } from "@playwright/test";
import { registerUser, uniqueId } from "./helpers";

test.describe("Scan History & Retention", () => {
  test("displays 7-day retention badge, deletes a scan, and shows empty state", async ({
    page,
  }) => {
    await registerUser(page, {
      name: "History Tester",
      email: `${uniqueId("history")}@example.test`,
      password: "Password123!",
    });

    const uniqueNote = `Package held check ${uniqueId("parcel")} at http://bdpost-fee.xyz/pay`;
    await page.getByLabel("Suspicious content").fill(uniqueNote);
    await page.getByRole("button", { name: "Analyze for Scams" }).click();
    await expect(page.getByText("Analysis complete")).toBeVisible();

    await page.getByRole("link", { name: "History", exact: true }).click();
    await expect(page).toHaveURL(/\/history/);

    await expect(page.getByText(/Expires in [67]d/)).toBeVisible();

    await page
      .getByRole("button", { name: /^Delete scan \d+$/ })
      .first()
      .click();
    await page.getByRole("button", { name: "Delete permanently" }).click();

    await expect(page.getByRole("heading", { name: "No scans found" })).toBeVisible();
  });

  test("redirects to /login on 401 when bearer token is invalid or expired", async ({ page }) => {
    await page.goto("/login");
    await page.evaluate(() => {
      window.localStorage.setItem("scamshield_token", "invalid-expired-bearer-token");
    });

    await page.goto("/history");
    await expect(page).toHaveURL(/\/login/);
  });
});
