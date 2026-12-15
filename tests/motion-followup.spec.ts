import {test,expect,type Page} from "@playwright/test";
async function ready(page:Page){await page.goto("/");await page.waitForSelector(".editorial-home[data-motion-ready=true]");await page.waitForTimeout(1100);}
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
test("five boxed films fall, land and return to the exact earlier arrangement",async({page})=>{
 await page.setViewportSize({width:1440,height:1000});await ready(page);await expect(page.locator(".fall-card")).toHaveCount(5);
 const start=await page.locator(".film-fall-stage").evaluate(e=>e.getBoundingClientRect().top+scrollY-64);
 const sample=()=>page.locator(".fall-card").evaluateAll(els=>els.map(e=>({x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y})));
 await scroll(page,start);const before=await sample();await scroll(page,start+310);const middle=await sample();expect(middle[0].y-before[0].y).toBeGreaterThan(40);
 await scroll(page,start+620);const landed=await sample();expect(landed[0].y-before[0].y).toBeGreaterThan(150);await scroll(page,start+310);const reverse=await sample();reverse.forEach((x,i)=>{expect(Math.abs(x.x-middle[i].x)).toBeLessThan(3);expect(Math.abs(x.y-middle[i].y)).toBeLessThan(3);});
 await page.emulateMedia({reducedMotion:"reduce"});await page.getByRole("button",{name:"View title: The Last Train North"}).click();await expect(page.getByRole("dialog",{name:"The Last Train North"})).toBeVisible();
});
test("scroll progresses Rooms, StoryMatch, StoryLens and DataSense, then reverses smoothly",async({page})=>{
 await page.setViewportSize({width:1440,height:1000});await ready(page);
 const stage=page.locator(".feature-journey-stage");const start=await stage.evaluate(e=>e.getBoundingClientRect().top+scrollY-80);const distance=await stage.evaluate(e=>e.parentElement!.offsetHeight-(e as HTMLElement).offsetHeight);
 expect(distance).toBeGreaterThan(0);expect(distance).toBeLessThanOrEqual(950);
 const labels=["Cinema Rooms","StoryMatch","StoryLens","DataSense"];const matrices:string[]=[];
 for(let i=0;i<4;i++){await scroll(page,start+distance*i/3);await expect(page.getByRole("tab",{name:labels[i],exact:true})).toHaveAttribute("aria-selected","true");matrices.push(await page.locator(".feature-journey-track").evaluate(e=>getComputedStyle(e).transform));const panel=page.getByRole("tabpanel",{name:labels[i],exact:true});expect((await panel.boundingBox())!.x).toBeGreaterThan(-10);expect((await panel.boundingBox())!.x).toBeLessThan(100);}
 expect(new Set(matrices).size).toBe(4);await scroll(page,start+distance/3);await expect(page.getByRole("tab",{name:"StoryMatch",exact:true})).toHaveAttribute("aria-selected","true");expect(await page.locator(".feature-journey-track").evaluate(e=>getComputedStyle(e).transform)).toBe(matrices[1]);
});
test("the enlarged image door opens on downward scroll and closes on reverse",async({page})=>{
 await page.setViewportSize({width:1440,height:1000});await ready(page);
 const door=page.locator(".finale-door");const top=await page.locator(".finale-window").evaluate(e=>e.getBoundingClientRect().top+scrollY);expect((await page.locator(".finale-window").boundingBox())!.width).toBeGreaterThan(150);
 await scroll(page,top-900);const closed=await door.evaluate(e=>getComputedStyle(e).transform);await scroll(page,top-450);const open=await door.evaluate(e=>getComputedStyle(e).transform);expect(open).not.toBe(closed);expect(open).toContain("matrix3d");await scroll(page,top-900);await expect.poll(()=>door.evaluate(e=>getComputedStyle(e).transform)).toBe(closed);
});
test("phone and reduced-motion content stays readable with no pins",async({page})=>{
 await page.setViewportSize({width:390,height:844});await ready(page);await expect(page.locator(".pin-spacer")).toHaveCount(0);await expect(page.getByRole("heading",{name:"The Quiet Beyond",exact:true})).toBeVisible();await page.getByRole("tab",{name:"StoryMatch",exact:true}).click();
 if (await page.locator(".development-notice").count()) {
   await expect(page.getByRole("button",{name:"Explore your match: The Quiet Beyond"})).toBeVisible();
 } else {
   const match=page.getByRole("tabpanel",{name:"StoryMatch"}).getByRole("link",{name:"Find your next story"});
   await expect(match).toBeVisible();
   await expect(match).toHaveAttribute("href","/browse/storymatch");
 }
 await page.emulateMedia({reducedMotion:"reduce"});await expect(page.locator(".finale-door")).toBeHidden();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
