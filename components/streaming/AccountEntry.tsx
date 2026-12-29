import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { TestSignIn } from "./TestEntry";
import { testLoginEnabled, usesDevelopmentServices } from "@/lib/api/environment";
import { getMovieShelves } from "@/lib/tmdb/server";
import { titles } from "@/lib/tmdb-snapshot.json";
import { AuthFrame, EntryLoading } from "./EntryUI";
import { EntryCatalogArtwork } from "./EntryCatalogArtwork";

type EntrySurface = "signIn" | "signUp";

async function CatalogArt({ surface }: { surface?: EntrySurface }) {
  const charts = await getMovieShelves();
  const featured = charts?.trending.length ? charts.trending : charts?.nowPlaying;
  const slides = (featured?.length ? featured : titles)
    .filter(movie => movie.backdrop || movie.poster)
    .slice(0, 4)
    .map(movie => ({
      id: movie.id,
      title: movie.title,
      src: movie.backdrop || movie.poster,
    }));
  return slides.length ? (
    <EntryCatalogArtwork key={slides.map(slide => slide.id).join(",")} slides={slides} rotates={surface === "signIn"} />
  ) : null;
}

export function AccountEntry({ children, surface }: { children: ReactNode; surface?: EntrySurface }) {
  const accountsEnabled = Boolean(process.env.NEXT_PUBLIC_API_URL) || usesDevelopmentServices(
    process.env.NODE_ENV, process.env.NEXT_PUBLIC_USE_MOCKS, process.env.NEXT_PUBLIC_FLURZI_CHANNEL,
  );

  return (
    <AuthFrame catalogEnabled artwork={<Suspense fallback={null}><CatalogArt surface={surface} /></Suspense>}>
      {testLoginEnabled && surface === "signIn" ? <TestSignIn /> : accountsEnabled ? (
        <Suspense fallback={<EntryLoading />}>{children}</Suspense>
      ) : (
        <>
          <h1>{surface === "signUp" ? "Sign-up" : surface === "signIn" ? "Sign-in" : "Account access"} is unavailable</h1>
          <p className="entry-intro">You can still browse new releases, weekly charts and series without an account.</p>
          <div className="entry-form">
            <Link className="entry-button" href="/movies">Browse movies</Link>
            <Link className="entry-button secondary" href="/series">Browse series</Link>
          </div>
        </>
      )}
    </AuthFrame>
  );
}
