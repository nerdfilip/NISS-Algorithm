# NISS

**Nasdaq Intraday Systematic Strategy.** A fully automated intraday strategy on Nasdaq-100 futures.

**Live report:** [nerdfilip.github.io/NISS-Algorithm](https://nerdfilip.github.io/NISS-Algorithm/)

## Overview

NISS is a computer program that trades during US market hours. It buys or sells only when a condition tested on market
data appears, and closes every position before the end of the day. No person decides a trade.

| | |
|---|---|
| **Market** | Nasdaq-100 index futures (CME) |
| **Direction** | Long and short |
| **Overnight positions** | None |
| **Status** | Running in real time on Quantower since November 2026, at small size |
| **Account** | Prop firm: evaluation passed in December 2026, now funded |

## Results

Simulated backtest, June 2010 to November 2026, on 1-minute data, after commission and slippage on every trade.

| | NISS | Nasdaq-100, buy and hold |
|---|---:|---:|
| Total return | **+1,792%** | +1,198% |
| Annual return (CAGR) | **+19.6%** | +16.9% |
| Sharpe ratio | **1.41** | 0.85 |
| Max drawdown | **−13.1%** | −36.1% |
| Correlation to the index | **−0.04** | |

Returns are measured on the full value of the contracts traded, without leverage.

## Validation

| Test | Result |
|---|---|
| Years used to build the rules, 2014–2019 | Positive after costs |
| Years never used to build them, 2020–2026 | Positive after costs |
| Nasdaq-100 ETF (QQQ), 2000–2010 | Passed: +787%, against −40% for buy and hold |
| Months after the report's data | Passed |
| Futures, 2010–2013 | Not passed: positive, but not statistically significant |
| 1,000 random traders, same times, coin-flip direction | Beats 99–100% of them |

The rule for passing each test on unseen data was written before the test was run.

## Limits

- It falls behind the index in strong rising years (ahead in 7 of 17 calendar years). It gains most when the market falls.
- The real-time history is short, and there is no audited live track record.

## The report

A static page in HTML, CSS and JavaScript, with no server, cookies or tracking. It works on computers and phones.

| Section | Pages |
|---|---|
| Introduction | Overview, Why NISS |
| Results | Statistics, Returns, Drawdowns, Rolling |
| Simulations | Monte Carlo, Prop firm |
| Evidence | Validation, Track log, Changelog |
| Summary | Conclusions, Disclosures |

The Simple / Expert switch in the menu changes between plain-language and technical explanations.

## Repository contents

Only the web report: summary statistics, month-end curves and the weekly balance of the evaluation account. It contains
no trading code, no strategy rules, and no daily or trade-by-trade data.

## Disclaimer

Hypothetical, simulated results on historical data, net of estimated trading costs and before any management or
performance fees. Simulated performance has inherent limitations and is not a reliable indicator of future results.
Futures are leveraged, and losses can exceed the historical maximum drawdown. Nothing here is an offer to buy or sell
any security or investment product, or investment advice.
