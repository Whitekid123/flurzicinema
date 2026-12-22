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

test("the footer dashboard changes the homepage and account artwork independently", async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("link", { name: "Demo artwork dashboard" }).click();
  await expect(page.getByRole("heading", { name: "Demo artwork", level: 1 })).toBeVisible();
  await page.getByRole("combobox", { name: "Homepage", exact: true }).selectOption("tides");
  await page.getByRole("combobox", { name: "Sign in", exact: true }).selectOption("velvet-hours");
  await page.getByRole("combobox", { name: "Create account", exact: true }).selectOption("last-train");
  await page.getByRole("button", { name: "Save artwork" }).click();
  await expect(page.getByRole("status")).toHaveText("Artwork choices saved in this browser.");

  const preview = await context.newPage();
  await preview.goto("/");
  await expect(preview.getByRole("heading", { level: 1 })).toHaveText("Where the Tides Go");
  await expect(preview.locator("#cinema-finale img")).toHaveAttribute("src", /tides\.webp/);
  await preview.goto("/login");
  await expect(preview.locator(".auth-catalog-credit")).toHaveText(/Velvet Hours/);
  await preview.goto("/signup");
  await expect(preview.locator(".auth-catalog-credit")).toHaveText(/The Last Train North/);

  await page.reload();
  await expect(page.getByRole("combobox", { name: "Sign in", exact: true })).toHaveValue("velvet-hours");
  await page.getByRole("button", { name: "Restore defaults" }).click();
  await expect(page.getByRole("status")).toHaveText("Default artwork restored.");
  await expect(preview.locator(".auth-catalog-credit")).toHaveText(/The Quiet Beyond/);
  await preview.close();
});

test("the square footer door opens in view and closes when scrolling back", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const frame = page.locator("#cinema-finale .finale-window");
  const door = frame.locator(".finale-door");
  await expect(door).toHaveCSS("transform", "none");
  await frame.scrollIntoViewIfNeeded();
  await expect(frame).toHaveAttribute("data-open", "");
  await expect(door).not.toHaveCSS("transform", "none");
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(door).toHaveCSS("transform", "none");
});

test("sign-in artwork rotates in dashboard order without interrupting the form", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/demo/artwork");
  await page.getByRole("combobox", { name: "Sign in", exact: true }).selectOption("last-train");
  await page.getByRole("combobox", { name: "Second sign-in image" }).selectOption("afterlight");
  await page.getByRole("combobox", { name: "Third sign-in image" }).selectOption("tides");
  await page.getByRole("button", { name: "Save artwork" }).click();
  await expect(page.getByRole("status")).toContainText("saved");

  await page.clock.install();
  await page.goto("/sign-in");
  await expect(page).toHaveURL("/login");
  const credit = page.locator(".auth-catalog-credit");
  const email = page.getByLabel("Email address");
  await expect(credit).toContainText("The Last Train North");
  await email.fill("viewer@example.test");

  await page.clock.runFor(7000);
  await expect(credit).toContainText("Afterlight");
  await page.clock.runFor(7000);
  await expect(credit).toContainText("Where the Tides Go");
  await expect(email).toHaveValue("viewer@example.test");
  await expect(email).toBeFocused();

  await page.getByRole("button", { name: "Pause artwork" }).click();
  await page.clock.runFor(9000);
  await expect(credit).toContainText("Where the Tides Go");
  await page.getByRole("button", { name: "Play artwork" }).click();
  await page.clock.runFor(7000);
  await expect(credit).toContainText("The Last Train North");
});

test("reduced-motion sign-in keeps manual artwork controls", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install();
  await page.goto("/login");
  const credit = page.locator(".auth-catalog-credit");
  await expect(credit).toContainText("The Quiet Beyond");
  await page.clock.runFor(9000);
  await expect(page.getByRole("button", { name: "Pause artwork" })).toHaveCount(0);
  await expect(credit).toContainText("The Quiet Beyond");
  await page.getByRole("button", { name: "Velvet Hours", exact: true }).click();
  await expect(credit).toContainText("Velvet Hours");
});
