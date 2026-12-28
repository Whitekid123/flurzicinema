import { getMovieCatalogue } from "@/lib/tmdb";

export async function GET() {
  return Response.json(await getMovieCatalogue(), {
    headers: { "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400" },
  });
}
