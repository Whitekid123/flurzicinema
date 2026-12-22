import { expect, test } from "@playwright/test";

test.describe("optional Premium in the development preview", () => {
  test.skip(process.env.NEXT_PUBLIC_USE_MOCKS !== "1", "Requires development preview services.");

  test("registration reaches Browse without a plan and can dismiss the Premium invitation", async ({ page }) => {
    await page.goto("/register");
    await page.getByLabel("Name", { exact: true }).fill("Demo Viewer");
    await page.getByLabel("Email address").fill("reviewer@example.test");
    await page.getByLabel("Password", { exact: true }).fill("preview-only-2026");
    await page.getByRole("checkbox", { name: /I agree/ }).check();
    await page.getByRole("button", { name: "Create account" }).click();
    await page.getByRole("link", { name: "Open test verification link" }).click();
    await page.getByRole("button", { name: "Verify email" }).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    await page.getByRole("link", { name: "Continue setup" }).click();
    await page.getByRole("link", { name: "Add profile" }).click();
    await page.getByLabel("Profile name").fill("Demo Viewer");
    await page.getByRole("button", { name: "Create profile" }).click();
    await page.getByRole("button", { name: "Choose Demo Viewer" }).click();
    await page.getByRole("button", { name: "Skip for now" }).click();
    await expect(page).toHaveURL("/browse");
    await expect(page.getByRole("heading", { name: "Welcome back, Demo Viewer." })).toBeVisible();
    const invitation = page.getByRole("complementary", { name: "Optional Premium upgrade" });
    await expect(invitation.getByRole("link", { name: "Compare Premium plans" })).toHaveAttribute("href", "/premium");
    await invitation.getByRole("button", { name: "Dismiss" }).click();
    await expect(invitation).toHaveCount(0);
    await page.getByRole("navigation", { name: "Streaming navigation", exact: true }).getByRole("link", { name: "Discover" }).click();
    await page.getByRole("navigation", { name: "Streaming navigation", exact: true }).getByRole("link", { name: "Home", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Welcome back, Demo Viewer." })).toBeVisible();
    await expect(invitation).toHaveCount(0);
  });

  test("an explicit Premium link resumes after sign-in with the same checkout price", async ({ page }) => {
    await page.goto("/subscribe");
    await expect(page).toHaveURL("/login");
    await page.getByRole("button", { name: "Fill test credentials" }).click();
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await page.getByRole("button", { name: "Choose Main" }).click();
    await expect(page).toHaveURL("/premium");
    await expect(page.getByRole("heading", { level: 1, name: "Go Premium" })).toBeVisible();
    await expect(page.getByText("£20.99", { exact: true })).toBeVisible();
    await page.getByRole("link", { name: "Choose Premium+" }).click();
    await expect(page).toHaveURL("/checkout/premium/premium-plus");
    await expect(page.getByText("£20.99", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: "Subscribe securely" })).toBeDisabled();
  });

  test("the legacy change-plan link sends viewers without a subscription to Premium", async ({ page }) => {
    await page.goto("/account/subscription/change");
    await expect(page).toHaveURL("/login");
    await page.getByRole("button", { name: "Fill test credentials" }).click();
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await page.getByRole("button", { name: "Choose Main" }).click();
    await expect(page).toHaveURL("/account/billing/change");
    await expect(page.getByText("Your account has no current subscription to change.")).toBeVisible();
    await expect(page.getByRole("radio")).toHaveCount(0);
    await page.getByRole("link", { name: "Compare Premium plans" }).click();
    await expect(page).toHaveURL("/premium");
  });

  test("a Junior choice drops the requested Premium destination", async ({ page }) => {
    await page.goto("/premium");
    await expect(page).toHaveURL("/login");
    await page.getByRole("button", { name: "Fill test credentials" }).click();
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await page.getByRole("button", { name: "Choose Kids" }).click();
    await page.getByLabel("Profile PIN", { exact: true }).fill("1234");
    await page.getByRole("button", { name: "Open profile" }).click();
    await expect(page).toHaveURL("/browse/junior");
    await expect(page.getByRole("heading", { level: 1, name: "Cinema Junior" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Compare Premium plans" })).toHaveCount(0);
  });
});
