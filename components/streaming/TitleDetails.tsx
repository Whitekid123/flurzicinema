"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import type { CatalogTitle, Entitlement, Season, Series, ViewingProgress } from "@/types/streaming";
import { Artwork } from "@/components/ui/Artwork";
import { Modal } from "@/components/ui/Modal";
import { streamingServices } from "@/lib/api/client";
import { playbackAllowed, progressDisplay, titleHref } from "@/lib/browse-home";
import { watchHref } from "@/lib/playback";
import { availabilityCopy } from "@/lib/catalog-discovery";
import { loadTitleDetails, selectedSeason } from "@/lib/title-details";
import { useSession } from "@/lib/state/SessionContext";
import { viewingOptionsHref } from "@/lib/viewing-options";
import { StoryLensEntry } from "./StoryLens";
import { DataSenseTitle } from "./DataSense";
import { BrowseState, ContentRow, MetadataBadges, MovieCard, WatchlistButton } from "./ContentUI";
import { TitleQuickInfo } from "./FeaturedHero";
import { CatalogSkeleton, DiscoveryFooter, DiscoveryNotice, useProfileWatchlist, useResource, WatchlistFeedback } from "./DiscoveryUI";
import "./title-details.css";

export function TitleDetails({ id }: { id: string }) {
  const { profile } = useSession();
  return profile
    ? <ProfileTitle key={profile.id + "|" + id} profileId={profile.id} id={id} isKids={profile.isKids} />
    : <CatalogSkeleton />;
}

