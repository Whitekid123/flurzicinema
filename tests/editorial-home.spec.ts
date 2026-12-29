import {test,expect,type Page} from "@playwright/test";
async function ready(page:Page){await page.goto("/cinema-reel");await page.waitForSelector(".editorial-home[data-motion-ready=true]");await page.waitForTimeout(1100);}
async function scroll(page:Page,y:number){await page.evaluate(y=>scrollTo(0,y),y);await page.waitForTimeout(650);}
async function readableStaticGenres(page:Page){
 const labels=await page.locator(".floating-label").evaluateAll(els=>els.map(e=>({height:e.getBoundingClientRect().height,bottom:e.getBoundingClientRect().bottom})));
 const heading=await page.locator(".discovery-title").boundingBox();
 const mosaic=await page.locator(".mosaic-interface").boundingBox();
 expect(labels.length).toBeGreaterThan(0);
 for(const label of labels){expect(label.height).toBeLessThan(100);expect(label.bottom).toBeLessThanOrEqual(mosaic!.y);expect(label.bottom-label.height).toBeGreaterThan(heading!.y+heading!.height);}
}
test("native wheel progression and reversible mosaic motion keep the catalogue in flow", async ({page}) => {
  await page.setViewportSize({width: 1440, height: 1000});
  await ready(page);
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  const room = page.locator("[data-projection-room]");
  const initialRoomTop = (await room.boundingBox())!.y;
  await page.mouse.move(15, 350);
  for (let i = 0; i < 10; i++) {
    await page.mouse.wheel(0, 30);
    await page.waitForTimeout(20);
  }
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(300, 0);
  expect((await room.boundingBox())!.y).toBeLessThan(initialRoomTop - 285);
  const cards = page.locator(".mosaic-cards");
  const start = await cards.evaluate(element => element.getBoundingClientRect().top + scrollY - innerHeight * .92);
  const length = await page.evaluate(() => innerHeight * .44);
  const sample = () => cards.locator(".mosaic-card").evaluateAll(elements => elements.map(element => getComputedStyle(element).transform));
  await scroll(page, start);
  const before = await sample();
  await scroll(page, start + length / 2);
  const middle = await sample();
  expect(middle.every((transform, index) => transform !== before[index])).toBe(true);
  await scroll(page, start + length + 8);
  const after = await sample();
  expect(after.every((transform, index) => transform !== before[index])).toBe(true);
  await scroll(page, start + length / 2);
  expect(await sample()).toEqual(middle);
  await readableStaticGenres(page);
});
test("projection search opens the working catalog query", async ({page}) => {
 await ready(page);
 const field=page.getByRole("searchbox",{name:"Find a film or series"});
 const title=await page.locator("#cinema-title").textContent();
 expect(title).toBeTruthy();
 await field.fill(title!);
 await field.press("Enter");
 await expect(page).toHaveURL(url=>url.pathname==="/explore" && url.searchParams.get("q")===title);
 await expect(page.locator(".public-catalog-grid").getByRole("heading",{name:title!,exact:true}).first()).toBeVisible();
});
test("film frame selection leads to the selected title without WebGL", async ({page}) => {
 await page.emulateMedia({reducedMotion:"reduce"});
 await ready(page);
 const room=page.locator("[data-projection-room]");
 await expect(room).toHaveAttribute("data-renderer","still");
 const frame=room.locator("[data-motion-playing] button[aria-label][aria-pressed]").nth(1);
 const title=await frame.getAttribute("aria-label");
 await frame.click();
 await expect(frame).toHaveAttribute("aria-pressed","true");
 await expect(room.locator("#cinema-title")).toHaveText(title!);
 await room.getByRole("link",{name:"View series details: "+title,exact:true}).click();
 await expect(page).toHaveURL(/\/series\/tmdb-tv-\d+$/);
 await expect(page.locator("h1")).toHaveText(title!);
});
test("mosaic opens the corresponding title and links to its full details",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await ready(page);
 const card = page.locator(".mosaic-card").first();
 const title = await card.locator("strong").textContent();
 await card.click();
 const dialog=page.getByRole("dialog",{name:title!,exact:true});
 await expect(dialog).toBeVisible();
 await dialog.getByRole("link",{name:"View full title details"}).click();
 await expect(page).toHaveURL(/\/movies\/tmdb-movie-\d+$/);
 await expect(page.locator("h1")).toHaveText(title!);
});
test("motion preferences and resize keep the mosaic in flow",async({page})=>{
 await page.setViewportSize({width:1440,height:1000});await ready(page);await expect(page.locator(".pin-spacer")).toHaveCount(0);
 await page.emulateMedia({reducedMotion:"reduce"});await expect(page.locator(".pin-spacer")).toHaveCount(0);await expect(page.locator(".mosaic-card")).toHaveCount(5);await expect(page.locator(".mosaic-card").first()).toHaveCSS("transform","none");await readableStaticGenres(page);
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:"no-preference"});await page.waitForTimeout(500);await expect(page.locator(".pin-spacer")).toHaveCount(0);
 await page.setViewportSize({width:1440,height:1000});await page.waitForTimeout(650);await expect(page.locator(".pin-spacer")).toHaveCount(0);await page.setViewportSize({width:1280,height:900});await page.waitForTimeout(650);await expect(page.locator(".pin-spacer")).toHaveCount(0);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
