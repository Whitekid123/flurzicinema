"use client";
import { useMemo, useState, useSyncExternalStore } from "react";

import { useTestViewer } from "./test-viewer";

import { useCurrentProfile } from "@/lib/state/SessionContext";
import { getSnapshot, parseSnapshot, storeStories, profileKey, mainProfileId, guestKey, subscribe } from "./saved-stories-store";

export function useSavedStories() {
  const inProfile = useTestViewer() === "watching";
  const profile = useCurrentProfile();
  const key = inProfile ? profileKey(profile?.id ?? mainProfileId) : guestKey;
  const snapshot = useSyncExternalStore(subscribe, () => getSnapshot(key), () => "[]");
  const saved = useMemo(() => parseSnapshot(snapshot), [snapshot]);
  const [storageError, setStorageError] = useState(false);
  function toggleSaved(id: string) {
    const current = parseSnapshot(getSnapshot(key));
    const next = current.includes(id)
      ? current.filter((value) => value !== id)
      : [...current, id];
    setStorageError(!storeStories(key, next));
  }
  return { saved, toggleSaved, storageError, inProfile };
}
