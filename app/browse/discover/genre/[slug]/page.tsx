import type { Metadata } from "next";
import { Suspense } from "react";
import { CollectionScreen } from "@/components/streaming/CollectionScreens";
import { CatalogSkeleton } from "@/components/streaming/DiscoveryUI";

export const metadata: Metadata = { title: "Genre — Flurzi Cinema", robots: { index: false, follow: false } };

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <Suspense fallback={<CatalogSkeleton />}><CollectionScreen kind="discover" genreSlug={slug} /></Suspense>;
}
