import type { Metadata } from "next";
import { ViewingOptions } from "@/components/streaming/ViewingOptions";

export const metadata: Metadata = {
  title: "Viewing options — Flurzi Cinema",
  robots: { index: false, follow: false },
};

type OptionsPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ episodeId?: string | string[]; scenario?: string | string[] }>;
};

export default async function OptionsPage({ params, searchParams }: OptionsPageProps) {
  const [{ id }, { episodeId, scenario }] = await Promise.all([params, searchParams]);
  return (
    <ViewingOptions
      id={id}
      episodeId={typeof episodeId === "string" ? episodeId : undefined}
      scenario={scenario === "low-credit" || scenario === "ad-preview" ? scenario : undefined}
    />
  );
}
