import { test, expect } from "@playwright/test";

test("movie details trap focus, save locally, persist and close with Escape", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForSelector(".editorial-home[data-motion-ready=true]");
  const poster = page
    .getByRole("button", { name: "Explore The Quiet Beyond", exact: true })
    .first();
  await poster.click();
  const dialog = page.getByRole("dialog", { name: "The Quiet Beyond" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("Original editorial collection · Playback unavailable")).toBeVisible();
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
  await page.goto("/");
  await page.waitForSelector(".editorial-home[data-motion-ready=true]");
  const vault = page.locator("#vault");
  await vault.getByRole("button", { name: "Grid", exact: true }).click();
  await expect(page.locator(".vault-grid .vault-item")).toHaveCount(5);
  await vault.getByRole("button", { name: "Series", exact: true }).click();
  await expect(page.locator(".vault-item")).toHaveCount(1);
  await expect(page.locator(".vault-caption h3")).toHaveText("Velvet Hours");
  await vault.getByRole("button", { name: "Movies", exact: true }).click();
  await expect(page.locator(".vault-item")).toHaveCount(4);
  await vault.getByRole("button", { name: "All titles", exact: true }).click();
  await vault.getByRole("button", { name: "Timeline", exact: true }).click();
  await expect(page.locator(".vault-timeline .vault-item")).toHaveCount(5);
});

test("feature previews respond to keyboard and preserve their public entry points", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForSelector(".editorial-home[data-motion-ready=true]");
  await page.getByRole("button", { name: "Take a seat", exact: true }).click();
  await expect(page.getByText("Your local seat is selected")).toBeVisible();
  await page.getByRole("button", { name: "Leave room", exact: true }).click();
  await page.getByRole("tab", { name: "Cinema Rooms" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("tab", { name: "StoryMatch" })).toBeFocused();
  await page.getByRole("button", { name: "Intrigue", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "Explore your match: Velvet Hours" }),
  ).toBeVisible();
  await page.getByRole("tab", { name: "StoryLens" }).click();
  await expect(page.getByRole("link", { name: "Explore StoryLens" })).toHaveAttribute("href", "/browse/movies");
  await page.getByRole("tab", { name: "DataSense" }).click();
  const dataSense = page.getByRole("link", { name: "Open DataSense calculator" });
  await expect(dataSense).toHaveAttribute("href", "/features#datasense");
  await dataSense.click();
  await expect(page).toHaveURL("/features#datasense");
  await expect(page.getByRole("region", { name: "Independent data calculator" })).toBeVisible();
});

test("FAQ explains membership availability and provides sign-in", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForSelector(".editorial-home[data-motion-ready=true]");
  const question = page.getByRole("button", {
    name: "How do memberships work?",
  });
  await question.click();
  await expect(question).toHaveAttribute("aria-expanded", "true");
  await expect(
    page.getByText("Payments are currently unavailable.", { exact: false }),
  ).toBeVisible();
  await question.click();
  await expect(question).toHaveAttribute("aria-expanded", "false");
  const welcome = page.getByRole("region", { name: "Every story has a front row." });
  await expect(welcome.getByRole("link", { name: "Sign in", exact: true }).first()).toHaveAttribute("href", "/sign-in");
});

for (const width of [1920, 1440, 1024, 768, 390, 320])
  test(`responsive ${width}px: images load, no page overflow, navigation works`, async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewportSize({ width, height: width < 600 ? 844 : 1000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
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
    if (width < 901) {
      await page.getByRole("button", { name: "Open navigation" }).click();
      await page
        .getByRole("navigation", { name: "Mobile navigation" })
        .getByRole("link", { name: "Features", exact: true })
        .click();
      await expect(
        page.getByRole("dialog", { name: "Navigation" }),
      ).not.toBeVisible();
      await expect(page).toHaveURL(/\/features$/);
    }
    expect(errors).toEqual([]);
  });

