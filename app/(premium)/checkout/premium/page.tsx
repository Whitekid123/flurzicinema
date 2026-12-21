import { redirect } from "next/navigation";
import { premiumPlans } from "@/lib/premium-plans";

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string | string[] }>;
}) {
  const { plan } = await searchParams;
  const selected = premiumPlans.find(tier => tier.id === plan);
  redirect(selected ? "/checkout/premium/" + selected.id : "/premium");
}
