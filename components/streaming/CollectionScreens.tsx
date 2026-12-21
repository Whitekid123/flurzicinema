"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useRef, useState, type KeyboardEvent } from "react";
import { Artwork } from "@/components/ui/Artwork";
import { streamingServices } from "@/lib/api/client";
import { playbackAllowed, titleHref, uniqueTitles } from "@/lib/browse-home";
import { readDiscoveryState } from "@/lib/catalog-discovery";
import { useSession } from "@/lib/state/SessionContext";
import { viewingOptionsHref } from "@/lib/viewing-options";
import type { CatalogTitle, Genre } from "@/types/streaming";
import { BrowseState, MetadataBadges, WatchlistButton } from "./ContentUI";
import { CatalogSkeleton, DiscoveryFooter, DiscoveryHeader, DiscoveryNotice, PageNavigation, TitleGrid, useProfileWatchlist, useResource, WatchlistFeedback } from "./DiscoveryUI";
import { TitleQuickInfo } from "./FeaturedHero";
import { CatalogSearch } from "./CatalogSearch";
import "./collection-handover.css";

const discoverPath = "/browse/discover";
const collectionNames = { all: "Explore the catalog", trending: "Trending", films: "Films", series: "Series", new: "New releases" } as const;
type Collection = keyof typeof collectionNames;

function collectionHref(group = "", page = 1) {
  const params = new URLSearchParams();
  if (group) params.set("collection", group);
  if (page > 1) params.set("page", String(page));
  return discoverPath + (params.size ? "?" + params.toString() : "");
}

function genreHref(genre: string, page = 1) {
  return discoverPath + "/genre/" + encodeURIComponent(genre) + (page > 1 ? "?page=" + page : "");
}

export function CollectionScreen({ kind, genreSlug }: { kind: "discover" | "spotlight"; genreSlug?: string }) {
  const { profile } = useSession();
  return <div className={"discovery-page collection-page collection-" + kind}>
    {!profile ? <CatalogSkeleton /> : profile.isKids ? (
      <BrowseState title="Cinema Junior" action={<Link className="cinema-button is-primary" href="/browse/junior">Open Cinema Junior</Link>}>
        This profile has its own catalog.
      </BrowseState>
    ) : kind === "discover"
      ? <Discover key={profile.id + ":" + genreSlug} profileId={profile.id} genreSlug={genreSlug} />
      : <Spotlight key={profile.id} profileId={profile.id} />}
    <DiscoveryFooter />
  </div>;
}

function Discover({ profileId, genreSlug: pathGenre }: { profileId: string; genreSlug?: string }) {
  const params = useSearchParams();
  const genreSlug = pathGenre || readDiscoveryState(params).genre;
  const requestedGroup = params.get("collection") || "";
  const group = !genreSlug && Object.hasOwn(collectionNames, requestedGroup) ? requestedGroup as Collection : "all";
  const page = readDiscoveryState(params).page;
  const loadGenres = useCallback(() => streamingServices.catalog.listGenres(), []);
  const genres = useResource(loadGenres);
  const genre = genres.data?.find((entry) => entry.slug === genreSlug);
  const chips = [
    { name: "All", href: collectionHref() },
    { name: "Trending", href: collectionHref("trending") },
    { name: "Films", href: collectionHref("films") },
    { name: "Series", href: collectionHref("series") },
    ...(genres.data || []).map((entry) => ({ name: entry.name, href: genreHref(entry.slug) })),
    { name: "New releases", href: collectionHref("new") },
  ];
  const query = readDiscoveryState(new URLSearchParams());
  const currentChip = genreSlug ? genreHref(genreSlug) : collectionHref(group === "all" ? "" : group);

  return <>
    <DiscoveryHeader eyebrow="EXPLORE FLURZI CINEMA" title={genre?.name || "Discover"}>
      Explore films, series and more.
    </DiscoveryHeader>
    <CatalogSearch state={query} genres={genres.data || []} loading={genres.loading} path="/browse/search" />
    <nav className="collection-chips" aria-label="Discover collections">
      {chips.map((chip) => <Link key={chip.href} href={chip.href} aria-current={currentChip === chip.href ? "page" : undefined}>{chip.name}</Link>)}
    </nav>
    {genres.error && <DiscoveryNotice action={genres.retry}>Genres could not load.</DiscoveryNotice>}
    {genreSlug && genres.loading ? <CatalogSkeleton /> : genreSlug && !genre ? (
      <BrowseState title={genres.error ? "Genre unavailable" : "Genre not found"} action={<Link className="cinema-button" href={discoverPath}>Explore Discover</Link>}>
        {genres.error ? "Try loading the genres again." : "Choose a genre from the catalog."}
      </BrowseState>
    ) : <DiscoverResults key={[group, genreSlug, page].join(":")} group={group} genre={genre} page={page} profileId={profileId} />}
  </>;
}

