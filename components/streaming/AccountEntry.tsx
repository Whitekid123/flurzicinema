import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { getPublicTitles } from "@/lib/catalog/provider";
import { filterCatalog, titleHref } from "@/data/catalog";
import { demoBackdrops } from "@/data/demo-backdrops";
import { AuthFrame, EntryLoading } from "./EntryUI";
import type { ArtworkSurface } from "@/lib/demo-artwork";
import { EntryCatalogArtwork } from "./EntryCatalogArtwork";

async function CatalogArt({ surface }: { surface?: ArtworkSurface }) {
  const demo = !process.env.FLURZI_CATALOG_API_URL;
  if (!demo) await connection();

  const titles = demo
    ? filterCatalog()
    : await getPublicTitles({ timeoutMs: 2500, revalidate: 300 }).catch(() => []);
  const artwork = titles
    .filter(title => title.backdrop || title.poster)
    .sort((a, b) => Number(b.featured) - Number(a.featured) ||
      Number(Boolean(b.backdrop)) - Number(Boolean(a.backdrop)))
    .map(title => ({
      id: title.id,
      title: title.title,
      src: title.backdrop || title.poster,
      href: titleHref(title),
    }));

  const defaults = (demo ? artwork.filter(item => Object.hasOwn(demoBackdrops, item.id)) : artwork).slice(0, 4);
  return defaults.length ? <EntryCatalogArtwork artwork={defaults} candidates={demo && surface ? artwork : defaults} demo={demo} surface={surface} /> : null;
}

export function AccountEntry({ children, surface }: { children: ReactNode; surface?: ArtworkSurface }) {
  return (
    <AuthFrame
      catalogEnabled={Boolean(process.env.FLURZI_CATALOG_API_URL)}
      artwork={<Suspense fallback={null}><CatalogArt surface={surface} /></Suspense>}
    >
      <Suspense fallback={<EntryLoading />}>{children}</Suspense>
    </AuthFrame>
  );
}
