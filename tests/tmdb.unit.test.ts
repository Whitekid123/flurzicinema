import { afterEach, expect, test, vi } from "vitest";
import snapshot from "@/lib/tmdb-snapshot.json";

vi.mock("server-only", () => ({}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});

test("bundled films remain available without credentials", async () => {
  vi.stubEnv("TMDB_READ_ACCESS_TOKEN", "");
  const request = vi.fn();
  vi.stubGlobal("fetch", request);
  const { getMovieCatalogue } = await import("@/lib/tmdb");
  expect(await getMovieCatalogue()).toEqual(snapshot);
  expect(request).not.toHaveBeenCalled();
});

test("refreshes deduplicate requests, reject foreign art and preserve unavailable movies", async () => {
  vi.stubEnv("TMDB_READ_ACCESS_TOKEN", "private-test-value");
  const [first, second] = snapshot.titles;
  const request = vi.fn(async (url: string) => {
    if (url.includes("/" + first.id + "?")) return Response.json({
      ...first, adult: false, poster_path: "https://example.com/image.jpg",
      backdrop_path: "/valid.jpg", vote_average: 6.22,
    });
    if (url.includes("/" + second.id + "?")) return Response.json({
      ...second, adult: true, overview: "excluded",
    });
    throw new Error("offline");
  });
  vi.stubGlobal("fetch", request);
  const { getMovieCatalogue } = await import("@/lib/tmdb");
  const [result, cached] = await Promise.all([getMovieCatalogue(), getMovieCatalogue()]);
  expect(result).toEqual(cached);
  expect(request).toHaveBeenCalledTimes(snapshot.titles.length);
  expect(result.titles[0]).toMatchObject({
    rating: 6.2, poster: first.poster, backdrop: "https://image.tmdb.org/t/p/w1280/valid.jpg",
  });
  expect(result.titles.slice(1)).toEqual(snapshot.titles.slice(1));
  expect(JSON.stringify(result)).not.toContain("private-test-value");
});
