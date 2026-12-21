"use client";
import Link from 'next/link';
import {mockMode} from '@/lib/api/client';
import { useState } from "react";
import { Artwork as Image } from "@/components/ui/Artwork";
import { heroArtwork } from "@/lib/heroArtwork";
import { useMovieCatalog } from "@/lib/CinemaCatalog";
import type { Movie } from "@/types/cinema";


const features = [
  {
    id: "rooms",
    short: "Cinema Rooms",
    name: "Movie night.\nTogether.",
    description:
      "A private place for your next shared movie night. Every viewer needs their own playback access.",
  },
  {
    id: "match",
    short: "StoryMatch",
    name: "Find movies that\nmatch your mood.",
    description:
      "Start with a feeling and explore stories that connect with your choices.",
  },
  {
    id: "lens",
    short: "StoryLens",
    name: "Get to know\nthe movie.",
    description:
      "Explore supplied cast, creative details and scene notes on title details or while watching.",
  },
  {
    id: "data",
    short: "DataSense",
    name: "Streaming quality.\nData explained.",
    description:
      "Plan viewing around your data allowance and explore the information available for your source.",
  },
];
export function FeatureLab({ onMovie }: { onMovie: (movie: Movie) => void }) {
  const movies = useMovieCatalog();
  const illustrations = movies.map(movie => {
    const extra = heroArtwork(movie).find(src => src !== movie.backdrop && src !== movie.poster);
    return extra || movie.backdrop || movie.poster;
  });
  const [active, setActive] = useState("rooms");
  const [joined, setJoined] = useState(false);
  const [mood, setMood] = useState("Wonder");


  const matched =
    mood === "Escape" ? (movies[1] || movies[0]) : mood === "Intrigue" ? (movies[2] || movies[0]) : movies[0];
  return (
    <section
      id="features"
      className="feature-section wrap section-space editorial-features"
    >
      <div className="section-heading" data-reveal>
        <div>
          <p className="eyebrow">02 / YOUR VIEWING EXPERIENCE</p>
          <h2 data-editorial-lines>
            Choose how
            <br />
            <span className="muted-serif">you watch.</span>
          </h2>
        </div>
        <p>
          Thoughtful ways to discover movies,
          <br className="desktop-break" /> watching together and managing data.
        </p>
      </div>
      <div className="feature-journey-stage">
        <div
          className="feature-tabs"
          role="tablist"
          aria-label="Explore Flurzi features"
        >
          {features.map((item) => (
            <button
              key={item.id}
              id={`tab-${item.id}`}
              role="tab"
              aria-selected={active === item.id}
              aria-controls={`feature-panel-${item.id}`}
              tabIndex={active === item.id ? 0 : -1}
              onClick={() => setActive(item.id)}
              onKeyDown={(e) => {
                if (
                  e.key === "ArrowRight" ||
                  e.key === "ArrowLeft" ||
                  e.key === "Home" ||
                  e.key === "End"
                ) {
                  e.preventDefault();
                  const index = features.findIndex((f) => f.id === active);
                  const next =
                    e.key === "Home"
                      ? 0
                      : e.key === "End"
                        ? features.length - 1
                        : (index +
                            (e.key === "ArrowRight"
                              ? 1
                              : features.length - 1)) %
                          features.length;
                  setActive(features[next].id);
                  document.getElementById(`tab-${features[next].id}`)?.focus({preventScroll:true});
                }
              }}
            >
              {item.short}
            </button>
          ))}
        </div>
        <div className="feature-journey-track">
          {features.map((feature, index) => (
            <div
              key={feature.id}
              id={`feature-panel-${feature.id}`}
              role="tabpanel"
              aria-labelledby={`tab-${feature.id}`}
              aria-hidden={active !== feature.id}
              inert={active !== feature.id}
              className={`feature-panel panel-${feature.id} ${active === feature.id ? "is-current" : ""}`}
            >
              <div className="feature-text">
                <span className="demo-tag">THE FLURZI EXPERIENCE</span>
                <h3>
                  {feature.name.split("\n").map((line) => (
                    <span key={line}>
                      {line}
                      <br />
                    </span>
                  ))}
                </h3>
                <p>{feature.description}</p>
                <span className="feature-footnote">
                  Check availability in your account.
                </span>
              </div>
              <div className="feature-demo">
                {!mockMode&&<div className="room-demo"><div className="room-screen"><Image src={illustrations[index % illustrations.length]} alt="" fill sizes="(max-width:800px) 90vw,45vw"/></div><div className="room-people"><Link className="button" href={feature.id==="rooms"?"/browse/rooms":feature.id==="match"?"/browse/storymatch":feature.id==="lens"?"/browse/movies":feature.id==="data"?"/features#datasense":"/help"}>{feature.id==="rooms"?"Explore Cinema Rooms":feature.id==="match"?"Find your next story":feature.id==="lens"?"Explore StoryLens":feature.id==="data"?"Plan with DataSense":"Learn more"}</Link></div></div>}{mockMode&&<p className="feature-footnote">Development preview · Illustrative interactions, not live services.</p>}{mockMode&&feature.id === "rooms" && (
                  <div className="room-demo">
                    <div className="demo-window-top">
                      <span>Friday, together.</span>
                      <span className="label">PRIVATE ROOM · DEMO</span>
                    </div>
                    <div className="room-screen">
                      <Image
                        src={movies[0].backdrop}
                        alt="Film artwork"
                        fill
                        sizes="(max-width: 800px) 90vw, 45vw"
                      />
                      <div className="room-caption">
                        <span>{movies[0].title}</span>
                        <span>Original concept still</span>
                      </div>
                    </div>
                    <div className="room-people">
                      <div className="avatars">
                        <span>J</span>
                        <span>M</span>
                        <span>A</span>
                        {joined && <span className="you-avatar">You</span>}
                      </div>
                      <span aria-live="polite">
                        {joined
                          ? "Your local seat is selected"
                          : "A seat saved for you"}
                      </span>
                      <button
                        className="button button-small"
                        onClick={() => setJoined(!joined)}
                      >
                        {joined ? "Leave room" : "Take a seat"}
                      </button>
                    </div>
                  </div>
                )}
                {mockMode&&feature.id === "match" && (
                  <div className="match-demo">
                    <p className="label">WHAT ARE YOU IN THE MOOD FOR?</p>
                    <div className="mood-options">
                      {["Wonder", "Escape", "Intrigue"].map((item) => (
                        <button
                          key={item}
                          aria-pressed={mood === item}
                          onClick={() => setMood(item)}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                    <button
                      className="match-result"
                      onClick={() => onMovie(matched)}
                      aria-label={`Explore your match: ${matched.title}`}
                    >
                      <div className="match-image">
                        <Image src={matched.poster} fill alt="" sizes="150px" />
                      </div>
                      <span>
                        <small>A TITLE FOR YOUR MOOD</small>
                        <strong>{matched.title}</strong>
                        <span>{matched.genre}</span>
                        <span className="text-link">Explore your match +</span>
                      </span>
                    </button>
                    <p className="feature-footnote" aria-live="polite">
                      Sample match for “{mood}”. No personal data or AI service
                      used.
                    </p>
                  </div>
                )}
                {mockMode&&feature.id === "lens"&&<div className="room-demo"><h4>Beyond the frame.</h4><p>Open StoryLens on title details to explore supplied information.</p><Link className="button" href="/browse/movies">Explore StoryLens</Link></div>}
                {mockMode&&feature.id === "data"&&<div className="room-demo"><h4>Every megabyte, considered.</h4><p>Use your own viewing budget and bitrate assumption. No network balance or live usage is inferred.</p><Link className="button" href="/features#datasense">Open DataSense calculator</Link></div>}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
