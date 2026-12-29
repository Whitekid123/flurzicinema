"use client";

import Image from "next/image";
import Link from "next/link";
import {usePathname, useRouter} from "next/navigation";
import {type FormEvent, useEffect, useRef, useState} from "react";
import {useSession} from "@/lib/state/SessionContext";
import {ProfileAvatar} from "./EntryUI";

const home = {label: "Home", href: "/browse", icon: "home"};
const discover = {label: "Discover", href: "/browse/discover", icon: "discover"};
const spotlight = {label: "Spotlight", href: "/browse/spotlight", icon: "spotlight"};
const coins = {label: "My Coins", href: "/coins", icon: "coins"};
const rewards = {label: "Watch & Earn", href: "/rewards/ads", icon: "rewards"};
const premium = {label: "Go Premium", href: "/premium", icon: "premium"};
const notifications = {label: "Notifications", href: "/account/notifications", icon: "notifications"};
const juniorHref = "/browse/junior";
const myCinema = {label: "My Cinema", href: "/browse/my-cinema", icon: "library"};
const rooms = {label: "Cinema Rooms", href: "/browse/rooms", icon: "rooms"};
const storyMatch = {label: "StoryMatch", href: "/browse/storymatch", icon: "match"};
const desktopLinks = [
  home, discover, spotlight,
  {label: "Movies", href: "/browse/movies", icon: "movie"},
  {label: "Series", href: "/browse/series", icon: "series"},
  myCinema, coins, rewards, premium,
  {label: "Cinema Junior", href: juniorHref, icon: "junior"},
  rooms, storyMatch,
  {label: "Settings", href: "/account", icon: "settings"},
  {label: "Help", href: "/help", icon: "help"},
];
const mobileLinks = [home, discover, spotlight, myCinema, coins];

const iconPaths: Record<string, string> = {
  home: "M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10",
  discover: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM8 16l2-6 6-2-2 6-6 2Z",
  library: "M4 5h16v14H4zM10 8l6 4-6 4z",
  movie: "M4 4h16v16H4zM8 4v16m8-16v16M4 9h4m8 0h4M4 15h4m8 0h4",
  series: "M6 8h12v10H6zM3 12v9h12m-3-16h9v10",
  rooms: "M3 5h18v12H3zM8 21h8m-4-4v4M9 9h6",
  match: "M12 2v20M2 12h20M5 5l14 14M5 19 19 5",
  settings: "M5 4v16m7-16v16m7-16v16M2 9h6m1 6h6m1-6h6",
  help: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM10 9a2 2 0 1 1 3 2l-1 1v2m0 2v1",
  search: "M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm5 12 6 6",
  menu: "M4 6h16M4 12h16M4 18h16",
  spotlight: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM10 8l6 4-6 4z",
  coins: "M3 5h18v14H3zM14 9a4 4 0 1 0 0 6",
  rewards: "M4 10h16v11H4zM3 6h18v4H3zM12 6v15M12 6C7 6 6 5 6 3c2 0 4 1 6 3 2-2 4-3 6-3 0 2-1 3-6 3Z",
  premium: "m3 7 5 4 4-6 4 6 5-4-2 12H5z",
  junior: "M12 3 21 8v5c0 4-5 7-9 9-4-2-9-5-9-9V8zM9 13l2 2 4-5",
  notifications: "M18 8a6 6 0 0 0-12 0v5l-2 3h16l-2-3V8Zm-8 11a2 2 0 0 0 4 0",

};

function NavIcon({name}: {name: string}) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={iconPaths[name]}/></svg>;
}

function ViewerLinks({links, pathname}: {links: typeof desktopLinks; pathname: string}) {
  return links.map(({label, href, icon}) => {
    const legacyLibrary = pathname === "/browse/my-list" || pathname === "/browse/history";
    const catalogDetail = pathname.startsWith("/browse/title/") || pathname === "/browse/search";
    const mobileCatalog = links === mobileLinks && ["/browse/movies", "/browse/series"].includes(pathname);
    const current = pathname === href || (href !== "/browse" && pathname.startsWith(href + "/"))
      || (href === discover.href && (catalogDetail || mobileCatalog))
      || (href === myCinema.href && legacyLibrary);
    return (
      <Link key={href} href={href} title={label} aria-label={label} aria-current={current ? "page" : undefined}>
        <NavIcon name={icon}/><span>{label}</span>
      </Link>
    );
  });
}

