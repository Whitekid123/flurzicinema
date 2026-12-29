import { expect, test } from "@playwright/test";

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

test("the home finale uses the top movie’s actual backdrop", async ({ page }) => {
  test.skip(process.env.TMDB_E2E !== "1", "Requires live TMDB charts.");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const feature = page.getByRole("region", { name: "Featured movies" });
  const backdrop = feature.locator('[data-current="true"] img');
  await expect(backdrop).toHaveAttribute("src", /^https:\/\/image\.tmdb\.org\/t\/p\//);
  const frame = page.locator("#cinema-finale img");
  await frame.scrollIntoViewIfNeeded();
  await expect(frame).toHaveAttribute("src", (await backdrop.getAttribute("src"))!);
  await expect.poll(() => frame.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
});

test("mobile guests can reach their watchlist and Cinema Reel with reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Open navigation" });
  await menu.click();
  const navigation = page.getByRole("navigation", { name: "Mobile navigation" });
  await navigation.getByRole("link", { name: "My watchlist" }).click();
  await expect(page).toHaveURL("/explore?saved=1#catalog");
  await expect(page.getByRole("button", { name: "Saved stories" })).toHaveAttribute("aria-pressed", "true");
  await page.locator("footer").getByRole("link", { name: "Cinema Reel" }).click();
  await expect(page).toHaveURL("/cinema-reel");
  await expect(page.locator("h1")).toBeVisible();
});

test("guest account links offer discovery without collecting credentials", async ({ page }) => {
  test.skip(Boolean(process.env.NEXT_PUBLIC_API_URL) || process.env.NEXT_PUBLIC_USE_MOCKS === "1" || process.env.NEXT_PUBLIC_ENABLE_TEST_LOGIN === "1", "Guest release only");
  for (const [route, target] of [["/get-started", "/signup"], ["/sign-in", "/login"]]) {
    await page.goto(route);
    await expect(page).toHaveURL(target);
    await expect(page.locator("h1")).toContainText("is unavailable");
    await expect(page.locator('input[type="password"], input[type="email"]')).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Browse movies" })).toHaveAttribute("href", "/movies");
    await expect(page.getByRole("link", { name: "Browse series" })).toHaveAttribute("href", "/series");
  }
});

test("entry artwork cycles through TMDB listings, pauses and resumes", async ({ page }) => {
  await page.clock.install();
  await page.goto("/login");
  const credit = page.locator(".auth-catalog-credit a");
  const picker = page.getByRole("group", { name: "Choose featured artwork" });
  const choices = picker.locator("button[aria-pressed]");
  const pause = picker.getByRole("button", { name: "Pause artwork" });
  await expect(pause).toBeVisible();
  await expect(credit).toHaveAttribute("href", /^https:\/\/www\.themoviedb\.org\/movie\/\d+$/);
  await expect(choices.first()).toHaveAttribute("aria-pressed", "true");
  await page.clock.fastForward(7000);
  await expect(choices.nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(choices.nth(1)).toHaveAccessibleName(await credit.innerText());
  await pause.click();
  await page.clock.fastForward(14000);
  await expect(choices.nth(1)).toHaveAttribute("aria-pressed", "true");
  await picker.getByRole("button", { name: "Play artwork" }).click();
  await page.clock.fastForward(7000);
  await expect(choices.nth(2)).toHaveAttribute("aria-pressed", "true");
});

test("entry screens preserve manual TMDB artwork selection with reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install();
  for (const route of ["/login", "/signup"]) {
    await page.goto(route);
    const credit = page.locator(".auth-catalog-credit a");
    const picker = page.getByRole("group", { name: "Choose featured artwork" });
    await expect(picker.getByRole("button", { name: "Pause artwork" })).toHaveCount(0);
    const selected = picker.getByRole("button").last();
    await selected.click();
    await page.clock.fastForward(14000);
    await expect(selected).toHaveAttribute("aria-pressed", "true");
    await expect(selected).toHaveAccessibleName(await credit.innerText());
    await expect(page.locator(".auth-catalog-frame img")).toHaveAttribute("src", /^https:\/\/image\.tmdb\.org\/t\/p\//);
  }
});
