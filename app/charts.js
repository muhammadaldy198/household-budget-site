// charts.js — Bramwell Budget: hand-drawn SVG charts, no library. One job: turn numbers into SVG.
// Revision note (Sari, 28 Nov 2026): donut slices are the 12 categories plus Savings transfers,
// so the donut total always equals the Spent card — never a bucket donut on the cover.
import { money } from "./data.js";
const COLORS = ["#1d3050", "#e4572e", "#f2a541", "#1f7a6d", "#7a4a8a", "#3e7cb1", "#c0392b", "#8a6100", "#4a6b2a", "#a34a28", "#5b7fa6", "#946b2d", "#2e6f5e"];
export function donut(slices, total, size) {
  const cx = 110, cy = 110, r = 88, w = 30;
  let a0 = -Math.PI / 2, parts = "";
  slices.forEach((s, i) => {
    const frac = s.spent / total, a1 = a0 + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    parts += `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${COLORS[i % COLORS.length]}" stroke-width="${w}"/>`;
    a0 = a1;
  });
  const legend = slices.map((s, i) => `<div style="display:flex;justify-content:space-between;gap:8px;font-size:13px;padding:2px 0"><span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${COLORS[i % COLORS.length]};margin-right:6px"></i>${s.name}</span><b>${money(s.spent)}</b></div>`).join("");
  return `<div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center"><svg width="${size}" height="${size}" viewBox="0 0 220 220" role="img" aria-label="Donut chart of spending by category, total ${money(total)}">${parts}<text x="110" y="104" text-anchor="middle" font-size="21" font-weight="700" fill="#16233a" font-family="Georgia,serif">${money(total)}</text><text x="110" y="124" text-anchor="middle" font-size="11" fill="#5a6b80">spent in November</text></svg><div style="flex:1;min-width:200px;display:grid;grid-template-columns:1fr 1fr;gap:0 14px;align-content:start">${legend}</div></div>`;
}
export function hbars(rows, maxVal) {
  return rows.map(r => {
    const pct = Math.min(100, Math.round(r.spent / r.budget * 100));
    const over = r.spent > r.budget;
    const cls = over ? "bar-fill over" : (r.bucket === "wants" ? "bar-fill want" : "bar-fill");
    return `<div class="bar-row"><span>${r.name}</span><div class="bar-track"><div class="${cls}" style="width:${Math.min(100, pct)}%"></div></div><span style="text-align:right;font-variant-numeric:tabular-nums">${money(r.spent)} / ${money(r.budget)}${over ? " · +" + money(r.spent - r.budget) : ""}</span></div>`;
  }).join("");
}
export function paceLine(points) {
  const W = 560, H = 190, PL = 44, PB = 24, PT = 12, PR = 10;
  const maxY = 4000, maxX = 30;
  const X = d => PL + (d / maxX) * (W - PL - PR);
  const Y = v => PT + (1 - v / maxY) * (H - PT - PB);
  const line = pts => pts.map((p, i) => (i ? "L" : "M") + X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1)).join(" ");
  const grid = [0, 1000, 2000, 3000, 4000].map(v => `<line x1="${PL}" y1="${Y(v)}" x2="${W - PR}" y2="${Y(v)}" stroke="#e3e9ef"/><text x="${PL - 5}" y="${Y(v) + 4}" text-anchor="end" font-size="10" fill="#5a6b80">$${v.toLocaleString()}</text>`).join("");
  const days = [1, 10, 20, 30].map(d => `<text x="${X(d)}" y="${H - 6}" text-anchor="middle" font-size="11" fill="#5a6b80">Nov ${d}</text>`).join("");
  return `<svg width="100%" viewBox="0 0 ${W} ${H}" role="img" aria-label="Spending pace line: actual spending versus the even pace to $4,000">${grid}<path d="${line(points.map(p => [p[0], p[2]]))}" fill="none" stroke="#c9d3de" stroke-width="2" stroke-dasharray="5 4"/><path d="${line(points.map(p => [p[0], p[1]]))}" fill="none" stroke="#e4572e" stroke-width="2.5"/>${days}<text x="${X(27)}" y="${Y(3734) - 8}" text-anchor="end" font-size="15" font-weight="700" fill="#e4572e">Actual $3,734</text><text x="${X(27)}" y="${Y(3600) + 18}" text-anchor="end" font-size="15" fill="#5a6b80">Even pace $3,600</text></svg>`;
}
export function cashLine(rows) {
  const W = 560, H = 180, PL = 44, PB = 22, PT = 14, PR = 10;
  const min = 2000, max = 4200;
  const X = i => PL + (i / (rows.length - 1)) * (W - PL - PR);
  const Y = v => PT + (1 - (v - min) / (max - min)) * (H - PT - PB);
  const pts = rows.map((r, i) => X(i).toFixed(1) + "," + Y(r[1]).toFixed(1)).join(" ");
  const dots = rows.map((r, i) => `<circle cx="${X(i)}" cy="${Y(r[1])}" r="4" fill="#1f7a6d"/><text x="${X(i)}" y="${Y(r[1]) - 9}" text-anchor="middle" font-size="11" font-weight="700" fill="#16233a">$${r[1].toLocaleString()}</text><text x="${X(i)}" y="${H - 5}" text-anchor="middle" font-size="11" fill="#5a6b80">${r[0]}</text>`).join("");
  return `<svg width="100%" viewBox="0 0 ${W} ${H}" role="img" aria-label="Month-end balance, June to November 2026"><polyline points="${pts}" fill="none" stroke="#1f7a6d" stroke-width="2.5"/>${dots}</svg>`;
}
export function vsOctBars(rows) {
  return rows.map(r => {
    const ch = Math.round((r[2] - r[1]) / r[1] * 100);
    const w = Math.min(100, Math.round(r[2] / 400 * 100));
    const sign = ch > 0 ? "+" : "";
    const col = ch > 0 ? "#c0392b" : "#1f7a6d";
    return `<div class="bar-row"><span>${r[0]}</span><div class="bar-track"><div class="bar-fill" style="width:${w}%;background:${col}"></div></div><span style="text-align:right">${money(r[2])} · <b style="color:${col}">${sign}${ch}%</b> vs Oct</span></div>`;
  }).join("");
}