function ProfileTitle({ id, profileId, isKids }: { id: string; profileId: string; isKids: boolean }) {
  const { auth } = useSession();
  const watchlist = useProfileWatchlist(profileId);
  const [info, setInfo] = useState<CatalogTitle | null>(null);
  const [share, setShare] = useState<string | null>(null);
  const load = useCallback(() => loadTitleDetails(streamingServices, id, profileId), [id, profileId]);
  const resource = useResource(load);

  if (resource.loading) return <CatalogSkeleton label="Loading title details" />;
  if (resource.error) return <div className="discovery-page">
    <BrowseState title="This title could not load." action={<button className="cinema-button" onClick={resource.retry}>Try again</button>}>
      Please try again. You can also return to the catalog.
    </BrowseState>
    <Link className="cinema-button" href="/browse">Back to Home</Link>
  </div>;
  if (!resource.data) return <div className="discovery-page">
    <BrowseState title="We couldn’t find that title." action={<Link className="cinema-button is-primary" href="/browse/search">Search the catalog ↗</Link>}>
      It may no longer be listed, or the link may be incorrect.
    </BrowseState>
  </div>;

  const { title, related, entitlement, progress, issues } = resource.data;
  const availability = availabilityCopy(title.availability, title.isLicensedForPlayback, auth.isMock);
  const movieCanPlay = title.mediaType === "movie" && playbackAllowed(title, entitlement);
  const movieProgress = progress.find(item => !item.episodeId);
  const seriesProgress = title.mediaType === "series"
    ? progress.find(item => playbackAllowed(title, entitlement, item))
    : undefined;
  const firstEpisode = title.mediaType === "series"
    ? [...title.seasons].sort((a, b) => a.number - b.number)
      .flatMap(season => [...season.episodes].sort((a, b) => a.episodeNumber - b.episodeNumber))
      .find(episode => playbackAllowed(title, entitlement, { episodeId: episode.id } as ViewingProgress))
    : undefined;

  return <div className="detail-page">
    <nav className="detail-breadcrumbs" aria-label="Breadcrumb">
      <Link href="/browse">Home</Link><span aria-hidden="true">/</span>
      <Link href={title.mediaType === "movie" ? "/browse/movies" : "/browse/series"}>
        {title.mediaType === "movie" ? "Movies" : "Series"}
      </Link>
    </nav>
    <section className="detail-hero">
      <div className="detail-backdrop">
        <Artwork src={title.artwork.backdropUrl || title.artwork.posterUrl || ""} alt="" fill
          sizes="(min-width: 1200px) calc(100vw - 280px), (min-width: 1024px) calc(100vw - 120px), 100vw" loading="eager" />
        <div />
      </div>
      <div className="detail-hero-copy">
        <p className="cinema-eyebrow">{title.mediaType === "movie" ? "MOVIE" : "TELEVISION SERIES"}</p>
        <h1>{title.title}</h1>
        <MetadataBadges title={title} />
        {title.genres.length > 0 && <p className="detail-genres">{title.genres.map(genre => genre.name).join(" / ")}</p>}
        {(title.tagline || title.synopsis) && <p className="detail-tagline">{title.tagline || title.synopsis}</p>}
        <div className="detail-hero-actions">
          {movieCanPlay && <Link className="cinema-button is-primary" href={watchHref(title.id)}>
            {movieProgress ? "Continue watching" : "Watch now"}
          </Link>}
          {!isKids && title.mediaType === "movie" &&
            <Link className="cinema-button" href={viewingOptionsHref(title.id)}>Viewing options</Link>}
          {title.mediaType === "series" && (seriesProgress || firstEpisode) && <Link className="cinema-button is-primary" href={watchHref(title.id, seriesProgress?.episodeId ?? firstEpisode?.id)}>
            {seriesProgress ? "Continue watching" : "Watch episode " + firstEpisode?.episodeNumber}
          </Link>}
          {title.mediaType === "series" && title.seasons.length > 0 && <a className="cinema-button" href="#title-episodes">Explore episodes</a>}
          <WatchlistButton title={title} control={watchlist.control(title)} />
          <button className="cinema-button" type="button"
            onClick={() => setShare(new URL(titleHref(title), window.location.origin).href)}>
            Share
          </button>
        </div>
        <p className="detail-availability"><span aria-hidden="true">○</span>{availability}</p>
        {!isKids && title.mediaType === "movie" && !movieCanPlay &&
          <Link className="detail-check-playback" href={watchHref(title.id)}>Check playback availability</Link>}
      </div>
    </section>
    <div className="detail-body">
      <WatchlistFeedback watchlist={watchlist} />
      {issues.length > 0 && <DiscoveryNotice action={resource.retry}>Could not load {issues.join(" and ")}.</DiscoveryNotice>}
      <StoryLensEntry title={title} />
      <DataSenseTitle title={title} />
      {title.mediaType === "series" && title.seasons.length > 0 &&
        <SeriesEpisodes series={title} isMock={auth.isMock} isKids={isKids} entitlement={entitlement} progress={progress} />}
      <TitleAbout title={title} />
      {related.length > 0 &&
        <ContentRow title="You may also like">
          {related.map(item => <li key={item.id}>
            <MovieCard title={item} control={watchlist.control(item)} onInfo={setInfo} />
          </li>)}
        </ContentRow>}
      <DiscoveryFooter />
    </div>
    {info && <TitleQuickInfo title={info} entitlement={entitlement} control={watchlist.control(info)} onClose={() => setInfo(null)} isMock={auth.isMock} />}
    {share && <TitleShare url={share} onClose={() => setShare(null)} />}
  </div>;
}

function TitleAbout({ title }: { title: CatalogTitle }) {
  const cast = title.cast.filter(person => person.role === "cast");
  const crew = title.cast.filter(person => person.role === "crew");

  return <section id="title-about" className="detail-about">
    <div className="detail-poster">
      <Artwork src={title.artwork.posterUrl || title.artwork.backdropUrl || ""} alt={title.title + " poster"} fill sizes="(max-width:600px) 120px, 230px" />
    </div>
    <div className="detail-about-copy">
      <h2>{title.mediaType === "movie" ? "About the film" : "About the series"}</h2>
      {title.synopsis && <p className="detail-synopsis">{title.synopsis}</p>}
      <dl className="detail-facts">
        {title.releaseYear && <div><dt>Released</dt><dd>{title.releaseYear}</dd></div>}
        {title.mediaType === "movie" && title.durationMinutes ? <div><dt>Runtime</dt><dd>{title.durationMinutes} minutes</dd></div> : null}
        {title.contentRating && <div><dt>Content rating</dt><dd>{title.contentRating.label} · {title.contentRating.region}</dd></div>}
        {title.genres.length > 0 && <div><dt>Genres</dt><dd>{title.genres.map(genre => genre.name).join(", ")}</dd></div>}
        {title.availability.region && <div><dt>Catalog region</dt><dd>{title.availability.region}</dd></div>}
      </dl>
      {cast.length > 0 && <div className="detail-credits"><h3>Cast</h3><ul>
        {cast.map(person => <li key={person.id}>{person.name}{person.character && <span>{person.character}</span>}</li>)}
      </ul></div>}
      {crew.length > 0 && <div className="detail-credits"><h3>Crew</h3><ul>
        {crew.map(person => <li key={person.id}>{person.name}</li>)}
      </ul></div>}
    </div>
  </section>;
}

