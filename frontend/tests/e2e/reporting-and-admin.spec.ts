import { expect, test } from "@playwright/test";
import { loginUser, registerUser, uniqueId } from "./helpers";

test.describe("Reporting & Admin Moderation", () => {
  test("submits a report, approves it as admin, and triggers HIGH RISK Verified Blocklist on rescan", async ({
    page,
  }) => {
    const userEmail = `${uniqueId("reporter")}@example.test`;
    const userPassword = "Password123!";
    const reportedUrl = `https://${uniqueId("evil-phish")}.example/verify`;

    await registerUser(page, {
      name: "Community Reporter",
      email: userEmail,
      password: userPassword,
    });

    await page.getByRole("link", { name: "Report Scam" }).click();
    await expect(page).toHaveURL(/\/report/);
    await expect(page.getByRole("heading", { name: "Report suspicious content" })).toBeVisible();

    await page.getByRole("button", { name: "URL", exact: true }).click();
    await page.getByLabel("Suspicious content").fill(reportedUrl);
    await page.getByLabel(/Additional details/).fill("Suspicious link from E2E test.");
    await page.getByRole("button", { name: "Submit report" }).click();

    const submittedCard = page.getByRole("article").filter({ hasText: reportedUrl });
    await expect(submittedCard).toBeVisible();
    await expect(submittedCard.getByText("pending")).toBeVisible();

    await page.getByRole("button", { name: "Logout" }).click();
    await expect(page).toHaveURL(/\/login/);

    await loginUser(page, {
      email: "admin@scamshield.local",
      password: "ScamShield123!",
    });

    await page.getByRole("link", { name: /Admin/ }).click();
    await expect(page).toHaveURL(/\/admin/);
    await expect(page.getByRole("heading", { name: "Community reports" })).toBeVisible();

    const queueCard = page.getByRole("article").filter({ hasText: reportedUrl });
    await expect(queueCard).toBeVisible();
    await queueCard.getByRole("button", { name: "Approve & Block" }).click();
    await expect(queueCard).toHaveCount(0);

    await page.getByRole("button", { name: "Logout" }).click();
    await expect(page).toHaveURL(/\/login/);

    await loginUser(page, {
      email: userEmail,
      password: userPassword,
    });

    await page.getByLabel("Suspicious content").fill(reportedUrl);
    await page.getByRole("button", { name: "Analyze for Scams" }).click();

    await expect(page.getByText("HIGH RISK")).toBeVisible();
    await expect(page.getByText("Verified Blocklist")).toBeVisible();
  });

  test("blocks standard users from /admin and redirects to /scanner with notice", async ({
    page,
  }) => {
    await registerUser(page, {
      name: "Standard User",
      email: `${uniqueId("non-admin")}@example.test`,
      password: "Password123!",
    });

    await page.goto("/admin");
    await expect(page).toHaveURL(/\/scanner/);
    await expect(
      page
        .getByRole("alert")
        .filter({ hasText: "Administrator access is required for this page." }),
    ).toBeVisible();
  });
});
