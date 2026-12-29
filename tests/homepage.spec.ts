import { test, expect } from "@playwright/test";

test("movie details trap focus, save locally, persist and close with Escape", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/cinema-reel");
  await page.waitForSelector(".editorial-home[data-motion-ready=true]");
  const poster = page.locator(".fall-card").first();
  const title = await poster.locator("strong").textContent();
  await poster.click();
  const dialog = page.getByRole("dialog", { name: title!, exact: true });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("Listed on TMDB")).toBeVisible();
  await dialog
    .getByRole("button", { name: "+ Add to watchlist", exact: true })
    .click();
  await expect(
    dialog.getByRole("button", { name: "✓ Saved · Remove from watchlist" }),
  ).toBeVisible();
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press("Tab");
    await expect
      .poll(() =>
        page.evaluate(() => !!document.activeElement?.closest("dialog")),
      )
      .toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(poster).toBeFocused();
  await page.reload();
  await poster.click();
  await expect(
    page.getByRole("button", { name: "✓ Saved · Remove from watchlist" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "✓ Saved · Remove from watchlist" })
    .click();
  await expect(
    page.getByRole("button", { name: "+ Add to watchlist", exact: true }),
  ).toBeVisible();
});

test("Vault switches layouts and filters movies and series", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/cinema-reel");
  await page.waitForSelector(".editorial-home[data-motion-ready=true]");
  const vault = page.locator("#vault");
  await vault.getByRole("button", { name: "Grid", exact: true }).click();
  await expect(page.locator(".vault-grid .vault-item")).toHaveCount(5);
  await vault.getByRole("button", { name: "Series", exact: true }).click();
  await expect(page.locator(".vault-caption span")).toHaveText([/Series$/, /Series$/]);
  await vault.getByRole("button", { name: "Movies", exact: true }).click();
  await expect(page.locator(".vault-caption span")).toHaveText([/Film$/, /Film$/, /Film$/]);
  await vault.getByRole("button", { name: "All titles", exact: true }).click();
  await vault.getByRole("button", { name: "Timeline", exact: true }).click();
  await expect(page.locator(".vault-timeline .vault-item")).toHaveCount(5);
});

test("vault keyboard selection opens the matching title", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/cinema-reel");
  await page.waitForSelector(".editorial-home[data-motion-ready=true]");
  const vault = page.locator("#vault");
  await vault.getByRole("button", { name: "Grid", exact: true }).click();
  const posters = vault.locator(".poster");
  await posters.first().click();
  await page.keyboard.press("ArrowRight");
  await expect(posters.nth(1)).toBeFocused();
  await expect(posters.nth(1)).toHaveAttribute("aria-pressed", "true");
  const title = await posters.nth(1).locator(".poster-title").textContent();
  await expect(vault.locator(".selection-copy h3")).toHaveText(title!);
  await vault.getByRole("button", { name: "Series details" }).click();
  await expect(page.getByRole("dialog", { name: title!, exact: true })).toBeVisible();
});

test("the reel finale opens the searchable catalogue", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/cinema-reel");
  await page.getByRole("link", { name: "Browse all titles", exact: true }).click();
  await expect(page).toHaveURL(/\/explore$/);
  await expect(page.getByRole("searchbox", { name: "Search titles" })).toBeVisible();
});

for (const width of [1920, 1440, 1024, 768, 390, 320])
  test(`responsive ${width}px: images load, no page overflow, navigation works`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height: width < 600 ? 844 : 1000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/cinema-reel");
    await page.waitForSelector(".editorial-home[data-motion-ready=true]");
    await expect(page.locator("h1")).toBeVisible();
    await page.evaluate(async () => {
      for (const image of Array.from(document.images)) {
        image.loading = "eager";
      }
      await Promise.all(
        Array.from(document.images).map((image) =>
          image.decode().catch(() => {}),
        ),
      );
      await document.fonts.ready;
    });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    expect(
      await page.evaluate(() =>
        Array.from(document.images)
          .filter((image) => !image.complete || image.naturalWidth === 0)
          .map((image) => image.src),
      ),
    ).toEqual([]);
    await expect(page.locator('.fall-card img[src^="https://image.tmdb.org/t/p/"]')).toHaveCount(5);
    if (width < 1024) {
      await page.getByRole("button", { name: "Open navigation" }).click();
      await page
        .getByRole("navigation", { name: "Mobile navigation" })
        .getByRole("link", { name: "Coming soon", exact: true })
        .click();
      await expect(
        page.getByRole("dialog", { name: "Navigation" }),
      ).not.toBeVisible();
    } else {
      await page
        .getByRole("navigation", { name: "Main navigation" })
        .getByRole("link", { name: "Coming soon", exact: true })
        .click();
    }
    await expect(page).toHaveURL(/\/premieres$/);
    expect(errors).toEqual([]);
  });

