import {test,expect} from "@playwright/test";
import fs from "node:fs/promises";
import {catalog as fixtureTitles} from "@/data/catalog";
const captureRoot=process.env.FLURZI_PUBLIC_CAPTURE_DIR || "docs/public-website";
const routes=["/explore","/movies","/series","/movies/quiet-beyond","/movies/last-train","/movies/tides","/movies/afterlight","/series/velvet-hours","/originals","/premieres","/features","/pricing","/about","/contact","/help","/legal/privacy","/legal/terms","/legal/cookies","/legal/copyright","/get-started","/sign-in"];
for(const width of [1440,768,390])test(`all public pages at ${width}px: navigation, image loading and no overflow`,async({page})=>{
 test.setTimeout(240000);await page.setViewportSize({width,height:width===390?844:1000});await page.emulateMedia({reducedMotion:"reduce"});const errors:string[]=[];page.on("pageerror",e=>errors.push(e.message));page.on("console",message=>{if(message.type()==="error")errors.push(message.text())});
 await fs.mkdir(`${captureRoot}/${width}`,{recursive:true});
 for (const route of routes) {
   const response = await page.goto(route);
   expect(response?.status(), route).toBe(200);
   await page.evaluate(() => document.fonts.ready);
   await expect(page.locator("h1"), route).toHaveCount(1);
   await expect(page.locator("h1"), route).toBeVisible();
   await page.evaluate(async () => {
     for (const image of document.images) image.loading = "eager";
     await Promise.all([...document.images].map(image => image.decode().catch(() => {})));
   });
   expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route).toBe(true);
   expect(await page.evaluate(() => [...document.images].filter(image => !image.naturalWidth).map(image => image.src)), route).toEqual([]);
   const skipTarget = await page.getByRole("link", {name: "Skip to content"}).getAttribute("href");
   expect(skipTarget, route).toMatch(/^#(?:main|entry-main)$/);
   await expect(page.locator("main" + skipTarget), route).toBeVisible();
   await page.screenshot({
     caret: "initial",
     path: `${captureRoot}/${width}/${route.slice(1).replaceAll("/", "-")}.png`,
     fullPage: width !== 768,
   });
 }
 expect(errors).toEqual([]);
});
test("catalog search, genre/year filters, sorting, progressive loading, URL query and empty state",async({page})=>{
 await page.goto("/movies");const catalog=page.getByRole("region",{name:"Browse catalog"});await expect(catalog.getByRole("status")).toHaveText("4 stories found");await expect(catalog.locator(".public-title-card")).toHaveCount(3);await catalog.getByRole("button",{name:"Show more stories"}).click();await expect(catalog.locator(".public-title-card")).toHaveCount(4);
 await page.getByLabel("Genre",{exact:true}).selectOption("Mystery");await expect(catalog.getByRole("status")).toHaveText("1 story found");await expect(catalog.locator("h3")).toHaveText("The Quiet Beyond");await page.reload();await expect(catalog.getByRole("status")).toHaveText("1 story found");await page.getByRole("button",{name:"Reset filters"}).click();await page.getByLabel("Release year").selectOption("2023");await expect(catalog.locator("h3")).toHaveText("Afterlight");await page.getByRole("button",{name:"Reset filters"}).click();await page.getByLabel("Sort by").selectOption("title");await expect(catalog.locator("h3").first()).toHaveText("Afterlight");await page.getByLabel("Search titles").fill("no such film xyz");await expect(page.getByText("No stories match this combination.")).toBeVisible();await page.getByRole("button",{name:"Clear the search"}).click();await page.getByRole("button",{name:"List view"}).click();await expect(page.locator(".public-catalog-grid")).toHaveClass(/is-list/);
});
test("every title card opens its matching details and watchlist persists across routes",async({page})=>{
 await page.goto("/explore");await page.getByRole("link",{name:"Discover The Quiet Beyond",exact:true}).first().click();await expect(page).toHaveURL(/\/movies\/quiet-beyond$/);await expect(page.locator("h1")).toHaveText("The Quiet Beyond");await expect(page.locator(".public-detail-image img")).toHaveAttribute("alt","Backdrop for The Quiet Beyond");await page.getByRole("button",{name:"Add to watchlist"}).click();await page.goto("/movies");await page.getByRole("button",{name:"Saved stories",exact:true}).click();await expect(page.locator(".public-catalog-grid h3")).toHaveText("The Quiet Beyond");await page.goto("/movies/quiet-beyond");await expect(page.getByRole("button",{name:"Remove from watchlist"})).toHaveAttribute("aria-pressed","true");await page.getByRole("button",{name:"Remove from watchlist"}).click();await expect(page.getByRole("button",{name:"Add to watchlist"})).toBeVisible();await expect(page.getByRole("button",{name:/Play film|Watch now/i})).toHaveCount(0);
});
test("series seasons and episode descriptions change using matching series data",async({page})=>{
 await page.goto("/series/velvet-hours");await expect(page.locator("h1")).toHaveText("Velvet Hours");await expect(page.locator(".public-episode")).toHaveCount(3);await page.getByLabel("Select season").selectOption("2");await expect(page.locator(".public-episode h3").first()).toHaveText("An unopened letter: a new chapter");await page.getByText("Read episode outline",{exact:true}).first().click();await expect(page.getByText("An unexpected delivery pulls a stranger",{exact:false})).toBeVisible();await expect(page.getByText("No authorized trailer is available.")).toBeVisible();
});
test("premiere reminders persist locally and explicitly send no notifications",async({page})=>{
 await page.goto("/premieres");await page.getByRole("button",{name:"Save a local reminder"}).first().click();await expect(page.getByRole("status").first()).toContainText("No notification or email");await page.reload();await expect(page.getByRole("button",{name:"Remove local reminder"}).first()).toHaveAttribute("aria-pressed","true");await page.getByRole("button",{name:"Remove local reminder"}).first().click();
});
test("feature demonstrations lead to the current viewer tools", async ({page}) => {
  await page.goto("/features");
  const selectSeat = page.getByRole("button", {name: "Select test seat"});
  if (await selectSeat.isVisible()) {
    await selectSeat.click();
    await expect(page.getByText("Your seat is selected locally. No live room was joined.")).toBeVisible();
    await page.getByRole("button", {name: "Leave test seat"}).click();
    await page.getByRole("button", {name: "Intrigue", exact: true}).click();
    await expect(page.locator("#storymatch h3")).toHaveText("Velvet Hours");
  } else {
    await expect(page.getByRole("button", {name: "Explore Cinema Rooms"})).toBeVisible();
  }
  await expect(page.getByRole("link", {name: "Find a story to explore"})).toHaveAttribute("href", "/browse/movies");
  const calculator = page.getByRole("region", {name: "Independent data calculator"});
  await calculator.getByRole("textbox", {name: "Combined audio and video bitrate in Mbps"}).fill("10");
  await calculator.getByRole("textbox", {name: "Viewing time in minutes"}).fill("60");
  await expect(calculator.getByText("4.5 GB per hour")).toBeVisible();
});

