"use client";

import Link from "next/link";
import { createContext, useContext } from "react";
import { RequireAuth } from "@/components/streaming/RequireAuth";
import { StreamingShell } from "@/components/streaming/StreamingShell";
import { mockMode } from "@/lib/api/client";
import { useSession } from "@/lib/state/SessionContext";

const CoinPreviewContext = createContext(false);

export function useCoinPreview() {
  return useContext(CoinPreviewContext);
}

function AdultCoinAccess({ children }: { children: React.ReactNode }) {
  const { profile, auth } = useSession();
  if (!profile || profile.isKids) {
    return (
      <section className="coin-layout">
        <h1>Profile access</h1>
        <p>This area is available from an adult profile.</p>
        <Link className="cinema-button is-primary" href="/browse">Return to Home</Link>
      </section>
    );
  }
  const preview = process.env.NEXT_PUBLIC_USE_MOCKS === "1" && mockMode && auth.isMock;
  return (
    <CoinPreviewContext.Provider value={preview}>
      <div className="coin-layout" data-coin-preview={preview}>
        {preview && <p className="coin-example" role="note"><strong>Design preview</strong> · Illustrative figures and statuses. No money or coins are transferred.</p>}
        {children}
      </div>
    </CoinPreviewContext.Provider>
  );
}

export function CoinAccess({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth requireProfile>
      <StreamingShell><AdultCoinAccess>{children}</AdultCoinAccess></StreamingShell>
    </RequireAuth>
  );
}
