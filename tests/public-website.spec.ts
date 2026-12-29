import { expect, test } from "@playwright/test";

const routes = [
  "/explore", "/movies", "/series", "/originals", "/premieres", "/features",
  "/about", "/contact", "/help", "/legal/privacy", "/legal/terms", "/legal/cookies",
  "/legal/copyright", "/get-started", "/sign-in",
];

for (const width of [1440, 768, 390]) {
  test(`public pages at ${width}px have a skip target, heading and no overflow`, async ({ page }) => {
    test.setTimeout(150000);
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    for (const route of routes) {
      const response = await page.goto(route);
      expect(response?.status(), route).toBe(200);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator("h1"), route).toHaveCount(1);
      await expect(page.locator("h1"), route).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route).toBe(true);
      const target = await page.getByRole("link", { name: "Skip to content" }).getAttribute("href");
      expect(target, route).toMatch(/^#(?:main|entry-main)$/);
      await expect(page.locator("main" + target), route).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
}

test("Explore supports paging, shareable filters, sorting, list view and recovery", async ({ page }) => {
  await page.goto("/explore");
  const catalog = page.getByRole("region", { name: "Browse catalog" });
  const cards = catalog.getByRole("article");
  await expect(cards).toHaveCount(12);
  await catalog.getByRole("button", { name: "Show more stories" }).click();
  await expect(cards).toHaveCount(24);
  const [genre] = await catalog.getByLabel("Genre", { exact: true }).selectOption({ index: 1 });
  await page.reload();
  await expect(catalog.getByLabel("Genre", { exact: true })).toHaveValue(genre);
  await expect(cards.first().locator(".public-meta")).toContainText(genre);
  await catalog.getByRole("button", { name: "Reset filters" }).click();
  const [year] = await catalog.getByLabel("Release year").selectOption({ index: 1 });
  await expect(cards.first().locator(".public-meta")).toContainText(year);
  await catalog.getByRole("button", { name: "Reset filters" }).click();
  await catalog.getByLabel("Sort by").selectOption("title");
  const names = await cards.getByRole("heading").allTextContents();
  expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  await catalog.getByRole("searchbox").fill("no such film xyz");
  await expect(catalog.getByText("No stories match this combination.")).toBeVisible();
  await catalog.getByRole("button", { name: "Clear the search" }).click();
  await expect(cards).toHaveCount(12);
  await catalog.getByRole("button", { name: "List view" }).click();
  await expect(catalog.locator(".public-catalog-grid")).toHaveClass(/is-list/);
});

test("help search, categories and contact links work with empty-state recovery", async ({ page }) => {
  await page.goto("/help");
  const search = page.getByLabel("Search help articles");
  await search.fill("watchlist");
  await expect(page.getByText("Where can I find my watchlist?")).toBeVisible();
  await search.fill("xyz nothing matches");
  await expect(page.getByText("No articles match your search.")).toBeVisible();
  await page.getByRole("button", { name: "Reset help search" }).click();
  await page.getByRole("button", { name: "Troubleshooting" }).click();
  await expect(page.getByRole("status")).toHaveText("3 articles found");
  await page.getByText("Why is a poster missing?").click();
  await expect(page.getByRole("link", { name: "About artwork and credits" })).toHaveAttribute("href", "/legal/copyright");
  await page.getByRole("link", { name: "Contact options" }).click();
  await expect(page.getByRole("link", { name: /Read the TMDB FAQ/ })).toHaveAttribute("href", "https://www.themoviedb.org/faq");
  await expect(page.locator("form")).toHaveCount(0);
  await page.getByRole("link", { name: "Visit the help centre" }).click();
  await expect(page).toHaveURL("/help");
});

test("mobile menu connects pages, footer privacy and not-found recovery work", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).click();
  await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "Movies", exact: true }).click();
  await expect(page).toHaveURL("/movies");
  await expect(page.getByRole("dialog", { name: "Navigation" })).toHaveCount(0);
  await page.locator("footer").getByRole("link", { name: "Privacy", exact: true }).click();
  await expect(page.locator("h1")).toHaveText("Privacy");
  await expect(page.getByText("External requests")).toBeVisible();
  await page.goto("/movies/does-not-exist");
  await expect(page.locator("h1")).toHaveText("This story isn’t here.");
  await page.getByRole("link", { name: "Explore the collection", exact: true }).click();
  await expect(page).toHaveURL("/explore");
  await page.goto("/missing-scene");
  await expect(page.locator("h1")).toHaveText("This scene is missing.");
});

test.describe("TMDB title details", () => {
  test.skip(process.env.TMDB_E2E !== "1", "Requires live TMDB feeds.");

  for (const [format, section, source] of [["Film", "movies", "movie"], ["Series", "series", "tv"]]) {
    test(`${format} cards open the matching listing with TMDB artwork and metadata`, async ({ page }) => {
      await page.goto("/explore");
      const catalog = page.getByRole("region", { name: "Browse catalog" });
      await catalog.getByLabel("Format").selectOption(format);
      const card = catalog.getByRole("article").first();
      const title = await card.getByRole("heading").textContent();
      const link = card.getByRole("link", { name: /^Discover / });
      const href = await link.getAttribute("href");
      expect(href).toMatch(new RegExp(`^/${section}/tmdb-${source}-[0-9]+$`));
      const id = href!.split("-").at(-1);
      await link.click();
      await expect(page.locator("h1")).toHaveText(title!);
      await expect(page.getByRole("link", { name: "View on TMDB" })).toHaveAttribute("href", `https://www.themoviedb.org/${source}/${id}`);
      const image = page.locator(".public-detail-image img");
      await expect(image).toHaveAttribute("src", /^https:\/\/image\.tmdb\.org\/t\/p\//);
      await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
      await expect(page.getByRole("button", { name: /Play film|Watch now/i })).toHaveCount(0);
    });
  }

  test("missing artwork gets a neutral fallback and retains the selected story", async ({ page }) => {
    await page.goto("/explore");
    const card = page.locator("#catalog article").first();
    const title = await card.getByRole("heading").textContent();
    const href = await card.getByRole("link", { name: /^Discover / }).getAttribute("href");
    await page.route("https://image.tmdb.org/**", route => route.abort());
    await page.goto(href!);
    await expect(page.locator(".public-detail-image .artwork-fallback")).toHaveText("Artwork unavailable");
    await expect(page.locator("h1")).toHaveText(title!);
  });

  test("upcoming movies can be saved from their dialog and removed from details", async ({ page }) => {
    await page.goto("/premieres");
    const row = page.getByRole("region", { name: "Upcoming movies" });
    const poster = row.getByRole("button", { name: /^View .+ details$/ }).last();
    const title = await poster.locator("strong").textContent();
    await poster.click();
    const dialog = page.getByRole("dialog", { name: title!, exact: true });
    await dialog.getByRole("button", { name: "Add to watchlist" }).click();
    await expect(dialog.getByRole("status")).toHaveText("Saved in this browser only.");
    await page.goto("/explore?saved=1#catalog");
    const saved = page.locator("#catalog article");
    await expect(saved).toHaveCount(1);
    await saved.getByRole("link", { name: `Discover ${title}`, exact: true }).click();
    await page.getByRole("button", { name: "Remove from watchlist" }).click();
    await expect(page.getByRole("button", { name: "Add to watchlist" })).toBeVisible();
    await page.goto("/explore?saved=1#catalog");
    await expect(page.getByText("No stories match this combination.")).toBeVisible();
  });
});
