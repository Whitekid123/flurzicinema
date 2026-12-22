"use client";

import { useMemo, useSyncExternalStore } from "react";

const storageKey = "flurzi:demo-artwork";
const changed = "flurzi:demo-artwork-changed";

export const artworkSurfaces = {
  home: "Homepage",
  signIn: "Sign in",
  signUp: "Create account",
} as const;
export type ArtworkSurface = keyof typeof artworkSurfaces;
export type DemoArtworkSelection = Partial<Record<ArtworkSurface, string>>;

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(changed, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(changed, listener);
  };
}

function getSnapshot() {
  try { return localStorage.getItem(storageKey) ?? ""; }
  catch { return ""; }
}

export function useDemoArtwork(): DemoArtworkSelection {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, () => "");
  return useMemo(() => {
    if (!snapshot) return {};
    try {
      const value: unknown = JSON.parse(snapshot);
      if (!value || typeof value !== "object") return {};
      const selection: DemoArtworkSelection = {};
      for (const surface of Object.keys(artworkSurfaces) as ArtworkSurface[]) {
        const id = (value as DemoArtworkSelection)[surface];
        if (typeof id === "string") selection[surface] = id;
      }
      return selection;
    } catch { return {}; }
  }, [snapshot]);
}

export function saveDemoArtwork(selection: DemoArtworkSelection) {
  if (Object.keys(selection).length) localStorage.setItem(storageKey, JSON.stringify(selection));
  else localStorage.removeItem(storageKey);
  window.dispatchEvent(new Event(changed));
}

/** Keep the original sequence after the chosen lead artwork. */
export function leadArtwork<T extends {id:string}>(items: T[], candidates: T[], leadId?: string) {
  const lead = candidates.find(item => item.id === leadId);
  return lead ? [lead, ...items.filter(item => item.id !== lead.id)].slice(0, 4) : items;
}
