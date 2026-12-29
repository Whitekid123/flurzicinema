import { expect, test } from "@playwright/test";
import { testLoginEnabled } from "../lib/api/environment";

test.skip(!testLoginEnabled, "Requires the dedicated test sign-in flag");

for (const width of [320, 390, 1440]) {
  test(`one-click sign-in, profile, live home and sign-out at ${width}px`, async ({ page }) => {
    test.setTimeout(75000);
    await page.setViewportSize({ width, height: 860 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors: string[] = [];
    page.on("pageerror", e => errors.push(e.message));
    await page.goto("/");
    const header = page.locator("header.header");
    const signIn = header.getByRole("link", { name: "Sign in", exact: true });
    await expect(signIn).toBeVisible();
    await signIn.click();
    await expect(page).toHaveURL("/login");
    await expect(page.getByLabel("Email address")).toHaveValue("demo@flurzi.example");
    await expect(page.locator("#password")).toHaveAttribute("readonly", "");
    await page.getByRole("button", { name: "Sign in with test credentials" }).click();
    await expect(page).toHaveURL("/profiles");
    await expect(page.locator("h1")).toHaveText("Who’s watching?");
    await page.getByRole("button", { name: "Demo profile" }).click();
    await expect(page).toHaveURL("/browse");
    await page.reload();
    const profile = page.getByRole("button", { name: /profile menu/i });
    await expect(profile).toBeVisible();
    await expect(page.locator(".cinema-web")).toBeVisible();
    await expect(page.locator("body")).not.toContainText(/\bdemo\b|development preview|The Quiet Beyond/i);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (process.env.TMDB_E2E === "1") {
      const hero = page.getByRole("region", { name: "Featured titles" });
      await expect(hero.locator("h2")).toBeVisible({ timeout: 20000 });
      const title = await hero.locator("h2").innerText();
      const image = hero.locator("img").first();
      await expect(image).toHaveAttribute("src", /^https:\/\/image\.tmdb\.org\//);
      await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.naturalWidth), {timeout:15000}).toBeGreaterThan(0);
      await hero.getByRole("button", { name: /^Add .* to My List$/ }).click();
      await expect(hero.getByRole("button", { name: /^Remove .* from My List$/ })).toBeVisible();
      await hero.getByRole("link", { name: "More info" }).click();
      await expect(page).toHaveURL(/\/browse\/title\/tmdb-movie-/);
      await expect(page.locator("main h1")).toHaveText(title);
      await page.getByRole("link", { name: "My Cinema", exact: true }).filter({ visible: true }).first().click();
      await expect(page).toHaveURL("/browse/my-cinema");
      await expect(page.locator("main")).toContainText(title);
      await page.reload();
      await expect(page.locator("main")).toContainText(title);
    }
    await profile.click();
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL("/login");
    await page.goto("/profiles");
    await expect(page).toHaveURL("/login");
    await page.goto("/explore?saved=1");
    await expect(signIn).toBeVisible();
    await expect(page.locator("#catalog article")).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}

test("mobile menu and previous sign-in links reach the test login", async ({ page }) => {
  await page.setViewportSize({width: 390, height: 850});
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "Sign in" }).click();
  await expect(page).toHaveURL("/login");
  for (const path of ["/sign-in", "/get-started", "/signup"]) {
    await page.goto(path);
    await expect(page).toHaveURL("/login");
    await expect(page.getByRole("button", { name: "Sign in with test credentials" })).toBeVisible();
  }
});

test("deep links enter the requested internal screen and sign-out closes access", async ({ page }) => {
  await page.goto("/browse/series");
  await expect(page).toHaveURL("/login");
  await page.getByRole("button", { name: "Sign in with test credentials" }).click();
  await page.getByRole("button", { name: /Demo profile/ }).click();
  await expect(page).toHaveURL("/browse/series");
  await expect(page.locator("main h1")).toContainText("Series");
  await page.getByRole("button", { name: /profile menu/i }).click();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL("/login");
  await page.goto("/browse");
  await expect(page).toHaveURL("/login");
});
