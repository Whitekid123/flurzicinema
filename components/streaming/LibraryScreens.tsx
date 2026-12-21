"use client";
import Link from "next/link";
import {useSearchParams} from "next/navigation";
import {useCallback,useMemo,useState} from "react";
import type {CatalogTitle} from "@/types/streaming";
import {streamingServices} from "@/lib/api/client";
import {createTitleResolver,readDiscoveryState,resolveTitleRecords} from "@/lib/catalog-discovery";
import {episodeLabel,progressDisplay,titleHref} from "@/lib/browse-home";
import {useSession} from "@/lib/state/SessionContext";
import {Artwork} from "@/components/ui/Artwork";
import {BrowseState,ContinueWatchingCard} from "./ContentUI";
import {TitleQuickInfo} from "./FeaturedHero";
import {CatalogSkeleton,DiscoveryFooter,DiscoveryHeader,DiscoveryNotice,PageNavigation,TitleGrid,useProfileWatchlist,useResource} from "./DiscoveryUI";
import "./collection-handover.css";

const libraryTabs = [
 { key: "watchlist", label: "Watchlist" },
 { key: "continue", label: "Continue watching" },
 { key: "favourites", label: "Favourites" },
 { key: "history", label: "History" },
] as const;
type LibraryTab = typeof libraryTabs[number]["key"];

function libraryHref(tab: LibraryTab, page = 1) {
 const params = new URLSearchParams();
 if (tab !== "watchlist") params.set("tab", tab);
 if (page > 1) params.set("page", String(page));
 return "/browse/my-cinema" + (params.size ? "?" + params.toString() : "");
}

export function LibraryScreen({ history = false, unified = false }: { history?: boolean; unified?: boolean }) {
 const { profile } = useSession();
 return profile ? <ProfileLibrary key={profile.id} profileId={profile.id} history={history} unified={unified} /> : <CatalogSkeleton />;
}

function ProfileLibrary({ profileId, history, unified }: { profileId: string; history: boolean; unified: boolean }) {
 const { profile, auth } = useSession();
 const params = useSearchParams();
 const page = readDiscoveryState(params).page;
 const requestedTab = params.get("tab");
 const tab = unified ? libraryTabs.find((entry) => entry.key === requestedTab)?.key || "watchlist" : history ? "history" : "watchlist";
 const watchlist = useProfileWatchlist(profileId);
 const resolver = useMemo(() => createTitleResolver(streamingServices.catalog), []);
 const [info, setInfo] = useState<CatalogTitle | null>(null);
 const pageHref = (next: number) => unified ? libraryHref(tab, next) : (history ? "/browse/history" : "/browse/my-list") + (next > 1 ? "?page=" + next : "");
 if (profile?.isKids && unified) return <div className="discovery-page">
  <BrowseState title="Cinema Junior" action={<Link className="cinema-button is-primary" href="/browse/junior">Open Cinema Junior</Link>}>This profile has its own catalog.</BrowseState>
  <DiscoveryFooter />
 </div>;
 return <div className={"discovery-page discovery-library" + (unified ? " collection-grid" : "")}>
  <DiscoveryHeader eyebrow={profile?.name || ""} title={unified ? "My Cinema" : history ? "Viewing history." : "My List."}
   aside={!unified && <Link className="discovery-header-link" href={libraryHref(tab)}>Open My Cinema ↗</Link>}>
   {unified ? "Your watchlist, progress and viewing history." : history ? "Revisit the movies and episodes recorded for this profile." : "Movies and series you want to come back to."}
  </DiscoveryHeader>
  <nav className="discovery-library-tabs" aria-label="My Cinema sections">
   {libraryTabs.map((entry) => <Link key={entry.key} href={libraryHref(entry.key)} aria-current={tab === entry.key ? "page" : undefined}>{entry.label}</Link>)}
  </nav>
  {tab === "watchlist" && <>
   {watchlist.notice && <div className="discovery-feedback library-undo"><span role="status">{watchlist.notice}</span>
    {watchlist.undo && <button className="cinema-button" type="button" disabled={watchlist.pending.includes(watchlist.undo.id) || Boolean(watchlist.error)} onClick={() => void watchlist.undoRemove()}>Undo</button>}
   </div>}
   {watchlist.loading ? <CatalogSkeleton label="Loading My List" /> : watchlist.error || !watchlist.items ? (
    <BrowseState title="My List could not load." action={<button className="cinema-button" onClick={watchlist.retry}>Try again</button>}>Your saved titles are unavailable right now. Please try again.</BrowseState>
   ) : watchlist.items.length === 0 ? (
    <BrowseState title="Your watchlist is empty" action={<Link className="cinema-button is-primary" href={profile?.isKids ? "/browse/junior" : "/browse/discover"}>Explore Discover</Link>}>
     Save a film or series to watch later. Your picks are saved to this profile{auth.isMock ? " for this session" : ""}.
    </BrowseState>
   ) : <SavedEntries key={page} page={page} pageHref={pageHref} unified={unified} watchlist={watchlist} resolver={resolver} onInfo={setInfo} />}
  </>}
  {tab === "continue" && <ContinueEntries profileId={profileId} onInfo={setInfo} />}
  {tab === "favourites" && <BrowseState title="Favourites unavailable" action={<Link className="cinema-button" href={libraryHref("watchlist")}>Open Watchlist</Link>}>Your watchlist is available to save titles for later.</BrowseState>}
  {tab === "history" && <HistoryEntries key={page} page={page} pageHref={pageHref} profileId={profileId} onInfo={setInfo} />}
  <DiscoveryFooter />
  {info && <TitleQuickInfo title={info} entitlement={null} control={watchlist.control(info)} onClose={() => setInfo(null)} isMock={auth.isMock} />}
 </div>;
}

