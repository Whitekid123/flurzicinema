import { notFound } from "next/navigation";
import { AccountPremiumCheckout } from "@/components/streaming/AccountPremium";
import { premiumPlans } from "@/lib/premium-plans";

export default async function PremiumCheckoutPage({ params }: { params: Promise<{ plan: string }> }) {
  const { plan } = await params;
  const selected = premiumPlans.find(tier => tier.id === plan);
  if (!selected) notFound();
  return <AccountPremiumCheckout plan={selected} />;
}
