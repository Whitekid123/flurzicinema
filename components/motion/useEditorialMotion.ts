"use client";
import { useEffect, type RefObject } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
gsap.registerPlugin(ScrollTrigger, SplitText);

/** Scroll-linked movement stays inside each section and leaves the page in normal flow. */
export function useEditorialMotion(root: RefObject<HTMLElement | null>) {
 useEffect(() => {
  let alive = true;
  let mm: ReturnType<typeof gsap.matchMedia>;
  let context: gsap.Context;
  function setup() {
   mm = gsap.matchMedia();
   context = gsap.context(() => {
    mm.add("(prefers-reduced-motion: no-preference)", () => {
     const splits: SplitText[] = [];
     root.current?.querySelectorAll<HTMLElement>("[data-editorial-lines]").forEach(element => {
      splits.push(SplitText.create(element, { type: "lines", mask: "lines", autoSplit: true, onSplit: self => gsap.from(self.lines, { yPercent: 105, stagger: .09, duration: .8, ease: "power3.inOut", scrollTrigger: { trigger: element, start: "top 94%", toggleActions: "play none none reverse" } }) }));
     });
     const cleanup: Array<()=>void> = [];
     root.current?.querySelectorAll<HTMLElement>("[data-editorial-hover]").forEach(element => {
      const split = SplitText.create(element, {type:"chars", smartWrap:true});
      splits.push(split);
      const tween = gsap.timeline({paused:true}).to(split.chars, {opacity:.12,duration:.1,stagger:{amount:.15}}).to(split.chars,{opacity:1,duration:.15,stagger:{amount:.15}},.2);
      const parent=element.closest("a,button")!;
      const enter=()=>tween.restart();
      const leave=()=>tween.reverse();
      parent.addEventListener("pointerenter",enter);parent.addEventListener("focus",enter);parent.addEventListener("pointerleave",leave);parent.addEventListener("blur",leave);
      cleanup.push(()=>{parent.removeEventListener("pointerenter",enter);parent.removeEventListener("focus",enter);parent.removeEventListener("pointerleave",leave);parent.removeEventListener("blur",leave);tween.kill();});
     });
     gsap.fromTo(".editorial-finale .finale-door",{rotationY:0},{rotationY:-115,transformOrigin:"0% 50%",ease:"none",scrollTrigger:{id:"cinema-footer-door",trigger:".finale-window",start:"top 88%",end:"top 46%",scrub:.18,invalidateOnRefresh:true}});
     gsap.fromTo(".finale-reveal-art img",{scale:1.2},{scale:1,ease:"none",scrollTrigger:{trigger:".finale-window",start:"top 88%",end:"top 46%",scrub:.18}});
     return ()=>{cleanup.forEach(fn=>fn());splits.forEach(split=>split.revert());};
    });
    mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
     gsap.from(".fall-card", {
      y: -26,
      opacity: .82,
      stagger: .08,
      ease: "none",
      scrollTrigger: {id: "cinema-falling-films", trigger: ".fall-cards", start: "top 92%", end: "top 48%", scrub: true},
     });
     gsap.from(".mosaic-card", {
      y: 20,
      scale: .97,
      opacity: .85,
      stagger: .07,
      ease: "none",
      scrollTrigger: {id: "cinema-discovery-mosaic", trigger: ".mosaic-cards", start: "top 92%", end: "top 48%", scrub: true},
     });
     gsap.fromTo(".spotlight-image",{scale:1.14,yPercent:-3},{scale:1.08,yPercent:3,ease:"none",scrollTrigger:{trigger:".editorial-spotlight",start:"top bottom",end:"bottom top",scrub:.25}});
    });
   },root);
   ScrollTrigger.refresh();
   if(root.current) root.current.dataset.motionReady = "true";
  }
  document.fonts.ready.then(()=>{if(alive)setup();});
  return () => {
   alive = false;
   mm?.revert();
   context?.revert();
  };
 },[root]);
}
