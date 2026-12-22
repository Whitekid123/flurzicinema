import { RequireAuth } from "@/components/streaming/RequireAuth";

export default function BillingLayout({ children }: { children: React.ReactNode }) {
  return <RequireAuth requireProfile adultOnly>{children}</RequireAuth>;
}