test("public membership and sign-in introduce the account flow", async ({page}) => {
  await page.goto("/pricing");
  await page.getByRole("button", {name: "Yearly", exact: true}).click();
  await expect(page.getByRole("status")).toHaveText("Yearly options · pricing is currently unavailable.");
  await expect(page.getByText("To be announced", {exact: true})).toHaveCount(2);
  await page.getByRole("link", {name: "Explore this membership"}).first().click();
  await expect(page).toHaveURL("/signup");
  await expect(page.getByRole("heading", {name: "Create your account"})).toBeVisible();
  await expect(page.getByLabel("Password", {exact: true})).toBeVisible();
  await page.goto("/sign-in");
  await expect(page).toHaveURL("/login");
  await expect(page.getByRole("heading", {name: "Welcome back"})).toBeVisible();
  await expect(page.getByRole("button", {name: "Sign in", exact: true})).toBeVisible();
});
test("contact validation, focused error, preparing and unsent review states",async({page})=>{
 await page.goto("/contact");await page.getByRole("button",{name:"Preview inquiry"}).click();await expect(page.getByText("Enter a name with at least 2 characters.")).toBeVisible();await expect(page.getByLabel("Your name",{exact:true})).toBeFocused();await page.getByLabel("Your name",{exact:true}).fill("Alex Example");await page.getByLabel("Email address",{exact:true}).fill("alex@example.test");await page.getByLabel("Your message",{exact:true}).fill("I would like to share feedback about the public preview.");await page.getByRole("checkbox").check();const sent:string[]=[];page.on("request",r=>{if(r.method()==="POST")sent.push(r.url())});await page.getByRole("button",{name:"Preview inquiry"}).click();await expect(page.getByRole("button",{name:"Preparing preview…"})).toBeDisabled();await expect(page.getByRole("status").filter({hasText:"INQUIRY PREVIEW READY"})).toBeVisible();await expect(page.getByText("Your inquiry has not been sent or saved.",{exact:false})).toBeVisible();expect(sent).toEqual([]);await page.getByRole("button",{name:"Edit inquiry"}).click();await expect(page.getByLabel("Your message")).toHaveValue("I would like to share feedback about the public preview.");
});
test("help search and categories work with empty-state recovery",async({page})=>{
 await page.goto("/help");await page.getByLabel("Search help articles").fill("watchlist");await expect(page.getByText("Where is my watchlist saved?")).toBeVisible();await page.getByLabel("Search help articles").fill("xyz nothing matches");await expect(page.getByText("No articles match your search.")).toBeVisible();await page.getByRole("button",{name:"Reset help search"}).click();await page.getByRole("button",{name:"Cinema Rooms",exact:true}).click();await expect(page.getByRole("status")).toHaveText("2 demo articles found");
});
test("mobile menu connects pages, footer legal navigation and not-found recovery work",async({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto("/");await page.getByRole("button",{name:"Open navigation"}).click();await page.getByRole("navigation",{name:"Mobile navigation"}).getByRole("link",{name:"Movies",exact:true}).click();await expect(page).toHaveURL(/\/movies$/);await expect(page.getByRole("dialog",{name:"Navigation"})).toHaveCount(0);await page.locator("footer").getByRole("link",{name:"Privacy",exact:true}).click();await expect(page.locator("h1")).toHaveText("Privacy Policy");
 if (await page.locator(".development-notice").count()) {
   await expect(page.getByText("DRAFT · NOT APPROVED FOR PRODUCTION.",{exact:false})).toBeVisible();
 } else {
   await expect(page.getByText("This document is currently unavailable. Please check back later.")).toBeVisible();
 }
 await page.goto("/movies/does-not-exist");await expect(page.locator("h1")).toHaveText("This story isn’t here.");await page.getByRole("link",{name:"Explore the collection",exact:true}).click();await expect(page).toHaveURL(/\/explore$/);await page.goto("/missing-scene");await expect(page.locator("h1")).toHaveText("This scene is missing.");
});
test("missing artwork gets a neutral fallback and no unrelated poster",async({page})=>{
 await page.route("**/_next/image?**",route=>route.abort());await page.goto("/movies/quiet-beyond");await expect(page.locator(".public-detail-image .artwork-fallback")).toHaveText("Artwork unavailable");await expect(page.locator("h1")).toHaveText("The Quiet Beyond");
});
test("public motion reverses and does not pin or capture wheel scrolling",async({page})=>{
 await page.emulateMedia({reducedMotion:"no-preference"});await page.goto("/features");await page.evaluate(()=>document.fonts.ready);await page.mouse.move(30,500);await page.mouse.wheel(0,1200);await expect.poll(()=>page.evaluate(()=>scrollY)).toBeCloseTo(1200,0);await expect(page.locator(".pin-spacer")).toHaveCount(0);await page.mouse.wheel(0,-1200);await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(0);await expect(page.locator("h1")).toBeVisible();await page.emulateMedia({reducedMotion:"reduce"});await expect(page.locator(".pin-spacer")).toHaveCount(0);
});

test("all dynamic detail routes match title, synopsis and artwork",async({page})=>{for(const t of fixtureTitles){await page.goto("/"+(t.format==="Series"?"series":"movies")+"/"+t.slug);await expect(page.locator("h1")).toHaveText(t.title);await expect(page.locator(".public-detail-copy .public-lead")).toHaveText(t.synopsis);expect(decodeURIComponent(await page.locator(".public-detail-image img").getAttribute("src")||"")).toContain(t.backdrop)}});
test("curated collections keep a shareable filter",async({page})=>{await page.goto("/explore");await page.locator(".public-collection").first().click();await expect(page).toHaveURL(/collection=Beyond/);const r=page.getByRole("region",{name:"Browse catalog"});await expect(r.getByRole("status")).toHaveText("1 story found");await page.reload();await expect(r.getByRole("status")).toHaveText("1 story found");await page.getByRole("button",{name:"Reset filters"}).click();await expect(r.getByRole("status")).toHaveText("5 stories found")});