function TitleShare({ url, onClose }: { url: string; onClose: () => void }) {
  const [message, setMessage] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Link copied.");
    } catch {
      setMessage("Select the link to copy it manually.");
    }
  }
  return <Modal title="Share title" onClose={onClose}>
    <div className="detail-share">
      <h2>Share title</h2>
      <label>Title link <input readOnly value={url} onFocus={event => event.currentTarget.select()} /></label>
      <button type="button" className="cinema-button is-primary" onClick={() => void copy()}>Copy link</button>
      <p role="status">{message}</p>
    </div>
  </Modal>;
}

type EpisodesProps = {
  series: Series;
  isMock: boolean;
  isKids: boolean;
  entitlement: Entitlement | null;
  progress: ViewingProgress[];
};

function SeriesEpisodes(props: EpisodesProps) {
  const { series } = props;
  const params = useSearchParams();
  const path = usePathname();
  const season = selectedSeason(series, params.get("season"));
  const seasons = [...series.seasons].sort((a, b) => a.number - b.number);

  return <section id="title-episodes" className="detail-episodes">
    <div className="detail-episodes-heading">
      <h2>Episodes</h2>
      {season && <nav className="detail-season-links" aria-label="Season">
        {seasons.map(item => <Link key={item.id} aria-current={item.id === season.id ? "true" : undefined}
          href={path + "?season=" + encodeURIComponent(item.id)} scroll={false}>
          Season {item.number}
        </Link>)}
      </nav>}
    </div>
    {season
      ? <EpisodeList {...props} season={season} />
      : <BrowseState title="Episodes are not listed yet.">Season and episode information will appear when supplied by the catalog.</BrowseState>}
  </section>;
}

function EpisodeList({ season, isMock, isKids, series, entitlement, progress }: EpisodesProps & { season: Season }) {
  return <>
    {season.description && <p className="detail-season-description">{season.description}</p>}
    {season.episodes.length === 0
      ? <BrowseState title="No episodes listed for this season.">Episode information has not been supplied yet.</BrowseState>
      : <ol className="detail-episode-grid detail-episode-list">
        {season.episodes.map(episode => {
          const savedProgress = progress.find(item => item.episodeId === episode.id);
          const canPlay = playbackAllowed(series, entitlement, savedProgress ?? ({ episodeId: episode.id } as ViewingProgress));
          const percent = savedProgress ? progressDisplay(savedProgress).percent : 0;
          const image = episode.artwork?.backdropUrl || episode.artwork?.posterUrl;
          return <li key={episode.id}>
            <article>
              {image && <div className="detail-episode-art"><Artwork src={image} alt="" fill sizes="(max-width:600px) 90vw, 300px" /></div>}
              <div className="detail-episode-copy">
                <div><h3>{episode.episodeNumber}. {episode.title}</h3>{episode.runtimeMinutes ? <span>{episode.runtimeMinutes} min</span> : null}</div>
                {episode.description && <p>{episode.description}</p>}
                {percent > 0 && <progress aria-label={"Progress for " + episode.title} value={percent} max={100} />}
                {!canPlay && <p className="detail-episode-availability">{availabilityCopy(episode.availability, episode.isLicensedForPlayback, isMock)}</p>}
              </div>
              {canPlay
                ? <Link className="cinema-button detail-episode-action" href={watchHref(series.id, episode.id)}>{savedProgress ? "Continue watching" : "Play episode " + episode.episodeNumber}</Link>
                : !isKids && <Link className="cinema-button detail-episode-action" href={viewingOptionsHref(series.id, episode.id)} aria-label={"Viewing options for episode " + episode.episodeNumber}>Viewing options</Link>}
            </article>
          </li>;
        })}
      </ol>}
  </>;
}
