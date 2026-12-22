import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { getPublicTitles } from "@/lib/catalog/provider";
import { titleHref } from "@/data/catalog";
import { AuthFrame, EntryLoading } from "./EntryUI";
import { EntryCatalogArtwork } from "./EntryCatalogArtwork";

async function CatalogArt() {
  if (!process.env.FLURZI_CATALOG_API_URL) return null;

  await connection();
  const titles = await getPublicTitles({ timeoutMs: 2500, revalidate: 300 })
    .catch(() => []);
  const artwork = titles
    .filter(title => title.contentSource !== "fictional-demo" && (title.backdrop || title.poster))
    .sort((a, b) => Number(b.featured) - Number(a.featured) ||
      Number(Boolean(b.backdrop)) - Number(Boolean(a.backdrop)))
    .slice(0, 4)
    .map(title => ({
      id: title.id,
      title: title.title,
      src: title.backdrop || title.poster,
      href: titleHref(title),
    }));

  return artwork.length ? <EntryCatalogArtwork artwork={artwork} /> : null;
}

export function AccountEntry({ children }: { children: ReactNode }) {
  return (
    <AuthFrame
      catalogEnabled={Boolean(process.env.FLURZI_CATALOG_API_URL)}
      artwork={<Suspense fallback={null}><CatalogArt /></Suspense>}
    >
      <Suspense fallback={<EntryLoading />}>{children}</Suspense>
    </AuthFrame>
  );
}
