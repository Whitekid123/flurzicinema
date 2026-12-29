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

const accounts = Boolean(process.env.NEXT_PUBLIC_ENABLE_TEST_LOGIN === "1" || process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_USE_MOCKS === "1");

test("browse destinations respect account configuration", async ({ page }) => {
  for (const [route, guest] of [
    ["/browse", "/"],
    ["/browse/spotlight", "/explore"],
    ["/browse/my-cinema", "/explore?saved=1"],
    ["/browse/movies", "/movies"],
    ["/browse/series", "/series"],
  ]) {
    await page.goto(route);
    await expect(page).toHaveURL(accounts ? /\/login/ : guest);
  }
});

test("protected actions stay unavailable to guests", async ({ page }) => {
  for (const route of ["/coins", "/premium", "/rewards/ads"]) {
    await page.goto(route);
    if (accounts) {
      await expect(page).toHaveURL(/\/login/);
    } else {
      await expect(page.getByRole("heading", { name: /can’t connect right now/ })).toBeVisible();
      await expect(page.getByRole("button", { name: /buy|subscribe|earn|pay now/i })).toHaveCount(0);
    }
  }
});
