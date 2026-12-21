"use client";
import Link from "next/link";
import { useCallback } from "react";
import { Artwork } from "@/components/ui/Artwork";
import { BrandWordmark } from "@/components/ui/BrandWordmark";
import { mockMode, streamingServices } from "@/lib/api/client";
import { playbackAllowed } from "@/lib/browse-home";
import { availabilityCopy } from "@/lib/catalog-discovery";
import { episodeContext, watchHref } from "@/lib/playback";
import { useSession } from "@/lib/state/SessionContext";
import { viewingOptionsHref, type ViewingPreview } from "@/lib/viewing-options";
import { useResource } from "./DiscoveryUI";
import "./viewing-options.css";

type Props = { id: string; episodeId?: string; scenario?: ViewingPreview };
const coins = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 });

export function ViewingOptions(props: Props) {
  const { auth, profile } = useSession();
  if (!profile) return null;

  const preview = mockMode && auth.isMock ? props.scenario : undefined;
  return <ProfileOptions key={[profile.id, props.id, props.episodeId].join("|")} id={props.id} episodeId={props.episodeId} preview={preview} />;
}

function ProfileOptions({ id, episodeId, preview }: Omit<Props, "scenario"> & { preview?: ViewingPreview }) {
  const { auth, profile } = useSession();
  const load = useCallback(async () => {
    const [title, entitlement] = await Promise.all([
      streamingServices.catalog.getTitle(id),
      streamingServices.subscriptions.getEntitlement().catch(() => null),
    ]);
    if (!title) return null;

    let context = null;
    let invalidSelection = false;
    try {
      context = episodeContext(title, episodeId);
    } catch {
      invalidSelection = true;
    }
    return { title, entitlement, context, invalidSelection };
  }, [id, episodeId]);

  const resource = useResource(load);
  const title = resource.data?.title;
  const context = resource.data?.context;
  const details = "/browse/title/" + encodeURIComponent(title?.id ?? id) + (context ? "?season=" + encodeURIComponent(context.season.id) + "#title-episodes" : "");
  const artwork = context?.episode.artwork ?? title?.artwork;
  const backdrop = artwork?.backdropUrl ?? artwork?.posterUrl ?? title?.artwork.backdropUrl ?? title?.artwork.posterUrl;
  const titleId = title?.id ?? id;

  return (
    <main className="viewing-options" data-reduced-motion={profile?.preferences.reducedMotion ? "true" : undefined}>
      {backdrop && <div className="viewing-background"><Artwork src={backdrop} alt="" fill sizes="100vw" /></div>}
      <header className="viewing-header">
        <Link href={details} aria-label="Back to title details">← <span>Back to title</span></Link>
        <Link href="/browse" aria-label="Flurzi Cinema home"><BrandWordmark /></Link>
        <Link href="/help">Help</Link>
      </header>
      <div className="viewing-body">
        <section className="viewing-panel" aria-labelledby="viewing-options-title">
          <div className="viewing-panel-heading">
            <div>
              <h1 id="viewing-options-title">{preview === "ad-preview" ? "Ad break preview" : "Choose how to watch"}</h1>
              {title && <p className="viewing-title">{title.title}{context && " · S" + context.season.number + " E" + context.episode.episodeNumber + " · " + context.episode.title}</p>}
            </div>
            <Link className="viewing-close" href={details} aria-label="Close viewing options">×</Link>
          </div>
          {resource.loading ? <p role="status">Checking viewing access…</p> : resource.error ?
            <div className="viewing-message" role="alert"><p>Viewing options couldn’t load.</p><button type="button" onClick={resource.retry}>Try again</button></div> :
            !resource.data || resource.data.invalidSelection ?
              <div className="viewing-message"><p>{title?.mediaType === "series" ? "Choose an episode from the series details to see its viewing options." : "This title isn’t listed for viewing."}</p><Link href={details}>Back to title details</Link></div> :
              preview === "ad-preview" ? <AdPreview /> :
                <ViewingChoices data={resource.data} isMock={auth.isMock} lowCredit={preview === "low-credit"} />}
          {mockMode && auth.isMock && resource.data && !resource.data.invalidSelection &&
            <nav className="viewing-previews" aria-label="Design previews">
              {preview
                ? <Link href={viewingOptionsHref(titleId, episodeId)}>Back to viewing options</Link>
                : <><Link href={viewingOptionsHref(titleId, episodeId, "low-credit")}>Preview low credit</Link><Link href={viewingOptionsHref(titleId, episodeId, "ad-preview")}>Preview an ad break</Link></>}
            </nav>}
          {preview !== "ad-preview" && <Link className="viewing-cancel" href={details}>Cancel</Link>}
        </section>
      </div>
    </main>
  );
}

