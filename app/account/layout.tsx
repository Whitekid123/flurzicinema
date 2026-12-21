import { AccountShell } from "@/components/streaming/AccountUI";
import { RequireAuth } from "@/components/streaming/RequireAuth";
import { StreamingShell } from "@/components/streaming/StreamingShell";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return <RequireAuth><StreamingShell><AccountShell>{children}</AccountShell></StreamingShell></RequireAuth>;
}
