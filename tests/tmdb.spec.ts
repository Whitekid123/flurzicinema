import { expect, test } from "@playwright/test";

const notice = "This product uses the TMDB API but is not endorsed or certified by TMDB.";

test("About credits TMDB and links to the source", async ({ page }) => {
  await page.goto("/about");
  await expect(page.getByText(notice)).toBeVisible();
  await expect(page.getByRole("link", { name: "TMDB", exact: true }))
    .toHaveAttribute("href", "https://www.themoviedb.org/");
});

test("Movies is reachable from the public home without signing in", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Movies", exact: true }).click();
  await expect(page).toHaveURL("/movies");
  await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toBeVisible();
});

test.describe("live movie discovery", () => {
  test.skip(process.env.TMDB_E2E !== "1", "Set TMDB_E2E=1 against a TMDB-enabled server.");

  test("the public home shows both shelves and TMDB credit", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.getByRole("region", { name: "Trending This Week" })).toBeVisible();
    await expect(page.getByRole("region", { name: "Now Playing in Theaters" })).toBeVisible();
    await expect(page.getByText(notice)).toBeVisible();
  });

  test("movie details remain available when the artwork CDN fails", async ({ page }) => {
    await page.route("https://image.tmdb.org/**", route => route.abort());
    await page.goto("/movies");
    const shelf = page.getByRole("region", { name: "Trending This Week" });
    const card = shelf.getByRole("button", { name: /^View .+ details$/ }).first();
    await card.scrollIntoViewIfNeeded();
    await expect(card.getByText("Artwork unavailable")).toBeVisible();
    const title = await card.locator("strong").innerText();
    await card.click();
    await expect(page.getByRole("dialog", { name: title, exact: true })).toBeVisible();
  });

  for (const width of [390, 1440]) {
    test(`shelves and movie details at ${width}px`, async ({ page }) => {
      const errors: string[] = [];
      let usedApiFromBrowser = false;
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("request", (request) => {
        if (new URL(request.url()).hostname === "api.themoviedb.org") usedApiFromBrowser = true;
      });
      await page.setViewportSize({ width, height: 844 });
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.goto("/movies");
      await expect(page.getByText(notice)).toBeVisible();

      const feature = page.getByRole("region", { name: "Featured movies" });
      const choice = feature.getByRole("group", { name: "Choose featured movie" })
        .getByRole("button").nth(1);
      await choice.click();
      await expect(choice).toHaveAttribute("aria-pressed", "true");
      const featuredTitle = await feature.getByRole("heading", { level: 1 }).innerText();
      await expect(choice).toHaveAccessibleName(featuredTitle);
      await feature.getByRole("button", { name: "Movie details" }).click();
      const details = page.getByRole("dialog");
      await expect(details).toHaveAccessibleName(featuredTitle);
      await details.getByRole("button", { name: "Close dialog" }).click();
      await feature.getByRole("link", { name: "In theaters" }).click();
      await expect(page).toHaveURL("/movies#now-playing");
      await expect(page.getByRole("region", { name: "Now Playing in Theaters" })).toBeInViewport();

      for (const name of ["Trending This Week", "Now Playing in Theaters"]) {
        const shelf = page.getByRole("region", { name });
        const cards = shelf.getByRole("button", { name: /^View .+ details$/ });
        const card = cards.first();
        await expect(card).toBeVisible();
        await card.scrollIntoViewIfNeeded();
        const posters = shelf.locator('img[src^="https://image.tmdb.org/"]');
        await expect.poll(
          () => posters.evaluateAll(images => images.some(img => (img as HTMLImageElement).naturalWidth > 0)),
          { timeout: 15_000, message: `${name} should load poster artwork` },
        ).toBe(true);
        await shelf.getByRole("button", { name: `Next titles in ${name}` }).click();
        await expect(card).not.toBeInViewport();
        await shelf.getByRole("button", { name: `Previous titles in ${name}` }).click();
        await expect(card).toBeInViewport();
        await card.press("ArrowRight");
        await expect(cards.nth(1)).toBeFocused();
        await page.keyboard.press("ArrowLeft");
        await expect(card).toBeFocused();
        const title = await card.locator("strong").innerText();
        await card.press("Enter");
        const dialog = page.getByRole("dialog", { name: title, exact: true });
        await expect(dialog).toBeVisible();
        await expect(dialog.getByRole("link", { name: "View on TMDB" }))
          .toHaveAttribute("href", /^https:\/\/www\.themoviedb\.org\/movie\/\d+$/);
        await page.keyboard.press("Escape");
        await expect(dialog).not.toBeVisible();
        await expect(card).toBeFocused();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      expect(usedApiFromBrowser).toBe(false);
      expect(errors).toEqual([]);
    });
  }
});
