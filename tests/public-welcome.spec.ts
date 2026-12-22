import { expect, test } from "@playwright/test";

test("the featured title and splash work on the public home", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const featured = page.getByRole("region", { name: "Featured titles" });
  await expect(featured.getByRole("heading", { level: 1 })).toHaveText("The Quiet Beyond");
  const splash = page.locator('[data-playing="true"]');
  await expect(splash).toHaveCount(1);
  await expect(splash).toBeHidden();

  await featured.getByRole("button", { name: "Velvet Hours" }).click();
  await expect(featured.getByRole("heading", { level: 1 })).toHaveText("Velvet Hours");
  await featured.getByRole("button", { name: "Watchlist" }).click();
  await expect(page.getByRole("region", { name: "My watchlist" })).toContainText("Velvet Hours");
  await featured.getByRole("link", { name: "View series details" }).click();
  await expect(page).toHaveURL(/\/series\/velvet-hours$/);
  await page.goBack();
  await expect(page.locator('[data-playing="true"]')).toHaveCount(0);
});

test("mobile home keeps sign-in, the catalog and Cinema Reel reachable with reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator('[data-playing="true"]')).toHaveCount(0);
  const signIn = page.getByRole("banner").getByRole("link", { name: /^Sign in$/i });
  await expect(signIn).toBeVisible();
  await expect(page.getByRole("searchbox", { name: "Find a film or series" })).toBeVisible();
  await expect(page.getByRole("main")).not.toContainText(/monthly plan|per month|£\d/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.getByRole("link", { name: "Open Cinema Reel" }).click();
  await expect(page).toHaveURL("/cinema-reel");
  await expect(page.getByRole("tab", { name: "StoryMatch" })).toBeVisible();
});

test("account demo artwork changes without clearing the form", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/signup");
  const name = page.getByLabel("Name", { exact: true });
  await name.fill("Demo Viewer");
  const gallery = page.getByRole("group", { name: "Choose featured artwork" });
  const velvet = gallery.getByRole("button", { name: "Velvet Hours" });
  await velvet.click();
  await expect(velvet).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("link", { name: "Velvet Hours" })).toHaveAttribute("href", "/series/velvet-hours");
  await expect(page.locator(".auth-catalog-frame img")).toHaveAttribute("src", /images(?:%2F|\/)demo(?:%2F|\/)velvet-hours\.webp/);
  await expect(name).toHaveValue("Demo Viewer");
  const logo = await page.locator(".auth-identity").boundingBox();
  const artwork = await page.locator(".auth-cinema").boundingBox();
  expect(logo!.y + logo!.height).toBeLessThanOrEqual(artwork!.y);
  await expect(page.getByRole("button", { name: "Create account" })).toBeInViewport();
});
