# Bramwell Budget

[![Bounty](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/muhammadaldy198/household-budget-site/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/muhammadaldy198/household-budget-site/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)

**Bramwell Budget** — the Bramwell household's working budget site for November 2026. A fictional sample household (Dana & Alex Bramwell, 2 adults + 2 kids, Portland OR) with take-home pay of $4,000/month, tracked to the dollar.

- **9 pages, all linked:** Dashboard · Budget · Transactions · Bills · Goals · Debt · Reports · Calculators · Guides
- **12 categories, 38 transactions, 8 bills, 4 savings goals, 3 methods** (50/30/20, zero-based, envelope)
- **6 working tools:** 50/30/20 splitter · emergency-fund calculator · debt-payoff calculator (avalanche vs snowball) · envelope planner (to-assign must reach $0) · live add-transaction form · method comparison
- **5 charts, 3 on the cover:** category donut ($3,734) · budget-vs-actual bars · spending-pace line · 6-month cash-flow line · spending-vs-October bars
- **Verified arithmetic:** income $4,000 − spent $3,734 = $266 left · ~$89/day for 3 days · donut slices sum to $3,734 exactly · every ledger category reconciles with the Budget page
- **First load ≤ 14 KB gzip** (vanilla JS + CSS, hand-drawn SVG charts, zero network requests, zero frameworks)

## How it works

`app/data.js` is the single source of truth — every page renders from it, so no page can disagree with another. `app/charts.js` draws the SVG charts. `app/views.js` renders one page per route (hash routing). `app/app.js` routes and wires the live controls (mark bills paid, cover an over-budget category, add transactions, all six calculators).

Serve locally with `node serve.ts`, then open http://localhost:8080.

## Referral

Built with [make.fun](https://make.fun?ref=3p0axm2p) — [join with my referral link](https://make.fun?ref=3p0axm2p).
