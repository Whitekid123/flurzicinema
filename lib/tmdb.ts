import "server-only";
import snapshot from "./tmdb-snapshot.json";

export type TmdbMovie = Omit<typeof snapshot.titles[number], "logo"> & { logo: string | null };

const image = (path: unknown, size: "w500" | "w1280", suffix: "jpg" | "png" = "jpg") =>
  typeof path === "string" && /^\/[A-Za-z0-9_-]{1,100}\.(jpg|png)$/.test(path) &&
    path.endsWith("." + suffix) ? "https://image.tmdb.org/t/p/" + size + path : null;

// Only fixed, editorially selected IDs. The public endpoint accepts no proxy parameters.
async function update(movie: TmdbMovie, token: string, signal: AbortSignal): Promise<TmdbMovie> {
  try {
    const response = await fetch(
      "https://api.themoviedb.org/3/movie/" + movie.id +
        "?language=en-US&append_to_response=images&include_image_language=en,null",
      { headers: { Authorization: "Bearer " + token }, redirect: "error", signal,
        next: { revalidate: 86400 } },
    );
    if (!response.ok) return movie;
    const data = await response.json();
    if (data.id !== movie.id || data.adult !== false || data.softcore || data.video) return movie;
    const logo = Array.isArray(data.images?.logos)
      ? data.images.logos.find((item: {iso_639_1?: string; file_path?: string}) =>
          item?.iso_639_1 === "en" && image(item.file_path, "w500", "png")) : null;
    return {
      ...movie,
      rating: Number.isFinite(data.vote_average) && data.vote_average > 0 && data.vote_average <= 10
        ? Math.round(data.vote_average * 10) / 10 : movie.rating,
      overview: typeof data.overview === "string" && data.overview.trim()
        ? data.overview.trim().slice(0, 3000) : movie.overview,
      runtime: Number.isInteger(data.runtime) && data.runtime > 0 && data.runtime <= 1440
        ? data.runtime : movie.runtime,
      poster: image(data.poster_path, "w500") ?? movie.poster,
      backdrop: image(data.backdrop_path, "w1280") ?? movie.backdrop,
      logo: image(logo?.file_path, "w500", "png") ?? movie.logo,
    };
  } catch {
    return movie;
  }
}

async function refresh(token: string) {
  const titles: TmdbMovie[] = [...snapshot.titles];
  const signal = AbortSignal.timeout(5500);
  let next = 0;
  await Promise.all(Array.from({ length: 6 }, async () => {
    while (!signal.aborted && next < titles.length) {
      const index = next++;
      titles[index] = await update(titles[index], token, signal);
    }
  }));
  return { titles };
}

let cached: { expires: number; catalogue: ReturnType<typeof refresh> } | undefined;
export async function getMovieCatalogue(): Promise<{ titles: TmdbMovie[] }> {
  const token = process.env.TMDB_READ_ACCESS_TOKEN?.trim();
  if (!token) return snapshot;
  if (!cached || cached.expires <= Date.now()) {
    cached = { expires: Date.now() + 3600000, catalogue: refresh(token) };
  }
  return cached.catalogue;
}
