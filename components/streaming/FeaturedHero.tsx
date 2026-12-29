"use client";
import Link from "next/link";
import {useEffect, useRef, useState} from "react";
import {Artwork} from "@/components/ui/Artwork";
import {Modal} from "@/components/ui/Modal";
import type {CatalogTitle,Entitlement} from "@/types/streaming";
import {playbackAllowed,titleHref} from "@/lib/browse-home";
import {MetadataBadges,WatchlistButton,type WatchlistControl} from "./ContentUI";
export function FeaturedHero({titles,entitlement,onInfo,weekly=false,paused=false,control}:{
  titles: CatalogTitle[];
  entitlement: Entitlement | null;
  onInfo: (title: CatalogTitle) => void;
  weekly?: boolean;
  paused?: boolean;
  control?: (title: CatalogTitle) => WatchlistControl;
}) {
  const [selected,setSelected] = useState(0);
  const [playing,setPlaying] = useState(false);
  const [visible,setVisible] = useState(false);
  const hero = useRef<HTMLElement>(null);
  const count = titles.length;
  const index = Math.min(selected, count-1);
  const title = titles[index];
  const rotate = weekly && playing && visible && !paused && count > 1;

  useEffect(() => {
    const element = hero.current;
    if (!weekly || !element) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setPlaying(!motion.matches && !element.closest('[data-reduced-motion="true"]'));
    let inView = false;
    const updateVisibility = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      updateVisibility();
    });
    updateMotion();
    observer.observe(element);
    document.addEventListener("visibilitychange", updateVisibility);
    motion.addEventListener("change", updateMotion);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updateVisibility);
      motion.removeEventListener("change", updateMotion);
    };
  }, [weekly]);

  useEffect(() => {
    if (!rotate) return;
    const timer = window.setInterval(() => {
      if (!document.querySelector("dialog[open]")) setSelected(previous => (previous + 1) % count);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [rotate, count]);

  if (!title) return null;
  function choose(value: number) {
    setPlaying(false);
    setSelected(value);
  }
  return <section className="streaming-spotlight" aria-label="Featured titles" ref={hero} data-rotating={rotate}>
    <div className="streaming-spotlight-scene" key={title.id} onFocus={() => setPlaying(false)}>
      <Artwork src={title.artwork.backdropUrl || title.artwork.posterUrl || ""} alt="" fill sizes="(min-width: 1200px) calc(100vw - 280px), (min-width: 1024px) calc(100vw - 120px), 100vw" loading="eager"/>
      <div className="streaming-spotlight-shade"/>
      <div className="streaming-spotlight-copy">
        <p className="cinema-eyebrow">{weekly ? "#" + (index + 1) + " TRENDING THIS WEEK" : "FEATURED"}</p>
        <h2>{title.title}</h2>
        <MetadataBadges title={title}/>
        <p className="streaming-spotlight-genres">{title.genres.map(g=>g.name).join(" / ")}</p>
        <p className="streaming-spotlight-synopsis">{title.synopsis}</p>
        <div className="streaming-spotlight-actions">
          {weekly && control ? <>
            <Link className="cinema-button is-primary" href={titleHref(title)}>More info</Link>
            <WatchlistButton title={title} control={control(title)}/>
          </> : <>
            {playbackAllowed(title, entitlement)
              ? <Link className="cinema-button is-primary" href={"/watch/"+encodeURIComponent(title.id)}>Watch now</Link>
              : <button className="cinema-button is-primary" onClick={()=>onInfo(title)}>View availability <span aria-hidden="true">↗</span></button>}
            <Link className="cinema-button" href={titleHref(title)}>More info</Link>
          </>}
        </div>
      </div>
    </div>
    {count > 1 && <div className="cinema-feature-picker">
      <span className="cinema-feature-count">{String(index+1).padStart(2,"0")} <span>/ {String(count).padStart(2,"0")}</span></span>
      <div role="group" aria-label="Select featured title">
        {titles.map((t,i)=><button type="button" key={t.id} aria-label={"Feature "+t.title} aria-pressed={index===i} onClick={()=>choose(i)}>
          <span className="cinema-picker-line"/><span>{t.title}</span>
        </button>)}
      </div>
      <div className="cinema-feature-arrows">
        {weekly && <button type="button" aria-label={playing ? "Pause featured movies" : "Play featured movies"} onClick={()=>setPlaying(value=>!value)}>
          <svg aria-hidden="true" viewBox="0 0 20 20" width="16" height="16" fill="currentColor">
            <path d={playing ? "M4 3h4v14H4zm8 0h4v14h-4z" : "M5 2l13 8-13 8z"}/>
          </svg>
        </button>}
        <button type="button" aria-label="Previous featured title" onClick={()=>choose((index-1+count)%count)}>←</button>
        <button type="button" aria-label="Next featured title" onClick={()=>choose((index+1)%count)}>→</button>
      </div>
    </div>}
  </section>;
}
export function TitleQuickInfo({title,entitlement,control,onClose,isMock}:{title:CatalogTitle;entitlement:Entitlement|null;control:WatchlistControl;onClose:()=>void;isMock:boolean}){
 return <Modal title={title.title} onClose={onClose} wide><div className="cinema-info-art"><Artwork src={title.artwork.backdropUrl||title.artwork.posterUrl||""} alt="" fill sizes="(max-width: 767px) 100vw, 800px"/></div><div className="cinema-info-copy"><p className="cinema-eyebrow">{title.mediaType==="movie"?"MOVIE":"SERIES"}</p><h2>{title.title}</h2><MetadataBadges title={title}/><p>{title.synopsis}</p><p>{title.genres.map(g=>g.name).join(" · ")}</p><p className="cinema-availability">{isMock?"This title is currently unavailable to watch.":playbackAllowed(title,entitlement)?"Playback access available.":!entitlement?.canStream?"Your account does not currently have streaming access.":"Playback is not currently available for this title."}</p><div className="cinema-info-actions"><WatchlistButton title={title} control={control}/><Link className="cinema-button" href={titleHref(title)}>Open title details ↗</Link></div></div></Modal>;
}
