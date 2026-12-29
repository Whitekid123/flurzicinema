"use client";
import { useState } from "react";
import { Artwork } from "@/components/ui/Artwork";
import { useSavedStories } from "@/lib/useSavedStories";
import type { Season } from "@/types/public";
export function SaveStory({ id }: { id: string }) {
  const { saved, toggleSaved, storageError, inProfile } = useSavedStories();
  const selected = saved.includes(id);
  const message = selected
    ? storageError ? "Saved for this visit only." : inProfile ? "Saved to your watchlist in this tab." : "Saved in this browser only."
    : inProfile ? "Save to your watchlist in this tab." : "Save titles in this browser. No account required.";
  return <div>
    <button className="button button-outline" aria-pressed={selected} onClick={() => toggleSaved(id)}>
      {selected ? "Remove from watchlist" : "Add to watchlist"}
    </button>
    <p role="status" className="public-status">{message}</p>
  </div>;
}
export function SeasonBrowser({ seasons }: { seasons:Season[] }){const[number,setNumber]=useState(seasons[0]?.number);const current=seasons.find(s=>s.number===number);if(!current)return <p>Season information has not been supplied.</p>;return <section className="public-section wrap" aria-labelledby="episodes-title"><div className="public-season-head"><div><p className="eyebrow">THE STORY UNFOLDS</p><h2 id="episodes-title">Every chapter matters.</h2></div><label className="public-field">Select season<select aria-label="Select season" value={number} onChange={e=>setNumber(Number(e.target.value))}>{seasons.map(s=><option key={s.number} value={s.number}>Season {s.number}</option>)}</select></label></div><p className="public-lead">{current.description}</p><p className="public-small">Episode information supplied by the catalog.</p><div>{current.episodes.map((e,i)=><article className="public-episode" key={e.id}><div className="public-episode-art"><Artwork src={e.image} alt={`Episode artwork for ${e.title}`} fill sizes="(max-width:650px) 90vw,220px"/></div><div><span className="public-small">EPISODE {i+1} · {e.runtime}</span><h3>{e.title}</h3><details><summary>Read episode outline</summary><p>{e.description}</p></details></div></article>)}</div></section>}
