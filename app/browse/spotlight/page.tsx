import type { Metadata } from "next";
import { Suspense } from "react";
import { CollectionScreen } from "@/components/streaming/CollectionScreens";
import { CatalogSkeleton } from "@/components/streaming/DiscoveryUI";

export const metadata: Metadata = { title: "Spotlight — Flurzi Cinema", robots: { index: false, follow: false } };

export default function Page() {
  return <Suspense fallback={<CatalogSkeleton />}><CollectionScreen kind="spotlight" /></Suspense>;
}
