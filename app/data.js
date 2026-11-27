// data.js — Bramwell Budget: ONE source of truth. Every page renders from these numbers.
// Revision note (Sari, 28 Nov 2026): Netflix rounded to $15.00 so streaming stays $58.00 exactly;
// the $15.49 figure from the research draft was dropped to keep every cent consistent.
export const HOUSE = {
  name: "The Bramwell household", short: "Bramwell", city: "Portland, OR",
  members: "2 adults · 2 kids (9 and 6)", month: "November 2026",
  day: 27, daysInMonth: 30, daysLeft: 3, income: 4000, payday: "15th & 30th"
};
// Needs spent 1,912; wants 1,022; savings 800. Total spent 3,734. Left 266.
export const BUCKETS = [
  { key: "needs", label: "Needs", pct: 50, target: 2000, spent: 1912 },
  { key: "wants", label: "Wants", pct: 30, target: 1200, spent: 1022 },
  { key: "savings", label: "Savings", pct: 20, target: 800, spent: 800 }
];
// 12 categories. Needs 1120+342+186+164+60+40 = 1,912. Wants 247+168+219+180+150+58 = 1,022.
export const CATEGORIES = [
  { name: "Rent", bucket: "needs", budget: 1120, spent: 1120, note: "Maple Court, paid 1 Nov" },
  { name: "Groceries", bucket: "needs", budget: 400, spent: 342, note: "$58 left · 86% used" },
  { name: "Utilities", bucket: "needs", budget: 200, spent: 186, note: "Electric $96 · Water $38 · Internet $52" },
  { name: "Transport", bucket: "needs", budget: 180, spent: 164, note: "Fuel $140.10 · Bus $23.90" },
  { name: "Phone", bucket: "needs", budget: 60, spent: 60, note: "MobileOne, 2 lines" },
  { name: "Debt minimum", bucket: "needs", budget: 40, spent: 40, note: "Card minimum, paid 18 Nov" },
  { name: "Dining out", bucket: "wants", budget: 300, spent: 247, note: "$53 left · 82% used" },
  { name: "Entertainment", bucket: "wants", budget: 150, spent: 168, note: "$18 OVER — cover from Clothing" },
  { name: "Clothing", bucket: "wants", budget: 250, spent: 219, note: "$31 left — cover source" },
  { name: "Travel fund", bucket: "wants", budget: 240, spent: 180, note: "Lakeview Lodge deposit" },
  { name: "Hobbies", bucket: "wants", budget: 200, spent: 150, note: "Gym $25 · Art $60 · Books $65" },
  { name: "Streaming", bucket: "wants", budget: 60, spent: 58, note: "StreamFlix $15 · TuneWave $11 · FitApp $12 · Cloud $20" }
];
// Donut = 12 categories (2,934) + Savings transfers (800) = 3,734 = total spent.
export const DONUT_EXTRA = { name: "Savings", spent: 800 };
// 38 ledger rows. Category sums reconcile exactly with the Budget page.
export const TXNS = [
  ["2026-11-27", "GreenMart", "Groceries", -86.40], ["2026-11-26", "FuelStop", "Transport", -42.10],
  ["2026-11-26", "StreamFlix", "Streaming", -15.00], ["2026-11-25", "FreshLane Market", "Groceries", -74.25],
  ["2026-11-25", "Taco Barn", "Dining out", -38.60], ["2026-11-24", "City Electric", "Utilities", -96.00],
  ["2026-11-23", "Thread & Co", "Clothing", -64.99], ["2026-11-22", "Riverside Cinema", "Entertainment", -52.00],
  ["2026-11-22", "Noodle House", "Dining out", -41.75], ["2026-11-21", "Emergency fund transfer", "Savings transfers", -300.00],
  ["2026-11-21", "Retirement transfer", "Savings transfers", -300.00], ["2026-11-21", "Extra debt payment", "Savings transfers", -100.00],
  ["2026-11-21", "Holiday fund transfer", "Savings transfers", -100.00], ["2026-11-20", "BulkBuy Club", "Groceries", -128.75],
  ["2026-11-20", "City Water", "Utilities", -38.00], ["2026-11-20", "IronWorks Gym", "Hobbies", -25.00],
  ["2026-11-18", "Pizza Oven", "Dining out", -64.25], ["2026-11-18", "Card minimum payment", "Debt minimum", -40.00],
  ["2026-11-17", "Lakeview Lodge deposit", "Travel fund", -180.00], ["2026-11-16", "Harbor Concert Hall", "Entertainment", -64.00],
  ["2026-11-15", "Burger Joint", "Dining out", -52.00], ["2026-11-15", "TuneWave", "Streaming", -11.00],
  ["2026-11-14", "Paycheck — Dana Bramwell", "Income", 2000.00], ["2026-11-14", "GreenMart", "Groceries", -52.60],
  ["2026-11-13", "Art Supply Co", "Hobbies", -60.00], ["2026-11-12", "FuelStop", "Transport", -98.00],
  ["2026-11-12", "MobileOne", "Phone", -60.00], ["2026-11-11", "Shoe Barn", "Clothing", -89.00],
  ["2026-11-10", "FitApp", "Streaming", -12.00], ["2026-11-09", "Taco Barn", "Dining out", -50.40],
  ["2026-11-08", "Arcade Night", "Entertainment", -52.00], ["2026-11-07", "Page Turner Books", "Hobbies", -65.00],
  ["2026-11-06", "City Bus Pass", "Transport", -23.90], ["2026-11-05", "Thread & Co", "Clothing", -65.01],
  ["2026-11-04", "CloudDrive", "Streaming", -20.00], ["2026-11-03", "NetLink Internet", "Utilities", -52.00],
  ["2026-11-01", "Maple Court Rent", "Rent", -1120.00], ["2026-11-01", "Paycheck — Alex Bramwell", "Income", 2000.00]
];
// 8 December bills. Total 1,540. Next 7 days: Rent $1,120 (1 Dec) + Internet $52 (3 Dec) = $1,172.
export const BILLS = [
  { name: "Rent — Maple Court", amount: 1120, due: "1 Dec", status: "due", auto: true },
  { name: "Internet — NetLink", amount: 52, due: "3 Dec", status: "due", auto: false },
  { name: "Electric — City Electric", amount: 95, due: "8 Dec", status: "scheduled", auto: true },
  { name: "Water — City Water", amount: 38, due: "10 Dec", status: "scheduled", auto: true },
  { name: "Phone — MobileOne", amount: 60, due: "12 Dec", status: "scheduled", auto: true },
  { name: "Car insurance", amount: 110, due: "15 Dec", status: "scheduled", auto: true },
  { name: "Credit card minimum", amount: 40, due: "18 Dec", status: "scheduled", auto: false },
  { name: "Gym — IronWorks", amount: 25, due: "20 Dec", status: "scheduled", auto: true }
];
// 4 goals. Emergency: 6,000 − 3,850 = 2,150 left; 2,150 ÷ 300/mo = 7.2 mo → Jul 2027.
// Holiday: 560 ÷ 100 = 5.6 mo → May 2027. Retirement: 300 left, 1 mo → Dec 2026.
export const GOALS = [
  { name: "Emergency fund", have: 3850, target: 6000, perMonth: 300, eta: "Jul 2027", due: "Jun 2027", note: "3 months of needs ($2,000/mo)" },
  { name: "Family holiday", have: 1240, target: 1800, perMonth: 100, eta: "May 2027", note: "Lakeview Lodge, July 2027" },
  { name: "New car down payment", have: 1100, target: 5000, perMonth: 100, eta: "Feb 2030", note: "$3,900 to go" },
  { name: "Retirement 2026", have: 3300, target: 3600, perMonth: 300, eta: "Dec 2026", note: "$300/mo × 11 months = $3,300" }
];
// Pace: cumulative money out vs even pace to $4,000 by day 30. Day 27: actual $3,734 vs pace $3,600.
export const PACE = [
  [1, 1120, 133], [5, 1257, 667], [10, 1460, 1333], [15, 1883, 2000],
  [20, 2423, 2667], [21, 3223, 2800], [25, 3591, 3333], [27, 3734, 3600]
];
// Month-end balances. Nov = Oct $2,640 + Nov leftover $266 = $2,906.
export const CASHFLOW = [
  ["Jun", 2140, 3850], ["Jul", 2310, 3920], ["Aug", 2285, 3810],
  ["Sep", 2520, 3980], ["Oct", 2640, 4010], ["Nov", 2906, 3734]
];
// Spending vs October. Groceries 372→342 (−8%); Dining 220→247 (+12%).
export const VS_OCT = [
  ["Groceries", 372, 342], ["Dining out", 220, 247], ["Transport", 175, 164],
  ["Utilities", 192, 186], ["Clothing", 205, 219], ["Streaming", 58, 58]
];
export const DEBTS = [
  { name: "Credit card", balance: 2400, apr: 19.99, pay: 150 },
  { name: "Car loan", balance: 4800, apr: 6.9, pay: 180 }
];
export function money(n, cents) {
  const v = Math.abs(n);
  const s = cents || (v % 1 !== 0) ? v.toFixed(2) : v.toLocaleString("en-US");
  return (n < 0 ? "−$" : "$") + (cents || v % 1 !== 0 ? Number(s).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : s);
}
export function totals() {
  const spent = BUCKETS.reduce((a, b) => a + b.spent, 0);
  const left = HOUSE.income - spent;
  const saved = BUCKETS[2].spent;
  return { spent, left, saved, perDay: Math.round(left / HOUSE.daysLeft) };
}
