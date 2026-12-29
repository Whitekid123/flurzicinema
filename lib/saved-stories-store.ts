export const guestKey = "flurzi-watchlist";
export const mainProfileId = "viewer-main";
export function profileKey(id: string) {
  return id === mainProfileId ? "flurzi:profile-watchlist" : "flurzi:profile-watchlist:" + id;
}
const updateEvent = "flurzi:saved-stories";
const fallback = new Map<string, string>();
export function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(updateEvent, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(updateEvent, listener);
  };
}
function storage(key: string) {
  return key === guestKey ? localStorage : sessionStorage;
}
export function getSnapshot(key: string) {
  try {
    return fallback.get(key) ?? storage(key).getItem(key) ?? "[]";
  } catch {
    return fallback.get(key) ?? "[]";
  }
}
export function parseSnapshot(snapshot: string): string[] {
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

export function storeStories(key: string, ids: string[]) {
  const encoded = JSON.stringify(ids);
  try {
    storage(key).setItem(key, encoded);
    fallback.delete(key);
  } catch {
    fallback.set(key, encoded);
  }
  window.dispatchEvent(new Event(updateEvent));
  return !fallback.has(key);
}
