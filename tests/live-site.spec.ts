import { expect, test, type Page } from "@playwright/test";

const oldTitles = /The Quiet Beyond|The Last Train North|Velvet Hours|Where the Tides Go|\bAfterlight\b/i;
const oldArtwork = /\/images\/(?:demo\/|hero\/|(?:quiet-beyond|last-train|velvet-hours|tides|afterlight)\.)/i;

async function checkPublicPage(page: Page, path: string) {
  const response = await page.goto(path);
  expect(response?.status(), path).toBe(200);
  await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toBeVisible();
  const copy = await page.locator("body").innerText();
  if (new URL(page.url()).pathname !== "/login") expect(copy).not.toMatch(/\bdemo\b/i);
  expect(copy).not.toMatch(/development preview|Flurzi Cinema concept|fictional (?:titles|details|catalog)|catalog preview/i);
  expect(copy).not.toMatch(oldTitles);
  await expect(page.locator('a[href^="/demo/"]')).toHaveCount(0);
  const artwork = await page.evaluate(() => [
    ...Array.from(document.images, image => image.src),
    ...performance.getEntriesByType("resource").map(entry => entry.name),
  ]);
  expect(artwork.filter(url => oldArtwork.test(decodeURIComponent(url)))).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
}

for (const path of ["/", "/movies", "/series", "/explore", "/catalogue", "/about", "/cinema-reel", "/help", "/premieres", "/legal/copyright", "/login", "/signup"]) {
  test(`public route ${path} omits the former catalogue and artwork`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await checkPublicPage(page, path);
  });
}

test("the old artwork dashboard is unavailable", async ({ page }) => {
  const response = await page.goto("/demo/artwork");
  expect(response?.status()).toBe(404);
  await expect(page).toHaveURL("/demo/artwork");
});

test("Explore search reaches title details and saves a real film in this browser", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/explore");
  const catalog = page.getByRole("region", { name: "Browse catalog" });
  await catalog.getByLabel("Format").selectOption("Film");
  const first = catalog.getByRole("article").first();
  const title = await first.getByRole("heading").innerText();
  expect(title).not.toMatch(oldTitles);
  await catalog.getByRole("searchbox").fill(title);
  await page.reload();
  await expect(catalog.getByRole("searchbox")).toHaveValue(title);
  await first.getByRole("link", { name: `Discover ${title}`, exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  await page.getByRole("button", { name: "Add to watchlist" }).click();
  await expect(page.getByRole("button", { name: "Remove from watchlist" })).toBeVisible();
  await page.goto("/explore");
  await catalog.getByRole("button", { name: "Saved stories" }).click();
  await expect(catalog.getByRole("article")).toHaveCount(1);
  await expect(first.getByRole("heading")).toHaveText(title);
});

test("the movie guide searches real titles and opens the selected movie", async ({ page }) => {
  await page.goto("/catalogue");
  const search = page.getByRole("searchbox", { name: "Search the movie guide" });
  const cards = page.getByRole("main").getByRole("listitem");
  const title = await cards.first().locator("strong").innerText();
  await search.fill("not-a-real-title-86981");
  await expect(cards).toHaveCount(0);
  await search.fill(title);
  await cards.first().getByRole("button").click();
  const details = page.getByRole("dialog", { name: title, exact: true });
  await expect(details.getByRole("link", { name: /TMDB/ }))
    .toHaveAttribute("href", /^https:\/\/www\.themoviedb\.org\/movie\/\d+$/);
  await page.keyboard.press("Escape");
  await expect(details).toBeHidden();
});

test.describe("live discovery", () => {
  test.skip(process.env.TMDB_E2E !== "1", "Requires live TMDB movie and TV feeds.");

  test("the homepage cycles through the top five, pauses and resumes", async ({ page }) => {
    await page.clock.install();
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const hero = page.getByRole("region", { name: "Featured movies" });
    const heading = hero.getByRole("heading", { level: 1 });
    const choices = hero.getByRole("group", { name: "Choose featured movie" }).getByRole("button");
    const chart = page.getByRole("region", { name: "Trending This Week" });
    await expect(choices).toHaveCount(5);
    const topFive = (await chart.locator("li strong").allTextContents()).slice(0, 5);
    expect(topFive).toHaveLength(5);
    await expect(hero).toHaveAttribute("data-rotating", "true");
    for (let index = 0; index < 5; index++) {
      await expect(choices.nth(index)).toHaveAccessibleName(topFive[index]);
      await expect(choices.nth(index)).toHaveAttribute("aria-pressed", "true");
      await expect(heading).toHaveText(topFive[index]);
      await page.clock.fastForward(7000);
    }
    await expect(heading).toHaveText(topFive[0]);
    await hero.getByRole("button", { name: "Pause featured movies" }).click();
    await page.clock.fastForward(14000);
    await expect(heading).toHaveText(topFive[0]);
    await hero.getByRole("button", { name: "Play featured movies" }).click();
    await page.clock.fastForward(7000);
    await expect(heading).toHaveText(topFive[1]);
  });

  test("reduced motion keeps the featured title still and allows manual selection", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.clock.install();
    await page.goto("/");
    const hero = page.getByRole("region", { name: "Featured movies" });
    const choices = hero.getByRole("group", { name: "Choose featured movie" }).getByRole("button");
    await expect(hero.getByRole("button", { name: "Play featured movies" })).toBeVisible();
    await page.clock.fastForward(14000);
    await expect(choices.first()).toHaveAttribute("aria-pressed", "true");
    await choices.last().click();
    await page.clock.fastForward(14000);
    await expect(choices.last()).toHaveAttribute("aria-pressed", "true");
    await expect(choices.last()).toHaveAccessibleName(await hero.getByRole("heading", { level: 1 }).innerText());
  });

  test("series details open a TMDB television listing", async ({ page }) => {
    await page.goto("/series");
    const shelf = page.getByRole("region", { name: "Trending This Week" });
    await shelf.getByRole("button", { name: /^View .+ details$/ }).first().click();
    await expect(page.getByRole("dialog").getByRole("link", { name: "View on TMDB" }))
      .toHaveAttribute("href", /^https:\/\/www\.themoviedb\.org\/tv\/\d+$/);
  });
});
