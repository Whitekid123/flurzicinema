import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getAndroidDiscovery, getMovieShelves, getTmdbShelves } from "@/lib/tmdb/server";
import { getSeriesShelves } from "@/lib/tmdb/tv";

vi.mock("server-only", () => ({}));

const movie = {
  id: 10,
  adult: false,
  title: "The Test",
  overview: "A story.",
  release_date: "2026-09-28",
  genre_ids: [18, 99],
  poster_path: "/abc123.jpg",
  backdrop_path: "/xyz789.jpg",
  vote_average: 7.35,
  vote_count: 150,
};
const images = {
  secure_base_url: "https://image.tmdb.org/t/p/",
  poster_sizes: ["w500"],
  backdrop_sizes: ["w1280"],
};

function stubFeeds(feeds: Record<string, unknown>) {
  const request = vi.fn<(url: string, options: RequestInit) => Promise<Response>>(async url => {
    const data = feeds[new URL(url).pathname];
    if (data instanceof Error) throw data;
    if (data instanceof Response) return data;
    return data ? Response.json(data) : new Response(null, { status: 503 });
  });
  vi.stubGlobal("fetch", request);
  return request;
}

describe("TMDB discovery", () => {
  it("combines Android pages while preserving independent rankings", async () => {
    const request = stubFeeds({
      "/3/configuration": { images },
      "/3/trending/movie/week": { results: [movie, { ...movie, id: 2 }] },
      "/3/movie/popular": { results: [{ ...movie, id: 2 }, movie] },
      "/3/movie/top_rated": { results: [{ ...movie, adult: true }] },
    });
    const data = await getAndroidDiscovery();
    expect(data?.titles.map(item => item.id)).toEqual([10, 2]);
    expect(data?.titles[0].year).toBe(2026);
    expect(data?.shelves).toEqual({ trending: [10, 2], popular: [2, 10], topRated: [], nowPlaying: [] });
    expect(request.mock.calls.some(([url]) => url.endsWith("popular?language=en-US&page=5"))).toBe(true);
  });
  beforeEach(() => {
    vi.stubEnv("TMDB_READ_ACCESS_TOKEN", "test-token");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("does not contact TMDB without credentials", async () => {
    const request = stubFeeds({});
    vi.stubEnv("TMDB_READ_ACCESS_TOKEN", " ");
    expect(await getMovieShelves()).toBeNull();
    expect(await getSeriesShelves()).toBeNull();
    expect(request).not.toHaveBeenCalled();
  });

  it("uses the series feeds, first air date, TV genres and TV source links", async () => {
    const series = {
      id: 5, adult: false, name: "Test Series", first_air_date: "2023-05-01",
      poster_path: "/poster.jpg", genre_ids: [10765],
    };
    stubFeeds({
      "/3/trending/tv/week": { results: [{ ...series, media_type: "tv" }] },
      "/3/tv/on_the_air": { results: [{ ...series, id: 9 }] },
      "/3/configuration": { images },
      "/3/genre/tv/list": { genres: [{ id: 10765, name: "Sci-Fi & Fantasy" }] },
    });
    const shelves = await getSeriesShelves();
    expect(shelves?.trending).toMatchObject([{
      id: 5, title: "Test Series", mediaType: "tv", releaseDate: "2023-05-01",
      genres: ["Sci-Fi & Fantasy"], poster: "https://image.tmdb.org/t/p/w500/poster.jpg",
    }]);
    expect(shelves?.nowPlaying).toMatchObject([{ id: 9, mediaType: "tv" }]);
  });

  it("keeps available series when one feed fails and excludes adult or mismatched records", async () => {
    const series = { id: 7, adult: false, name: "Test Series" };
    stubFeeds({
      "/3/trending/tv/week": new Error("Timeout"),
      "/3/tv/on_the_air": { results: [
        { ...series, id: 2, adult: true }, { ...series, id: 3, media_type: "movie" }, movie, series,
      ] },
    });
    const shelves = await getSeriesShelves();
    expect(shelves?.trending).toEqual([]);
    expect(shelves?.nowPlaying).toMatchObject([{ id: 7, mediaType: "tv" }]);
  });

  it("keeps upcoming movies separate from those in theaters", async () => {
    stubFeeds({
      "/3/movie/now_playing": { results: [movie] },
      "/3/movie/upcoming": { results: [{ ...movie, id: 4 }] },
    });
    const premieres = await getTmdbShelves("movie", "movie/upcoming");
    expect(premieres?.nowPlaying).toMatchObject([{ id: 4 }]);
  });

  it("keeps credentials in the request header and returns only movie metadata in source order", async () => {
    const request = stubFeeds({
      "/3/trending/movie/week": { results: [movie, { ...movie, id: 1 }] },
      "/3/movie/now_playing": { results: [{ ...movie, id: 3 }] },
      "/3/configuration": { images },
      "/3/genre/movie/list": { genres: [{ id: 18, name: "Drama" }] },
    });
    const shelves = await getMovieShelves();
    expect(request).toHaveBeenCalledTimes(4);
    for (const [url, options] of request.mock.calls) {
      expect(new URL(url).origin).toBe("https://api.themoviedb.org");
      expect(url).not.toContain("test-token");
      expect(options).toMatchObject({
        headers: { Authorization: "Bearer test-token" },
        redirect: "error",
        signal: expect.any(AbortSignal),
        cache: "force-cache",
        next: { revalidate: /configuration|genre/.test(url) ? 86400 : 3600 },
      });
    }
    expect(shelves?.trending.map(item => item.id)).toEqual([10, 1]);
    expect(shelves?.nowPlaying).toEqual([{
      id: 3,
      title: "The Test",
      overview: "A story.",
      releaseDate: "2026-09-28",
      rating: 7.35,
      poster: "https://image.tmdb.org/t/p/w500/abc123.jpg",
      backdrop: "https://image.tmdb.org/t/p/w1280/xyz789.jpg",
      genres: ["Drama"],
    }]);
  });

  it("excludes adult, malformed and duplicate records, and handles unavailable fields", async () => {
    stubFeeds({
      "/3/trending/movie/week": { results: [
        null, { ...movie, video: true }, { ...movie, softcore: true }, { ...movie, adult: true }, { ...movie, adult: undefined },
        { ...movie, id: -1 }, { ...movie, title: " " },
        { ...movie, vote_count: 0, release_date: "2026-02-31", poster_path: "/../file.jpg", backdrop_path: "//other.test/p.jpg" },
        movie,
      ] },
      "/3/configuration": { images },
      "/3/movie/now_playing": new Error("Timeout"),
    });
    const shelves = await getMovieShelves();
    expect(shelves?.nowPlaying).toEqual([]);
    expect(shelves?.trending).toHaveLength(1);
    expect(shelves?.trending[0]).toMatchObject({ id: 10, rating: 0, releaseDate: "", poster: "", backdrop: "", genres: [] });
  });

  it("keeps now playing titles when weekly data fails and image sizes are unavailable", async () => {
    stubFeeds({
      "/3/trending/movie/week": new Response("invalid JSON"),
      "/3/configuration": { images: { ...images, poster_sizes: ["w92"] } },
      "/3/movie/now_playing": { results: [movie] },
    });
    const shelves = await getMovieShelves();
    expect(shelves?.trending).toEqual([]);
    expect(shelves?.nowPlaying[0]).toMatchObject({ id: 10, poster: "" });
  });

  it("ignores untrusted image servers", async () => {
    stubFeeds({
      "/3/configuration": { images: { ...images, secure_base_url: "https://image.tmdb.org.other.test/t/p/" } },
      "/3/movie/now_playing": { results: [movie] },
    });
    expect((await getMovieShelves())?.nowPlaying[0]).toMatchObject({ poster: "", backdrop: "" });
  });

  it("returns null if no shelf can be shown", async () => {
    stubFeeds({
      "/3/trending/movie/week": new Response("Unauthorized", { status: 401 }),
      "/3/movie/now_playing": { results: "invalid" },
    });
    expect(await getMovieShelves()).toBeNull();
  });
});
