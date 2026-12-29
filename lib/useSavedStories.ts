"use client";
import { useMemo, useState, useSyncExternalStore } from "react";

import { useTestViewer } from "./test-viewer";

const guestKey = "flurzi-watchlist";
const profileKey = "flurzi:profile-watchlist";
const updateEvent = "flurzi:saved-stories";
const fallback = new Map<string, string>();
function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(updateEvent, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(updateEvent, listener);
  };
}
function storage(key: string) {
  return key === profileKey ? sessionStorage : localStorage;
}
function getSnapshot(key: string) {
  try {
    return fallback.get(key) ?? storage(key).getItem(key) ?? "[]";
  } catch {
    return fallback.get(key) ?? "[]";
  }
}
function parseSnapshot(snapshot: string): string[] {
  try {
    const value: unknown = JSON.parse(snapshot);
    return Array.isArray(value)
      ? value.filter(
          (id): id is string =>
            typeof id === "string" && /^[a-zA-Z0-9:_-]{1,150}$/.test(id),
        )
      : [];
  } catch {
    return [];
  }
}
export function useSavedStories() {
  const inProfile = useTestViewer() === "watching";
  const key = inProfile ? profileKey : guestKey;
  const snapshot = useSyncExternalStore(subscribe, () => getSnapshot(key), () => "[]");
  const saved = useMemo(() => parseSnapshot(snapshot), [snapshot]);
  const [storageError, setStorageError] = useState(false);
  function toggleSaved(id: string) {
    const current = parseSnapshot(getSnapshot(key));
    const next = current.includes(id)
      ? current.filter((value) => value !== id)
      : [...current, id];
    const encoded = JSON.stringify(next);
    try {
      storage(key).setItem(key, encoded);
      fallback.delete(key);
      setStorageError(false);
    } catch {
      fallback.set(key, encoded);
      setStorageError(true);
    }
    window.dispatchEvent(new Event(updateEvent));
  }
  return { saved, toggleSaved, storageError, inProfile };
}
