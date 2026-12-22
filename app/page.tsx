import { CinemaHome } from "@/components/home/CinemaHome";
import { getPublicTitles } from "@/lib/catalog/provider";
export default async function Page() {
  const titles = await getPublicTitles({ timeoutMs: 4000 }).catch(() => []);
  return <CinemaHome titles={titles} />;
}
