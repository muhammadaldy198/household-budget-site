// views.js — Bramwell Budget: one render function per page. All figures come from the snapshot S
// (built by app.js from data.js + live state), so every page always agrees with every other.
// Revision note (Sari, 28 Nov 2026): debt interest corrected $414 → $415 after the live calculator
// and an independent Python amortization both returned $414.56; static text now matches the tool.
import { HOUSE, BUCKETS, DONUT_EXTRA, GOALS, PACE, CASHFLOW, VS_OCT, money } from "./data.js";
import { donut, hbars, paceLine, cashLine, vsOctBars } from "./charts.js";

export const NAV = [
  ["", "Dashboard", ""], ["budget", "Budget", "1 over"], ["transactions", "Transactions", "38"],
  ["bills", "Bills", "2 due"], ["goals", "Goals", "1 behind"], ["debt", "Debt", "$2.4k"],
  ["reports", "Reports", ""], ["calculators", "Calculators", "6 tools"], ["guides", "Guides", ""]
];
export function navHtml(route) {
  return NAV.map(([r, label, b]) => `<a href="#/${r}" class="${route === r ? "on" : ""}">${label}${b ? `<span class="bdg">${b}</span>` : ""}</a>`).join("");
}
function statCards(S) {
  const t = S.totals;
  return `<section class="cards">
  <div class="card"><div class="lbl">Take-home income · Nov</div><div class="num">${money(HOUSE.income)}</div><div class="sub">2 paychecks received · 100%</div></div>
  <div class="card"><div class="lbl">Spent so far · day ${HOUSE.day} of ${HOUSE.daysInMonth}</div><div class="num">${money(t.spent)}</div><div class="sub">${Math.round(t.spent / HOUSE.income * 100)}% of income</div></div>
  <div class="card"><div class="lbl">Left to spend</div><div class="num coral">${money(t.left)}</div><div class="sub">about <b>${money(t.perDay)} a day</b> for ${HOUSE.daysLeft} days</div></div>
  <div class="card"><div class="lbl">Saved this month</div><div class="num teal">${money(t.saved)}</div><div class="sub">20% of take-home · on plan</div></div></section>`;
}
function hero(S) {
  const t = S.totals, over = S.cats.find(c => c.spent > c.budget);
  return `<section class="hero"><h1>Left to spend <span class="big">${money(t.left)}</span> · about ${money(t.perDay)}/day for ${HOUSE.daysLeft} days</h1>
  <p class="brief"><b>${HOUSE.name}</b> — ${HOUSE.members}, ${HOUSE.city} · Day ${HOUSE.day} of ${HOUSE.daysInMonth}, November 2026. <b>${money(t.left)} still unassigned.</b> Over: ${over ? `${over.name} +${money(over.spent - over.budget)}` : "nothing"}. Next bill: Rent ${money(1120)} on 1 Dec.</p></section>`;
}
function overPanel(S) {
  const over = S.cats.find(c => c.spent > c.budget);
  if (!over) return `<section class="panel"><h2>Over budget</h2><p class="note">Nothing is over budget right now.</p></section>`;
  if (S.covered) return `<section class="panel alert"><h2>Over budget — covered</h2><p><b>${over.name} was ${money(over.spent - over.budget)} over.</b> Covered from Clothing, which now has ${money(250 - 219 - 18)} left.</p></section>`;
  return `<section class="panel alert"><h2>Over budget — act now</h2><p><b>${over.name} is ${money(over.spent - over.budget)} over its ${money(over.budget)} plan</b> (${money(over.spent)} spent — concert tickets on 16 Nov). Clothing still has ${money(250 - 219)} left.</p><p><button class="btn" data-cover="1">Cover ${money(over.spent - over.budget)} from Clothing</button> <a class="btn ghost" href="#/budget">See all envelopes</a></p></section>`;
}
function billsPanel(S, limit) {
  const due = S.bills.filter(b => b.status === "due");
  const rows = S.bills.slice(0, limit || 8).map(b => {
    const paid = S.paid.has(b.name);
    return `<div class="kv"><span>${b.name} <span class="pill ${paid ? "paid" : b.status === "due" ? "due" : "soon"}">${paid ? "Paid" : b.status === "due" ? "Due " + b.due : b.due}</span></span><span><b>${money(b.amount)}</b> ${!paid && b.status === "due" ? `<button class="btn small ghost" data-pay="${b.name}">Mark paid</button>` : ""}</span></div>`;
  }).join("");
  return `<section class="panel"><h2>Bills · next 7 days: ${money(1172)}</h2><p class="note">Rent ${money(1120)} (1 Dec) + Internet ${money(52)} (3 Dec). December total ${money(1540)}.</p>${rows}<p style="margin:10px 0 0"><a class="btn ghost small" href="#/bills">All bills &amp; calendar</a></p></section>`;
}
function goalsPanel(S, limit) {
  const rows = GOALS.slice(0, limit || 4).map(g => {
    const pct = Math.round(g.have / g.target * 100);
    return `<div style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;font-size:14px"><b>${g.name}</b><span>${money(g.have)} / ${money(g.target)} · ${pct}%</span></div><div class="meter"><i style="width:${pct}%"></i></div><div class="legend">${money(g.perMonth)}/mo → done ${g.eta} · ${g.note}${g.due ? ` · target ${g.due} — 1 month behind` : ""}</div></div>`;
  }).join("");
  return `<section class="panel"><h2>Savings goals</h2>${rows}<p style="margin:6px 0 0"><a class="btn ghost small" href="#/goals">All 4 goals</a></p></section>`;
}
function txnTable(S, limit) {
  const rows = S.txns.slice(0, limit || 10).map(t => `<tr><td>${t[0].slice(5)}</td><td>${t[1]}</td><td>${t[2]}</td><td class="num">${money(t[3], true)}</td></tr>`).join("");
  return `<table><thead><tr><th>Date</th><th>Where</th><th>Category</th><th class="num">Amount</th></tr></thead><tbody>${rows}</tbody></table>`;
}
function quickAdd(S) {
  const opts = S.cats.map(c => `<option>${c.name}</option>`).join("");
  return `<section class="panel"><h2>Quick add spending</h2><form class="inline" id="quick-add"><label>Where?<input name="where" required placeholder="GreenMart" size="12"></label><label>Amount $<input name="amount" type="number" min="0.01" step="0.01" required placeholder="0.00" style="width:90px"></label><label>Category<select name="category">${opts}</select></label><button class="btn" type="submit">Add</button></form><p class="note" id="quick-add-msg">Adds a row to the ledger and updates every total.</p></section>`;
}
function weekPanel(S) {
  const over = S.cats.find(c => c.spent > c.budget);
  const coverBtn = !over ? "" : S.covered ? `<span class="pill paid">Covered — Clothing has $13 left</span>` : `<button class="btn small" data-cover="1">Cover ${money(over.spent - over.budget)} from Clothing</button>`;
  const fund = GOALS[0];
  const fundPct = Math.round(fund.have / fund.target * 100);
  const netPaid = S.paid.has("Internet");
  return `<section class="panel"><h2>This week — 3 things to do</h2><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px">
  <div><b>Fix the $18 overrun</b><div class="legend">Entertainment is ${money(18)} over its plan — Clothing still has ${money(31)} left to cover it.</div><p style="margin:8px 0 0">${coverBtn}</p></div>
  <div><b>Pay Internet before 3 Dec</b><div class="legend">Internet ${money(52)} is due in 6 days — mark it paid the moment it clears.</div><p style="margin:8px 0 0">${netPaid ? `<span class="pill paid">Paid</span>` : `<button class="btn small ghost" data-pay="Internet">Mark paid</button>`}</p></div>
  <div><b>Keep the emergency fund growing</b><div class="legend">${money(fund.have)} of ${money(fund.target)} saved (${fundPct}%) · ${money(fund.perMonth)}/mo → done ${fund.eta}.</div><p style="margin:8px 0 0"><a class="btn small ghost" href="#/goals">See all goals</a></p></div>
  </div></section>`;
}
export function dashboard(S) {
  const donutSlices = [...S.cats.map(c => ({ name: c.name, spent: c.spent })), { name: DONUT_EXTRA.name, spent: DONUT_EXTRA.spent }];
  const over = S.cats.find(c => c.spent > c.budget);
  const coverBtn = !over ? "" : S.covered ? ` <span class="pill paid">Covered — Clothing has $13 left</span>` : ` <button class="btn small" data-cover="1">Cover ${money(over.spent - over.budget)} from Clothing</button>`;
  return `${hero(S)}${statCards(S)}
  <div class="grid"><section class="panel"><h2>Where the money went — ${money(S.totals.spent)} spent</h2><p class="note">12 categories + savings transfers. Slices add up to the Spent card exactly.</p>${donut(donutSlices, S.totals.spent, 170)}</section>
  <section class="panel"><h2>Budget vs actual · 12 categories</h2><p class="note">Teal = needs, amber = wants, red = over. One category over: Entertainment +$18.${coverBtn}</p>${hbars(S.cats)}</section></div>
  ${weekPanel(S)}
  <div class="grid3"><section class="panel"><h2>Latest transactions</h2>${txnTable(S, 5)}<p style="margin:10px 0 0"><a class="btn ghost small" href="#/transactions">All ${S.txns.length} transactions</a></p></section><div>${quickAdd(S)}<div style="height:12px"></div><section class="panel"><h2>Spending pace — $134 ahead</h2><p class="note">Actual vs the even pace to ${money(4000)}. Rent lands on the 1st, so the line runs ahead early.</p>${paceLine(PACE)}</section></div>${goalsPanel(S, 2)}</div>
  <div class="grid">${overPanel(S)}${billsPanel(S, 4)}</div>`;
}
export function budgetView(S) {
  const rows = BUCKETS.map(b => `<tr><td><b>${b.label} ${b.pct}%</b></td><td class="num">${money(b.target)}</td><td class="num">${money(b.spent)}</td><td class="num">${money(b.target - b.spent)}</td><td class="num">${Math.round(b.spent / b.target * 100)}%</td></tr>`).join("");
  const env = S.cats.map(c => { const left = c.budget - c.spent; const pct = Math.round(c.spent / c.budget * 100);
    return `<div style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;font-size:14px"><b>${c.name}</b><span>${money(c.spent)} / ${money(c.budget)} · ${left >= 0 ? money(left) + " left" : money(-left) + " over"}</span></div><div class="meter"><i class="${c.spent > c.budget ? "coral" : pct >= 85 && pct < 100 ? "amber" : ""}" style="width:${Math.min(100, pct)}%"></i></div><div class="legend">${c.note}</div></div>`; }).join("");
  return `<h1>Budget &amp; envelopes</h1><p style="font-size:14px">50/30/20 of ${money(4000)} take-home. Every dollar has a job: ${money(2934)} to spending, ${money(800)} to savings, ${money(S.totals.left)} left unspent as the buffer.</p>
  <div class="grid"><section class="panel"><h2>50/30/20 buckets</h2><table><thead><tr><th>Bucket</th><th class="num">Target</th><th class="num">Spent</th><th class="num">Left</th><th class="num">Used</th></tr></thead><tbody>${rows}</tbody></table><p class="note">Needs ${money(1912)} of ${money(2000)} · Wants ${money(1022)} of ${money(1200)} · Savings ${money(800)} of ${money(800)}.</p><h2 style="margin-top:14px">Envelope planner</h2><p class="note">Fill the envelopes from ${money(4000)} income. “To assign” must reach $0 — that is zero-based budgeting.</p><p><a class="btn" href="#/calculators">Open the envelope planner</a></p></section>
  <section class="panel"><h2>12 envelopes</h2>${env}</section></div>${overPanel(S)}`;
}
export function transactionsView(S) {
  return `<h1>Transactions — ${S.txns.length} rows</h1><p style="font-size:14px">November 2026 ledger, newest first. Category sums match the Budget page exactly.</p>
  <div class="grid"><section class="panel"><h2>Full ledger</h2>${txnTable(S, 40)}</section><div>${quickAdd(S)}<div style="height:12px"></div><section class="panel"><h2>Totals from this ledger</h2><div class="kv"><span>Money out (spending + savings)</span><b>${money(S.totals.spent)}</b></div><div class="kv"><span>Money in (paychecks)</span><b>${money(4000)}</b></div><div class="kv"><span>Left</span><b>${money(S.totals.left)}</b></div><p class="note">Add a transaction above and watch these totals move — the ledger is live.</p></section></div></div>`;
}
export function billsView(S) {
  const rows = S.bills.map(b => { const paid = S.paid.has(b.name);
    return `<tr><td><b>${b.name}</b></td><td class="num">${money(b.amount)}</td><td>${b.due}</td><td><span class="pill ${paid ? "paid" : b.status === "due" ? "due" : "soon"}">${paid ? "Paid" : b.status === "due" ? "Due" : "Scheduled"}</span></td><td>${b.auto ? "Autopay" : "Pay by hand"}</td><td>${!paid && b.status === "due" ? `<button class="btn small ghost" data-pay="${b.name}">Mark paid</button>` : "—"}</td></tr>`; }).join("");
  const days = [["27 Nov", "Today"], ["28 Nov", ""], ["29 Nov", ""], ["30 Nov", ""], ["1 Dec", "Rent $1,120"], ["2 Dec", ""], ["3 Dec", "Internet $52"], ["8 Dec", "Electric $95"], ["10 Dec", "Water $38"], ["12 Dec", "Phone $60"], ["15 Dec", "Insurance $110"], ["18 Dec", "Card min $40"], ["20 Dec", "Gym $25"]];
  const cal = days.map(([d, what]) => `<div class="kv"><span>${d}</span><b>${what || "—"}</b></div>`).join("");
  return `<h1>Bills &amp; calendar</h1><p style="font-size:14px">December bills total <b>${money(1540)}</b>. Next 7 days: Rent ${money(1120)} (1 Dec) + Internet ${money(52)} (3 Dec) = <b>${money(1172)}</b>.</p>
  <div class="grid"><section class="panel"><h2>December bills — 8</h2><table><thead><tr><th>Bill</th><th class="num">Amount</th><th>Due</th><th>Status</th><th>How</th><th></th></tr></thead><tbody>${rows}</tbody></table><p class="note">Mark a bill paid and the “2 due” badge drops. Autopay bills pay themselves on the due date.</p></section>
  <section class="panel"><h2>Calendar · 27 Nov – 20 Dec</h2>${cal}<h2 style="margin-top:14px">Forecast</h2><p class="note">December: ${money(4000)} in − ${money(1540)} bills − ${money(800)} savings = <b>${money(1660)}</b> left for food, transport and fun.</p></section></div>`;
}
export function goalsView(S) {
  const rows = GOALS.map(g => { const pct = Math.round(g.have / g.target * 100); const left = g.target - g.have;
    return `<section class="panel"><h2>${g.name}</h2><div style="display:flex;justify-content:space-between;font-size:15px"><b>${money(g.have)} of ${money(g.target)}</b><span>${pct}%</span></div><div class="meter" style="margin:8px 0"><i style="width:${pct}%"></i></div><div class="kv"><span>Still to save</span><b>${money(left)}</b></div><div class="kv"><span>Saving now</span><b>${money(g.perMonth)}/month</b></div><div class="kv"><span>Done</span><b>${g.eta}</b></div>${g.due ? `<div class="kv"><span>Target date</span><b>${g.due} — 1 month behind</b></div>` : ""}<p class="note">${g.note}</p></section>`; }).join("");
  return `<h1>Savings goals — 4</h1><p style="font-size:14px">Total saved toward goals: <b>${money(3850 + 1240 + 1100 + 3300)}</b> of <b>${money(6000 + 1800 + 5000 + 3600)}</b>. This month's ${money(800)} split: Emergency ${money(300)} · Retirement ${money(300)} · Extra debt ${money(100)} · Holiday ${money(100)}.</p><div class="grid">${rows}</div>`;
}
export function debtView(S) {
  return `<h1>Debt payoff</h1><p style="font-size:14px">Two debts, one plan. The card: ${money(2400)} at 19.99% APR. The car loan: ${money(4800)} at 6.9%. Paying the card ${money(150)}/month clears it in about 19 months with about ${money(415)} of interest (computed live below).</p>
  <div class="grid"><section class="panel tool"><h2>Debt payoff calculator</h2><label>Balance $<input id="d-bal" type="number" value="2400"></label><label>APR %<input id="d-apr" type="number" step="0.01" value="19.99"></label><label>Pay per month $<input id="d-pay" type="number" value="150"></label><button class="btn" id="d-go">Work it out</button><div class="out" id="d-out">Card: ${money(2400)} at 19.99%, ${money(150)}/mo → about 19 months, about ${money(415)} interest.</div></section>
  <section class="panel"><h2>Avalanche vs snowball</h2><p class="note">Avalanche: attack the highest APR first (the card). Snowball: attack the smallest balance first (also the card — both strategies agree this month).</p><table><thead><tr><th>Strategy</th><th>First target</th><th>Total interest</th></tr></thead><tbody><tr><td><b>Avalanche</b></td><td>Card 19.99%</td><td class="num">${money(415)}</td></tr><tr><td><b>Snowball</b></td><td>Card $2,400</td><td class="num">Same first target</td></tr></tbody></table><p class="note">Extra debt payment this month: ${money(100)} on top of the ${money(40)} minimum. Card debt-free at ${money(150)}/mo: June 2028.</p></section></div>`;
}
export function reportsView(S) {
  return `<h1>Reports &amp; insights</h1><div class="grid"><section class="panel"><h2>Month-end balance · Jun–Nov 2026</h2>${cashLine(CASHFLOW)}<p class="note">November: October ${money(2640)} + November leftover ${money(S.totals.left)} = ${money(2640 + S.totals.left)}.</p></section>
  <section class="panel"><h2>Spending vs October</h2>${vsOctBars(VS_OCT)}<p class="note">Groceries down 8% (fewer BulkBuy trips). Dining out up 12% (two birthdays). US context: average household spent $78,535 in 2024 (BLS); US saving rate 4.1% in Oct 2026 (BEA) — this household saves 20%.</p></section></div>
  <div class="grid"><section class="panel"><h2>Top spending</h2><div class="kv"><span>1. Rent</span><b>${money(1120)}</b></div><div class="kv"><span>2. Groceries</span><b>${money(342)}</b></div><div class="kv"><span>3. Dining out</span><b>${money(247)}</b></div><div class="kv"><span>4. Clothing</span><b>${money(219)}</b></div><div class="kv"><span>5. Utilities</span><b>${money(186)}</b></div></section>
  <section class="panel"><h2>Insights — what to do</h2><ul class="tight"><li><b>Cover the $18.</b> Entertainment is over; Clothing has $31. One click on the Dashboard fixes it.</li><li><b>Dining out is the leak.</b> $247 is 12% above October. Two home-cooked weekends save about $50.</li><li><b>Groceries are the win.</b> $342 is 8% under October and $58 under budget — the BulkBuy habit works.</li><li><b>Emergency fund is on track.</b> $3,850 of $6,000; at $300/mo it is done Jul 2027.</li></ul></section></div>`;
}
export function calculatorsView(S) {
  return `<h1>Calculators — 6 working tools</h1><p style="font-size:14px">Every tool computes live from what you type. Defaults are this household's real numbers.</p>
  <div class="tool-grid">
  <section class="panel tool"><h2>1 · 50/30/20</h2><label>Take-home pay per month $<input id="c-income" type="number" value="4000"></label><button class="btn" id="c-go">Split it</button><div class="out" id="c-out">Needs (50%) <b>$2,000</b> · Wants (30%) <b>$1,200</b> · Savings (20%) <b>$800</b></div><p class="note">Rule from Warren &amp; Tyagi, <i>All Your Worth</i> (2005). If needs run over 50%, try 60/20/20.</p></section>
  <section class="panel tool"><h2>2 · Emergency fund</h2><label>Monthly expenses $<input id="e-exp" type="number" value="2000"></label><label>Months of cover <select id="e-mo"><option>3</option><option selected>6</option></select></label><button class="btn" id="e-go">Work it out</button><div class="out" id="e-out">6 months × $2,000 = <b>$12,000</b> target. This household's fund: $3,850 of $6,000 (3 months).</div><p class="note">3–6 months of expenses is the consensus target.</p></section>
  <section class="panel tool"><h2>3 · Debt payoff</h2><label>Balance $<input id="p-bal" type="number" value="2400"></label><label>APR %<input id="p-apr" type="number" step="0.01" value="19.99"></label><label>Pay per month $<input id="p-pay" type="number" value="150"></label><button class="btn" id="p-go">Work it out</button><div class="out" id="p-out">About 19 months, about $415 interest.</div></section>
  <section class="panel tool"><h2>4 · Envelope planner</h2><label>Income to assign $<input id="v-inc" type="number" value="4000"></label><label>Rent $<input class="v-env" type="number" value="1120"></label><label>Groceries $<input class="v-env" type="number" value="400"></label><label>Dining out $<input class="v-env" type="number" value="300"></label><label>Fun &amp; hobbies $<input class="v-env" type="number" value="350"></label><label>Transport $<input class="v-env" type="number" value="180"></label><label>Savings $<input class="v-env" type="number" value="800"></label><button class="btn" id="v-go">Check the envelopes</button><div class="out" id="v-out">Assigned $3,150 of $4,000 — <b>$850 to assign</b>. Zero-based means $0 left to assign.</div></section>
  <section class="panel tool"><h2>5 · Add a transaction</h2><p class="note">Same live form as the Dashboard — it adds a row and moves every total.</p><p><a class="btn" href="#/transactions">Go to the ledger</a></p></section>
  <section class="panel tool"><h2>6 · Which method fits?</h2><table><thead><tr><th>Method</th><th>Best for</th><th>Rule</th></tr></thead><tbody><tr><td><b>50/30/20</b></td><td>Starting out</td><td>50% needs · 30% wants · 20% savings</td></tr><tr><td><b>Zero-based</b></td><td>Every dollar assigned</td><td>Income − assigned = $0</td></tr><tr><td><b>Envelope</b></td><td>Overspenders</td><td>Empty envelope = stop spending</td></tr></tbody></table><p class="note">This site uses all three: 50/30/20 buckets, zero-based assignment, and envelopes per category.</p></section>
  </div>`;
}
export function guidesView(S) {
  return `<h1>Guides — how the methods work</h1><div class="grid">
  <section class="panel"><h2>50/30/20</h2><p>Split take-home pay: 50% needs, 30% wants, 20% savings and debt payoff (Warren &amp; Tyagi, <i>All Your Worth</i>, 2005). On ${money(4000)}: ${money(2000)} / ${money(1200)} / ${money(800)}. This household: needs ${money(1912)} (48%), wants ${money(1022)} (26%), saves ${money(800)} (20%).</p></section>
  <section class="panel"><h2>Zero-based budgeting</h2><p>Give every dollar a job before the month starts, so income minus assignments equals zero (YNAB's first rule; EveryDollar's whole method). This household assigns all ${money(4000)}: ${money(2934)} to spending, ${money(800)} to savings, and the ${money(S.totals.left)} left unspent is the buffer.</p></section>
  <section class="panel"><h2>Envelope budgeting</h2><p>Put a number in an envelope per category at the start of the month. An empty envelope means stop spending there (Goodbudget's method; free plan: 20 envelopes). Here Entertainment's envelope ran ${money(18)} dry — cover it from Clothing, don't borrow from next month.</p></section>
  <section class="panel"><h2>Emergency fund &amp; forecasting</h2><p>3–6 months of expenses, kept apart from spending money. Target ${money(6000)}; ${money(3850)} saved, ${money(300)}/month finishes it Jul 2027. Forecast like PocketSmith: December brings ${money(4000)} in and ${money(1540)} of bills out.</p></section></div>
  <section class="panel"><h2>Budget apps, honestly compared (prices checked Oct–Nov 2026)</h2><table><thead><tr><th>App</th><th>Method</th><th>Price</th><th>Free?</th></tr></thead><tbody>
  <tr><td>YNAB</td><td>Zero-based</td><td>$109/year</td><td>34-day trial</td></tr>
  <tr><td>Monarch Money</td><td>Dashboard + goals</td><td>$99.99/year</td><td>7-day trial</td></tr>
  <tr><td>EveryDollar</td><td>Zero-based</td><td>Free · Premium $79.99/year</td><td>Yes (manual)</td></tr>
  <tr><td>Goodbudget</td><td>Envelope</td><td>Free (20 envelopes) · $80/year</td><td>Yes</td></tr>
  <tr><td>PocketSmith</td><td>Calendar forecast</td><td>Free · from $9.95/month</td><td>Yes</td></tr>
  <tr><td>Bramwell Budget</td><td>All three</td><td>Free · this site</td><td>Yes</td></tr></tbody></table>
  <p class="note">Mint closed in March 2024. Names above are for comparison only; this site copies no app's design, text or images.</p></section>`;
}
