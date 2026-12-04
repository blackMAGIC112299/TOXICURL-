export const PLANS = [
  { name: "1 Hour", inr: "FREE", usd: "FREE", amount: 0, durationHours: 1 },
  { name: "5 Hours", inr: "FREE", usd: "FREE", amount: 0, durationHours: 5 },
  { name: "12 Hours", inr: "₹50", usd: "~$0.54", amount: 50, durationHours: 12 },
  { name: "1 Day", inr: "₹100", usd: "~$1.08", amount: 100, durationHours: 24 },
  { name: "3 Days", inr: "₹200", usd: "~$2.15", amount: 200, durationHours: 72 },
  { name: "7 Days", inr: "₹500", usd: "~$5.39", amount: 500, durationHours: 168 },
  { name: "15 Days", inr: "₹800", usd: "~$8.62", amount: 800, durationHours: 360 },
  { name: "1 Month", inr: "₹1,500", usd: "~$16.16", amount: 1500, durationHours: 720 },
  { name: "Full Season", inr: "₹2,800", usd: "~$30.17", amount: 2800, durationHours: null }
] as const;
