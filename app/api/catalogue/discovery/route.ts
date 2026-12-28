import { getAndroidDiscovery } from "@/lib/tmdb/server";

export async function GET() {
  const data = await getAndroidDiscovery();
  if (!data) return new Response(null, { status: 503 });
  return Response.json(data, {
    headers: { "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=3600" },
  });
}
