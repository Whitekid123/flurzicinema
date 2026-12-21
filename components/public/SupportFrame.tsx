"use client";

import { useSession } from "@/lib/state/SessionContext";
import { StreamingShell } from "@/components/streaming/StreamingShell";
import { PublicShell } from "./PublicShell";

export function SupportFrame({ children }: { children: React.ReactNode }) {
  const { auth } = useSession();
  if (auth.status === "authenticated") return <StreamingShell>{children}</StreamingShell>;
  return <PublicShell>{children}</PublicShell>;
}
