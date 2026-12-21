export const premiumPlans = [
  { id: "premium", name: "Cinema Premium", shortName: "Premium", price: "£10.99", coins: "4,000", hours: 40, quality: "Full HD", streams: 1 },
  { id: "premium-plus", name: "Cinema Premium+", shortName: "Premium+", price: "£20.99", coins: "10,000", hours: 100, quality: "Full HD", streams: 2 },
  { id: "elite", name: "Cinema Elite", shortName: "Elite", price: "£35.99", coins: "20,000", hours: 200, quality: "Up to 4K", streams: 4 },
] as const;

export type PremiumPlan = typeof premiumPlans[number];
