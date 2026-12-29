import type { Metadata } from "next";
import { CinemaReel } from "@/components/home/CinemaReel";
import { getPublicTitles } from "@/lib/catalog/provider";

export const metadata: Metadata = { title: "Cinema Reel — Flurzi Cinema" };

export default async function Page() {
  const titles = await getPublicTitles({ timeoutMs: 4000 }).catch(() => []);
  return <CinemaReel titles={titles.filter(t => t.poster && t.backdrop).slice(0, 12)} />;
}
