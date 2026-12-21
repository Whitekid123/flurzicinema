import { CoinAccess } from "@/components/coins/CoinAccess";
import "@/components/coins/coins.css";

export default function CoinLayout({ children }: { children: React.ReactNode }) {
  return <CoinAccess>{children}</CoinAccess>;
}
