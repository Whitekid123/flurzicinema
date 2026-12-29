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
    await expect(page).toHaveURL("/");
    await page.reload();
    await expect(header.getByRole("link", { name: "My profile" })).toBeVisible();
    await expect(page.locator("body")).not.toContainText(/\bdemo\b|development preview|The Quiet Beyond/i);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    if (process.env.TMDB_E2E === "1") {
      const hero = page.getByRole("region", { name: "Featured movies" });
      await expect(hero.locator("h1")).toBeVisible();
      await hero.getByRole("button", { name: "Movie details" }).click();
      await page.getByRole("button", { name: "Add to watchlist" }).click();
      await expect(page.getByRole("dialog")).toContainText("Saved to your watchlist in this tab.");
      await page.goto("/explore?saved=1");
      await expect(page.locator("#catalog article")).toHaveCount(1);
    }
    await header.getByRole("link", { name: "My profile" }).click();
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
