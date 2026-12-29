import Link from "next/link";
import { Attribution } from "@/components/tmdb/Attribution";
import { Artwork } from "@/components/ui/Artwork";
import { getMovieShelves } from "@/lib/tmdb/server";
import { getMovieCatalogue } from "@/lib/tmdb";

export const metadata = { title: "About · Flurzi Cinema" };
export const revalidate = 3600;

export default async function Page() {
  const shelves = await getMovieShelves();
  const title = shelves?.trending.find(item => item.backdrop) ?? (await getMovieCatalogue()).titles[0];
  return (
    <div className="wrap">
      <section className="public-section">
        <h1>About Flurzi Cinema</h1>
        <p className="public-lead">Discover films in theaters, follow the week’s trending series and save a shortlist for your next movie night.</p>
      </section>
      {title && <div className="public-about-art"><Artwork src={title.backdrop} alt={title.title} fill sizes="90vw" /></div>}
      <section className="public-section public-prose">
        <h2>How the charts work</h2>
        <p>We show TMDB’s weekly rankings alongside films in theaters and series currently on the air. Ratings come from TMDB viewers and use a ten-point scale.</p>
        <p>Browse the <Link className="text-link" href="/explore">collection</Link> to find a title and save it in this browser. Listings provide information and artwork. Streaming and downloads are unavailable.</p>
        <h3>Credits</h3>
        <Attribution />
      </section>
    </div>
  );
}
