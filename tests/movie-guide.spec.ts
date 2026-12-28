import { expect, test } from "@playwright/test";

for (const width of [360, 1440]) {
  test(`movie guide opens details, searches and clears filters at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    // Exercise network-independent browsing, including the missing artwork fallback.
    await page.route("https://image.tmdb.org/**", route => route.abort());
    await page.goto("/");
    const guide = page.getByRole("region", { name: "Movie guide" });
    const card = guide.getByRole("button", { name: /Dune: Part Two/ });
    await card.click();
    const dialog = page.getByRole("dialog", { name: "Dune: Part Two" });
    await expect(dialog).toContainText("2024");
    await expect(dialog.getByRole("link", { name: "More on TMDB" })).toHaveAttribute("href", "https://www.themoviedb.org/movie/693134");
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(card).toBeFocused();
    await guide.getByRole("link", { name: "See all" }).click();
    await expect(page).toHaveURL(/\/catalogue$/);
    await expect(guide).toContainText("This product uses the TMDB API");
    const input = guide.getByRole("searchbox");
    await input.fill("INTERSTELLAR");
    await expect(guide.getByRole("listitem")).toHaveCount(1);
    await guide.getByRole("combobox").selectOption({ label: "Adventure" });
    await expect(guide.getByRole("listitem")).toContainText("Interstellar");
    await input.fill("zzzzzzz");
    await expect(guide.getByRole("status")).toHaveText("No matching movies");
    await guide.getByRole("button", { name: "Clear filters" }).click();
    await expect(input).toHaveValue("");
    await expect(guide.getByRole("combobox")).toHaveValue("");
    await expect(card).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  });
}
