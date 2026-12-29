import type { PublicTitle } from "@/types/public";

export function titleHref(title: Pick<PublicTitle, "slug" | "format">) {
  return `/${title.format === "Series" ? "series" : "movies"}/${title.slug}`;
}
