import { expect, test } from "@playwright/test";

// Verify public and guarded journeys stay distinguishable.
test("public home still renders", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("h1, h2").first()).toBeVisible();
});

test("auth screens render without credentials", async ({ page }) => {
  for (const path of ["/login", "/signup", "/forgot-password", "/reset-password", "/verify-email"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", {level: 1}).first()).toBeVisible();
  }
});

test("protected routes redirect to login when unauthenticated", async ({ page }) => {
  for (const viewerRoute of ["/browse", "/browse/spotlight", "/browse/my-cinema", "/coins", "/premium", "/rewards/ads"]) {
    await page.goto(viewerRoute);
    await expect(page).toHaveURL(/\/login/);
  }
});

test("public and browse catalogs are distinct routes", async ({ page }) => {
  await page.goto("/movies");
  await expect(page).not.toHaveURL(/\/browse/);
  await page.goto("/browse/movies");
  await expect(page).toHaveURL(/\/login/);
});
