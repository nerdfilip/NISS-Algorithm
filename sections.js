window.SECTIONS = function (L, st) {
  "use strict";
  const { h, section, card, kpi, table, badge, tabs, lineChart, heatmap, count, num, pct, spct, usd, susd, x2, tone, ok, info, mcSim, mcDecode, mcCanvas } = L;
  const S = window.STATS, F = window.FACTS, M = window.META;
  const C = { s: "#2962ff", b: "#8c8c8c", up: "#089981", dn: "#f23645", s2: "#5b8def", o: "#ff9800" };
  const P = S.periods, pName = () => P[st.per];
  const PIS = P[1] || P[0], POOS = P[2] || PIS, PREC = P[3] || POOS;        
  const PH = P[4] || null;                                   
  const ORD = PH ? [0, 4, 1, 2, 3] : P.map((_, i) => i);     
  const TAG = p => S.period_tags && S.period_tags[p] ? S.period_tags[p] : p === "All" ? "full history" : p === PH ? "never seen" : p === PIS ? "rules built" : p === POOS ? "confirmation" : "recent";
  const RS = S.research || {};
  const Q = S.instrument === "qqq", BN = S.bench_name || "Nasdaq-100 futures";     
  const m = () => S.metrics[pName()], bm = () => S.bench_metrics ? S.bench_metrics[pName()] : null;
  const yr = d => String(d).slice(0, 4);
  const mY = d => { const t = new Date(d + "T00:00:00"); return isNaN(t) ? d : t.toLocaleString("en-US", { month: "short", year: "numeric" }); };
  const capTxt = () => "Returns are measured on capital equal to the full value of the contracts traded (no leverage), so they compare fairly with buy & hold" +
    (st.priv && st.unit ? ` ($${num(S.capital_nq)} per Nasdaq-100 futures unit, $${num(S.capital)} per ${st.unit})` : "") + ".";
  const perTabs = () => h("div", { class: "per-box" }, tabs(ORD.map(i => P[i]), ORD.indexOf(st.per), k => { st.per = ORD[k]; st.rerender(); }, "per"),
    h("p", { class: "cap per-note" }, ORD.filter(i => i > 0).map(i => `${P[i]}: ${TAG(P[i])}`).join(" · ")));
  const cell = (v, f) => ({ v: f(v), cls: tone(v) });
  if (st.range == null) st.range = 4;
  if (st.mcSrc == null) { st.mcSrc = 0; st.mcH = 2; st.mcN = 1; st.seed = 20261126; }
  const G = {
    "CAGR": "Compound annual growth rate: the yearly return that would turn the starting capital into the final capital.",
    "Sharpe ratio": "Return per unit of total volatility (annualised). Above 1 is good, above 2 is excellent.",
    "Sortino ratio": "Like Sharpe, but only downside volatility counts as risk — upside swings are not penalised.",
    "Max drawdown": "The largest fall from a previous peak, in % of the account.",
    "Volatility (ann.)": "How much returns swing, annualised standard deviation of daily returns.",
    "Calmar ratio": "CAGR divided by the max drawdown: how many years of return one worst drop costs.",
    "Positive months": "Share of calendar months that ended with a gain.",
    "Correlation to index": "How much daily results move with the Nasdaq-100 (1 = identical, 0 = unrelated).",
    "Cumulative return": "Total growth over the whole period, compounded.",
    "Expected daily": "Geometric average return per day.", "Expected monthly": "Geometric average return per month.", "Expected yearly": "Geometric average return per year.",
    "Sharpe": "Return per unit of total volatility (annualised).",
    "Sharpe 95% interval (block bootstrap)": "Range that contains the true Sharpe with 95% confidence, estimated by resampling 10-day blocks of returns 2,000 times.",
    "Probabilistic Sharpe (vs 0)": "Probability that the true Sharpe is above zero, given the sample length, skew and fat tails.",
    "Sortino": "Return per unit of downside volatility.", "Sortino / √2": "Sortino scaled to be comparable with Sharpe.",
    "Omega": "Sum of gains divided by sum of losses (daily). Above 1 = more gained than lost.",
    "Calmar": "CAGR divided by max drawdown.", "Longest drawdown (days)": "Most trading days spent below a previous peak.",
    "Avg. drawdown": "Average depth of all drawdowns.", "Avg. drawdown length (days)": "Average number of trading days to recover.",
    "Recovery factor": "Cumulative return divided by the max drawdown.", "Ulcer index": "Depth and length of drawdowns combined — lower is calmer.",
    "Daily VaR 95%": "On 95% of days the loss is smaller than this.", "Daily CVaR 95% (expected shortfall)": "Average loss on the worst 5% of days.",
    "Skew": "Asymmetry of daily returns. Positive = occasional large gains, frequent small losses.",
    "Kurtosis (excess)": "Fat tails: how often extreme days happen compared with a normal distribution (0).",
    "Tail ratio": "Size of the best 5% days divided by the worst 5% days. Above 1 = upside tail is bigger.",
    "Outlier win ratio": "99th-percentile day divided by the average winning day.", "Outlier loss ratio": "1st-percentile day divided by the average losing day.",
    "Win days": "Share of trading days that ended positive.", "Win months": "Share of positive months.", "Win quarters": "Share of positive quarters.", "Win years": "Share of positive calendar years.",
    "Payoff ratio (avg win / avg loss)": "Average winning day divided by the average losing day.",
    "Profit factor": "Gross gains divided by gross losses. Above 1.5 is solid.", "Gain / pain ratio": "Sum of all returns divided by the sum of losses.",
    "Gain / pain (monthly)": "The same on monthly returns.", "Common sense ratio": "Profit factor × tail ratio.", "CPC index": "Profit factor × win rate × payoff ratio.",
    "Kelly criterion": "Theoretical optimal fraction of capital to risk — shown for reference, not used.",
    "Max consecutive winning days": "Longest streak of positive days.", "Max consecutive losing days": "Longest streak of negative days.",
    "Beta": "Sensitivity to the Nasdaq-100: 0 = no exposure, 1 = moves like the index.",
    "Alpha (ann.)": "Return left after removing the part explained by the index.", "Correlation": "Daily correlation with the Nasdaq-100.",
    "R²": "Share of the strategy's variance explained by the index.", "Information ratio": "Excess return over the benchmark per unit of tracking error (annualised).",
    "t-statistic (mean daily return)": "How many standard errors the average day is above zero. Above 3 is very strong evidence.",
    "p-value": "Probability of seeing an average this high if the true average were zero.",
    "Time in market (days with a trade)": "Share of trading days with at least one position."
  };
  const lab = t => h("span", { class: "ml" }, t, info(G[t]));
  const YB = (() => { const Y = S.yearly; if (!Y || !Y.bench) return null; const k = Y.x.map((_, i) => i).filter(i => ok(Y.strat[i]) && ok(Y.bench[i]));
    return [k.filter(i => Y.strat[i] > Y.bench[i]).length, k.length]; })();
  function why() {
    const A = S.metrics.All, IS = S.metrics[PIS], OOS = S.metrics[POOS], B = S.bench_metrics ? S.bench_metrics.All : null;
    const pv = x => !ok(x) ? "–" : x < 0.001 ? "p < 0.001" : "p = " + num(x, 3);
    const W = window.WHY || {};
    const cards = [
      card("why-c", h("div", { class: "why-k" }, "Positive expected value"),
        h("b", { class: "why-v" }, "Profit factor " + x2(A.profit_factor)),
        h("p", {}, `On average the strategy has earned more than it lost, after every cost: ${pct(A.win_days, 0)} of trading days positive, gains ${x2(A.payoff)}× the size of losses. ` +
          (Q ? `None of these years was used to build the rules: ${pv(A.p_value)} over ${yr(A.start)} – ${yr(A.end)}.`
            : `Statistically significant in the years used to build it (${pv(IS && IS.p_value)}) and in the years it had never seen (${pv(OOS && OOS.p_value)}).`))),
      card("why-c", h("div", { class: "why-k" }, "An edge in the market itself"),
        h("b", { class: "why-v" }, Q ? "Another instrument, other years" : "Exchange data, real costs"),
        h("p", {}, Q ? "The rules were built on futures data from later years and run here unchanged on another instrument that follows the same index - a test of whether the edge belongs to the market or only to one data file." : W.market || "Measured on the real futures market, with commission and slippage on every trade - not on the rules of any account type. A prop-firm account is only one way to run it; the same signals run on a regular futures account.")),
      card("why-c", h("div", { class: "why-k" }, "Compared with buy & hold"),
        h("b", { class: "why-v" }, B ? `${spct(A.cagr)} vs ${spct(B.cagr)} a year` : spct(A.cagr) + " a year"),
        h("p", {}, B ? `Over ${yr(A.start)} – ${yr(A.end)}: ${spct(A.cum, 0)} vs ${spct(B.cum, 0)} in total, Sharpe ${x2(A.sharpe)} vs ${x2(B.sharpe)}, worst drawdown ${pct(A.mdd)} vs ${pct(B.mdd)}. ` +
          (YB ? `Ahead in ${YB[0]} of ${YB[1]} calendar years: behind in strong rising years, far ahead when the market falls. ` : "") +
          `Correlation ${x2(A.corr)} with the Nasdaq-100 - a different source of return, not the same exposure with leverage.` : ""))];
    return h("div", { class: "why reveal" }, h("div", { class: "why-h" }, h("div", { class: "eyebrow" }, "Why it matters"),
      h("p", { class: "muted small" }, W.note || "Hypothetical backtest results - see Validation and Disclosures. Live trading since November 2026; the live record is still short.")),
      h("div", { class: "why-g" }, cards));
  }
  const QFACTS = () => [["Data set", "Nasdaq-100 ETF (QQQ), 1-minute data"], ["History", ""], ["Role", "A test on data never used to build the rules - not part of the futures results"],
    ["Rules", "Exactly the futures rules, unchanged"], ["Costs", "The futures cost model; the test's decision was taken at 3× costs"], ["Benchmark", "Buy & hold QQQ, regular-session close to close, price only (no dividends)"]];
  function overview() {
    const a = m(), b = bm(), E = S.equity, A = S.metrics.All;
    const RG = [["1Y", 1], ["3Y", 3], ["5Y", 5], ["10Y", 10], ["All", 99]], R = RG[Math.min(st.range, RG.length - 1)];
    const end = new Date(E.x[E.x.length - 1] + "T00:00:00"), from = new Date(end); from.setFullYear(end.getFullYear() - R[1]);
    let i0 = E.x.findIndex(d => new Date(d + "T00:00:00") >= from); if (i0 < 0 || R[1] === 99) i0 = 0;
    const reb = arr => arr ? arr.slice(i0).map(v => ok(v) ? (1 + v) / (1 + arr[i0]) - 1 : null) : null;
    const xs = E.x.slice(i0), ss = reb(E.strat), bs = reb(E.bench);
    return [
      h("div", { class: "hero glass reveal" },
        h("div", { class: "hero-l" }, h("div", { class: "eyebrow" }, Q ? "Test data set · Nasdaq-100 ETF (QQQ)" : M.tagline), h("h2", { class: "hero-t" }, M.name),
          h("p", { class: "lead" }, Q ? "The same rules, unchanged, on the Nasdaq-100 ETF (QQQ) from 2000 to 2010 - a separate data set, used only as a test on years the rules had never seen." :
            "A systematic, fully automated intraday strategy on Nasdaq-100 futures. Long and short, flat every night."),
          h("p", { class: "muted small" }, capTxt(), " ", `${mY(A.start)} – ${mY(A.end)}.`)),
        h("div", { class: "hero-r" },
          h("div", { class: "hn" }, h("small", {}, "CAGR · all years", info(G.CAGR)), h("b", { class: "blue" }, count(A.cagr, "spct"))),
          h("div", { class: "hn" }, h("small", {}, "Sharpe ratio", info(G["Sharpe ratio"])), h("b", {}, count(A.sharpe, "n2"))),
          h("div", { class: "hn" }, h("small", {}, "Max drawdown", info(G["Max drawdown"])), h("b", { class: "red" }, count(A.mdd, "pct"))))),
      why(),
      section("overview", ["Performance", "At a glance"], null,
        perTabs(),
        h("div", { class: "kpis" },
          kpi("CAGR", count(a.cagr, "spct"), b ? "benchmark " + spct(b.cagr) : "", "accent", G.CAGR),
          kpi("Sharpe ratio", count(a.sharpe, "n2"), b ? "benchmark " + x2(b.sharpe) : "", "", G["Sharpe ratio"]),
          kpi("Sortino ratio", count(a.sortino, "n2"), b ? "benchmark " + x2(b.sortino) : "", "", G["Sortino ratio"]),
          kpi("Max drawdown", count(a.mdd, "pct"), b ? "benchmark " + pct(b.mdd) : "", "down", G["Max drawdown"]),
          kpi("Volatility", count(a.vol, "pct"), b ? "benchmark " + pct(b.vol) : "", "", G["Volatility (ann.)"]),
          kpi("Calmar ratio", count(a.calmar, "n2"), "CAGR / max drawdown", "", G["Calmar ratio"]),
          kpi("Positive months", count(a.win_months, "pct"), "positive years " + pct(a.win_years, 0), "", G["Positive months"]),
          kpi("Correlation to index", ok(a.corr) ? count(a.corr, "n2") : "–", ok(a.beta) ? "beta " + x2(a.beta) : "", "", G["Correlation to index"])),
        card("", h("div", { class: "card-h" }, h("h3", {}, "Growth of capital"),
          tabs(RG.map(x => x[0]), Math.min(st.range, RG.length - 1), k => { st.range = k; st.rerender(); }, "mini")),
          lineChart({ labels: xs, xFmt: (d, f) => f ? d : (R[1] <= 5 ? mY(d) : yr(d)), yFmt: v => pct(v, 0), tipFmt: v => spct(v, 1), height: 300,
            series: [{ name: "Strategy", color: C.s, values: ss }, ...(bs ? [{ name: BN, color: C.b, values: bs, area: false, width: 1.3 }] : [])] }),
          h("p", { class: "cap" }, (R[1] === 99 ? "Compounded, full history." : `Last ${R[0]}, rebased to 0% at the start of the window.`) + " Month-end values.")),
        h("div", { class: "grid2" },
          card("", h("h3", {}, "Key facts"), h("dl", { class: "facts" }, (Q ? QFACTS() : F.keyFacts).map(([k, v]) => [k, k === "History" ? `${mY(A.start)} – ${mY(A.end)}, 1-minute data` : v])
            .flatMap(([k, v]) => [h("dt", {}, k), h("dd", {}, v)]),
            h("dt", {}, "Capital basis"), h("dd", {}, capTxt()))),
          Q ? card("", h("h3", {}, "Year by year"), table(["Year", "Strategy", "Buy & hold"], S.yearly.x.map((x, k) => [x, cell(S.yearly.strat[k], spct), cell(S.yearly.bench ? S.yearly.bench[k] : null, spct)]), { cls: "flat" })) :
          card("", h("h3", {}, "Trailing returns"), table(["Period", "Strategy", S.bench_trailing ? "Benchmark" : null].filter(Boolean),
            Object.keys(S.trailing).map(k => [k, cell(S.trailing[k], spct), ...(S.bench_trailing ? [cell(S.bench_trailing[k], spct)] : [])]), { cls: "flat" }))))];
  }
  function statistics() {
    const PO = ORD.map(i => P[i]), cols = PO.map(p => S.metrics[p]), bcol = S.bench_metrics ? S.bench_metrics.All : null;
    const head = ["Metric", ...PO.map(p => h("span", { class: "th2" }, p === "All" ? "Strategy · all" : p, h("small", {}, TAG(p)))), ...(bcol ? [h("span", { class: "th2" }, "Benchmark", h("small", {}, "all"))] : [])];
    const R = (label, key, f, color) => [lab(label), ...cols.map(c => color ? cell(c[key], f) : f(c[key])), ...(bcol ? [color ? cell(bcol[key], f) : f(bcol[key])] : [])];
    const rows = [
      { group: "Period" },
      ["Start – end", ...cols.map(c => mY(c.start) + " – " + mY(c.end)), ...(bcol ? [mY(bcol.start) + " – " + mY(bcol.end)] : [])],
      R("Time in market (days with a trade)", "time_in_market", v => pct(v, 0)),
      { group: "Returns" },
      R("Cumulative return", "cum", v => spct(v, 0), 1), R("CAGR", "cagr", spct, 1),
      R("Expected daily", "exp_daily", v => spct(v, 3), 1), R("Expected monthly", "exp_monthly", v => spct(v, 2), 1), R("Expected yearly", "exp_yearly", spct, 1),
      R("Best day", "best_day", v => spct(v, 2), 1), R("Worst day", "worst_day", v => spct(v, 2), 1), R("Best month", "best_month", spct, 1), R("Worst month", "worst_month", spct, 1),
      R("Best year", "best_year", spct, 1), R("Worst year", "worst_year", spct, 1), R("Avg. up month", "avg_up_month", spct, 1), R("Avg. down month", "avg_down_month", spct, 1),
      { group: "Risk-adjusted" },
      R("Sharpe", "sharpe", x2), [lab("Sharpe 95% interval (block bootstrap)"), ...cols.map(c => `${x2(c.sharpe_ci_lo)} – ${x2(c.sharpe_ci_hi)}`), ...(bcol ? ["–"] : [])],
      R("Probabilistic Sharpe (vs 0)", "psr", v => pct(v, 1)), R("Sortino", "sortino", x2), R("Sortino / √2", "sortino_sqrt2", x2),
      R("Omega", "omega", x2), R("Calmar", "calmar", x2), R("Volatility (ann.)", "vol", v => pct(v, 1)),
      { group: "Drawdowns" },
      R("Max drawdown", "mdd", v => pct(v, 1), 1), R("Longest drawdown (days)", "longest_dd_days", num), R("Avg. drawdown", "avg_dd", v => pct(v, 2), 1),
      R("Avg. drawdown length (days)", "avg_dd_days", v => num(v)), R("Recovery factor", "recovery", x2), R("Ulcer index", "ulcer", v => x2(v, 3)),
      { group: "Distribution & tail risk" },
      R("Daily VaR 95%", "var95", v => spct(v, 2), 1), R("Daily CVaR 95% (expected shortfall)", "cvar95", v => spct(v, 2), 1),
      R("Skew", "skew", x2), R("Kurtosis (excess)", "kurt", x2), R("Tail ratio", "tail_ratio", x2), R("Outlier win ratio", "outlier_win", x2), R("Outlier loss ratio", "outlier_loss", x2),
      { group: "Win / loss" },
      R("Win days", "win_days", v => pct(v, 1)), R("Win months", "win_months", v => pct(v, 1)), R("Win quarters", "win_quarters", v => pct(v, 1)), R("Win years", "win_years", v => pct(v, 0)),
      R("Payoff ratio (avg win / avg loss)", "payoff", x2), R("Profit factor", "profit_factor", x2), R("Gain / pain ratio", "gain_pain", x2), R("Gain / pain (monthly)", "gain_pain_1m", x2),
      R("Common sense ratio", "common_sense", x2), R("CPC index", "cpc", x2), R("Kelly criterion", "kelly", v => pct(v, 1)),
      R("Max consecutive winning days", "max_cons_wins", num), R("Max consecutive losing days", "max_cons_losses", num),
      ...(S.has_bench ? [{ group: "Versus the benchmark" },
        [lab("Beta"), ...cols.map(c => x2(c.beta)), "1.00"], [lab("Alpha (ann.)"), ...cols.map(c => cell(c.alpha, spct)), "–"],
        [lab("Correlation"), ...cols.map(c => x2(c.corr)), "1.00"], [lab("R²"), ...cols.map(c => x2(c.r2)), "1.00"], [lab("Information ratio"), ...cols.map(c => x2(c.info_ratio)), "–"]] : []),
      { group: "Statistical significance" },
      R("t-statistic (mean daily return)", "t_stat", x2), R("p-value", "p_value", v => ok(v) ? (v < 0.001 ? "< 0.001" : num(v, 3)) : "–"),
      ...(st.priv ? [{ group: `Dollars (${st.unit}, not compounded)` }, R("Profit a year", "usd_year", susd, 1), R("Total profit", "usd_total", susd, 1),
        R("Max drawdown $", "usd_mdd", usd, 1), R("Best day $", "usd_best_day", susd, 1), R("Worst day $", "usd_worst_day", susd, 1)] : [])];
    return [section("statistics", ["Tearsheet", "Full statistics"], "Every standard performance statistic, by period, next to the benchmark (" + BN + "). Hover (or tap) the i for a plain-English explanation. " + capTxt(),
      table(head, rows, { cls: "metrics sticky1" }))];
  }
  function returns() {
    const Y = S.yearly, yt = Object.keys(S.monthly).map(k => Y.strat[Y.x.findIndex(x => x.startsWith(k))]);
    const dd = S.dist_daily, ctr = e => e.slice(0, -1).map((v, i) => (v + e[i + 1]) / 2);
    return [section("returns", ["Returns", "Month by month, year by year"], "Monthly and yearly returns, and how daily results are distributed.",
      card("", h("h3", {}, "Monthly returns"), heatmap(S.monthly, yt)),
      card("", h("h3", {}, "Yearly returns"), lineChart({ labels: Y.x, yFmt: v => pct(v, 0), tipFmt: v => spct(v, 1), height: 260,
        series: [{ name: "Strategy", color: C.s, values: Y.strat }, ...(Y.bench ? [{ name: BN, color: C.b, values: Y.bench, area: false }] : [])] }),
        table(["Year", "Strategy", ...(Y.bench ? ["Benchmark", "Difference"] : []), ...(st.priv && Y.usd ? [`$ (${st.unit})`] : [])],
          Y.x.map((x, k) => [x, cell(Y.strat[k], spct), ...(Y.bench ? [cell(Y.bench[k], spct), cell(Y.strat[k] - Y.bench[k], spct)] : []), ...(st.priv && Y.usd ? [cell(Y.usd[k], susd)] : [])]), { cls: "flat" }),
        YB ? h("p", { class: "cap" }, `Ahead of the benchmark in ${YB[0]} of ${YB[1]} calendar years. It falls behind in strong rising years and is far ahead in falling ones - the total over all years is what the Overview compares.`) : null),
      h("div", { class: "grid2" },
        card("", h("h3", {}, "Daily returns — distribution"), lineChart({ labels: ctr(dd.edges), xFmt: v => spct(v, 1), yFmt: v => num(v, 0) + "%", tipFmt: v => num(v, 1) + "% of days", height: 220, ticksX: 5,
          series: [{ name: "Strategy", color: C.s, values: dd.pct }, ...(S.dist_daily_bench ? [{ name: "Benchmark", color: C.b, values: S.dist_daily_bench.pct, area: false }] : [])] }),
          h("p", { class: "cap" }, "Trading days only. Positive skew: many small losses, fewer but larger gains.")),
        card("", h("h3", {}, "Monthly returns — distribution"), lineChart({ labels: ctr(S.dist_monthly.edges), xFmt: v => spct(v, 0), yFmt: v => num(v, 0) + "%", tipFmt: v => num(v, 1) + "% of months", height: 220, ticksX: 5,
          series: [{ name: "Strategy", color: C.s, values: S.dist_monthly.pct }] }))),
      h("div", { class: "grid2" },
        card("", h("h3", {}, "By weekday (annualised mean)"), lineChart({ labels: ["Mon", "Tue", "Wed", "Thu", "Fri"], yFmt: v => pct(v, 0), tipFmt: v => spct(v, 1), height: 200, series: [{ name: "Strategy", color: C.s, values: S.weekday }] })),
        card("", h("h3", {}, "By calendar month (mean)"), lineChart({ labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], yFmt: v => pct(v, 1), tipFmt: v => spct(v, 2), height: 200, series: [{ name: "Strategy", color: C.s, values: S.month_of_year }] }))))];
  }
  function drawdowns() {
    const U = S.underwater, a = m();
    return [section("drawdowns", ["Risk", "Drawdowns"], "Peak-to-trough declines of the compounded account.",
      perTabs(),
      h("div", { class: "kpis" },
        kpi("Max drawdown", count(a.mdd, "pct"), pName(), "down", G["Max drawdown"]), kpi("Longest drawdown", h("span", {}, count(a.longest_dd_days, "n0"), h("small", {}, " days")), "trading days to a new high", "", G["Longest drawdown (days)"]),
        kpi("Average drawdown", count(a.avg_dd, "pct"), num(a.avg_dd_days) + " days on average", "", G["Avg. drawdown"]), kpi("Recovery factor", count(a.recovery, "n2"), "cumulative return / max drawdown", "", G["Recovery factor"])),
      card("", h("h3", {}, "Underwater chart"), lineChart({ labels: U.x, xFmt: (d, f) => f ? (st.priv ? "week of " + d : mY(d)) : yr(d), yFmt: v => pct(v, 0), tipFmt: v => pct(v, 1), height: 240,
        series: [{ name: "Strategy", color: C.dn, values: U.strat, fill: .22 }, ...(U.bench ? [{ name: BN, color: C.b, values: U.bench, area: false, width: 1.2 }] : [])] })),
      card("", h("h3", {}, "Ten worst drawdowns"), table(["#", "Start", "Valley", "Recovered", "Trading days", "Depth"],
        S.dd_worst.map((d, k) => [String(k + 1), d.start, d.valley, d.end, num(d.days), { v: pct(d.depth, 2), cls: "down" }]), { cls: "flat" })))];
  }
  function rolling() {
    const R = S.rolling, xf = (d, f) => f ? (st.priv ? "week of " + d : mY(d)) : yr(d);
    return [section("rolling", ["Stability", "Rolling statistics"], "How stable the risk and return profile has been through time.",
      card("", h("h3", {}, "Rolling Sharpe ratio (6 months)"), lineChart({ labels: R.x, xFmt: xf, yFmt: v => x2(v, 1), height: 230, series: [{ name: "Strategy", color: C.s, values: R.sharpe }] })),
      card("", h("h3", {}, "Rolling volatility (3 months, annualised)"), lineChart({ labels: R.x, xFmt: xf, yFmt: v => pct(v, 0), height: 230,
        series: [{ name: "Strategy", color: C.s, values: R.vol }, ...(R.bench_vol ? [{ name: BN, color: C.b, values: R.bench_vol, area: false }] : [])] })),
      R.beta ? card("", h("h3", {}, "Rolling beta to the Nasdaq-100 (6 months)"), lineChart({ labels: R.x, xFmt: xf, yFmt: v => x2(v, 2), height: 210, series: [{ name: "Beta", color: C.o, values: R.beta, area: false }] }),
        Q ? null : h("p", { class: "cap" }, "Close to zero through every market phase: returns do not come from market direction.")) : null)];
  }
  let mcCache = { key: "", res: null };
  function montecarloPub() {
    const MP = S.mc_pub, srcK = Object.keys(MP), src = srcK[Math.min(st.mcSrc, srcK.length - 1)], H = ["63", "126", "252"][st.mcH], R = MP[src][H];
    const hz = ["3 months", "6 months", "12 months"][st.mcH], B = R.band;
    return [section("montecarlo", ["Simulation", "Monte Carlo — 10,000 paths"],
      `10,000 possible futures of ${R.days} trading days, built by resampling 5-day blocks of the strategy's real daily returns (computed when the report is built). The lines are percentiles of all paths: the median, the middle half (25th–75th) and the bad and good cases (5th and 95th).`,
      h("div", { class: "controls" },
        h("div", { class: "ctl" }, h("small", {}, "History resampled"), tabs(srcK.map(k => k === "All" ? "All " + yr(S.metrics.All.start) + "–" + yr(S.metrics.All.end) : (Q ? k : "Out-of-sample " + k)), srcK.indexOf(src), k => { st.mcSrc = k; st.rerender(); })),
        h("div", { class: "ctl" }, h("small", {}, "Horizon"), tabs(["3 months", "6 months", "12 months"], st.mcH, k => { st.mcH = k; st.rerender(); }))),
      h("div", { class: "kpis" },
        kpi(`Median ${hz} return`, count(R.p50, "spct"), `5% worst ${spct(R.p5)} · 5% best ${spct(R.p95)}`, "accent", "Half of the simulated paths end above this, half below."),
        kpi("Probability of a loss", count(R.lose, "pct"), `share of paths below zero after ${hz}`, R.lose > .1 ? "down" : "", "Share of all simulated paths that end with a loss."),
        kpi("Median max drawdown", count(R.mdd50, "pct"), `worst 5% ${pct(R.mdd5)} · worst 1% ${pct(R.mdd1)}`, "down", "Typical deepest drop along a path, and the bad cases."),
        kpi("Drawdown deeper than 15%", count(R.d15, "pct"), `10%: ${pct(R.d10)} · 20%: ${pct(R.d20)}`, "", "Probability that a path falls more than 15% (10%, 20%) from a peak at some point.")),
      card("", h("h3", {}, "The range of outcomes, day by day"), lineChart({ labels: R.x, xFmt: (d, f) => (f ? "trading day " : "day ") + d, yFmt: v => pct(v, 0), tipFmt: v => spct(v, 1), height: 300, ticksX: 6,
        series: [{ name: "Good case (95th)", color: C.up, values: B["95"], dash: "5 4", area: false }, { name: "75th", color: C.s2, values: B["75"], area: false, width: 1.2 },
          { name: "Median", color: C.s, values: B["50"] }, { name: "25th", color: C.s2, values: B["25"], area: false, width: 1.2 },
          { name: "Bad case (5th)", color: C.dn, values: B["5"], dash: "5 4", area: false }] })),
      h("div", { class: "grid2" },
        card("", h("h3", {}, `${hz} return — all paths`), lineChart({ labels: R.term.x, xFmt: v => spct(v, 0), yFmt: v => num(v, 0) + "%", tipFmt: v => num(v, 2) + "% of paths", ticksX: 5, height: 210, series: [{ name: "paths", color: C.s, values: R.term.y }] })),
        card("", h("h3", {}, "Max drawdown — all paths"), lineChart({ labels: R.mdd.x, xFmt: v => pct(v, 0), yFmt: v => num(v, 0) + "%", tipFmt: v => num(v, 2) + "% of paths", ticksX: 5, height: 210, series: [{ name: "paths", color: C.dn, values: R.mdd.y }] }))),
      table([Q ? "Horizon (" + POOS + " history)" : "Horizon (out-of-sample history)", "Bad case (5th pct)", "Median", "Good case (95th pct)", "Probability of a loss"],
        [["3 months", "63"], ["6 months", "126"], ["12 months", "252"]].map(([t, d]) => { const x = (MP[POOS] || MP[src])[d]; return [t, cell(x.p5, spct), cell(x.p50, spct), cell(x.p95, spct), pct(x.lose, 1)]; }), { cls: "flat" }))];
  }
  function mcPaths() {
    const inst = S.instrument || "nq", MCP = window.MCP || {};
    if (MCP[inst]) return MCP[inst];
    if (!mcPaths.loading) {
      mcPaths.loading = 1;
      const sc = document.createElement("script"); sc.src = "data_mc_" + inst + ".js";
      sc.onload = () => { mcPaths.loading = 0; if (location.hash.slice(1) === "montecarlo") st.rerender(); };
      sc.onerror = () => { mcPaths.loading = 0; mcPaths.failed = 1; };
      document.head.append(sc);
    }
    return null;
  }
  function montecarlo() {
    const pub = !S.daily_r;
    const MP = pub ? mcPaths() : null;
    if (pub && !MP) return mcPaths.failed || !S.mc_pub ? montecarloPub() : [h("p", { class: "cap" }, "Loading the 10,000 simulated paths …"), ...montecarloPub()];
    const srcK = pub ? Object.keys(MP.src) : Object.keys(S.daily_r || {}), src = srcK[Math.min(st.mcSrc || 0, srcK.length - 1)];
    if (!src) return [section("montecarlo", "Monte Carlo", "Daily returns not found — rebuild the report with the latest report_build.py.")];
    const wk = false, unit = "trading days";
    const days = [63, 126, 252][st.mcH], paths = pub ? MP.src[src].n : [1000, 10000][st.mcN], key = [S.instrument, src, days, paths, pub ? "pub" : st.seed].join("|");
    if (mcCache.key !== key) mcCache = { key, res: pub ? mcDecode(MP.src[src], days) : Object.assign(mcSim(S.daily_r[src], paths, days, 5, st.seed), { unit: "day" }) };
    const R = mcCache.res, hz = ["3 months", "6 months", "12 months"][st.mcH];
    const hist = (arr, bins) => { const s = Float32Array.from(arr).sort(), lo = s[Math.floor(s.length * .002)], hi = s[Math.floor(s.length * .998)], w = (hi - lo) / bins, c = new Array(bins).fill(0);
      for (const v of arr) { const k = Math.min(bins - 1, Math.max(0, Math.floor((v - lo) / w))); c[k]++; } return { x: c.map((_, i) => lo + (i + .5) * w), y: c.map(v => 100 * v / arr.length) }; };
    const th = hist(R.term, 40), mh = hist(R.mdd, 40);
    return [section("montecarlo", ["Simulation", "Monte Carlo — " + num(paths) + " paths"],
      `Every line is one possible future: ${num(paths)} paths of ${days} ${unit}, built by resampling 5-day blocks of the strategy's real daily returns in random order. Blue paths end in profit, red paths in a loss. White = median, dashed = 5th and 95th percentiles.` +
        (pub ? " The paths were simulated when the report was built and are drawn every 5 trading days; the real day-by-day history is not in the page." : ""),
      h("div", { class: "controls" },
        h("div", { class: "ctl" }, h("small", {}, "History resampled"), tabs(srcK.map(k => k === "All" ? "All " + yr(S.metrics.All.start) + "–" + yr(S.metrics.All.end) : (Q ? k : "Out-of-sample " + k)), srcK.indexOf(src), k => { st.mcSrc = k; st.rerender(); })),
        h("div", { class: "ctl" }, h("small", {}, "Horizon"), tabs(["3 months", "6 months", "12 months"], st.mcH, k => { st.mcH = k; st.rerender(); })),
        pub ? null : h("div", { class: "ctl" }, h("small", {}, "Paths"), tabs(["1,000", "10,000"], st.mcN, k => { st.mcN = k; st.rerender(); })),
        pub ? null : h("button", { class: "btn primary", type: "button", onclick: () => { st.seed = (st.seed * 48271 + 11) % 2147483647; st.rerender(); } }, "↻ Run again")),
      h("div", { class: "kpis" },
        kpi(`Median ${hz} return`, count(R.p50, "spct"), `5% worst ${spct(R.p5)} · 5% best ${spct(R.p95)}`, "accent", "Half of the simulated paths end above this, half below."),
        kpi("Probability of a loss", count(R.lose, "pct"), `share of paths below zero after ${hz}`, R.lose > .1 ? "down" : "", "Share of all simulated paths that end with a loss."),
        kpi("Median max drawdown", count(R.mdd50, "pct"), `worst 5% ${pct(R.mdd5)} · worst 1% ${pct(R.mdd1)}`, "down", "Typical deepest drop along a path, and the bad cases."),
        kpi("Drawdown deeper than 15%", count(R.d15, "pct"), `10%: ${pct(R.d10)} · 20%: ${pct(R.d20)}`, "", "Probability that a path falls more than 15% (10%, 20%) from a peak at some point.")),
      card("mc-card", mcCanvas(R, 420), h("p", { class: "cap" }, "Move the mouse (or a finger) over the chart to read the percentiles.")),
      h("div", { class: "grid2" },
        card("", h("h3", {}, `${hz} return — all paths`), lineChart({ labels: th.x, xFmt: v => spct(v, 0), yFmt: v => num(v, 0) + "%", tipFmt: v => num(v, 2) + "% of paths", ticksX: 5, height: 210, series: [{ name: "paths", color: C.s, values: th.y }] })),
        card("", h("h3", {}, "Max drawdown — all paths"), lineChart({ labels: mh.x, xFmt: v => pct(v, 0), yFmt: v => num(v, 0) + "%", tipFmt: v => num(v, 2) + "% of paths", ticksX: 5, height: 210, series: [{ name: "paths", color: C.dn, values: mh.y }] }))),
      pub && S.mc_pub ? table([Q ? "Horizon (" + POOS + " history)" : "Horizon (out-of-sample history)", "Bad case (5th pct)", "Median", "Good case (95th pct)", "Probability of a loss"],
        [["3 months", "63"], ["6 months", "126"], ["12 months", "252"]].map(([t, d]) => { const x = (S.mc_pub[POOS] || S.mc_pub.All)[d]; return [t, cell(x.p5, spct), cell(x.p50, spct), cell(x.p95, spct), pct(x.lose, 1)]; }), { cls: "flat" }) :
      S.mc ? table(["Horizon (reference run, 10,000 paths, out-of-sample)", "Bad case (5th pct)", "Median", "Good case (95th pct)", "Probability of a loss"],
        Object.keys((S.mc[POOS] || S.mc.All).horizons).map(k => { const x = (S.mc[POOS] || S.mc.All).horizons[k]; return [k, cell(x.p5, spct), cell(x.p50, spct), cell(x.p95, spct), pct(x.lose, 1)]; })) : null)];
  }
  function prop() {
    const X = F.prop, FN = window.FUNNEL, PL = FN && FN.plans;
    if (!PL || !PL.length) return [section("prop", ["Prop firm", "On a $50K funded-trader account"], "Prop results are not available in this build.")];
    if (st.pp == null) st.pp = Math.max(0, PL.findIndex(p => p.first));
    if (st.ppr == null) st.ppr = 2;
    const tabsP = ORD.map(i => S.periods[i]);                          
    const row = (p, k) => p.rows.length === S.periods.length ? p.rows[k] : p.rows[k === 0 ? p.rows.length - 1 : k - 1];
    const k = st.ppr, PP_ = PL[st.pp], R = row(PP_, k);
    const COLS = ["#2962ff", "#ff9800", "#089981", "#a78bfa"];
    const val = (fn) => R ? fn(R) : null;
    const planTabs = tabs(PL.map(p => p.name), st.pp, j => { st.pp = j; st.rerender(); });
    const perTabsP = tabs(tabsP, ORD.indexOf(k), j => { st.ppr = ORD[j]; st.rerender(); });
    const kp = R ? h("div", { class: "kpis" },
      kpi("Typical 12 months", count(val(r => r.year.net_med), "susd"), "median, after every fee", "accent", "Half of all 12-month runs made more than this, half less."),
      kpi("Bad 12 months", count(val(r => r.year.net_bad), "susd"), "worst 10% of all runs", val(r => r.year.net_bad) >= 0 ? "up" : "down", "Only 1 in 10 runs did worse than this."),
      kpi("Good 12 months", count(val(r => r.year.net_good), "susd"), "best 10% of all runs", "up", "1 in 10 runs did better than this."),
      kpi("Years in profit", h("span", {}, count(val(r => r.year.pos), "n0"), "%"), "share of 12-month runs above zero", "", "Share of all 12-month windows that ended with more money than was put in."),
      kpi("Capital needed", count(val(r => r.year.oop_p90), "usd"), `typical ${usd(val(r => r.year.oop_med))} · 9 years in 10`, "", "Most money paid in fees before payouts covered them: typical run, and 9 runs out of 10."),
      kpi("First payout", h("span", {}, count(val(r => r.year.first), "n0"), h("small", {}, " days")), "from the first evaluation bought", "", "Trading days from buying the first evaluation to the first payout."),
      kpi("Fees a year", count(val(r => r.year.fees), "usd"), `${num(val(r => r.year.evals), 1)} evaluations bought`, "", "Evaluation fees paid in a 12-month run (average); most are paid out of payouts."),
      kpi("Payouts a year", count(val(r => r.year.got), "usd"), `${num(val(r => r.year.payouts), 1)} payouts, after the split`, "", "Money received from payouts in a 12-month run (average)."))
      : card("note", h("p", {}, "No 12-month run starts in this period yet."));
    const fv = R ? h("div", { class: "sub-sec" }, h("h3", { class: "sub-h" }, "What happens to the evaluations"),
      h("p", { class: "cap" }, "Every evaluation started on every trading day of the period and followed to the end of its funded account."),
      L.funnelView(R.funnel, R.year, { live: FN.live, color: COLS[st.pp % COLS.length] })) : null;
    const series = PL.flatMap((p, j) => [
      { name: p.name + " — typical", color: COLS[j % COLS.length], values: ORD.map(q => { const r = row(p, q); return r ? r.year.net_med : null; }) },
      { name: p.name + " — bad (10%)", color: COLS[j % COLS.length], dash: "6 5", area: false, values: ORD.map(q => { const r = row(p, q); return r ? r.year.net_bad : null; }) }]);
    const cmp = card("", h("h3", {}, "The plans compared, every period"), lineChart({ labels: tabsP, yFmt: v => usd(v), tipFmt: v => susd(v), height: 260, series }),
      h("p", { class: "cap" }, "Net result of a 12-month run, after every fee: solid = typical (median), dashed = bad case (worst 10%). Click a legend item to hide it."),
      table(["Plan", ...tabsP], PL.map((p, j) => ({ cls: j === st.pp ? "hl" : "", cells: [p.name, ...ORD.map(q => { const r = row(p, q); return r ? susd(r.year.net_med) : "–"; })] })), { cls: "flat sticky1" }));
    const ri = k - 1;                                          
    const rnd = X && X.random && ri >= 0 && ri < 3 ? card("", h("h3", {}, "Versus random-direction traders — same account rules"), table(["Metric", "Algorithm", "Random (median)"],
      X.random.rows.map(r => [r[0], { v: r[ri + 1][0], cls: "up" }, r[ri + 1][1]]), { cls: "flat" }),
      h("p", { class: "cap" }, `1,000 simulated traders with the same timing, size and costs but a coin-flip direction. The algorithm beats ${X.random.beats[ri]} of them. Compared at one standard size, so the pass rate here differs from the plans above.`)) : null;
    const pn = S.periods[k], rowsP = PL.map(p => row(p, k));
    const sideRows = [
      ["Typical 12 months", r => susd(r.year.net_med), "median of every 12-month run, after every fee"],
      ["Bad 12 months", r => susd(r.year.net_bad), "worst 10% of the runs"], ["Good 12 months", r => susd(r.year.net_good), "best 10% of the runs"],
      ["Runs that ended in profit", r => num(r.year.pos) + "%", ""],
      ["Money put in before it pays for itself", r => usd(r.year.oop_med) + " · " + usd(r.year.oop_p90), "typical · 9 runs in 10"],
      ["First payout after", r => num(r.year.first) + " trading days", "from the first evaluation bought"],
      ["Evaluations bought a year", r => num(r.year.evals, 1), ""], ["Fees a year", r => usd(r.year.fees), ""], ["Payouts a year", r => usd(r.year.got), "after the 90% split"],
      ["Net a month (typical)", r => r.month ? susd(r.month.net_med) : "–", "median month"],
      ["Evaluations passed", r => num(r.funnel.pass_) + "%", ""], ["Payouts per funded account", r => num(r.funnel.npay, 1), ""],
      ["Value of one evaluation", r => susd(r.funnel.ev), "pass rate × $ per funded account − fee"]];
    const side = rowsP.some(Boolean) ? card("", h("h3", {}, `The plans side by side — ${pn}`),
      table(["", ...PL.map(p => h("span", { class: "th2" }, p.name, h("small", {}, p.sub)))], sideRows.map(([t, f, sub]) =>
        [h("span", { class: "th2 l" }, t, sub ? h("small", {}, sub) : null), ...rowsP.map(r => r ? f(r) : "–")]), { cls: "flat sticky1" }),
      h("p", { class: "cap" }, "One account at a time, every 12-month run started on every trading day of the period.")) : null;
    const MS = rowsP.map(r => r && r.month && r.month.cum_med ? r.month : null);
    const mlen = Math.max(0, ...MS.map(m => m ? m.cum_med.length : 0));
    const monthly = mlen ? card("", h("h3", {}, "Month by month: money in or out of your pocket"), lineChart({ labels: Array.from({ length: mlen }, (_, i) => "month " + (i + 1)),
      xFmt: (v, f) => f ? v : v.replace("month ", "M"), yFmt: v => usd(v), tipFmt: v => susd(v), height: 280,
      series: PL.flatMap((p, j) => MS[j] ? [{ name: p.name + " — typical", color: COLS[j % COLS.length], values: MS[j].cum_med, area: false },
        ...(MS[j].cum_bad ? [{ name: p.name + " — bad (10%)", color: COLS[j % COLS.length], values: MS[j].cum_bad, dash: "6 5", area: false }] : [])] : []) }),
      h("p", { class: "cap" }, "Payouts received minus fees paid since the first evaluation, month by month (solid = typical run, dashed = worst 10%). Below zero = money still in; it crosses zero when the payouts have paid back the fees.")) : null;
    return [section("prop", ["Prop firm", "On a $50K funded-trader account"],
      "What the algorithm's real daily results would have produced on a futures prop-firm account — evaluation, funded account and payouts — started on every trading day of the history and run for 12 months, with the firm's exact rules and fees. One account at a time. Dollar figures, after all fees and the 90% profit split.",
      h("div", { class: "controls" }, h("div", { class: "ctl" }, h("small", {}, "Plan"), planTabs), h("div", { class: "ctl" }, h("small", {}, "Period"), perTabsP)),
      PH ? h("p", { class: "cap" }, `${PH}: a calm, steadily rising market the rules had never seen. The plan was chosen on ${PIS} only.`) : null,
      h("p", { class: "cap" }, PP_.name + " — " + PP_.sub + "."),
      side, monthly, h("div", { class: "sub-sec" }, h("h3", { class: "sub-h" }, "One plan in detail: " + PP_.name)), kp, fv, cmp, rnd,
      X ? card("", h("h3", {}, "Account rules used"), h("dl", { class: "facts" }, X.account.flatMap(([a, v]) => [h("dt", {}, a), h("dd", {}, v)]))) : null)];
  }
  const TOK = {
    IS_SHARPE: x2(S.metrics[PIS].sharpe), OOS_SHARPE: x2(S.metrics[POOS].sharpe),
    IS_P: S.metrics[PIS].p_value < 0.001 ? "p < 0.001" : "p = " + num(S.metrics[PIS].p_value, 3),
    OOS_P: S.metrics[POOS].p_value < 0.001 ? "p < 0.001" : "p = " + num(S.metrics[POOS].p_value, 3),
    HOLD_RET: S.holdout ? spct(S.holdout.ret) : "–", HOLD_SHARPE: S.holdout ? x2(S.holdout.sharpe) : "–", HOLD_PCTL: S.holdout ? num(S.holdout.pctl) + "%" : "–",
    HOLD_RANGE: S.holdout ? mY(S.holdout.start) + " – " + mY(S.holdout.end) : "Feb – Jun 2026",
    CI_LO: x2(S.metrics[POOS].sharpe_ci_lo), CI_HI: x2(S.metrics[POOS].sharpe_ci_hi),
    CORR: x2(S.metrics.All.corr), BETA: x2(S.metrics.All.beta),
    C2: S.cost_stress[1] ? x2(S.cost_stress[1].sharpe) : "–", C3: S.cost_stress[2] ? x2(S.cost_stress[2].sharpe) : "–" };
  const fill = t => t.replace(/\{(\w+)\}/g, (_, k) => k in TOK ? TOK[k] : "{" + k + "}");
  const pv = v => !ok(v) ? "–" : v < 0.001 ? "p < 0.001" : "p = " + num(v, v < 0.01 ? 3 : 2);
  const vsOf = (rows, name) => (rows || []).find(x => x.period === name);
  function unseenTests() {
    const T = [], Q = RS.qqq, Hh = RS.history, Fw = S.forward, Fr = RS.forward;
    if (Q) { const a = vsOf(Q.vs, "All");
      T.push({ v: Q.verdict === "PASS" ? "pass" : "fail", t: `Nasdaq-100 ETF (QQQ), ${yr(Q.start)} – ${yr(Q.end)}`,
        d: "Ten years before any futures data used, with the dot-com crash and 2008. Same rules, unchanged.",
        r: "Profitable at 3× costs, significant after correction for multiple tests (p < 0.05), better than 95% of 1,000 random-direction traders, and positive in both halves.",
        o: (a ? `${spct(a.strat.cum, 0)} vs ${spct(a.bh.cum, 0)} buy & hold · ` : "") + `${pv(Q.p_holm)} · beats ${num(Q.beat)}% of random traders` +
          (Q.overlap ? ` · tracks the futures on the ${num(Q.overlap.days)} days both exist (correlation ${x2(Q.overlap.corr)})` : "") });
    }
    if (Hh) { const a = vsOf(RS.nq_vs && RS.nq_vs.periods, "2010–2013");
      T.push({ v: Hh.verdict === "PASS" ? "pass" : "fail", t: `Nasdaq-100 futures, ${mY(Hh.start)} – ${yr(Hh.end)}`,
        d: "The futures years before the ones used to build the rules: a calm, steadily rising market.",
        r: "Profitable at 3× costs, significant after correction for multiple tests (p < 0.05), better than 95% of 1,000 random-direction traders.",
        o: (a ? `${spct(a.strat.cum, 0)} vs ${spct(a.bh.cum, 0)} buy & hold · ` : "") + `${pv(Hh.p_holm)} · ` +
          (Hh.positive_3x ? "positive, but not statistically significant: too small an edge over 3.5 years to tell apart from luck" : "not positive") });
    }
    if (Fw && Fr) T.push({ v: Fr.verdict === "PASS" ? "pass" : Fr.verdict === "FAIL" ? "fail" : "info", t: `After the report: ${mY(Fw.start)} – ${mY(Fw.end)}`,
      d: "The months after the last day of the report's data, never used for anything" + (Fr.n_mnq_days ? ` (${Fr.n_mnq_days} days with gaps in the main data file filled from the micro contract).` : "."),
      r: "Result at or above the 5th percentile of all windows of the same length in the out-of-sample years - with and without the filled days.",
      o: `${spct(Fw.ret)} in ${num(Fw.days)} trading days` + (ok(Fw.bench_ret) ? ` (buy & hold ${spct(Fw.bench_ret)})` : "") + ` · better than ${num(Fr.pctl)}% of earlier windows - in line with the backtest` });
    return T;
  }
  function unseen() {
    const T = unseenTests();
    if (!T.length) return null;
    const mk = v => v === "pass" ? badge("ok", "passed") : v === "fail" ? badge("no", "not passed") : badge("mid", "info");
    return card("", h("h3", {}, "Tested on data it had never seen"),
      h("div", { class: "checks" }, T.map(x => h("div", { class: "chk" }, h("div", {}, h("b", {}, x.t), h("p", {}, x.d),
        h("p", {}, h("span", { class: "rule" }, "Rule, fixed before the test: "), x.r), h("p", { class: "res" }, x.o)), mk(x.v)))),
      h("p", { class: "cap" }, "A test that did not pass is shown as it came out. Not passing here means the result was positive but too small to be called significant - not that it lost money."));
  }
  function vsTable(rows, title, note) {
    if (!rows || !rows.length) return null;
    const K = [["cum", "Total return", v => spct(v, 0), 1], ["cagr", "CAGR", v => spct(v, 1), 1], ["mdd", "Max drawdown", v => pct(v, 1), 1], ["sharpe", "Sharpe", x2, 1], ["calmar", "Calmar", x2, 1]];
    const better = (k, a, b) => k === "mdd" ? a > b : a > b;
    return card("", h("h3", {}, title), table(["Period", ...K.map(k => h("span", { class: "th2" }, k[1], h("small", {}, "strategy / buy & hold")))],
      rows.map(x => [x.period === "All" ? `All ${yr(x.start)}–${yr(x.end)}` : x.period, ...K.map(([k, , f]) => ({ v: h("span", {}, h("b", {}, f(x.strat[k])), h("span", { class: "muted" }, " / " + f(x.bh[k]))),
        cls: better(k, x.strat[k], x.bh[k]) ? "win" : "" }))]), { cls: "flat sticky1 vs" }),
      h("p", { class: "cap" }, "Highlighted = the strategy did better. " + (note || "")));
  }
  function qqqBlock() {
    const Q = RS.qqq; if (!Q || !Q.curve) return null;
    const a = vsOf(Q.vs, "All"), Y = Q.years || {}, ys = Object.keys(Y);
    const nb = ys.filter(y => Y[y].strategy > Y[y].buyhold).length;
    return h("div", { class: "sub-sec" }, h("h3", { class: "sub-h" }, `The Nasdaq-100 ETF (QQQ), ${yr(Q.start)} – ${yr(Q.end)}`),
      h("p", { class: "cap" }, (a ? `A decade in which buying and holding the Nasdaq-100 returned ${spct(a.bh.cum, 0)} and fell ${pct(a.bh.mdd, 0)} at the worst point. The same rules, unchanged: ${spct(a.strat.cum, 0)}, worst drawdown ${pct(a.strat.mdd, 0)}. ` : "") +
        "QQQ is the exchange-traded fund on the Nasdaq-100; it is used here because the futures data starts in 2010. Returns measured the same way as the rest of the report."),
      card("", h("h3", {}, "Growth of capital — QQQ " + yr(Q.start) + "–" + yr(Q.end)), lineChart({ labels: Q.curve.x, xFmt: (d, f) => f || Q.curve.x.length <= 24 ? mY(d + "-01") : d.slice(0, 4), yFmt: v => pct(v, 0), tipFmt: v => spct(v, 1), height: 280,
        series: [{ name: "Strategy", color: C.s, values: Q.curve.strategy }, { name: "Buy & hold QQQ", color: C.b, values: Q.curve.buyhold, area: false, width: 1.3 }] }),
        h("p", { class: "cap" }, "Compounded, month-end values, price only (dividends not included).")),
      vsTable(Q.vs, "QQQ: compared with buy & hold", "2000–2007 includes the dot-com crash, 2008–2010 the financial crisis and the rebound."),
      ys.length ? card("", h("h3", {}, "QQQ year by year"), table(["Year", "Strategy", "Buy & hold", "Better"],
        ys.map(y => [y, cell(Y[y].strategy, spct), cell(Y[y].buyhold, spct), Y[y].strategy > Y[y].buyhold ? badge("ok", "strategy") : badge("mid", "buy & hold")]), { cls: "flat" }),
        h("p", { class: "cap" }, `Ahead in ${nb} of ${ys.length} years: behind in the rising years (2003, 2009), far ahead in the falling ones (2000 – 2002, 2008).`)) : null);
  }
  function validation(extra) {
    const mk = v => v === "pass" ? badge("ok", "passed") : v === "fail" ? badge("no", "failed") : badge("mid", "info");
    const UT = unseenTests(), items = F.tests.flatMap(g => g.items).map(t => t[2]).concat(UT.map(x => x.v));
    const passed = items.filter(v => v === "pass").length, total = items.filter(v => v !== "info").length, failed = total - passed;
    const IS = S.metrics[PIS], OOS = S.metrics[POOS], PP = [PH, PIS, POOS, PREC].filter(Boolean);
    return [section("validation", ["Validation", "Every test it went through"], "Each check tries to break the result in a different way. Decision rules were written before each test was run.",
      h("div", { class: "kpis" }, kpi("Checks passed", h("span", {}, count(passed, "n0"), h("small", {}, " / " + total)), failed ? `${failed} not passed - shown below as it came out` : "no check failed", "accent"),
        kpi("Out-of-sample Sharpe", count(OOS.sharpe, "n2"), "in-sample " + x2(IS.sharpe), "", G.Sharpe), kpi("Probabilistic Sharpe", count(OOS.psr, "pct"), "out-of-sample, vs a Sharpe of 0", "", G["Probabilistic Sharpe (vs 0)"]),
        kpi("Sharpe 95% interval", h("span", {}, x2(OOS.sharpe_ci_lo), "–", x2(OOS.sharpe_ci_hi)), "out-of-sample, block bootstrap", "", G["Sharpe 95% interval (block bootstrap)"])),
      unseen(),
      ...F.tests.map(g => card("", h("h3", {}, g.g), h("div", { class: "checks" }, g.items.map(t => h("div", { class: "chk" }, h("div", {}, h("b", {}, t[0]), h("p", {}, fill(t[1]))), mk(t[2])))))),
      vsTable(RS.nq_vs && RS.nq_vs.periods, "Nasdaq-100 futures: compared with buy & hold, every period",
        YB ? `Ahead in ${YB[0]} of ${YB[1]} calendar years - the lead over the whole history comes from the falling years.` : ""),
      qqqBlock(),
      card("", h("h3", {}, "Every period side by side"), table(["", ...PP.map(p => h("span", { class: "th2" }, p, h("small", {}, TAG(p))))], [
        ["CAGR", ...PP.map(p => cell(S.metrics[p].cagr, spct))], ["Sharpe", ...PP.map(p => x2(S.metrics[p].sharpe))], ["Sortino", ...PP.map(p => x2(S.metrics[p].sortino))],
        ["Max drawdown", ...PP.map(p => ({ v: pct(S.metrics[p].mdd), cls: "down" }))], ["Positive months", ...PP.map(p => pct(S.metrics[p].win_months, 0))], ["t-statistic", ...PP.map(p => x2(S.metrics[p].t_stat))],
        ["p-value", ...PP.map(p => pv(S.metrics[p].p_value).replace("p = ", "").replace("p < ", "< "))]], { cls: "flat sticky1" })),
      card("", h("h3", {}, "Transaction-cost stress (full history)"), table(["Costs", "CAGR", "Sharpe", "Max drawdown"],
        S.cost_stress.map(c => [c.mult === 1 ? "as tested (1×)" : c.mult + "× costs", cell(c.cagr, spct), x2(c.sharpe), { v: pct(c.mdd), cls: "down" }]), { cls: "flat" }),
        h("p", { class: "cap" }, "Extra cost per trade applied on every trading day at the average trade frequency (approximation).")),
      extra || null,
      card("", h("h3", {}, "Research process"), h("dl", { class: "facts" }, F.process.flatMap(([k, v]) => [h("dt", {}, k), h("dd", {}, v)]))))];
  }
  function validationQQQ() {
    const A = S.metrics.All, B = S.bench_metrics ? S.bench_metrics.All : null, QR = (window.STATS_NQ && window.STATS_NQ.research || {}).qqq;
    const T = QR ? [{ v: QR.verdict === "PASS" ? "pass" : "fail", t: `The test on QQQ, ${yr(A.start)} – ${yr(A.end)}`,
      d: "Run once, with the decision rule written first. The rules were not changed for it.",
      r: "Profitable at 3× costs, significant after correction for multiple tests (p < 0.05), better than 95% of 1,000 random-direction traders, and positive in both halves (" + P.slice(1).join(", ") + ").",
      o: `${pv(QR.p_holm)} · beats ${num(QR.beat)}% of random traders` + (QR.overlap ? ` · on the ${num(QR.overlap.days)} days in 2010 that both data sets cover, the daily results of QQQ and the futures correlate ${x2(QR.overlap.corr)}` : "") }] : [];
    const mk = v => v === "pass" ? badge("ok", "passed") : badge("no", "not passed");
    return [section("validation", ["Validation", "The QQQ test"], "Why this data set exists, what was decided before looking at it, and how it came out.",
      h("div", { class: "kpis" }, kpi("Verdict", QR ? QR.verdict === "PASS" ? "Passed" : "Not passed" : "–", "rule fixed before the test", QR && QR.verdict === "PASS" ? "up" : "down"),
        kpi("p-value", QR ? pv(QR.p_holm).replace("p = ", "").replace("p < ", "< ") : "–", "Holm-adjusted, at 3× costs", "", G["p-value"]),
        kpi("Beats random traders", QR ? num(QR.beat) + "%" : "–", "1,000 coin-flip traders, same trades", ""),
        kpi("Tracks the futures", QR && QR.overlap ? x2(QR.overlap.corr) : "–", "daily correlation on the shared 2010 days", "")),
      T.length ? card("", h("h3", {}, "The test"), h("div", { class: "checks" }, T.map(x => h("div", { class: "chk" }, h("div", {}, h("b", {}, x.t), h("p", {}, x.d),
        h("p", {}, h("span", { class: "rule" }, "Rule, fixed before the test: "), x.r), h("p", { class: "res" }, x.o)), mk(x.v))))) : null,
      B ? card("", h("h3", {}, "Compared with buy & hold"), table(["", ...P.map(p => h("span", { class: "th2" }, p, h("small", {}, TAG(p))))], [
        ["Total return", ...P.map(p => h("span", {}, h("b", {}, spct(S.metrics[p].cum, 0)), h("span", { class: "muted" }, " / " + spct(S.bench_metrics[p].cum, 0))))],
        ["CAGR", ...P.map(p => h("span", {}, h("b", {}, spct(S.metrics[p].cagr)), h("span", { class: "muted" }, " / " + spct(S.bench_metrics[p].cagr))))],
        ["Max drawdown", ...P.map(p => h("span", {}, h("b", {}, pct(S.metrics[p].mdd)), h("span", { class: "muted" }, " / " + pct(S.bench_metrics[p].mdd))))],
        ["Sharpe", ...P.map(p => h("span", {}, h("b", {}, x2(S.metrics[p].sharpe)), h("span", { class: "muted" }, " / " + x2(S.bench_metrics[p].sharpe))))],
        ["Calmar", ...P.map(p => h("span", {}, h("b", {}, x2(S.metrics[p].calmar)), h("span", { class: "muted" }, " / " + x2(S.bench_metrics[p].calmar))))]], { cls: "flat sticky1" }),
        h("p", { class: "cap" }, "Strategy / buy & hold QQQ.")) : null,
      card("", h("h3", {}, "Transaction-cost stress"), table(["Costs", "CAGR", "Sharpe", "Max drawdown"],
        S.cost_stress.map(c => [c.mult === 1 ? "as tested (1×)" : c.mult + "× costs", cell(c.cagr, spct), x2(c.sharpe), { v: pct(c.mdd), cls: "down" }]), { cls: "flat" }),
        h("p", { class: "cap" }, "2000s spreads were wider than today's: the test's decision was taken at 3× costs.")),
      card("note", h("h3", {}, "Why a separate data set"), h("p", {}, "The futures data starts in 2010. To see the rules in the 2000 – 2002 crash and in 2008, they were run on QQQ, the exchange-traded fund on the same index. " +
        "It is a different instrument (shares, regular hours, prices without dividends), so its numbers are kept apart from the futures results and never added to them. The futures are what the algorithm trades.")))];
  }
  function story() {
    const A = window.ABOUT;
    if (!A) return [section("story", "The story", "Not available in this build.")];
    const glossary = (rows) => h("div", { class: "grid2 gl" }, rows.map(([t, d]) => card("gl-c", h("h3", {}, t), h("p", {}, d))));
    return [section("story", ["The story", "What NISS is, and how it was built"], null,
      card("story-hero", h("p", { class: "story-intro" }, A.intro)),
      h("div", { class: "kpis story-n" }, A.numbers.map(([v, t]) => kpi("", v, t, "accent"))),
      h("div", { class: "sub-sec" }, h("h3", { class: "sub-h" }, "From idea to live trading"),
        h("ol", { class: "timeline" }, A.journey.map(([t, d]) => h("li", { class: "reveal" }, h("div", { class: "glass tl" }, h("b", {}, t), h("p", {}, d)))))),
      st.level === "expert"
        ? h("div", { class: "sub-sec" }, h("h3", { class: "sub-h" }, "For professionals: methodology"), glossary(A.experts),
            h("p", { class: "cap" }, "Switch to Simple at the top right for plain-language explanations of every page."))
        : h("div", { class: "sub-sec" }, h("h3", { class: "sub-h" }, "New to investing? The words used in this report"), glossary(A.beginners),
            h("p", { class: "cap" }, "Switch to Expert at the top right for the methodology notes.")))];
  }
  const CH = window.CHANGES || null;
  function changes() {
    const X = CH, KB = { adopted: ["ok", "adopted"], rejected: ["no", "rejected"], tested: ["mid", "tested"], watch: ["mid", "watch list"] };
    const cv = X.curve, lastY = X.years.length ? X.years[X.years.length - 1].y : "";
    const top = lineChart({ labels: cv.x, xFmt: (d, f) => f ? d : String(d).slice(0, 4), yFmt: v => pct(v, 0), tipFmt: v => spct(v, 1), height: 300,
      series: [{ name: "Frozen rules", color: C.s, values: cv.orig }, ...(cv.v2 ? [{ name: "v2 (from Dec 2026)", color: C.o, values: cv.v2, area: false, width: 1.4 }] : [])] });
    const mini = c => card("ymini", h("div", { class: "card-h" }, h("h3", {}, String(c.y)), badge(c.ret > 0 ? "ok" : "no", spct(c.ret, 1))),
      lineChart({ labels: ["start", ...c.x], yFmt: v => pct(v, 0), tipFmt: v => spct(v, 1), height: 420, ticksX: 4,
        series: [{ name: String(c.y), color: c.ret > 0 ? C.up : C.dn, values: c.c }] }),
      h("p", { class: "cap" }, `Sharpe ${x2(c.sharpe)} · max drawdown ${pct(c.mdd, 1)}` + (c.v2 ? ` · v2 ${spct(c.v2.ret, 1)}` : "")));
    const row = (k, f) => X.compare.map(p => [p.period + " · " + p.tag, cell(p.orig[k], f), ...(X.has_v2 ? [cell(p.v2[k], f), cell(p.v2[k] - p.orig[k], f)] : [])]);
    return [section("changes", ["Changelog", "What changed - and what did not"],
      `The rules were frozen at the end of ${yr(X.frozen)} and are the headline track record. Changes adopted later are shown next to them, never instead of them, and are judged on new data only.`,
      h("div", { class: "kpis" },
        kpi("Rules frozen", yr(X.frozen), "never re-tuned since", ""),
        kpi("Changes adopted", String(X.log.filter(e => e.kind === "adopted").length), "since the rules were frozen", ""),
        kpi("Variants tested", String(X.sprint.tested), `research sprint, ${mY(X.sprint.date)}`, ""),
        kpi("Positive years", `${X.green[0]} / ${X.green[1]}`, `frozen rules, ${X.years.length ? X.years[0].y : ""}–${lastY}`, "up")),
      card("", h("h3", {}, "Growth of capital - frozen rules" + (X.has_v2 ? " and v2" : "")), top,
        h("p", { class: "cap" }, "Compounded, month-end values." + (X.has_v2 ? ` v2 is drawn over the whole history for comparison only: it was adopted on ${X.v2_from}, after these years were seen.` : ""))),
      X.has_v2 ? card("", h("h3", {}, "Frozen rules vs v2, by period"),
        table(["Period", "Sharpe frozen", "Sharpe v2", "Difference"], row("sharpe", v => x2(v)), { cls: "flat" }),
        table(["Period", "CAGR frozen", "CAGR v2", "Difference"], row("cagr", v => spct(v, 1)), { cls: "flat" }),
        table(["Period", "Max drawdown frozen", "Max drawdown v2", "Difference"], row("mdd", v => pct(v, 1)), { cls: "flat" })) : null,
      card("", h("h3", {}, "Every calendar year"), h("p", { class: "cap" }, "Frozen rules. Each year starts at 0%; month-end values. The v2 result of the same year is under each chart."),
        h("div", { style: "display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px" }, X.years.map(mini))),
      card("", h("h3", {}, "Research log"), h("p", { class: "cap" }, "How every idea is tested: " + X.sprint.how + ". Rejected ideas are listed too."),
        h("div", { class: "grid2" }, X.log.map(e => card("", h("div", { class: "card-h" }, h("h3", {}, e.title), badge(KB[e.kind][0], KB[e.kind][1])),
          h("p", { class: "muted" }, mY(e.date)), h("p", {}, e.text))))))];
  }
  function disclosures() {
    return [section("disclosures", ["Legal", "Important information"], null,
      h("div", { class: "grid2" }, F.disclosures.map(([t, d]) => card("", h("h3", {}, t), h("p", {}, d)))),
      card("note", h("p", {}, M.disclaimer), h("p", { class: "muted" }, `Statistics generated ${S.generated}.`)))];
  }
  function tabsFor(priv, X) {
    st.priv = priv;
    const t = [["overview", "Overview", overview], ["story", "The story", story], ["statistics", "Statistics", statistics], ["returns", "Returns", returns], ["drawdowns", "Drawdowns", drawdowns],
      ["rolling", "Rolling", rolling], ["montecarlo", "Monte Carlo", montecarlo],
      ...(Q ? [["validation", "Validation", validationQQQ]] : [["prop", "Prop firm", prop], ["validation", "Validation", () => validation(X ? X.validationExtra() : null)]])];
    if (X && !Q) t.push(...X.tabs);
    if (CH && !Q) t.push(["changes", "Changelog", changes]);
    t.push(["disclosures", "Disclosures", disclosures]);
    return t;
  }
  return { tabsFor, prop };
};
