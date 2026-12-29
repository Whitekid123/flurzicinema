"use client";

import { useSyncExternalStore } from "react";
import { testLoginEnabled } from "@/lib/api/environment";

type Viewer = "guest" | "choosing" | "watching";
const key = "flurzi:test-viewer";
const event = "flurzi:viewer-changed";
let inMemory: Viewer | undefined;

export function readViewer(): Viewer {
  if (!testLoginEnabled) return "guest";
  if (inMemory) return inMemory;
  try {
    const stored = sessionStorage.getItem(key);
    if (stored === "choosing" || stored === "watching") return stored;
  } catch { /* Site storage is disabled. */ }
  return "guest";
}

export function setViewer(viewer: Viewer) {
  if (!testLoginEnabled) return;
  try {
    if (viewer === "guest") sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, viewer);
    inMemory = undefined;
  } catch {
    inMemory = viewer;
  }
  window.dispatchEvent(new Event(event));
}

function subscribe(onChange: () => void) {
  window.addEventListener(event, onChange);
  window.addEventListener("pageshow", onChange);
  return () => {
    window.removeEventListener(event, onChange);
    window.removeEventListener("pageshow", onChange);
  };
}

export function useTestViewer(): Viewer | null {
  return useSyncExternalStore(subscribe, readViewer, () => null);
}
