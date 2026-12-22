import Link from "next/link";
import { Artwork } from "@/components/ui/Artwork";
import { titleHref } from "@/data/catalog";
import { heroArtwork } from "@/lib/heroArtwork";
import type { PublicTitle } from "@/types/public";
import styles from "./projection-room.module.css";

function Shelf({label,items,href,wide=false}:{label:string;items:PublicTitle[];href?:string;wide?:boolean}) {
  if (!items.length) return null;
  return <section aria-label={label} className={styles.shelf}>
    <div className={styles.line}><h2>{label}</h2>{href && <Link href={href+"#catalog"}>See all</Link>}</div>
    <ul className={styles.cards} data-wide={wide}>
      {items.slice(0,20).map(item => <li key={item.id}>
        <Link href={titleHref(item)} className={styles.tile}>
          <Artwork src={(wide ? (item.contentSource === "fictional-demo" ? heroArtwork(item).at(-1) : item.backdrop || item.poster) : item.poster) || item.backdrop} alt="" fill sizes={wide ? "(max-width:650px) 72vw, 32vw" : "(max-width:650px) 42vw, 20vw"} />
          <span><strong>{item.title}</strong><small>{[item.format,item.releaseYear || "", item.genres[0]].filter(Boolean).join(" · ")}</small></span>
        </Link>
      </li>)}
    </ul>
  </section>;
}

export function MovieRows({titles,saved,separateFormats=false}:{titles:PublicTitle[];saved:string[];separateFormats?:boolean}) {
  const genres = [...new Set(titles.flatMap(t=>t.genres))].sort();
  const latest = [...titles].sort((a,b)=>b.addedAt.localeCompare(a.addedAt));
  const collections = genres.map(genre=>({genre,items:titles.filter(t=>t.genres.includes(genre))}))
    .filter(group=>group.items.length>=3).sort((a,b)=>b.items.length-a.items.length);
  return <div className={styles.rows}>
    <div className={styles.browse}>
      <nav aria-label="Browse by genre">
        <Link href="/explore#catalog">All titles</Link>
        {genres.map(genre=><Link key={genre} href={"/explore?genre="+encodeURIComponent(genre)+"#catalog"}>{genre}</Link>)}
      </nav>
      <form role="search" action="/explore" className={styles.search}>
        <label className="sr-only" htmlFor="projection-search">Find a film or series</label>
        <input id="projection-search" name="q" type="search" placeholder="Search titles" />
        <button type="submit">Search</button>
      </form>
    </div>
    {latest[0]?.addedAt
      ? <Shelf label="Recently added" items={latest} href="/explore?sort=added" />
      : <Shelf label="Movies and series" items={titles} href="/explore" />}
    <Shelf label="My watchlist" href="/explore?saved=1" items={titles.filter(t=>saved.includes(t.id))} wide />
    {separateFormats ? <>
      <Shelf label="Movies" href="/movies" items={titles.filter(title => title.format === "Film")} wide />
      <Shelf label="Series" href="/series" items={titles.filter(title => title.format === "Series")} wide />
    </> : collections.slice(0,5).map(({genre,items})=><Shelf key={genre} label={genre} items={items} href={"/explore?genre="+encodeURIComponent(genre)} wide />)}
  </div>;
}
