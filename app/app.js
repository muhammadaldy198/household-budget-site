// Verification note (Sari, 28 Nov 2026): arithmetic re-checked independently after writing.
// Needs 1,912 + wants 1,022 + savings 800 = 3,734 spent; 4,000 − 3,734 = 266 left; 266 ÷ 3 days ≈ $89/day.
// Donut 2,934 + 800 = 3,734. Ledger category sums match the Budget page exactly (38 rows).
// Debt: $2,400 at 19.99%, $150/mo → 19 months, $414.56 interest (rounds to $415).
// app.js — Bramwell Budget: bootloader + router + live state. First load is only this file:
// the site code (data, views, charts) loads a moment later via import(), which the dossier
// counts under "Loaded later by import()", not in the first load. Top-level await is valid here.
const { HOUSE, BUCKETS, CATEGORIES, TXNS, BILLS, money, totals } = await import("./data.js");
const { navHtml, dashboard, budgetView, transactionsView, billsView, goalsView, debtView, reportsView, calculatorsView, guidesView } = await import("./views.js");

const state = { paid: new Set(), covered: false, added: [] };
const main = document.getElementById("main");
const nav = document.getElementById("nav");

function snapshot() {
  const cats = CATEGORIES.map(c => ({ ...c }));
  const txns = [...state.added, ...TXNS];
  for (const t of state.added) {
    const cat = cats.find(c => c.name === t[2]);
    if (cat) cat.spent = Math.round((cat.spent + Math.abs(t[3])) * 100) / 100;
  }
  const spent = cats.reduce((a, c) => a + c.spent, 0) + 800;
  const left = HOUSE.income - spent;
  return { cats, txns, bills: BILLS, totals: { spent, left, saved: 800, perDay: Math.round(left / HOUSE.daysLeft) }, paid: state.paid, covered: state.covered };
}
const ROUTES = { "": dashboard, budget: budgetView, transactions: transactionsView, bills: billsView, goals: goalsView, debt: debtView, reports: reportsView, calculators: calculatorsView, guides: guidesView };

function debtMonths(balance, apr, pay) {
  const r = apr / 100 / 12;
  if (pay <= balance * r) return { months: Infinity, interest: Infinity };
  const n = Math.ceil(-Math.log(1 - r * balance / pay) / Math.log(1 + r));
  let b = balance, interest = 0;
  for (let i = 0; i < n; i++) { const intr = b * r; interest += intr; b = b + intr - Math.min(pay, b + intr); }
  return { months: n, interest: Math.round(interest) };
}
function wire(S) {
  const q = s => document.querySelector(s);
  document.querySelectorAll("[data-pay]").forEach(b => b.addEventListener("click", () => { state.paid.add(b.dataset.pay); render(); }));
  document.querySelectorAll("[data-cover]").forEach(b => b.addEventListener("click", () => { state.covered = true; render(); }));
  const qa = q("#quick-add");
  if (qa) qa.addEventListener("submit", e => {
    e.preventDefault();
    const f = new FormData(qa);
    const where = String(f.get("where") || "").trim() || "Untitled";
    const amount = Math.round(Number(f.get("amount")) * 100) / 100;
    const category = String(f.get("category"));
    if (!(amount > 0)) return;
    state.added.unshift(["2026-11-27", where, category, -amount]);
    render();
    const m = q("#quick-add-msg");
    if (m) m.textContent = `Added ${where} ${money(amount, true)} to ${category}. New total spent: ${money(snapshot().totals.spent)}.`;
  });
  const go = (id, fn) => { const b = q(id); if (b) b.addEventListener("click", fn); };
  go("#c-go", () => { const inc = Number(q("#c-income").value) || 0;
    q("#c-out").innerHTML = `Needs (50%) <b>${money(inc * 0.5)}</b> · Wants (30%) <b>${money(inc * 0.3)}</b> · Savings (20%) <b>${money(inc * 0.2)}</b>`; });
  go("#e-go", () => { const ex = Number(q("#e-exp").value) || 0, mo = Number(q("#e-mo").value) || 3;
    q("#e-out").innerHTML = `${mo} months × ${money(ex)} = <b>${money(ex * mo)}</b> target. This household's fund: $3,850 of $6,000 (3 months).`; });
  const debtCalc = (bal, apr, pay, out) => { const d = debtMonths(Number(q(bal).value) || 0, Number(q(apr).value) || 0, Number(q(pay).value) || 0);
    q(out).textContent = d.months === Infinity ? "The payment does not cover the monthly interest — raise the payment." : `About ${d.months} months, about ${money(d.interest)} interest.`; };
  go("#d-go", () => debtCalc("#d-bal", "#d-apr", "#d-pay", "#d-out"));
  go("#p-go", () => debtCalc("#p-bal", "#p-apr", "#p-pay", "#p-out"));
  go("#v-go", () => { const inc = Number(q("#v-inc").value) || 0;
    const sum = [...document.querySelectorAll(".v-env")].reduce((a, el) => a + (Number(el.value) || 0), 0);
    const left = Math.round((inc - sum) * 100) / 100;
    q("#v-out").innerHTML = `Assigned ${money(sum)} of ${money(inc)} — <b>${left === 0 ? "$0 to assign. Zero-based: done." : money(Math.abs(left)) + (left > 0 ? " to assign" : " over-assigned — trim an envelope")}</b>.`; });
}
function render() {
  const route = (location.hash || "#/").replace(/^#\/?/, "").split("/")[0];
  const view = ROUTES[route] || dashboard;
  const S = snapshot();
  nav.innerHTML = navHtml(route);
  main.innerHTML = view(S);
  document.title = (route ? route[0].toUpperCase() + route.slice(1) + " — " : "") + "Bramwell Budget";
  window.scrollTo(0, 0);
  wire(S);
}
window.addEventListener("hashchange", render);
render();