function DiscoverResults({ group, genre, page, profileId }: { group: Collection; genre?: Genre; page: number; profileId: string }) {
  const watchlist = useProfileWatchlist(profileId);
  const { auth } = useSession();
  const [info, setInfo] = useState<CatalogTitle | null>(null);
  const load = useCallback(async () => {
    const [entitlement, results] = await Promise.all([
      streamingServices.subscriptions.getEntitlement().catch(() => null),
      group === "trending" && !genre
        ? streamingServices.recommendations.getHomeRails(profileId).then((rails) => {
          const titles = uniqueTitles(rails.filter((rail) => rail.id === "trending").flatMap((rail) => rail.items));
          return { items: titles.slice((page - 1) * 12, page * 12), total: titles.length, page, pageSize: 12 };
        })
        : streamingServices.catalog.listTitles({
          genre: genre?.slug,
          mediaType: group === "films" ? "movie" : group === "series" ? "series" : undefined,
          sort: "year-desc",
          year: group === "new" ? new Date().getFullYear() : undefined,
          page,
          pageSize: 12,
        }),
    ]);
    return { results, entitlement: entitlement?.accountId === auth.account?.id ? entitlement : null };
  }, [auth.account?.id, genre, group, page, profileId]);
  const resource = useResource(load);

  if (resource.loading) return <CatalogSkeleton />;
  if (!resource.data || resource.error) return <BrowseState title="The collection could not load" action={<button className="cinema-button" onClick={resource.retry}>Try again</button>}>Your collection selection has been kept.</BrowseState>;

  const { results, entitlement } = resource.data;
  const featured = page === 1 && group !== "trending" ? results.items.find((title) => title.featured) || results.items[0] : undefined;
  const createHref = (next: number) => genre ? genreHref(genre.slug, next) : collectionHref(group === "all" ? "" : group, next);
  const heading = genre?.name || collectionNames[group];

  return <>
    <WatchlistFeedback watchlist={watchlist}/>
    {featured && <article className="collection-feature">
      <Artwork src={featured.artwork.backdropUrl || featured.artwork.posterUrl || ""} alt="" fill sizes="(max-width: 650px) 96vw, 74vw" preload />
      <div className="collection-feature-copy">
        <p className="cinema-eyebrow">FEATURED</p>
        <h2>{featured.title}</h2>
        <MetadataBadges title={featured} />
        <p>{featured.tagline || featured.synopsis}</p>
        <div className="collection-actions">
          {playbackAllowed(featured, entitlement) && !auth.isMock && <Link className="cinema-button is-primary" href={viewingOptionsHref(featured.id)}>Watch now</Link>}
          <Link className="cinema-button" href={titleHref(featured)}>More info</Link>
        </div>
      </div>
    </article>}
    <section className="collection-grid">
      <div className="discovery-results-heading"><h2>{heading}</h2><p role="status">{results.total} {results.total === 1 ? "title" : "titles"}</p></div>
      {results.items.length
        ? <TitleGrid titles={results.items} watchlist={watchlist} onInfo={setInfo} portrait />
        : <BrowseState title={group === "trending" ? "Trending titles unavailable" : "No titles found"} action={<Link className="cinema-button" href={discoverPath}>Clear filters</Link>}>
          {group === "trending" ? "Explore featured titles from the catalog." : "Choose another collection or return to all titles."}
        </BrowseState>}
      <PageNavigation page={page} total={results.total} pageSize={results.pageSize} href={createHref} />
    </section>
    {info && <TitleQuickInfo title={info} entitlement={entitlement} control={watchlist.control(info)} onClose={() => setInfo(null)} isMock={auth.isMock} />}
  </>;
}

