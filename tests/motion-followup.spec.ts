import {test,expect,type Page} from "@playwright/test";
async function ready(page:Page){await page.goto("/cinema-reel");await page.waitForSelector(".editorial-home[data-motion-ready=true]");await page.waitForTimeout(1100);}
async function scroll(page:Page,y:number){await page.evaluate(y=>scrollTo(0,y),y);await page.waitForTimeout(600);}
test("projection controls and matching artwork remain visible with reduced motion", async ({page}) => {
 await page.setViewportSize({width:1440,height:1000});
 await ready(page);
 const room=page.locator("[data-projection-room]");
 await expect(room.getByRole("heading",{name:"The Quiet Beyond",exact:true})).toBeVisible();
 await page.emulateMedia({reducedMotion:"reduce"});
 await expect(room).toHaveAttribute("data-renderer","still");
 await expect(room.getByRole("button",{name:"Pause motion"})).toHaveCount(0);
 await room.getByRole("button",{name:"The Last Train North",exact:true}).click();
 await expect(room.getByRole("link",{name:"View film details: The Last Train North"})).toHaveAttribute("href","/movies/last-train");
});
test("film imagery crosses the whole hero and can be paused", async ({page}) => {
 await page.setViewportSize({width:1440,height:1000});
 await ready(page);
 await page.getByRole("button",{name:"Film reel"}).click();
 await page.getByRole("button",{name:"Pause motion"}).click();
 await expect(page.getByRole("button",{name:"Resume motion"})).toBeVisible();
 const frame=page.locator("[data-orbit-frame]").first();
 await expect(frame).toHaveCSS("animation-play-state",/^paused(?:, paused)?$/);
 const horizontalRange=await frame.evaluate(element=>{
  const stage=element.closest("[data-motion-playing]")!.getBoundingClientRect();
  const motion=element.getAnimations().find(animation => animation instanceof CSSAnimation && animation.animationName.includes("orbit-across"))!;
  const previous=motion.currentTime;
  const duration=Number(motion.effect!.getTiming().duration);
  const samples=Array.from({length:20},(_,index)=>{
   motion.currentTime=index*duration/20;
   const rect=element.getBoundingClientRect();
   return (rect.left+rect.width/2-stage.left)/stage.width;
  });
  motion.currentTime=previous;
  return [Math.min(...samples), Math.max(...samples)];
 });
 expect(horizontalRange[0]).toBeLessThan(.12);
 expect(horizontalRange[1]).toBeGreaterThan(.88);
 await page.getByRole("button",{name:"Resume motion"}).click();
 await expect(frame).toHaveCSS("animation-play-state",/^running(?:, running)?$/);
});
test("film cards animate inside their row and reverse without pinning the page", async ({page}) => {
  await page.setViewportSize({width: 1440, height: 1000});
  await ready(page);
  const row = page.locator(".fall-cards");
  const cards = row.locator(".fall-card");
  await expect(cards).toHaveCount(5);
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  const start = await row.evaluate(element => element.getBoundingClientRect().top + scrollY - innerHeight * .92);
  const length = await page.evaluate(() => innerHeight * .44);
  const sample = () => cards.evaluateAll(elements => elements.map(element => getComputedStyle(element).transform));
  await scroll(page, start);
  const before = await sample();
  await scroll(page, start + length / 2);
  const middle = await sample();
  expect(middle).not.toEqual(before);
  expect(await row.evaluate(element => element.getBoundingClientRect().top)).toBeCloseTo(700, -1);
  await scroll(page, start + length + 8);
  expect(await sample()).not.toEqual(middle);
  await scroll(page, start + length / 2);
  expect(await sample()).toEqual(middle);
  await page.emulateMedia({reducedMotion: "reduce"});
  await page.getByRole("button", {name: "View title: The Last Train North"}).click();
  await expect(page.getByRole("dialog", {name: "The Last Train North"})).toBeVisible();
});

test("feature tabs switch in place while wheel scroll keeps moving down the page", async ({page}) => {
  await page.setViewportSize({width: 1440, height: 900});
  await ready(page);
  const tabs = page.getByRole("tablist", {name: "Explore Flurzi features"});
  await tabs.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => scrollY);
  for (const label of ["StoryMatch", "StoryLens", "DataSense", "Cinema Rooms"]) {
    const tab = tabs.getByRole("tab", {name: label, exact: true});
    await tab.click();
    await expect(tab).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("tabpanel", {name: label, exact: true})).toBeVisible();
    expect(await page.evaluate(() => scrollY)).toBe(before);
  }
  await page.mouse.move(20, 350);
  await page.mouse.wheel(0, 360);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(before + 360, 0);
  await expect(tabs.getByRole("tab", {name: "Cinema Rooms", exact: true})).toHaveAttribute("aria-selected", "true");
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
});

test("the enlarged image door opens on downward scroll and closes on reverse",async({page})=>{
 await page.setViewportSize({width:1440,height:1000});await ready(page);
 const door=page.locator(".finale-door");const top=await page.locator(".finale-window").evaluate(e=>e.getBoundingClientRect().top+scrollY);expect((await page.locator(".finale-window").boundingBox())!.width).toBeGreaterThan(150);
 await scroll(page,top-900);const closed=await door.evaluate(e=>getComputedStyle(e).transform);await scroll(page,top-450);const open=await door.evaluate(e=>getComputedStyle(e).transform);expect(open).not.toBe(closed);expect(open).toContain("matrix3d");await scroll(page,top-900);await expect.poll(()=>door.evaluate(e=>getComputedStyle(e).transform)).toBe(closed);
});
test("phone and reduced-motion content stays readable with no pins",async({page})=>{
 await page.setViewportSize({width:390,height:844});await ready(page);await expect(page.locator(".pin-spacer")).toHaveCount(0);await expect(page.locator("[data-projection-room]").getByRole("heading",{name:"The Quiet Beyond",exact:true})).toBeVisible();await page.getByRole("tab",{name:"StoryMatch",exact:true}).click();
 if (await page.locator(".development-notice").count()) {
   await expect(page.getByRole("button",{name:"Explore your match: The Quiet Beyond"})).toBeVisible();
 } else {
   const match=page.getByRole("tabpanel",{name:"StoryMatch"}).getByRole("link",{name:"Find your next story"});
   await expect(match).toBeVisible();
   await expect(match).toHaveAttribute("href","/browse/storymatch");
 }
 await page.emulateMedia({reducedMotion:"reduce"});await expect(page.locator(".finale-door")).toBeHidden();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
