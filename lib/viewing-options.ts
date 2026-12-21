export type ViewingPreview = "low-credit" | "ad-preview";

export function viewingOptionsHref(id: string, episodeId?: string, preview?: ViewingPreview) {
  const params = new URLSearchParams();
  if (episodeId) params.set("episodeId", episodeId);
  if (preview) params.set("scenario", preview);
  const search = params.toString();
  return "/watch/" + encodeURIComponent(id) + "/options" + (search ? "?" + search : "");
}
