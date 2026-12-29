import { getPublicTitles } from "@/lib/catalog/provider";
import { CatalogExplorer } from "@/components/public/CatalogExplorer";
import { Attribution } from "@/components/tmdb/Attribution";

export const metadata = { title: "Explore · Flurzi Cinema" };
export const revalidate = 3600;

export default async function Page() {
  const titles = await getPublicTitles();
  return (
    <>
      <div className="wrap public-section">
        <h1>Explore</h1>
        <p className="public-lead">Search movies and series by title, genre or year.</p>
      </div>
      <CatalogExplorer titles={titles} />
      <div className="wrap"><Attribution /></div>
    </>
  );
}
