// Illustrations from the web handover. They have no connection to a viewer account.
const pounds = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });
const number = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 });

export const formatCoins = (value: number) => number.format(value);
export const formatPounds = (value: number) => pounds.format(value);

export const examplePacks = [
  { id: "5000", purchased: 5000, bonus: 0, price: 5 },
  { id: "10500", purchased: 10000, bonus: 500, price: 10 },
  { id: "22000", purchased: 20000, bonus: 2000, price: 20 },
  { id: "57500", purchased: 50000, bonus: 7500, price: 50 },
  { id: "120000", purchased: 100000, bonus: 20000, price: 100 },
  { id: "250000", purchased: 200000, bonus: 50000, price: 200 },
];

export const exampleActivity = [
  { title: "Coin pack purchase", date: "18 Dec", source: "Purchased coins", category: "Purchased", amount: 10_000, expiry: "Unused paid principal has no expiry." },
  { title: "Top-up bonus", date: "18 Dec", source: "Bonus coins", category: "Rewards", amount: 500, expiry: "Proposed example expiry: 17 Jan 2027." },
  { title: "Film viewing", date: "18 Dec", source: "Standard viewing", category: "Used", amount: -150, expiry: "Example debit for standard viewing." },
  { title: "Rewarded advertisement", date: "18 Dec", source: "Verified completion example", category: "Rewards", amount: 10 / 3, expiry: "Proposed expiry: end of the configured reward day." },
  { title: "Cinema streak · Day 3", date: "18 Dec", source: "Streak reward", category: "Rewards", amount: 5, expiry: "Proposed example expiry: 17 Jan 2027." },
  { title: "Subscription allocation", date: "18 Dec", source: "Monthly viewing coins", category: "Subscription", amount: 4_000, expiry: "Expires at the end of the example billing cycle, 18 Jan 2027." },
];

export const streakRewards = [2, 3, 5, 5, 7, 8, 20];
