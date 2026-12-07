import { expect, test } from "@playwright/test";
import { registerUser, uniqueId } from "./helpers";

test.describe("Authentication", () => {
  test("renders the landing page at / without redirecting to /login", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("heading", { name: /A little doubt\./i })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Three checks. One clearer answer." }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Sign in to workspace" })).toBeVisible();
    await expect(page.getByRole("link", { name: /Get started free/i })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "https://bkash-verify.support/login" }),
    ).toHaveCount(0);

    await page.getByRole("link", { name: "Sign in to workspace" }).click();
    await expect(page).toHaveURL(/\/login/);
  });

  test("registers a new user and lands on /scanner", async ({ page }) => {
    const email = `${uniqueId("auth-happy")}@example.test`;

    await registerUser(page, {
      name: "E2E Reader",
      email,
      password: "Password123!",
    });

    await expect(page.getByRole("button", { name: "Analyze for Scams" })).toBeVisible();
    await expect(page.getByText(email)).toBeVisible();
  });

  test("redirects logged-out visitor from /scanner and shows alert on invalid password", async ({
    page,
  }) => {
    await page.goto("/scanner");
    await expect(page).toHaveURL(/\/login/);

    await page.getByLabel("Email address").fill("user@scamshield.local");
    await page.getByLabel("Password", { exact: true }).fill("WrongPassword999!");
    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page.getByRole("alert")).toContainText(/Invalid credentials/i);
    await expect(page).toHaveURL(/\/login/);
  });
});
