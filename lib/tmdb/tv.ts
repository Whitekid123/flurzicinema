import "server-only";
import { getTmdbShelves } from "./server";

export function getSeriesShelves() {
  return getTmdbShelves("tv", "tv/on_the_air");
}