function Spotlight({ profileId }: { profileId: string }) {
  const { auth } = useSession();
  const watchlist = useProfileWatchlist(profileId);
  const [position, setPosition] = useState(0);
  const nextControl = useRef<HTMLButtonElement>(null);
  const [share, setShare] = useState<{ id: string; url?: string } | null>(null);
  const load = useCallback(async () => {
    const [catalog, entitlement] = await Promise.all([
      streamingServices.catalog.listTitles({ pageSize: 24 }),
      streamingServices.subscriptions.getEntitlement().catch(() => null),
    ]);
    const available = catalog.items.filter((title) => title.artwork.backdropUrl || title.artwork.posterUrl);
    const titles = [...available.filter((title) => title.featured), ...available.filter((title) => !title.featured)];
    return { titles, entitlement: entitlement?.accountId === auth.account?.id ? entitlement : null };
  }, [auth.account?.id]);
  const resource = useResource(load);
  const { titles = [], entitlement = null } = resource.data || {};
  const selected = Math.min(position, Math.max(0, titles.length - 1));
  const title = titles[selected];
  const next = titles[selected + 1];

  function move(direction: number) {
    const next = Math.min(titles.length - 1, Math.max(0, selected + direction));
    if (next === selected) return;
    setPosition(next);
    setShare(null);
  }

  function handleKeys(event: KeyboardEvent<HTMLElement>) {
    if (event.target instanceof HTMLInputElement || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      move(event.key === "ArrowUp" ? -1 : 1);
    }
  }

  async function shareTitle(title: CatalogTitle) {
    const url = new URL(titleHref(title), window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setShare({ id: title.id });
    } catch {
      setShare({ id: title.id, url });
    }
  }

  const image = title?.artwork.backdropUrl || title?.artwork.posterUrl || "";

  return <>
    <DiscoveryHeader eyebrow="FEATURED TITLES" title="Spotlight">Take a closer look at the films and series in the catalog.</DiscoveryHeader>
    <WatchlistFeedback watchlist={watchlist}/>
    {resource.loading ? <CatalogSkeleton label="Loading Spotlight" /> : resource.error ? (
      <BrowseState title="Spotlight could not load" action={<button className="cinema-button" onClick={resource.retry}>Try again</button>}>Featured artwork is unavailable right now.</BrowseState>
    ) : !title ? (
      <BrowseState title="No titles in Spotlight" action={<Link className="cinema-button" href={discoverPath}>Explore Discover</Link>}>Explore the rest of the catalog.</BrowseState>
    ) : <section className="collection-spotlight-layout" aria-label="Spotlight titles" onKeyDown={handleKeys}>
      <div className="collection-spotlight-visual">
        <div className="collection-spotlight-art" key={title.id}>
          <Artwork src={image} alt={title.title + " artwork"} fill sizes="(max-width: 900px) 94vw, 55vw" />
        </div>
        <div className="collection-spotlight-controls" aria-label="Spotlight navigation">
          <button className="cinema-button" type="button" aria-disabled={selected === 0} onClick={() => move(-1)}>↑ Previous</button>
          <span role="status">{selected + 1} of {titles.length}</span>
          <button className="cinema-button" type="button" ref={nextControl} aria-disabled={selected + 1 === titles.length} onClick={() => move(1)}>Next ↓</button>
        </div>
      </div>
      <aside className="collection-spotlight-copy">
        <p className="cinema-eyebrow">ABOUT THIS TITLE</p>
        <h2>{title.title}</h2>
        <MetadataBadges title={title}/>
        <p>{title.synopsis || title.tagline}</p>
        <p className="collection-note">An approved video preview is unavailable for this title.</p>
        <div className="collection-actions">
          {playbackAllowed(title, entitlement) && !auth.isMock && <Link className="cinema-button is-primary" href={viewingOptionsHref(title.id)}>Watch now</Link>}
          <Link className="cinema-button" href={titleHref(title)}>More info</Link>
          <WatchlistButton title={title} control={watchlist.control(title)} />
          <button className="cinema-button" type="button" onClick={() => void shareTitle(title)}>Share</button>
        </div>
        {share?.id === title.id && (share.url
          ? <label className="collection-share">Title link<input readOnly value={share.url} onFocus={(event) => event.target.select()} /></label>
          : <p className="collection-note" role="status">Title link copied.</p>)}
        {next && <div className="collection-up-next">
          <p className="cinema-eyebrow">UP NEXT</p>
          <button className="collection-next-title" type="button" onClick={() => { move(1); nextControl.current?.focus(); }}>
            <span className="collection-next-art"><Artwork src={next.artwork.backdropUrl || next.artwork.posterUrl || ""} alt="" fill sizes="80px" /></span>
            <span>{next.title}</span><span aria-hidden="true">↓</span>
          </button>
        </div>}
      </aside>
    </section>}
  </>;
}