for(const width of [1024,768,390])test("normal motion interactions at "+width+"px",async({page})=>{
 await page.setViewportSize({width,height:width===390?844:1000});const errors:string[]=[];page.on("pageerror",e=>errors.push(e.message));await ready(page);
 if(width<1024){await expect(page.locator(".pin-spacer")).toHaveCount(0);await readableStaticGenres(page);}
 const card = page.locator(".fall-card").first();
 const title = await card.locator("strong").textContent();
 await card.click();
 await expect(page.getByRole("dialog",{name:title!,exact:true})).toBeVisible();
 if (width === 390) await page.keyboard.press("Escape");
 else await page.getByRole("button",{name:"Close dialog",exact:true}).click();
 await expect(card).toBeFocused();
 await page.locator("#vault").getByRole("button",{name:"Grid",exact:true}).click();await expect(page.locator(".vault-grid .vault-item")).toHaveCount(5);await page.waitForTimeout(1100);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);
});
test("projection surface, working genre labels and clean navigation cleanup",async({page})=>{
 const errors:string[]=[];page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});await ready(page);
 await expect(page.locator("[data-projection-room]")).toHaveCSS("background-color","rgb(9, 8, 7)");
 await page.locator(".floating-label").first().click();await expect(page).toHaveURL(/\/explore\?genre=/);await expect(page.locator(".pin-spacer")).toHaveCount(0);await page.goBack();await page.waitForSelector(".editorial-home[data-motion-ready=true]");await expect(page.locator(".pin-spacer")).toHaveCount(0);expect(errors).toEqual([]);
});
test("touch viewport can swipe naturally beyond the hero",async({browser})=>{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:"no-preference"});const page=await context.newPage();
 try{await ready(page);const session=await context.newCDPSession(page);for(let swipe=0;swipe<2;swipe++){await session.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:180,y:650}]});for(let y=625;y>=150;y-=25){await session.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:180,y}]});await page.waitForTimeout(25);}await session.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await page.waitForTimeout(100);}await expect.poll(()=>page.evaluate(()=>scrollY)).toBeGreaterThan(600);await expect(page.locator(".pin-spacer")).toHaveCount(0);}finally{await context.close();}
});

test("catalog shelves link to details, watchlist and filtered titles", async ({page}) => {
  await page.emulateMedia({reducedMotion:"reduce"});
  await ready(page);
  const home = page.locator("[data-projection-room]");
  const latest = home.getByRole("region",{name:"Movies and series"});
  const title = await home.locator("#cinema-title").textContent();
  const first = latest.locator("li a").first();
  await expect(first.locator("strong")).toHaveText(title!);
  await expect(first).toHaveAttribute("href",/^\/movies\/tmdb-movie-\d+$/);
  await home.getByRole("button",{name:"+ Watchlist",exact:true}).click();
  const saved = home.getByRole("region",{name:"My watchlist"});
  await expect(saved.locator("li strong")).toHaveText(title!);
  await page.reload();
  await expect(saved.locator("li strong")).toHaveText(title!);
  await home.getByRole("button",{name:/✓ Saved/}).click();
  await expect(saved).toHaveCount(0);
  const filter = home.getByRole("navigation").getByRole("link").nth(1);
  const genre = await filter.textContent();
  await filter.click();
  await expect(page).toHaveURL(url=>url.pathname==="/explore" && url.searchParams.get("genre")===genre);
  await expect(page.getByLabel("Genre",{exact:true})).toHaveValue(genre!);
  await expect(page.locator(".public-catalog-grid article").first()).toBeVisible();
});

test("spotlight selection updates artwork and opens matching details", async ({page}) => {
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:"reduce"});
  await ready(page);
  const spotlight = page.getByRole("region", {name:"In the spotlight"});
  const choice = spotlight.getByRole("group").getByRole("button").first();
  const title = (await choice.getAttribute("aria-label"))!.slice("Spotlight ".length);
  const artwork = spotlight.locator(".spotlight-scene img");
  const before = await artwork.getAttribute("src");
  await choice.click();
  await expect(choice).toHaveAttribute("aria-pressed","true");
  await expect(spotlight.getByRole("heading")).toHaveText(title);
  await expect(artwork).toHaveAttribute("src", /^https:\/\/image\.tmdb\.org\/t\/p\//);
  await expect(artwork).not.toHaveAttribute("src", before!);
  await expect(spotlight.locator(".spotlight-scene")).toHaveCSS("animation-name","none");
  await spotlight.getByRole("button",{name:"Film details"}).click();
  await expect(page.getByRole("dialog",{name:title!,exact:true})).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(spotlight.getByRole("button",{name:"Film details"})).toBeFocused();
});

test("scene gallery advances manually and opens the matching film without motion",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:"reduce"});
  await ready(page);
  const wall=page.getByRole("region",{name:"Scene gallery"});
  await expect(wall.getByRole("button",{name:"Pause gallery"})).toHaveCount(0);
  const title = await wall.locator("[data-scene-wall] button strong").nth(1).textContent();
  await wall.getByRole("button",{name:"Next scenes"}).click();
  const tile=wall.locator("[data-scene-wall] button").first();
  await expect(tile).toHaveAccessibleName("Explore "+title);
  await tile.click();
  await expect(page.getByRole("dialog",{name:title!,exact:true})).toBeVisible();
});
