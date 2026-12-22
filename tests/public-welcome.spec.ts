import {expect, test} from "@playwright/test";

test("the public welcome matches the entry flow and opens a public film", async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await page.goto("/");
  const welcome = page.getByRole("region", {name: "Every story has a front row."});
  await expect(welcome.getByRole("heading", {level: 1})).toBeVisible();
  await expect(welcome.getByRole("link", {name: "Get started"})).toHaveAttribute("href", "/signup");
  await expect(welcome.getByRole("link", {name: "Terms of use"})).toHaveAttribute("href", "/legal/terms");
  await expect(welcome).toHaveAttribute("data-welcome-intro", "true");
  const film = welcome.getByRole("link", {name: /^View (film|series) details:/});
  const name = (await film.getAttribute("aria-label"))?.split(": ").slice(1).join(": ");
  const href = await film.getAttribute("href");
  expect(href).toMatch(/^\/(movies|series)\//);
  await film.click();
  await expect(page).toHaveURL(new RegExp(href + "$"));
  await expect(page.getByRole("heading", {level: 1, name, exact: true})).toBeVisible();
  await page.goBack();
  await expect(welcome).not.toHaveAttribute("data-welcome-intro", "true");
});

test("mobile welcome keeps links and existing features reachable with reduced motion", async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.goto("/");
  const welcome = page.getByRole("region", {name: "Every story has a front row."});
  await expect(welcome).not.toHaveAttribute("data-welcome-intro", "true");
  await expect(welcome.getByRole("link", {name: "Sign in"})).toBeVisible();
  await expect(welcome.getByRole("link", {name: "Sign in"})).toHaveAttribute("href", "/sign-in");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await welcome.getByRole("link", {name: "Explore the collection"}).click();
  await expect(page).toHaveURL(/#catalogue$/);
  await expect(page.getByRole("tab", {name: "Cinema Rooms"})).toBeVisible();
  await expect(page.getByRole("tab", {name: "StoryMatch"})).toBeVisible();
  await expect(page.locator("#vault")).toBeVisible();
  await expect(page.getByRole("heading", {name: "Scene gallery"})).toBeVisible();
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
  await expect(page.getByRole("button", { name: "Create account" })).toBeInViewport();
});
