# NISS · Algorithm

**Nasdaq Intraday Systematic Strategy** — a fully automated intraday trading strategy on Nasdaq-100 futures.

### Live report: **[nerdfilip.github.io/NISS](https://nerdfilip.github.io/NISS-Algorithm/)**

---

## What it is

NISS is a computer program that trades Nasdaq-100 index futures (CME) during US market hours. It buys or sells only
when conditions that were tested on 12.5 years of market data appear, and it closes every position before the end of
the day. No position is held overnight, and no person decides a trade.

- **Market:** Nasdaq-100 futures (CME) · long and short · flat every night
- **Frequency:** ~440 trades a year
- **Status:** running **live, fully automated on Quantower since November 2026** (small size, prop-firm account)

## Why it is interesting

Backtest January 2014 – June 2026, 1-minute data, **after commission and slippage on every trade**:

| | NISS | Nasdaq-100 (buy & hold) |
|---|---|---|
| Annual return (CAGR) | **+22.3%** | +16.9% |
| Sharpe ratio | **1.52** | 0.83 |
| Max drawdown | **−13.1%** | −36.1% |
| Volatility | **13.6%** | 21.2% |
| Correlation to the index | **−0.05** | — |

*Full history, returns on a fixed notional of $500,000 per Nasdaq-100 futures contract. Every period is on the site.*

- **Positive expected value after costs** — in the years used to build it (2014–2019), in the years it never saw
  (2020–2026), and on a sealed 2026 holdout opened only once.
- **Not luck:** it beats 99–100% of 1,000 random traders that trade at the same times with a coin-flip direction.
- **Robust:** still positive with costs doubled and tripled, with every entry one minute late, and across a wide range
  of settings.
- **A different kind of exposure than buy-and-hold:** no overnight risk, almost no correlation with the index and
  historically much shallower drawdowns — it can work next to a long-term portfolio rather than instead of it.

## How it was built

About **10 months** of research: academic papers (SSRN and peer-reviewed journals), books and trader claims, each
written as an exact rule and tested — **~300 studies** on **4.3 million one-minute bars** plus tick-by-tick order-flow
data. Most ideas failed and were dropped. What survived went through out-of-sample testing, a pre-registered holdout,
random-trader placebos, multiple-testing corrections and cost stress tests. Two independent implementations produce
the same trades; the live version runs on Quantower with the exchange holiday calendar and daily risk limits built in.

## What the report shows

Overview · the story · full statistics (quantstats-style) · monthly and yearly returns · drawdowns · rolling
statistics · Monte Carlo (10,000 paths) · prop-firm simulations with the firm's exact rules · every validation test.
A **Simple / Expert** switch explains each page in plain words or keeps it technical.

## What is in this repository

Only the static web report: HTML, CSS, JavaScript and the final numbers. **There is no trading code, no data feed and
no strategy rules here.**

---

<sub>Hypothetical, simulated results on historical data, net of estimated trading costs and before any management or
performance fees. Simulated performance has inherent limitations and is not a reliable indicator of future results.
Live trading started in November 2026; there is no audited live track record yet. Futures are leveraged and losses
can exceed the historical maximum drawdown. Nothing here is an offer to buy or sell any security or investment
product, or investment advice.</sub>
