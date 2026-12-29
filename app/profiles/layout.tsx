import { testLoginEnabled } from "@/lib/api/environment";
import { TestProfiles } from "@/components/streaming/TestEntry";
import { SessionProvider } from "@/lib/state/SessionContext";
import { RequireAuth } from "@/components/streaming/RequireAuth";

export default function ProfilesLayout({ children }: { children: React.ReactNode }) {
  if (testLoginEnabled) return <TestProfiles />;
  return (
    <SessionProvider>
      <RequireAuth>{children}</RequireAuth>
    </SessionProvider>
  );
}
