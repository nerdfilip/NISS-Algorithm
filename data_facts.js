window.META = {
  name: "Nasdaq Intraday Systematic Strategy",
  short: "NISS",
  title: "NISS · Algorithm",
  tagline: "Systematic intraday · Nasdaq-100 futures",
  updated: "December 2026",
  year: 2026,
  disclaimer: "Hypothetical, simulated results on historical data, net of estimated trading costs and before any management or performance fees. Simulated performance has inherent limitations and is not a reliable indicator of future results. This document is not an offer to buy or sell any security or investment product."
};
window.FACTS = {
  keyFacts: [
    ["Market", "Nasdaq-100 index futures (CME)"],
    ["Style", "Systematic, fully automated, intraday — long and short"],
    ["Overnight risk", "None: every position is closed before the cash close"],
    ["Frequency", "~440 trades a year"],
    ["History", "June 2010 – November 2026, 1-minute data"],
    ["Extra history", "Nasdaq-100 ETF (QQQ) 2000 – 2010, as a separate test"],
    ["Costs", "Commission and slippage included in every figure"],
    ["Validation", "Rules built on 2014–2019 · confirmed on 2020–2026 · tested on data never seen: 2000–2013 and the months after June 2026"]],
  tests: [
    { g: "Out-of-sample evidence", items: [
      ["Out-of-sample period", "Rules frozen on 2014–2019 and never re-tuned. Sharpe {IS_SHARPE} in-sample → {OOS_SHARPE} out-of-sample (2020–2026).", "pass"],
      ["Pre-registered holdout", "{HOLD_RANGE} locked away with a data fingerprint and opened once, after the decision rule was written: {HOLD_RET}, Sharpe {HOLD_SHARPE} — better than {HOLD_PCTL} of all earlier windows of the same length.", "pass"],
      ["Statistical significance", "Mean daily return t-test: {IS_P} in-sample, {OOS_P} out-of-sample; Holm correction for multiple tests.", "pass"]] },
    { g: "Is it skill or luck?", items: [
      ["Random-direction test", "1,000 portfolios with identical timing, size and costs but coin-flip direction: the strategy beats 99–100% of them in every period.", "pass"],
      ["Market exposure", "Daily correlation with the Nasdaq-100 {CORR}, beta {BETA}; alpha t-stat 3.3 / 3.8; short trades earn 42–45% of the profit.", "pass"],
      ["Bootstrap confidence interval", "Block-bootstrap 95% interval for the out-of-sample Sharpe: {CI_LO} – {CI_HI}, entirely above zero.", "pass"]] },
    { g: "Robustness", items: [
      ["Execution delay", "Every entry one minute later: Sharpe 1.24 in-sample / 1.39 out-of-sample (points basis) — still clearly positive.", "pass"],
      ["Transaction-cost stress", "Costs doubled and tripled: Sharpe {C2} and {C3} over the full history.", "pass"],
      ["Parameter sensitivity", "Settings moved over a wide range: a broad plateau; no other choice beats the default out-of-sample (p = 0.96).", "pass"],
      ["Walk-forward re-selection", "Re-choosing the settings every year did worse than keeping the default — no benefit from tuning.", "pass"],
      ["Calendar effects", "No weekday significantly different (Holm p = 1.0).", "pass"],
      ["Exchange holidays", "No trades on holidays or early-close days, in the backtest and live (verified 2014–2026).", "pass"]] },
    { g: "Implementation", items: [
      ["Independent implementations", "Two independent code bases produced the same trades on the same days.", "pass"],
      ["Proposed modifications", "14 modifications tested under the same pre-registered rule: 2 adopted, 12 rejected (no improvement out-of-sample).", "info"]] }],
  process: [
    ["Pre-registration", "Every test's decision rule is written before it is run. A change is adopted only if it is better in-sample and confirmed out-of-sample."],
    ["Data sets", "Build (2014–2019), confirm (2020 – Jan 2026), holdout (Feb – Jun 2026, opened once), then data never used before: futures 2010–2013, QQQ 2000–2010 and the months after June 2026."],
    ["Multiple-testing control", "Holm-adjusted p-values; random-direction placebo tests."],
    ["Realistic costs", "Commission + slippage per trade in every number; stress-tested at 2× and 3×."]],
  disclosures: [
    ["Simulated results", "All figures are hypothetical, produced by applying fixed rules to historical data. They do not represent actual trading and may not reflect liquidity, execution delays or other market factors."],
    ["Track record", "The algorithm has been running in real time, fully automated on the Quantower platform, since November 2026, at small size: first on a prop-firm evaluation account, passed in December 2026, now on a funded one (see Track log). There is no audited live track record yet; one is being built and will be reported against the risk limits in this document."],
    ["Returns basis", "Returns are on a fixed notional capital per trading unit (stated on the Overview), compounded daily for the statistics. Dollar figures are not compounded."],
    ["Costs and fees", "Commission and slippage are included. Management and performance fees, financing costs and interest on cash are not."],
    ["Benchmark", "Nasdaq-100 futures, regular-session close to close, price only (no dividends) — shown for context, not as a target."],
    ["Capacity", "Nasdaq-100 futures are among the most liquid futures contracts. Execution at size has not been tested; capacity should be assessed with live fills."],
    ["Risks", "Losses can exceed the historical maximum drawdown. Market structure, volatility regimes and exchange rules can change. Futures are leveraged instruments."]],
  prop: {
    account: [["Account", "$50,000 futures prop-firm account"], ["Evaluation", "profit target $3,000 · $2,000 end-of-day trailing drawdown · 40% consistency rule"],
      ["Funded", "same drawdown, no consistency rule · payout: 50% of profit, $500 – $2,000, 90% to the trader"], ["Fees", "$88.90 per evaluation, included in every number"],
      ["Method", "the algorithm's real daily results, starting on every trading day of the history, run for 12 months through evaluation → funded → payouts with the firm's exact rules"]],
    periods: ["2014–2019", "2020–2026", "2024–2026"],
    med: [6737, 11904, 13332], bad: [102, 4102, 4326], pos: [91, 100, 100], cash: [1511, 978, 889],
    first: [54, 34, 43], evals: [26, 29, 29], pass: [38, 43, 41], dpass: [10, 8, 8],
    npay: [1.3, 1.1, 1.0], perpay: [886, 928, 894], dfirst: [13, 10, 10],
    random: { rows: [["Evaluation pass rate", ["57%", "21%"], ["66%", "23%"], ["60%", "21%"]], ["Payouts per funded account", ["2.23", "0.84"], ["2.24", "0.86"], ["2.13", "0.76"]],
      ["$ per funded account", ["$1,795", "$574"], ["$1,835", "$595"], ["$1,656", "$508"]], ["$ value per evaluation, after the fee", ["$875", "−$28"], ["$1,061", "−$12"], ["$846", "−$47"]]],
      beats: ["100%", "100%", "99%"] }
  }
};
window.ABOUT = {
  why: ["Trading is full of ideas that sound good. NISS started from a simple question: which of them survive an honest test, with real costs, on years they have never seen?",
    "Most did not. What survived became one program that takes every trade by itself, so that fear, greed and a bad day have no say."],
  intro: "NISS is a computer program that trades Nasdaq-100 futures - a contract that rises and falls with the 100 largest companies on the Nasdaq exchange (Apple, Microsoft, Nvidia ...). Every trading day it watches the market during US hours, buys or sells only when conditions that were tested on more than twenty-five years of data appear, and closes every position before the end of the day. No position is ever held overnight, and no person decides a trade.",
  numbers: [["1 year", "of research and testing"], ["400", "strategies and concepts tested"], ["7.1 million", "one-minute price bars analysed"], ["27 years", "of market history, 2000 - 2026"], ["14", "proposed changes tested, 2 adopted"], ["Running", "fully automated on Quantower since Nov 2026"]],
  journey: [
    ["Research", "About a year of reading and testing: academic papers (SSRN and peer-reviewed journals on market microstructure, intraday returns and futures markets), books, and many claims made online by traders. About 400 strategies and concepts, each written down as an exact rule before it was tested."],
    ["Testing on real data", "Each rule was run on 4.3 million one-minute bars of Nasdaq-100 futures from 2014 to 2026, with commission and slippage charged on every trade; order-flow ideas were also tested on tick-by-tick exchange data. Most ideas did not survive honest testing and were dropped."],
    ["Data it had never seen", "When the rules were final they were run, unchanged, on data never used before: Nasdaq-100 futures from 2010 to 2013, ten years of the Nasdaq-100 ETF (QQQ) from 2000 to 2010 - the dot-com crash and 2008 - and the months after the report's data. The decision rule for each test was written first. Two tests passed; on 2010 - 2013 the result was positive but too small to be statistically significant, and it is shown as it came out."],
    ["Separating skill from luck", "What survived was compared with random traders that enter at the same times with a coin-flip direction, with the same costs. The strategy beats 99 - 100% of them in every period. Results were checked for statistical significance with corrections for the number of ideas tried."],
    ["Careful optimisation", "Very few settings, all chosen on 2014 - 2019 only. 2020 - 2026 was never used to choose anything - it is the out-of-sample test. A final period (February - June 2026) was locked away and opened once, after the decision rule was written."],
    ["Robustness", "Costs doubled and tripled, every entry one minute late, settings moved over a wide range, single years and best days removed: the result stays positive. 14 proposed improvements were tested under the same pre-registered rule; only 2 were adopted."],
    ["Building it", "Two independent code bases were written and produce the same trades on the same days. The live version runs on Quantower, with the exchange holiday calendar, daily risk limits and automatic position closing built in."],
    ["Live", "Since November 2026 the algorithm runs in the real market, fully automated, at small size, first on a prop-firm evaluation account - the paid test a firm asks for before it opens a funded account. It passed in December 2026. What it has done so far is on the Track log page, updated from its own log."]],
  beginners: [
    ["Return", "How much the account grew. +20% a year means $10,000 became $12,000 in a year."],
    ["Drawdown", "The biggest drop from a high point before a new high is made - how much you would have been down at the worst moment."],
    ["Sharpe ratio", "Return divided by how bumpy the ride was. Above 1 is good, above 2 is rare for a real strategy."],
    ["Benchmark", "What simply buying and holding the Nasdaq-100 would have done over the same days - the comparison every strategy must beat."],
    ["In-sample / out-of-sample", "The years used to design the rules (2014 - 2019) and the years the rules never saw: 2020 - 2026, and older data from 2000 - 2013. Only these show if the rules really work."],
    ["Monte Carlo", "Thousands of possible futures built by reshuffling real past results - a range of what could happen next, good and bad."],
    ["Prop firm", "A company that lends trading capital to traders who pass a test (the evaluation) and shares the profits. The rules are strict: a fixed loss limit ends the account."]],
  experts: [
    ["Data", "CME Nasdaq-100 futures, 1-minute OHLCV, Jun 2010 - Nov 2026 (2010 - 2013 used only as an unseen test; Jul - Nov 2026 after the report, 11 days with gaps filled from the micro contract after checking both agree); continuous series, ratio back-adjusted at the roll; New York time; regular session only. QQQ 1-minute 2000 - 2010 as a separate unseen test."],
    ["Execution model", "Decisions use past data only and are filled afterwards, at the next available price; commission and slippage on every trade; no look-ahead in any input."],
    ["Statistics", "Daily returns on a fixed notional; Sharpe, Sortino, probabilistic Sharpe, block-bootstrap confidence intervals, Holm-adjusted p-values, random-direction placebo (1,000 runs)."],
    ["Overfitting control", "Few parameters, chosen in-sample only; out-of-sample never used for selection; pre-registered decision rules; sensitivity plateau; walk-forward re-selection did not help; sealed holdout opened once; unseen-data tests reported whatever the outcome."],
    ["Prop simulation", "Real daily equity paths through the firm's exact rules (trailing drawdown, daily loss limit, consistency rule, payout rules, fees), started on every trading day and run for 12 months."]]
};
window.WHY = {
  market: "Measured on the real futures market, with commission and slippage on every trade - not on the rules of any account type. A prop-firm account is only one way to run it; the same signals can run on a regular futures account. Running in real time on Quantower since November 2026: one evaluation passed, now on a funded account.",
  note: "Simulated backtest results - see Validation and Disclosures. In real time since November 2026: see Track log. Not an offer or investment advice."
};
window.DAY = {
  steps: [
    ["Watch", "From the US open, the program follows the market minute by minute."],
    ["Enter", "It buys or sells short only when a condition it was tested on appears. No person decides."],
    ["Exit", "The position is closed the same day, by rule."],
    ["Flat", "Nothing is held overnight. The next day starts from zero."]],
  note: "A drawing to explain the idea, not a real trade."
};
window.PLAIN = {
  overview: "A program that trades the Nasdaq-100 by itself: in when a tested condition appears, out the same day. Here is what it did over sixteen years, next to simply holding the index.",
  story: "Why it was made, what sets it apart from systems that stop working, what it does not do, and how it was built.",
  statistics: "Every number professionals look at, on one screen: the strategy in white, the Nasdaq-100 over the same days in grey. Point at any line, or tap it, to see what it means and how it changed from period to period.",
  returns: "Every month and every year, in green (gain) or red (loss). A good strategy is not one that never loses, but one whose losing months stay small.",
  drawdowns: "The worst stretches: how far the account fell from its high and how long it took to recover. This is the pain you need to be able to sit through.",
  rolling: "The same statistics measured over a moving window, to see if the strategy was steady or only worked in a few lucky periods.",
  montecarlo: "Thousands of possible next months and years, built by reshuffling real past results. It shows the range of outcomes - including bad ones - not a promise.",
  prop: "A prop firm sells a test, the evaluation. Pass it and you get a funded account and keep 90% of every payout.",
  validation: "Every test meant to show whether the results are luck, including years it had never seen. The rules for passing were written before each test, and every result is shown as it came out, including the one that did not pass.",
  track: "What the algorithm has really done outside the backtest, account by account, good or bad.",
  conclusions: "The case for it and the case against it, with the numbers behind each point.",
  disclosures: "The fine print: what these numbers are, and what they are not."
};
window.DATASETS = { nq: "Futures 2010\u2060–\u20602026", qqq: "QQQ 2000\u2060–\u20602010" };
window.PLAIN_QQQ = {
  overview: "The same rules, run unchanged on the Nasdaq-100 ETF (QQQ) from 2000 to 2010 - years that include the dot-com crash and 2008 and were never used to build them. Compare it with simply holding QQQ over the same days.",
  statistics: "Every number for the QQQ test in white, next to buying and holding QQQ over the same days in grey. Point at any line, or tap it, to see what it means.",
  montecarlo: "Thousands of possible next months and years, built by reshuffling the strategy's real QQQ results from 2000 - 2010. A range of outcomes, not a promise.",
  validation: "Why the QQQ data set exists, the rule decided before the test, and how it came out."
};
window.MOBILE = {
  disclaimer: "Hypothetical, simulated results on historical data, after estimated trading costs and before fees. Not a reliable indicator of future results. Not an offer to buy or sell any security or investment product.",
  about: ["Many trading ideas sound good. Which ones survive an honest test, with real costs, on years they have never seen?",
    "Most did not. What survived became one program that takes every trade by itself, without fear or greed."],
  plain: {
    overview: "A program that trades the Nasdaq-100 by itself and is out the same day. Sixteen years, next to holding the index.",
    story: "Why it was made, why it has held, and what it does not do.",
    statistics: "Strategy in white, Nasdaq-100 in grey. Tap a line to see what it means.",
    returns: "Green = gain, red = loss. What matters: losing months stay small.",
    drawdowns: "How far the account fell from its high, and how long it took to recover.",
    rolling: "Steady, or lucky for a while? The same statistics over a moving window.",
    montecarlo: "Thousands of possible futures from reshuffled past results. A range, not a promise.",
    prop: "Pass a paid test, the evaluation. Get a funded account and keep 90% of every payout.",
    validation: "Is it luck? The rules were written before each test, and every result is shown, passed or not.",
    track: "What it has really done outside the backtest, good or bad.",
    conclusions: "For and against, with the numbers.",
    disclosures: "What these numbers are, and what they are not." },
  plainQQQ: {
    overview: "The same rules, unchanged, on the Nasdaq-100 ETF (QQQ), 2000 - 2010: years never used to build them.",
    statistics: "Strategy in white, holding QQQ in grey. Tap a line to see what it means.",
    montecarlo: "Thousands of possible futures from reshuffled QQQ results, 2000 - 2010. A range, not a promise.",
    validation: "Why this data set exists, and how the test came out." },
  noteQQQ: "QQQ, 2000 – 2010: the same rules on years never used to build them. Never added to the futures results.",
  noteProp: "The prop-firm simulation always uses the futures (2010 – 2026), not QQQ.",
  why: {
    market: "The real futures market, with commission and slippage on every trade. A prop-firm account is only one way to run it. On Quantower in real time since November 2026: one evaluation passed, now on a funded account.",
    note: "Simulated backtest results. Not an offer or investment advice.",
    intro: "NISS trades Nasdaq-100 futures, a contract that follows the 100 largest companies on the Nasdaq exchange. It watches the market during US hours, trades only when a tested condition appears, and closes everything the same day. No person decides a trade." },
  day: {
    Watch: "Follows the market from the US open.", Enter: "Buys or sells short on a tested condition.", Exit: "Closes the same day, by rule.", Flat: "Holds nothing overnight.", note: "A drawing, not a real trade." },
  facts: {
    "Style": "Automated, intraday, long and short", "Overnight risk": "None: closed before the cash close", "Extra history": "QQQ 2000 – 2010, a separate test", "Costs": "Included in every figure",
    "Validation": "Built on 2014–2019, confirmed on 2020–2026, tested on unseen data: 2000–2013 and after June 2026" },
  factsQQQ: {
    "Role": "A test on unseen data, not part of the futures results", "Rules": "The futures rules, unchanged", "Costs": "Futures cost model; decision taken at 3× costs", "Benchmark": "Buy & hold QQQ, close to close, no dividends" },
  account: { "Method": "the backtest's daily results, started on every trading day and run for 12 months with the firm's exact rules" },
  tests: {
    "Out-of-sample period": "Rules frozen on 2014–2019. Sharpe {IS_SHARPE} there → {OOS_SHARPE} on 2020–2026.",
    "Pre-registered holdout": "{HOLD_RANGE}, locked away and opened once: {HOLD_RET}, Sharpe {HOLD_SHARPE}, better than {HOLD_PCTL} of earlier windows.",
    "Statistical significance": "Average day above zero: {IS_P} in-sample, {OOS_P} out-of-sample, Holm-corrected.",
    "Random-direction test": "Beats 99–100% of 1,000 coin-flip portfolios with the same timing, size and costs, in every period.",
    "Market exposure": "Daily correlation {CORR}, beta {BETA}. Short trades earn 42–45% of the profit.",
    "Bootstrap confidence interval": "Out-of-sample Sharpe, 95% interval: {CI_LO} – {CI_HI}, all above zero.",
    "Execution delay": "Every entry one minute late: Sharpe 1.24 in-sample, 1.39 out-of-sample (points basis).",
    "Transaction-cost stress": "Costs doubled and tripled: Sharpe {C2} and {C3}, full history.",
    "Parameter sensitivity": "A broad plateau: no other setting beats the default out-of-sample (p = 0.96).",
    "Walk-forward re-selection": "Re-choosing the settings every year did worse than the default.",
    "Exchange holidays": "No trades on holidays or early-close days (verified 2014–2026).",
    "Independent implementations": "Two separate code bases, the same trades on the same days.",
    "Proposed modifications": "14 tested under one pre-registered rule: 2 adopted, 12 rejected." },
  process: {
    "Pre-registration": "The decision rule is written before the test. A change must be better in-sample and confirmed out-of-sample.",
    "Data sets": "Build 2014–2019, confirm 2020 – Jan 2026, holdout Feb – Jun 2026 (opened once), then unseen data: futures 2010–2013, QQQ 2000–2010 and after June 2026.",
    "Realistic costs": "Commission and slippage in every number; stressed at 2× and 3×." },
  journey: {
    "Research": "A year of papers, books and traders' claims. About 400 strategies and concepts, each written as an exact rule before testing.",
    "Testing on real data": "4.3 million one-minute bars, 2014 - 2026, with costs on every trade. Most ideas did not survive.",
    "Data it had never seen": "The final rules, unchanged, on futures 2010 - 2013, QQQ 2000 - 2010 and the months after the report. Two tests passed; 2010 - 2013 was positive but too small to be significant.",
    "Separating skill from luck": "Against random traders with the same times and costs, it beats 99 - 100% in every period.",
    "Careful optimisation": "Very few settings, all chosen on 2014 - 2019. A final period (February - June 2026) was locked away and opened once.",
    "Robustness": "Costs tripled, entries one minute late, settings moved, best days removed: still positive. 2 of 14 proposed improvements adopted.",
    "Building it": "Two independent code bases, the same trades. Runs on Quantower with a holiday calendar, daily risk limits and automatic closing.",
    "Live": "In the real market since November 2026, at small size. First prop-firm evaluation passed in December 2026; see the Track log." },
  words: {
    "Return": "How much the account grew. +20% a year: $10,000 became $12,000.",
    "Drawdown": "The biggest drop from a high before a new high is made.",
    "Sharpe ratio": "Return divided by how bumpy the ride was. Above 1 is good, above 2 is rare.",
    "Benchmark": "Buying and holding the Nasdaq-100 over the same days.",
    "In-sample / out-of-sample": "The years used to design the rules (2014 - 2019), and the years they never saw (2020 - 2026, 2000 - 2013).",
    "Monte Carlo": "Thousands of possible futures built by reshuffling real past results.",
    "Prop firm": "A company that funds traders who pass a test and shares the profits. A fixed loss limit ends the account." },
  log: { "v2: one small rule added": "Added after the rules were frozen. On 2014-2026, under prop-firm rules: +26% payouts per evaluation, better in 11 of 13 years (corrected p = 0.001), Sharpe not lower in any period. Those years are not out-of-sample for this change, so it is judged on new data from 9 December 2026 on." }
};