export function StreamingShell({children}: {children: React.ReactNode}) {
  const pathname = usePathname();
  const {auth, profile, signOut} = useSession();
  const router = useRouter();
  const drawer = useRef<HTMLDetailsElement>(null);
  const childNeedsJunior = !!profile?.isKids && pathname !== juniorHref;

  useEffect(() => {
    if (childNeedsJunior) router.replace(juniorHref);
  }, [childNeedsJunior, router]);

  useEffect(() => {
    const closeOutside = (event: Event) => {
      if (drawer.current?.open && !drawer.current.contains(event.target as Node)) drawer.current.open = false;
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, []);

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = String(new FormData(event.currentTarget).get("q") ?? "").trim();
    router.push(query ? "/browse/search?" + new URLSearchParams({q: query}) : discover.href);
  }

  if (childNeedsJunior) {
    return <main id="main" className="entry-app cinema-web-junior-loading"><p role="status">Opening Cinema Junior…</p></main>;
  }
  if (pathname === juniorHref) return <>{children}</>;

  return (
    <div className="entry-app viewer-streaming cinema-app cinema-web" data-reduced-motion={profile?.preferences.reducedMotion || undefined}>
      <a className="entry-skip" href="#main">Skip to content</a>
      <aside className="cinema-web-sidebar">
        <Link href="/browse" className="cinema-web-lockup" aria-label="Flurzi Cinema home">
          <Image src="/brand/flurzi-cinema-official.jpg" alt="" width={124} height={124} loading="eager" unoptimized/>
        </Link>
        <nav aria-label="Streaming navigation" className="cinema-web-links">
          <ViewerLinks links={desktopLinks} pathname={pathname}/>
        </nav>
      </aside>
      <header className="cinema-web-header">
        <details ref={drawer} key={"drawer-" + pathname} className="cinema-web-drawer" onKeyDown={event => {
          if (event.key !== "Escape" || !event.currentTarget.open) return;
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }}>
          <summary aria-label="Streaming menu"><NavIcon name="menu"/></summary>
          <nav aria-label="Streaming navigation" className="cinema-web-links" onClick={event => {
            if ((event.target as Element).closest("a") && drawer.current) drawer.current.open = false;
          }}>
            <ViewerLinks links={desktopLinks} pathname={pathname}/>
          </nav>
        </details>
        <Link href="/browse" className="cinema-web-mobile-brand" aria-label="Flurzi Cinema home">
          <Image src="/brand/flurzi-f-symbol.webp" alt="" width={42} height={46} loading="eager" unoptimized/>
          <span>Flurzi Cinema</span>
        </Link>
        <form className="cinema-web-search" onSubmit={search} role="search" aria-label="Quick catalog search">
          <input name="q" type="search" aria-label="Search movies, series and more" placeholder="Search movies, series and more"/>
          <button type="submit" aria-label="Search"><NavIcon name="search"/></button>
        </form>
        <div className="cinema-web-header-tools">
          <Link className="cinema-web-header-action cinema-web-wallet" href={coins.href} aria-label={coins.label}><NavIcon name={coins.icon}/><span>{coins.label}</span></Link>
          <Link className="cinema-web-header-action" href={notifications.href} aria-label={notifications.label}><NavIcon name={notifications.icon}/></Link>
        </div>
        <ProfileMenu key={"profile-" + pathname} name={profile?.name || "Choose profile"} avatarKey={profile?.avatarKey} isKids={profile?.isKids} onLogout={async () => {await signOut(); router.replace("/login");}}/>
      </header>
      <main id="main" tabIndex={-1}>
        {auth.isMock && <p className="cinema-preview"><span aria-hidden="true">○</span> Development preview · Fictional catalog. No streaming access. Changes reset on refresh.</p>}
        {children}
      </main>
      <nav className="cinema-web-bottom" aria-label="Mobile streaming navigation">
        <ViewerLinks links={mobileLinks} pathname={pathname}/>
      </nav>
    </div>
  );
}

export function ProfileMenu({name,avatarKey,isKids,onLogout}:{name:string;avatarKey?:string;isKids?:boolean;onLogout:()=>Promise<void>}){
 const [open,setOpen]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("");const ref=useRef<HTMLDivElement>(null);const button=useRef<HTMLButtonElement>(null);
 useEffect(()=>{if(!open)return;const close=(event:PointerEvent)=>{if(!ref.current?.contains(event.target as Node))setOpen(false);};document.addEventListener("pointerdown",close);return()=>document.removeEventListener("pointerdown",close);},[open]);
 return <div className="cinema-profile" ref={ref} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setOpen(false);}} onKeyDown={event=>{if(event.key==="Escape"){setOpen(false);button.current?.focus();}}}><button className="cinema-profile-trigger" aria-label={name+" profile menu"} ref={button} type="button" aria-expanded={open} aria-controls="viewer-menu" onClick={()=>setOpen(!open)}><ProfileAvatar avatarKey={avatarKey}/><span>{name}</span><span aria-hidden="true">⌄</span></button>{open&&<div className="cinema-profile-menu" id="viewer-menu"><p>Watching as <strong>{name}</strong>{isKids&&<span>Kids profile</span>}</p><Link href="/profiles">Switch profile <span aria-hidden="true">↗</span></Link><Link href="/profiles/manage">Manage profiles</Link><Link href="/account">Account settings</Link><Link href="/account/parental">Parental controls</Link><Link href="/browse/junior">Cinema Junior</Link><Link href="/premium">Go Premium</Link><Link href="/rewards/ads">Watch &amp; Earn</Link><Link href="/browse/rooms">Cinema Rooms</Link><Link href="/browse/storymatch">StoryMatch</Link><Link href="/browse/history">Viewing history</Link><button type="button" disabled={busy} onClick={async()=>{setBusy(true);setError("");try{await onLogout();}catch{setError("Could not sign out. Try again.");setBusy(false);}}}>{busy?"Signing out…":"Sign out"}</button>{error&&<p role="alert">{error}</p>}</div>}</div>;
}