function ContinueEntries({ profileId, onInfo }: { profileId: string; onInfo: (title: CatalogTitle) => void }) {
 const { auth } = useSession();
 const load = useCallback(async () => {
  const [progress, entitlement] = await Promise.all([
   streamingServices.catalog.getContinueWatching(profileId),
   streamingServices.subscriptions.getEntitlement().catch(() => null),
  ]);
  const items = progress.filter((item) => item.profileId === profileId && !item.completed && item.positionSeconds > 0);
  const titles = await resolveTitleRecords(items.map((item) => item.titleId), streamingServices.catalog);
  return { items, titles, entitlement: !auth.isMock && entitlement?.accountId === auth.account?.id ? entitlement : null };
 }, [auth.account?.id, auth.isMock, profileId]);
 const resource = useResource(load);
 if (resource.loading) return <CatalogSkeleton label="Loading viewing progress" />;
 if (resource.error || !resource.data) return <BrowseState title="Viewing progress could not load" action={<button className="cinema-button" onClick={resource.retry}>Try again</button>}>Please try again in a moment.</BrowseState>;
 const { items, titles, entitlement } = resource.data;
 if (!items.length) return <BrowseState title="Nothing to resume yet" action={<Link className="cinema-button is-primary" href="/browse/discover">Explore Discover</Link>}>In-progress films and episodes will appear here.</BrowseState>;
 return <section aria-label="Continue watching">
  <div className="discovery-results-heading"><h2>Continue watching</h2></div>
  {titles.some((item) => !item.title) && <DiscoveryNotice action={resource.retry}>Some titles in your viewing progress are unavailable.</DiscoveryNotice>}
  <ul className="discovery-grid">{items.map((item) => {
   const title = titles.find((entry) => entry.id === item.titleId)?.title;
   return title && <li key={item.id}><ContinueWatchingCard title={title} progress={item} entitlement={entitlement} onInfo={onInfo} /></li>;
  })}</ul>
 </section>;
}
function SavedEntries({page,pageHref,unified,watchlist,onInfo,resolver}:{page:number;pageHref:(page:number)=>string;unified:boolean;watchlist:ReturnType<typeof useProfileWatchlist>;onInfo:(t:CatalogTitle)=>void;resolver:ReturnType<typeof createTitleResolver>}){
 const items=[...(watchlist.items||[])].sort((a,b)=>b.addedAt.localeCompare(a.addedAt));
 const ids=JSON.stringify(items.slice((page-1)*24,page*24).map(i=>i.titleId));
 const load=useCallback(()=>resolver.resolve(JSON.parse(ids) as string[]),[ids,resolver]);
 const resource=useResource(load);
 if(resource.loading)return <CatalogSkeleton label="Loading saved title information"/>;
 if(resource.error||!resource.data)return <BrowseState title="Title information could not load." action={<button className="cinema-button" onClick={resource.retry}>Try again</button>}>Your saved titles have been kept.</BrowseState>;
 const current=resource.data.filter(item=>(JSON.parse(ids) as string[]).includes(item.id));
 const titles=current.flatMap(item=>item.title?[item.title]:[]);
 const missing=current.filter(item=>!item.title);
 return <section aria-label="Saved content"><div className="discovery-results-heading"><h2>Saved for later</h2><p>{items.length} saved {items.length===1?"title":"titles"}</p></div>{missing.some(i=>i.failed)&&<DiscoveryNotice action={resource.retry}>Some title information could not load. Your list has been kept.</DiscoveryNotice>}
 {unified&&titles.length>0&&<TitleGrid titles={titles} watchlist={watchlist} onInfo={onInfo} portrait/>}
 {!unified&&titles.filter(t=>t.mediaType==="movie").length>0&&<div className="discovery-library-group"><h3>Movies</h3><TitleGrid titles={titles.filter(t=>t.mediaType==="movie")} watchlist={watchlist} onInfo={onInfo} portrait/></div>}
 {!unified&&titles.filter(t=>t.mediaType==="series").length>0&&<div className="discovery-library-group"><h3>Series</h3><TitleGrid titles={titles.filter(t=>t.mediaType==="series")} watchlist={watchlist} onInfo={onInfo}/></div>}
 {missing.map(item=><article className="discovery-missing" key={item.id}><div><h3>{item.failed?"Title information unavailable":"Title no longer in the catalog"}</h3><p>This saved entry is still in your list. You can remove it or try again later.</p></div><button className="cinema-button" type="button" disabled={watchlist.pending.includes(item.id)} onClick={()=>void watchlist.remove(item.id)}>{watchlist.pending.includes(item.id)?"Removing…":"Remove from My List"}</button></article>)}
 {!resource.data.length&&<BrowseState title="No titles on this page." action={<Link className="cinema-button" href={pageHref(1)}>Return to My List</Link>}>Your saved titles may be on another page.</BrowseState>}
 <PageNavigation page={page} pageSize={24} total={items.length} href={pageHref}/></section>;
}
function HistoryEntries({profileId,page,pageHref,onInfo}:{profileId:string;page:number;pageHref:(page:number)=>string;onInfo:(t:CatalogTitle)=>void}){
 const load=useCallback(async()=>{
  const result=await streamingServices.catalog.getViewingHistory(profileId,{page,pageSize:24});
  const items=result.items.filter(p=>p.profileId===profileId);
  const titles=await resolveTitleRecords(items.map(p=>p.titleId),streamingServices.catalog);
  return {page:result,items,titles};
 },[profileId,page]);
 const resource=useResource(load);
 if(resource.loading)return <CatalogSkeleton label="Loading viewing history"/>;
 if(resource.error||!resource.data)return <BrowseState title="History could not load." action={<button className="cinema-button" onClick={resource.retry}>Try again</button>}>Your viewing history is unavailable right now. Please try again.</BrowseState>;
 const {items,titles,page:result}=resource.data;
 return <section aria-label="Viewing history">{!items.length?<BrowseState title={page>1?"No history on this page.":"Nothing watched yet."} action={<Link className="cinema-button is-primary" href={page>1?pageHref(1):"/browse"}>{page>1?"Return to History":"Explore your cinema ↗"}</Link>}>Your viewing history will appear here.</BrowseState>:<><div className="discovery-results-heading"><h2>Previously watched</h2><p>{result.total} recorded {result.total===1?"entry":"entries"}</p></div>{titles.some(t=>t.failed)&&<DiscoveryNotice action={resource.retry}>Some title information could not load.</DiscoveryNotice>}<ol className="discovery-history-list">{items.map(progress=>{
 const title=titles.find(t=>t.id===progress.titleId)?.title;const display=progressDisplay(progress);const date=Date.parse(progress.lastWatchedAt);
 return <li key={progress.id}>{title?<><Link className="discovery-history-art" href={titleHref(title)}><Artwork src={title.artwork.backdropUrl||title.artwork.posterUrl||""} alt={title.title} fill sizes="(max-width:600px) 36vw, 220px"/></Link><div><Link href={titleHref(title)}><h3>{title.title}</h3></Link><p>{episodeLabel(title,progress)|| (title.mediaType==="movie"?"Movie":"Series")}</p><progress value={display.percent} max="100" aria-label={title.title+" recorded viewing progress"}/><p>{progress.completed?"Completed":display.remaining!==null?display.remaining+" min remaining":"In progress"}{Number.isFinite(date)?" · "+new Date(date).toLocaleDateString(undefined,{year:"numeric",month:"short",day:"numeric"}):""}</p></div><button className="cinema-button" onClick={()=>onInfo(title)}>Information</button></>:<div><h3>Watched title unavailable</h3><p>This viewing record remains in your history. Its title information is unavailable.</p></div>}</li>;
 })}</ol></>}
 <PageNavigation page={page} pageSize={result.pageSize} total={result.total} href={pageHref}/></section>;
}
