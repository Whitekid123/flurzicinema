import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { filterCatalog } from "@/data/catalog";
import { DemoArtworkDashboard } from "@/components/home/DemoArtworkDashboard";

export const metadata: Metadata = {
  title: "Demo artwork · Flurzi Cinema",
  robots: { index: false, follow: false },
};

export default function Page() {
  if (process.env.FLURZI_CATALOG_API_URL) notFound();
  return <DemoArtworkDashboard titles={filterCatalog().filter(title => title.backdrop || title.poster)} />;
}
