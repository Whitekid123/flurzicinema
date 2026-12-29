import Link from "next/link";
import { Artwork } from "@/components/ui/Artwork";
import { Attribution } from "@/components/tmdb/Attribution";
import type { PublicTitle } from "@/types/public";
import { Breadcrumbs, FilmMetadata, StoryShelf } from "./Primitives";
import { SaveStory, SeasonBrowser } from "./DetailControls";

export function TitleDetails({ title, related }: { title: PublicTitle; related: PublicTitle[] }) {
  const series = title.format === "Series";
  const category = series ? { label: "Series", href: "/series" } : { label: "Movies", href: "/movies" };
  const tmdb = title.externalMetadataId?.match(/^tmdb:(movie|tv):(\d+)$/);
  return (
    <div className="public-detail-handover">
      <section className="public-detail-hero">
        <div className="public-detail-image" data-art-drift>
          <Artwork src={title.backdrop} alt="" fill sizes="100vw" loading="eager" />
        </div>
        <div className="public-detail-shade" />
        <div className="public-detail-copy wrap">
          <Breadcrumbs items={[category, { label: title.title }]} />
          <h1>{title.title}</h1>
          <FilmMetadata title={title} />
          <p className="public-lead">{title.synopsis}</p>
          <div className="public-actions">
            <SaveStory id={title.id} />
            {tmdb && <a className="text-link" href={`https://www.themoviedb.org/${tmdb[1]}/${tmdb[2]}`} target="_blank" rel="noopener noreferrer">View on TMDB</a>}
            {title.trailerUrl && <a className="button" href={title.trailerUrl} target="_blank" rel="noopener noreferrer">Watch trailer</a>}
          </div>
        </div>
      </section>
      {!!title.credits.length && <div className="wrap public-credits">{title.credits.map((credit, i) =>
        <div key={i}><h3>{credit.name}</h3><p>{credit.role}</p></div>)}</div>}
      {series && !!title.seasons?.length && <SeasonBrowser seasons={title.seasons} />}
      {!!related.length && <StoryShelf eyebrow="MORE TO DISCOVER" title="You might also like" titles={related} href={category.href} />}
      <div className="wrap"><Attribution /><Link className="text-link" href="/explore?saved=1#catalog">My watchlist</Link></div>
    </div>
  );
}
