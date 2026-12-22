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
export const signInArtworkSlots = ["signIn", "signInSecond", "signInThird"] as const;
export const artworkFields = ["home", ...signInArtworkSlots, "signUp"] as const;
export type ArtworkField = typeof artworkFields[number];
export type DemoArtworkSelection = Partial<Record<ArtworkField, string>>;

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
      for (const field of artworkFields) {
        const id = (value as DemoArtworkSelection)[field];
        if (typeof id === "string") selection[field] = id;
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


export function signInArtwork<T extends { id: string }>(defaults: T[], candidates: T[], selection: DemoArtworkSelection) {
  const requested = signInArtworkSlots.map(slot => candidates.find(item => item.id === selection[slot]));
  const fallback = defaults.filter(item => !requested.some(choice => choice?.id === item.id));
  const used = new Set<string>();
  return requested.flatMap(choice => {
    const item = choice && !used.has(choice.id) ? choice : fallback.shift();
    if (!item) return [];
    used.add(item.id);
    return [item];
  });
}
