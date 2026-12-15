import { useState } from "react";
import { useMovieCatalog } from "@/lib/CinemaCatalog";
import { heroArtwork } from "@/lib/heroArtwork";
import Link from "next/link";
import { Artwork } from "@/components/ui/Artwork";
import type { Movie } from "@/types/cinema";
export function EditorialSpotlight({movie, onMovie}: {movie: Movie; onMovie: (movie: Movie) => void}) {
  const movies = useMovieCatalog();
  const [active, setActive] = useState(movie.id);
  const current = movies.find(item => item.id === active) || movie;
  const scene = heroArtwork(current).find(src => src !== current.poster && src !== current.backdrop);
  return (
    <section id="series" className="editorial-spotlight" aria-label="In the spotlight">
      <div className="spotlight-image" aria-hidden="true">
        <div key={current.id} className="spotlight-scene">
          <Artwork src={scene || current.backdrop || current.poster} alt="" fill sizes="100vw" />
        </div>
      </div>
      <div className="spotlight-copy">
        <p className="editorial-kicker">In the spotlight</p>
        <div key={current.id} aria-live="polite" aria-atomic="true" className="spotlight-story">
          <h2>{current.title}</h2>
          <p className="spotlight-meta">{[current.releaseYear || "", current.genre, current.runtime].filter(Boolean).join(" · ")}</p>
          <p>{current.synopsis}</p>
        </div>
        <button className="editorial-button" onClick={() => onMovie(current)}>
          {current.format === "Series" ? "Series details" : "Film details"}
        </button>
      </div>
      {movies.length > 1 && <div role="group" aria-label="Choose a spotlight title" className="spotlight-picker">
        {movies.map(item => (
          <button key={item.id} aria-pressed={item.id === current.id}
            aria-label={`Spotlight ${item.title}`} onClick={() => setActive(item.id)}>
            <Artwork src={item.poster || item.backdrop} alt="" fill sizes="110px" />
          </button>
        ))}
      </div>}
    </section>
  );
}

export function EditorialFinale({movie}:{movie:Movie}){
 return <section id="membership" className="editorial-finale">
  <div className="finale-top"><span className="editorial-kicker">EXPLORE FLURZI CINEMA.</span><Link href="/pricing" className="editorial-link">Membership plans</Link></div>
  <h2 data-editorial-lines>Your next<br/>movie night.</h2>
  <div className="finale-bottom"><p>Browse movies. Discover TV series.<br/>Find your next favorite watch.</p><Link href="/explore" className="editorial-button">Browse all titles</Link><span className="editorial-note">Plans & availability to be announced.</span></div>
  <div className="finale-wordmark" aria-hidden="true">flurz<span className="finale-letter">i<span className="finale-window"><span className="finale-reveal-art"><Artwork src={movie.backdrop} alt="" fill sizes="(max-width:600px) 35vw, 20vw"/></span><span className="finale-door"><span>f.</span></span></span></span><span className="finale-reg">®</span></div>
 </section>;
}
