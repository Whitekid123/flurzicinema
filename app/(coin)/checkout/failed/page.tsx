import { CoinResultScreen } from "@/components/coins/CheckoutScreens";

export const metadata = { title: "Coin checkout — Flurzi Cinema" };

export default async function Page({ searchParams }: { searchParams: Promise<{ pack?: string | string[] }> }) {
  const { pack } = await searchParams;
  return <CoinResultScreen state="unsuccessful" packId={typeof pack === "string" ? pack : undefined}/>;
}
