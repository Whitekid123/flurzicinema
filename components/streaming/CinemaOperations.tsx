"use client";

import Image from "next/image";
import Link from "next/link";
import { premiumPlans } from "@/lib/premium-plans";
import { testLoginEnabled } from "@/lib/api/environment";
import { useSession } from "@/lib/state/SessionContext";
import { RequireAuth } from "./RequireAuth";

const metrics = ["Payment reconciliation", "Streaming cost / hour", "Reward provider"];
const configuration = [
  { title: "UK subscription prices", detail: premiumPlans.map(plan => plan.price).join(" / ") + " · handover prices" },
  { title: "Coin pack bonus ladder", detail: "Approval required" },
  { title: "Reward expiry & streaks", detail: "Approval required" },
  { title: "Flexible ad-free uplift", detail: "30 coins/min · proposed base conversion" },
  { title: "Licensed catalogue & rights", detail: "Region, age rating, quality and expiry" },
  { title: "Refund requests", detail: "Verified payment-linked queue" },
];
const operationsAreas = ["Catalogue", "Pricing", "Subscriptions", "Coin ledger", "Rewards", "Refund requests", "Ad placements", "Access & audit"];

export function CinemaOperations() {
  const { auth, profile } = useSession();
  const canView = !testLoginEnabled && !profile?.isKids && !auth.isMock && auth.user?.roles.includes("admin");

  return (
    <RequireAuth>
      {canView ? (
        <div className="cinema-operations-layout">
          <a className="entry-skip" href="#main">Skip to content</a>
          <aside className="cinema-operations-sidebar" aria-label="Operations areas">
            <Image src="/brand/flurzi-cinema-official.jpg" alt="Flurzi Cinema" width={124} height={124} />
            <ul>
              <li aria-current="page">Operations</li>
              {operationsAreas.map(area => <li key={area}>{area}</li>)}
            </ul>
          </aside>
          <main className="cinema-operations" id="main">
            <h1>Cinema Operations</h1>
            <p>Staff reference for configuration and provider status.</p>
            <dl className="cinema-operations-grid">
              {metrics.map(metric => <div key={metric}><dt>{metric}</dt><dd>Not connected</dd></div>)}
            </dl>
            <section aria-labelledby="operations-config">
              <h2 id="operations-config">Configuration &amp; approvals</h2>
              <dl className="cinema-operations-config">
                {configuration.map(item => <div key={item.title}><dt>{item.title}</dt><dd>{item.detail}</dd></div>)}
              </dl>
            </section>
            <p>Audit trail unavailable.</p>
            <Link href="/">Return to Flurzi Cinema</Link>
          </main>
        </div>
      ) : (
        <main className="cinema-operations wrap" id="main">
          <h1>Cinema Operations</h1>
          <p>This page is available to authorized staff.</p>
          <Link href="/browse">Return to Flurzi Cinema</Link>
        </main>
      )}
    </RequireAuth>
  );
}