type ViewingData = {
  title: NonNullable<Awaited<ReturnType<typeof streamingServices.catalog.getTitle>>>;
  entitlement: Awaited<ReturnType<typeof streamingServices.subscriptions.getEntitlement>> | null;
  context: ReturnType<typeof episodeContext>;
};

function ViewingChoices({ data, isMock, lowCredit }: { data: ViewingData; isMock: boolean; lowCredit: boolean }) {
  const { title, entitlement, context } = data;
  const episode = context?.episode;
  const media = episode ?? title;
  const runtime = episode?.runtimeMinutes ?? (title.mediaType === "movie" ? title.durationMinutes : undefined);
  const exampleMinutes = runtime && runtime > 0 ? runtime : 138;
  const canPlay = playbackAllowed(title, entitlement, episode ? { episodeId: episode.id } as NonNullable<Parameters<typeof playbackAllowed>[2]> : undefined);
  const isLicensed = title.isLicensedForPlayback && title.availability.status === "licensed" && media.isLicensedForPlayback && media.availability.status === "licensed";
  const access = availabilityCopy(media.availability, media.isLicensedForPlayback && title.isLicensedForPlayback, isMock);

  return <>
    {runtime ? <p className="viewing-runtime">{runtime} min</p> : null}
    {lowCredit
      ? <div className="viewing-credit viewing-credit-preview"><div><strong>Not enough viewing coins</strong><p>Example balance · 20 coins</p></div><span>Design preview</span></div>
      : <div className="viewing-credit"><strong>{canPlay ? "Streaming access included" : isLicensed && entitlement === null ? "Viewing access couldn’t be confirmed" : access}</strong><span>Coin balance unavailable</span></div>}
    {canPlay && !lowCredit && <Link className="viewing-action viewing-action-gold" href={watchHref(title.id, episode?.id)}>Continue to player</Link>}
    {(isLicensed || lowCredit) && <>
      <p className="viewing-quote-note">{lowCredit ? "Illustrative rates for " + exampleMinutes + " minutes. Preview only." : "Standard and flexible viewing quotes are currently unavailable."}</p>
      <div className="viewing-choices">
        <Choice title="Standard (with ads)" description="Ad breaks at eligible intervals." value={lowCredit ? coins.format(exampleMinutes * 100 / 60) + " coins" : "Quote unavailable"} />
        <Choice title="Enjoy without ads" description="One ad-free viewing session." value={lowCredit ? coins.format(exampleMinutes * 1900 / 60) + " coins" : "Quote unavailable"} />
        <Choice title="Go Premium" description="Ad-free viewing and plan benefits." href="/premium" value="See plans" />
      </div>
    </>}
    {(isLicensed || lowCredit) && <nav aria-label="Viewing credit options" className="viewing-links"><Link href="/coins/store">Get coins</Link><Link href="/rewards/ads">Watch &amp; Earn</Link></nav>}
  </>;
}

function Choice({ title, description, value, href }: { title: string; description: string; value: string; href?: string }) {
  return <div className={"viewing-choice" + (href ? " viewing-choice-premium" : "")}>
    <div><h2>{title}</h2><p>{description}</p></div>
    {href ? <Link className="viewing-action" href={href}>{value}</Link> : <span>{value}</span>}
  </div>;
}

function AdPreview() {
  return <div className="viewing-ad">
    <div className="viewing-ad-canvas">
      <span>Advertisement</span>
      <p>Video advertisement</p>
      <span>Design preview</span>
    </div>
    <div className="viewing-ad-caption">
      <p>Your film will resume after the ad.</p>
      <span>Example · Ad 1 of 1 · 00:05 remaining</span>
    </div>
    <p className="viewing-quote-note">This preview has no video, billing, or viewing activity.</p>
  </div>;
}
