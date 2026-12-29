import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/api/catalogue/viewer/route";
import type { Movie } from "@/lib/tmdb/types";
import type { CatalogTitle } from "@/types/streaming";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/tmdb/server", () => ({
  getMovieShelves: async () => ({ trending: [9, 1, 8, 2, 7, 3].map(id => movie(id)), nowPlaying: [] }),
  getTmdbShelves: async () => ({ trending: [], nowPlaying: [movie(10)] }),
}));
vi.mock("@/lib/tmdb/tv", () => ({
  getSeriesShelves: async () => ({
    trending: [{ ...movie(9), mediaType: "tv", title: "Show Nine", genres: ["Sci-Fi & Fantasy", "Drama"] }],
    nowPlaying: [],
  }),
}));
vi.mock("@/lib/tmdb", () => ({
  getMovieCatalogue: async () => ({ titles: [{ ...movie(11), year: 2001, runtime: 135 }] }),
}));

function movie(id: number): Movie {
  return {
    id, title: "Film " + id, overview: "Releases", releaseDate: "2025-01-01",
    poster: "https://image.tmdb.org/t/p/w500/" + id + ".jpg",
    backdrop: "https://image.tmdb.org/t/p/w1280/" + id + ".jpg",
    rating: 7.4, genres: ["Drama"],
  };
}

describe("signed-in TMDB catalog", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => vi.unstubAllGlobals());

  it("maps film and TV namespaces independently and never infers playback, episodes or maturity ratings", async () => {
    const { titles }: { titles: CatalogTitle[] } = await (await GET()).json();
    expect(titles.slice(0, 5).map(t => t.id)).toEqual([9, 1, 8, 2, 7].map(id => "tmdb-movie-" + id));
    expect(titles.filter(t => t.featured)).toHaveLength(5);
    expect(titles[5]).toMatchObject({ id: "tmdb-tv-9", mediaType: "series", seasons: [], title: "Show Nine" });
    expect(titles[0].artwork).toEqual({ posterUrl: movie(9).poster, backdropUrl: movie(9).backdrop });
    expect(titles.find(t => t.id === "tmdb-movie-11")).toMatchObject({ durationMinutes: 135, releaseYear: 2001 });
    expect(titles.every(t => !t.isLicensedForPlayback && t.availability.status === "metadata-only" && !t.contentRating)).toBe(true);
  });

  it("shares one public fetch for ranking, filters, recommendations, search and detail lookups", async () => {
    const { viewerCatalog, getViewerTrending } = await import("@/lib/api/viewer-catalog");
    const request = vi.fn(() => GET());
    vi.stubGlobal("fetch", request);
    const [home, trending, genres] = await Promise.all([
      viewerCatalog.listTitles({ pageSize: 24 }), getViewerTrending(), viewerCatalog.listGenres(),
    ]);
    expect(home.items[0].id).toBe("tmdb-movie-9");
    expect(home.items.some(t => t.mediaType === "series")).toBe(true);
    expect(trending.map(t => t.id)).toEqual([9, 1, 8, 2, 7, 3].map(id => "tmdb-movie-" + id));
    expect(genres.map(g => g.slug)).toEqual(["drama", "sci-fi-fantasy"]);
    expect((await viewerCatalog.listTitles({ mediaType: "movie", page: 2, pageSize: 2 })).items[0].id).toBe("tmdb-movie-8");
    expect((await viewerCatalog.search("nine", { genre: "sci-fi-fantasy" })).items[0].id).toBe("tmdb-tv-9");
    expect((await viewerCatalog.getTitle("tmdb-tv-9"))?.mediaType).toBe("series");
    expect(await viewerCatalog.getTitle("unknown")).toBeNull();
    expect((await viewerCatalog.listRecommendations("tmdb-tv-9")).map(t => t.id)).not.toContain("tmdb-tv-9");
    expect((await viewerCatalog.getViewingHistory("viewer")).items).toEqual([]);
    expect(request).toHaveBeenCalledTimes(1);
    expect(request).toHaveBeenCalledWith("/api/catalogue/viewer", expect.objectContaining({ credentials: "omit" }));
  });

  it("retries after an unavailable catalog without falling back to fictional results", async () => {
    const { viewerCatalog } = await import("@/lib/api/viewer-catalog");
    vi.stubGlobal("fetch", vi.fn(() => GET()).mockResolvedValueOnce(new Response(null, { status: 503 })));
    await expect(viewerCatalog.listTitles()).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
    expect((await viewerCatalog.listTitles()).items.length).toBeGreaterThan(0);
  });
});
