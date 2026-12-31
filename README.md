# NISS · Algorithm

**Nasdaq Intraday Systematic Strategy** — a fully automated intraday trading strategy on Nasdaq-100 futures.

### 👉 Live report: **[nerdfilip.github.io/NISS-Algorithm](https://nerdfilip.github.io/NISS-Algorithm/)**

---

## What it is

NISS is a computer program that trades Nasdaq-100 index futures (CME) during US market hours. It buys or sells only
when conditions that were tested on market data appear, and it closes every position before the end of the day. No
position is held overnight, and no person decides a trade.

- **Market:** Nasdaq-100 futures (CME) · long and short · flat every night
- **Status:** running **in real time, fully automated on Quantower since November 2026** (small size, prop-firm account: evaluation passed in
  December 2026, now funded)

## Why it is interesting

Backtest June 2010 – November 2026, 1-minute data, **after commission and slippage on every trade**:

| | NISS | Nasdaq-100 (buy & hold) |
|---|---|---|
| Total return | **+1,792%** | +1,198% |
| Annual return (CAGR) | **+19.6%** | +16.9% |
| Sharpe ratio | **1.41** | 0.85 |
| Max drawdown | **−13.1%** | −36.1% |
| Correlation to the index | **−0.04** | — |

*Returns on capital equal to the full value of the contracts traded (no leverage). Every period is on the site.*

- **Positive expected value after costs** — in the years used to build it (2014–2019) and in the years it never saw
  (2020–2026).
- **Tested on data it had never seen**, with the rule written first: the Nasdaq-100 ETF (QQQ) 2000–2010
  (+787% vs −40% buy & hold) and the months after the report passed; futures 2010–2013 were positive but
  not statistically significant — shown on the site as they came out.
- **Not the same as buy & hold:** ahead over the whole history and with a fraction of the drawdown, but behind in
  strong rising years (ahead in 7 of 17 calendar years); it gains most when the market falls.
- **Not luck:** it beats 99–100% of 1,000 random traders that trade at the same times with a coin-flip direction.

## How the site works

A single static page — HTML, CSS and JavaScript, no server, no cookies, no tracking. The numbers are written into the
page when the report is built; the page only draws them. Tabs: Overview · Why NISS · Statistics · Returns ·
Drawdowns · Rolling · Monte Carlo · Prop firm · Validation · Track log · Changelog · Conclusions · Disclosures. The **Simple / Expert** switch in the menu
explains every page in plain words or keeps it technical; the period buttons switch between the years used to build
the rules and the years it never saw. Works on phones (charts and tables adapt to the screen).

## What is in this repository

Only the static web report. **No trading code, no data, no strategy rules**: the page holds summary statistics and
month-end curves, plus the weekly balance of the evaluation account — no daily or trade-by-trade series.

---

<sub>Hypothetical, simulated results on historical data, net of estimated trading costs and before any management or
performance fees. Simulated performance has inherent limitations and is not a reliable indicator of future results.
It has run in real time on a prop-firm account since November 2026; there is no audited live track record. Futures are leveraged and losses
can exceed the historical maximum drawdown. Nothing here is an offer to buy or sell any security or investment
product, or investment advice.</sub>
