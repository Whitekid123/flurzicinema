import { queryCatalog } from "@/lib/catalog-discovery";
import type { CatalogTitle } from "@/types/streaming";
import { ErrorCodes, ServiceError } from "./errors";
import { emptyPage } from "./pagination";
import type { CatalogService } from "./services";

type Catalog = { titles: CatalogTitle[]; trending: string[] };

async function fetchCatalog(): Promise<Catalog> {
  const response = await fetch("/api/catalogue/viewer", { credentials: "omit", signal: AbortSignal.timeout(15000) });
  const data = response.ok ? await response.json() : null;
  if (!Array.isArray(data?.titles) || !Array.isArray(data?.trending)) {
    throw new ServiceError({ code: ErrorCodes.SERVICE_UNAVAILABLE, message: "The catalog is temporarily unavailable." });
  }
  return data;
}

// Browse loads its rows, genres and watchlist in parallel. Share one request
// for this public catalog, never any viewer-specific state.
let cache: { expires: number; request: Promise<Catalog> } | undefined;
function loadCatalog(): Promise<Catalog> {
  if (!cache || cache.expires <= Date.now()) {
    const request = fetchCatalog().catch(error => {
      if (cache?.request === request) cache = undefined;
      throw error;
    });
    cache = { request, expires: Date.now() + 300_000 };
  }
  return cache.request;
}

export async function getViewerTrending(): Promise<CatalogTitle[]> {
  const { titles, trending } = await loadCatalog();
  const byId = new Map(titles.map(title => [title.id, title]));
  return trending.flatMap(id => byId.get(id) ?? []);
}

export const viewerCatalog: CatalogService = {
  async listTitles(query) {
    const { titles } = await loadCatalog();
    if (query?.sort || query?.search || query?.genre || query?.year) return queryCatalog(titles, query);

    // For unsorted home and Spotlight requests preserve the weekly ranking.
    const items = query?.mediaType ? titles.filter(t => t.mediaType === query.mediaType) : titles;
    const page = Math.max(1, Math.floor(query?.page || 1));
    const pageSize = Math.max(1, Math.min(100, Math.floor(query?.pageSize || 24)));
    return { items: items.slice((page - 1) * pageSize, page * pageSize), total: items.length, page, pageSize };
  },
  async search(search, query) {
    return queryCatalog((await loadCatalog()).titles, { ...query, search });
  },
  async getTitle(id) {
    return (await loadCatalog()).titles.find(title => title.id === id) ?? null;
  },
  async listGenres() {
    const { titles } = await loadCatalog();
    const genres = new Map(titles.flatMap(title => title.genres.map(genre => [genre.slug, genre] as const)));
    return [...genres.values()].sort((a, b) => a.name.localeCompare(b.name, "en"));
  },
  async listRecommendations(id) {
    const { titles } = await loadCatalog();
    const source = titles.find(title => title.id === id);
    if (!source) return [];
    const genres = new Set(source.genres.map(g => g.slug));
    return titles.filter(t => t.id !== id && t.genres.some(g => genres.has(g.slug))).slice(0, 12);
  },
  async getContinueWatching() { return []; },
  async getViewingHistory(_profileId, query) { return emptyPage(query?.pageSize); },
};
