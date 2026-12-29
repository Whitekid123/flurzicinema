import { discoveryTitles } from "@/lib/catalog/discovery";
import { getMovieShelves } from "@/lib/tmdb/server";
import type { PublicTitle } from "@/types/public";
import type { CatalogTitle } from "@/types/streaming";

function toViewerTitle(title: PublicTitle, featured: boolean): CatalogTitle {
  const base = {
    id: title.id,
    slug: title.id,
    title: title.title,
    synopsis: title.synopsis,
    genres: title.genres.map(name => {
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      return { id: "g-" + slug, slug, name };
    }),
    featured,
    releaseYear: title.releaseYear || undefined,
    rating: title.rating,
    artwork: {
      posterUrl: title.poster || title.backdrop || undefined,
      backdropUrl: title.backdrop || title.poster || undefined,
    },
    cast: [],
    availability: { status: "metadata-only" as const },
    isLicensedForPlayback: false,
  };
  if (title.format === "Series") return { ...base, mediaType: "series", seasons: [] };
  const minutes = /^(\d+) min$/.exec(title.runtime);
  return { ...base, mediaType: "movie", durationMinutes: minutes ? Number(minutes[1]) : undefined };
}

// Public metadata only. Keep profiles, history, entitlements and credentials out of this response.
export async function GET() {
  const [records, movies] = await Promise.all([discoveryTitles(), getMovieShelves()]);
  const trending = movies?.trending.map(movie => "tmdb-movie-" + movie.id) ?? [];
  const ranks = new Map(trending.slice(0, 5).map((id, rank) => [id, rank]));
  const titles = records.map(record => toViewerTitle(record, ranks.has(record.id)));
  // Move only the weekly leaders ahead of the mixed feed. Preserve the original
  // order of the other releases so series still appear on the first page.
  titles.sort((a, b) => (ranks.get(a.id) ?? ranks.size) - (ranks.get(b.id) ?? ranks.size));
  return Response.json({ titles, trending }, {
    headers: { "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=3600" },
  });
}
