import { RequireAuth } from "@/components/streaming/RequireAuth";
import { StreamingShell } from "@/components/streaming/StreamingShell";

export default function PremiumLayout({ children }: { children: React.ReactNode }) {
  return <RequireAuth requireProfile><StreamingShell>{children}</StreamingShell></RequireAuth>;
}
