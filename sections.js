window.SECTIONS = function (L, st) {
  "use strict";
  const { h, section, card, kpi, table, badge, tabs, lineChart, heatmap, count, num, pct, spct, usd, susd, x2, tone, ok, info, mcSim, mcDecode, mcCanvas } = L;
  const S = window.STATS, F = window.FACTS, M = window.META;
  const C = { s: "#3d74ff", b: "#8c8c8c", up: "#089981", dn: "#f23645", s2: "#5b8def", o: "#ff9800" };
  const P = S.periods, pName = () => P[st.per];
  const PIS = P[1] || P[0], POOS = P[2] || PIS, PREC = P[3] || POOS;        
  const PH = P[4] || null;                                   
  const ORD = PH ? [0, 4, 1, 2, 3] : P.map((_, i) => i);     
  const TAG = p => S.period_tags && S.period_tags[p] ? S.period_tags[p] : p === "All" ? "full history" : p === PH ? "never seen" : p === PIS ? "rules built" : p === POOS ? "confirmation" : "recent";
  const RS = S.research || {};
  const sh = (wide, phone) => L.isNarrow() ? phone : wide;
  const tx = (group, title, text) => sh(text, ((window.MOBILE || {})[group] || {})[title] || text);
  const Q = S.instrument === "qqq", BN = S.bench_name || "Nasdaq-100 futures";     
  const m = () => S.metrics[pName()], bm = () => S.bench_metrics ? S.bench_metrics[pName()] : null;
  const yr = d => String(d).slice(0, 4);
  const mY = d => { const t = new Date(d + "T00:00:00"); return isNaN(t) ? d : t.toLocaleString("en-US", { month: "short", year: "numeric" }); };
  const capTxt = () => sh("Returns are measured on capital equal to the full value of the contracts traded (no leverage), so they compare fairly with buy & hold", "Full value of the contracts traded, no leverage") +
    (st.priv && st.unit ? ` ($${num(S.capital_nq)} per Nasdaq-100 futures unit, $${num(S.capital)} per ${st.unit})` : "") + ".";
  const perTabs = () => h("div", { class: "per-box" }, tabs(ORD.map(i => P[i]), ORD.indexOf(st.per), k => { st.per = ORD[k]; st.rerender(); }, "per"),
    h("p", { class: "cap per-note" }, sh(ORD.filter(i => i > 0).map(i => `${P[i]}: ${TAG(P[i])}`).join(" · "), `${pName()}: ${TAG(pName())}`)));
  const cell = (v, f) => ({ v: f(v), cls: tone(v) });
  Object.assign(L.FMT, { pct0: v => pct(v, 0), pct2: v => pct(v, 2), spct0: v => spct(v, 0), spct2: v => spct(v, 2), spct3: v => spct(v, 3), n3: v => x2(v, 3), pv: v => v < 0.001 ? "< 0.001" : num(v, 3) });
  const views = (id, list) => {
    const V = st.view || (st.view = {}), on = list.filter(Boolean), k = Math.min(V[id] || 0, on.length - 1);
    return [h("div", { class: "views" }, tabs(on.map(v => sh(v[0], v[2] || v[0])), k, j => { if (j !== k) { V[id] = j; st.rerender(true); } }, "big")), h("div", { class: "view" }, on[k][1]())];
  };
  const barCell = (v, f, mx) => ({ v: f(v), cls: tone(v), bar: ok(v) ? Math.abs(v) / mx : null });
  const yearStrip = (x, rows) => L.isNarrow() ? table(["Year", ...rows.map(r => r[0])], x.map((y, k) => [y, ...rows.map(r => cell(r[1][k], v => spct(v, 0)))]), { cls: "flat tight" }) :
    table(["", ...x.map(y => y.replace("2026 YTD", "2026*"))], rows.map(([t, v]) => [t, ...v.map(q => cell(q, z => spct(z, 0)))]), { cls: "strip" });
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
    const A = S.metrics.All, B = S.bench_metrics ? S.bench_metrics.All : null, W = window.WHY || {}, win = Math.round(A.win_days * 100);
    const Y = S.yearly, day = window.DAY;
    const fall = (name, v, cls) => h("div", { class: "fall " + cls }, h("i", { style: `height:${Math.abs(v) / Math.abs(B.mdd) * 100}%` }), h("b", {}, pct(v)), h("small", {}, name));
    const cards = [
      card("why-c", h("h3", {}, `Only ${win} of 100 trading days end in profit`),
        h("div", { class: "dots", role: "img", "aria-label": `${win} of 100 dots are lit` }, Array.from({ length: 100 }, (_, i) => h("i", { class: i < win ? "w" : "", style: `--d:${i * 12}ms` }))),
        h("p", {}, sh(`It still comes out ahead: an average winning day makes ${x2(A.payoff)}× what an average losing day costs. In total it earned $${x2(A.profit_factor)} for every $1 it lost, after costs.`, `An average winning day makes ${x2(A.payoff)}× what a losing one costs: $${x2(A.profit_factor)} earned for every $1 lost, after costs.`))),
      B && Q ? card("why-c", h("h3", {}, "How deep the worst fall went"),
        h("div", { class: "falls" }, fall("NISS", A.mdd, "s"), fall(Q ? "QQQ, buy & hold" : "Nasdaq-100, buy & hold", B.mdd, "b")),
        h("p", {}, sh(`The biggest drop from a high point, ${yr(A.start)} – ${yr(A.end)}. A future drop can be deeper than any in the past.`, `Biggest drop from a high, ${yr(A.start)} – ${yr(A.end)}. A future one can be deeper.`))) : null,
      ok(A.corr) ? card("why-c", h("h3", {}, "It does not move with the market"),
        h("div", { class: "gauge", role: "img", "aria-label": `Correlation ${x2(A.corr)} on a scale from -1 to 1` }, h("div", { class: "g-line" }, h("i", { style: `left:${(A.corr + 1) * 50}%` }, h("b", {}, x2(A.corr)))),
          h("div", { class: "g-lab" }, h("span", {}, "−1", h("small", {}, "opposite")), h("span", {}, "0", h("small", {}, "unrelated")), h("span", {}, "+1", h("small", {}, "same as index")))),
        h("p", {}, sh("Correlation with the Nasdaq-100, day by day. Close to zero means a good or bad day for the index says almost nothing about the day of the strategy.", "Near zero: a good or bad day for the index says almost nothing about the strategy's day."))) : null];
    return h("div", { class: "sec" },
      day && !Q ? h("div", { class: "sub-sec" }, h("h2", {}, "One day, start to finish"), card("", L.dayStory(day.steps.map(([t, d]) => [t, tx("day", t, d)])), h("p", { class: "cap" }, tx("day", "note", day.note)))) : null,
      h("div", { class: "sub-sec" }, h("h2", {}, Q ? "What the result is made of" : "Measured on the market itself"), h("p", { class: "lead" }, Q ? sh("The rules were built on futures data from later years and run here unchanged on another instrument that follows the same index - a test of whether the edge belongs to the market or only to one data file.", "Rules built on later futures data, run here unchanged on another instrument that follows the same index.") : tx("why", "market", W.market)),
        Q ? h("div", { class: "why-g" }, cards) : null),
      Y && Y.bench ? card("", h("h3", {}, YB ? `Year against year: ahead in ${YB[0]} of ${YB[1]}` : "Year against year"),
        L.pairBars({ labels: Y.x, a: Y.strat, b: Y.bench, nameA: "NISS", nameB: BN, colA: C.s, colB: C.b }),
        h("p", { class: "cap" }, sh("It falls behind in strong rising years. Its lead over the whole history comes from the years in which the market fell.", "Behind in strong rising years. The lead comes from the years the market fell."))) : null,
      h("p", { class: "muted small" }, tx("why", "note", W.note) || "Simulated backtest results - see Validation and Disclosures. In real time since November 2026: see Track log."));
  }
  const reason = () => h("div", { class: "why4" }, h("div", {}, h("h2", {}, L.words("About 400 ideas in. One algorithm out.")), sh(window.ABOUT.why, (window.MOBILE || {}).about || window.ABOUT.why).map(t => h("p", {}, t))),
    dots400());
  function sheet(cls, label, draw) {
    const cv = h("canvas", { class: cls, role: "img", "aria-label": label }), css = k => getComputedStyle(document.documentElement).getPropertyValue(k).trim();
    cv._draw = () => { const W = cv.clientWidth, H = cv.clientHeight, d = Math.min(2, window.devicePixelRatio || 1); if (!W) return;
      if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
      const g = cv.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); draw(g, W, H, css); };
    new ResizeObserver(cv._draw).observe(cv);
    return cv;
  }
  function dots400() {
    let k = st.dots || L.still() ? 1 : 0;
    const cv = sheet("d400", "400 dots: all fade except one", (g, W, H, css) => {
      const c = W / 25, r = c * .32, ink = css("--ink"), dn = css("--dn"), mut = css("--mut"), blue = css("--race"), T = k * 3.6, X = i => (i % 25 + .5) * c, Y = i => (Math.floor(i / 25) + .5) * H / 16;
      for (let i = 0; i < 400; i++) { if (i === 211) continue; const q = Math.max(0, Math.min(1, (T - .4 - (i * 7919 % 400) * .005) / .9)); g.globalAlpha = .95 - .82 * q; g.fillStyle = q === 0 ? ink : q < .7 ? dn : mut; g.beginPath(); g.arc(X(i), Y(i), r, 0, 6.2832); g.fill(); }
      const e = Math.max(0, Math.min(1, (T - 2.7) / .8)), z = r * (1 + e * .9 + Math.sin(e * Math.PI) * .9); g.globalAlpha = 1;
      if (e > 0) { const x = X(211), y = Y(211), gl = g.createRadialGradient(x, y, 0, x, y, z * 4.5); gl.addColorStop(0, blue + "aa"); gl.addColorStop(1, blue + "00"); g.fillStyle = gl; g.beginPath(); g.arc(x, y, z * 4.5, 0, 6.2832); g.fill(); }
      g.fillStyle = e > 0 ? blue : ink; g.beginPath(); g.arc(X(211), Y(211), z, 0, 6.2832); g.fill();
    });
    const box = h("div", { class: "reveal" }, cv);
    if (!k) L.onSeen(box, () => { st.dots = true; L.animate(3600, q => { k = q; cv._draw(); }); });
    return box;
  }
  const HOLD = [["1 month", 1], ["1 year", 12], ["2 years", 24], ["3 years", 36], ["5 years", 60]];
  const stretches = (E, k) => E.x.slice(0, Math.max(0, E.x.length - k)).map((_, i) => [(1 + E.strat[i + k]) / (1 + E.strat[i]) - 1, (1 + E.bench[i + k]) / (1 + E.bench[i]) - 1]);
  const SETS = [window.STATS_QQQ && ["QQQ 2000–2010, never seen before", window.STATS_QQQ.equity], ["Futures 2010–2026", (window.STATS_NQ || S).equity]].filter(x => x && x[1].bench);
  function stay() {
    if (!SETS.length) return null;
    const all = k => SETS.flatMap(s => stretches(s[1], k)), t3 = all(36), sure = t3.every(v => v[0] > 0);
    const GAP = 12, len = SETS.map(s => s[1].x.length), tot = len.reduce((a, v) => a + v, 0), now = [0, 1].map(() => SETS.map((s, q) => new Float32Array(len[q])));
    let cnt = len.slice(), run = false, tween = 0;
    const chart = j => sheet("st-g", j ? "The index, every stretch" : "NISS, every stretch", (g, W, H, css) => {
      const base = Math.round(H * .72), w = W - GAP * (SETS.length - 1), col = css(j ? "--mut" : "--race"), dn = css("--dn"); let x = 0;
      SETS.forEach((s, q) => { const gw = w * len[q] / tot, b = gw / cnt[q], thick = b > 3 ? b - 1 : b + .3;
        for (let i = 0; i < cnt[q]; i++) { const v = now[j][q][i]; g.fillStyle = v < 0 ? dn : col; g.fillRect(x + i * b, v < 0 ? base : base - v * base, thick, Math.abs(v) * base); }
        g.fillStyle = css("--line2"); g.fillRect(x, base, gw, 1); x += gw + GAP; });
    });
    const CV = [chart(0), chart(1)];
    const big = [0, 1].map(() => h("b")), sub = [0, 1].map(() => h("small")), read = h("p", { class: "cap st-r" }), pick = h("div");
    const row = (j, name) => h("div", { class: "st-row" + (j ? " idx" : "") }, h("div", { class: "st-l" }, h("span", {}, name), big[j], sub[j]), CV[j]);
    const rest = () => { read.textContent = `${sh("Each bar is one stretch, in order of its first month", "One bar = one stretch")}${HOLD[st.hold == null ? 0 : st.hold][1] > 12 ? "; height = result per year" : ""}. ${sh("Point at one, or tap it, to read it.", "Tap one to read it.")}`; };
    function show(q) {
      st.hold = q; const k = HOLD[q][1], R = SETS.map(s => stretches(s[1], k)), flat = R.flat(), a1 = v => k > 12 ? Math.pow(1 + v, 12 / k) - 1 : v, hi = a1(Math.max(...flat.flat())), lo = a1(Math.min(...flat.flat())), u = Math.max(hi, -lo * 2.6);
      [0, 1].forEach(j => {
        const v = flat.map(x => x[j]), up = v.filter(x => x > 0).length; big[j].textContent = `${num(up)} of ${num(v.length)}`; sub[j].textContent = `ended in profit · worst ${spct(Math.min(...v), 1)}`; });
      const from = now.map(a => a.map(b => b.slice())), id = ++tween; cnt = R.map(r => r.length);
      L.animate(800, t => { if (id !== tween) return; const e = 1 - Math.pow(1 - t, 4); now.forEach((a, j) => { a.forEach((b, x) => { for (let i = 0; i < cnt[x]; i++) b[i] = from[j][x][i] + (a1(R[x][i][j]) / u - from[j][x][i]) * e; }); CV[j]._draw(); }); });
      pick.replaceChildren(tabs(HOLD.map(x => x[0]), q, z => { run = false; show(z); })); rest();
    }
    const box = h("div", { class: "stay" }, h("div", { class: "card-h" }, h("h3", {}, "You start in any month and stay for"), pick), row(0, "NISS"), row(1, "Holding the index"),
      h("div", { class: "st-x" }, h("span"), h("div", { class: "st-c" }, SETS.map(s => h("small", { style: `flex:${s[1].x.length}` }, sh(s[0], s[0].split(",")[0]))))), read);
    const point = e => { if (!CV.includes(e.target)) return rest(); const r = e.target.getBoundingClientRect(), k = HOLD[st.hold == null ? 0 : st.hold][1]; let x = e.clientX - r.left, q = 0; const w = r.width - GAP * (SETS.length - 1);
      while (q < SETS.length - 1 && x > w * len[q] / tot + GAP / 2) x -= w * len[q++] / tot + GAP;
      const E = SETS[q][1], i = Math.max(0, Math.min(cnt[q] - 1, Math.floor(x / (w * len[q] / tot) * cnt[q]))), v = stretches(E, k)[i];
      read.textContent = `${mY(E.x[i])} → ${mY(E.x[i + k])}: NISS ${spct(v[0], 1)}, index ${spct(v[1], 1)}`; };
    box.addEventListener("pointermove", point); box.addEventListener("pointerdown", point); box.addEventListener("pointerleave", e => { if (e.pointerType === "mouse") rest(); });
    if (st.hold != null || L.still()) show(st.hold == null ? 3 : st.hold);
    else { show(0); st.hold = null; L.onSeen(box, () => { run = true; [1, 2, 3].forEach((q, i) => setTimeout(() => run && box.isConnected && show(q), 1100 + i * 1300)); }); }
    const more = t3.filter(v => v[0] > v[1]).length / t3.length;
    return h("div", { class: "sub-sec" }, h("h2", {}, L.words(sure ? "Any three years ended in profit" : "The longer you stay, the fewer losses")),
      h("p", { class: "lead" }, sh("One month is close to a coin flip. Time does the work: the longer the stay, the less red is left, also through the dot-com crash and 2008.", "One month is close to a coin flip. The longer the stay, the less red, even through the dot-com crash and 2008.")), card("", box),
      h("p", { class: "muted small" }, sh(`Simulated backtest after costs, month-end values, stretches overlap; it includes the years used to build the rules. The index is price only, without dividends. Over three years NISS made more than the index in ${pct(more, 0)} of the stretches. The past does not guarantee the next three years.`, `Simulated backtest after costs. Stretches overlap and include the years used to build the rules; index without dividends. NISS beat the index in ${pct(more, 0)} of three-year stretches. The past is no guarantee.`)));
  }
  function lasts() {
    const A = S.metrics.All, c3 = (S.cost_stress || []).find(x => x.mult === 3), Y = S.yearly, wi = Y.bench ? Y.bench.indexOf(Math.min(...Y.bench.filter(ok))) : -1;
    const li = (bad, big, d) => h("li", { class: "reveal" }, h("span", { class: "bad" }, h("s", {}, bad)), h("b", {}, big), h("p", {}, d));
    return h("div", { class: "sub-sec" }, h("h2", {}, L.words("How trading systems break. Why this one has held")), h("ul", { class: "lasts" },
      li("Fitted to the past", `${x2(S.metrics[PIS].sharpe)} → ${x2(S.metrics[POOS].sharpe)}`, sh(`Settings were chosen on ${PIS} only. In the years after, the return for the risk (Sharpe) went ${S.metrics[POOS].sharpe > S.metrics[PIS].sharpe ? "up, not down" : "from the first number to the second"}.`, `Sharpe on ${PIS}, the only years used for settings, then on the years after.`)),
      c3 ? li("Eaten by costs", spct(c3.cagr), sh("a year is still left when every trading cost is tripled. Normal costs are already in every number on this site.", "a year is still left with every cost tripled.")) : null,
      li("Good only while the market rises", "42–45%", sh("of the profit comes from trades that earn when the price falls.", "of the profit comes from falling prices.") + (wi >= 0 ? sh(` In ${Y.x[wi]} the index made ${spct(Y.bench[wi])}, NISS ${spct(Y.strat[wi])}.`, ` ${Y.x[wi]}: index ${spct(Y.bench[wi])}, NISS ${spct(Y.strat[wi])}.`) : "")),
      li("One bad stretch wipes out years", spct(A.worst_month), sh(`was the worst month in ${num(A.years, 0)} years. The best was ${spct(A.best_month)}. An average winning day makes ${num(A.payoff, 1)} times what a losing one costs.`, `was the worst month in ${num(A.years, 0)} years. The best: ${spct(A.best_month)}.`)),
      li("Fear and greed take over", "0", sh("trades decided by a person. The program follows the rules, and it closes everything the same day.", "trades decided by a person. Everything closes the same day.")),
      li("Tuned until it looks good", "2 of 14", sh("proposed changes were adopted. The other 12 brought no improvement on years they had not seen, so they were left out.", "proposed changes adopted. The other 12 did not help on unseen years."))));
  }
  function isnt() {
    const A = S.metrics.All, wks = TK && TK.stages.length ? Math.round((new Date(TK.last) - new Date(TK.stages[0].start)) / 6048e5) : 0;
    const c = (t, d) => card("isnt", h("h3", {}, h("s", {}, t)), h("p", {}, d));
    return h("div", { class: "sub-sec" }, h("h2", {}, L.words("What NISS is not")), h("div", { class: "grid2" },
      c("A way to win every day", sh(`Only ${num(A.win_days * 100)} of 100 days end in profit. It earns because its winning days are larger than its losing ones.`, `Only ${num(A.win_days * 100)} of 100 days end in profit. The winning days are larger.`)),
      c("Ahead of the index every year", sh(YB ? `It was behind in ${YB[1] - YB[0]} of ${YB[1]} years, mostly the strong rising ones. Its lead comes from the whole road, not from each step.` : "In strong rising years the index is often ahead.", YB ? `Behind in ${YB[1] - YB[0]} of ${YB[1]} years, mostly the strong rising ones.` : "In strong rising years the index is often ahead.")),
      c("Quick money", sh(`The longest wait for a new high was ${num(A.longest_dd_days)} trading days. It is built to be judged in years.`, `Longest wait for a new high: ${num(A.longest_dd_days)} trading days. Judge it in years.`)),
      c("A finished proof", sh((wks ? `It has ${wks} weeks of real trading behind it. ` : "") + "The long history is a backtest, and the real one is being written on the Track log.", (wks ? `${wks} weeks of real trading so far. ` : "") + "The long history is a backtest."))));
  }
  const whyBtn = (id, view, t) => h("button", { class: "btn", type: "button", onclick: () => { (st.view || (st.view = {}))[id] = view; st.go(id); } }, t);
  const testScore = () => { const v = F.tests.flatMap(g => g.items).map(t => t[2]).concat(unseenTests().map(x => x.v)).filter(x => x !== "info"); return [v.filter(x => x === "pass").length, v.length]; };
  function best() {
    const A = S.metrics.All, B = S.bench_metrics.All, Y = S.yearly, wi = Y.bench.indexOf(Math.min(...Y.bench.filter(ok))), T = testScore(), ev = TK ? TK.stages.filter(x => x.stage === "evaluation" && x.status === "passed") : [];
    const go = (id, t, cls) => h("button", { class: "btn " + (cls || ""), type: "button", onclick: () => st.go(id) }, t);
    return L.morph([
      { shape: "cloud", t: "1,000 traders flip a coin", d: sh("They trade at the same times as NISS, with the same size and the same costs. Only the direction is left to chance.", "Same times, size and costs as NISS. Only the direction is left to chance.") },
      { shape: "pile", t: "NISS beats at least 99% of them", d: sh("In every period tested. If timing or luck were enough, it would sit somewhere in the middle of the pile.", "In every period tested. With luck alone it would sit mid-pile.") },
      { shape: "updown", v: [Y.strat[wi], Y.bench[wi]], lab: [spct(Y.strat[wi]), spct(Y.bench[wi])], t: `${Y.x[wi]}. The market fell, NISS did not`, d: sh("It can sell as well as buy, so a falling market is one more market to trade. In strong rising years the index is often ahead.", "It can sell as well as buy. In strong rising years the index is often ahead.") },
      { shape: "fall", v: [A.mdd, B.mdd], lab: [spct(A.mdd), spct(B.mdd)], t: `${pct(A.mdd / B.mdd, 0)} of the pain`, d: sh(`The worst fall from a high in ${num(A.years, 0)} years, next to simply holding the index. Every night it is out of the market.`, `Worst fall in ${num(A.years, 0)} years, next to holding the index.`) },
      { shape: "tests", v: T, t: `${T[0]} of ${T[1]} tests passed`, d: sh("Tripled costs, late entries, years it had never seen. The one that did not pass is on the site too, next to the others.", "Tripled costs, late entries, unseen years. The one not passed is shown too.") },
      { shape: "logo", t: ev.length ? "Then it passed a real one" : "Now it runs in real time", d: ev.length ? sh("The first prop-firm evaluation, passed by the program alone. The funded account is open; the first payout is the next step.", "First prop-firm evaluation, passed by the program alone. Next step: the first payout.") : "Fully automated, account by account, on the Track log.",
        more: h("div", { class: "mo-b" }, go("track", sh("See the track log", "Track log"), "primary"), go("validation", sh("See every test", "All tests")), go("conclusions", "For and against")) }],
      sh("Simulated backtest, after costs, except the evaluation. The pile of coin-flip traders is a drawing, not their measured results.", "Simulated backtest, after costs, except the evaluation. The coin-flip pile is a drawing."));
  }
  function hero() {
    const A = S.metrics.All, B = S.bench_metrics ? S.bench_metrics.All : null, E = S.equity, SAY = { "never seen": "years the rules had never seen", "rules built": "the years used to build the rules", "confirmation": "new years, rules unchanged" };
    const run = st.race && st.race.of === S.instrument ? st.race : (st.race = { of: S.instrument, p: 0, playing: true });
    const n3 = (v, f, t, sub) => h("div", { class: "hn" }, h("b", {}, count(v, f)), h("span", {}, t, h("small", {}, sub)));
    return h("div", { class: "hero" }, L.race({ x: E.x, a: E.strat, b: E.bench, nameA: "NISS", nameB: Q ? "buy & hold QQQ" : "buy & hold", state: run,
      phases: (Q ? P.slice(1) : [PH, PIS, POOS].filter(Boolean)).map(p => ({ from: +yr(p), text: `${p}: ${SAY[TAG(p)] || TAG(p)}` })),
      title: h("h2", { class: "hero-t" }, M.name),
      note: h("p", { class: "hero-note" }, sh("Simulated backtest, after commission and slippage, no leverage. Not a live track record. ", "Simulated backtest, after costs, no leverage. Not a live track record. "), Q ? sh("QQQ 2000 – 2010: a separate test, same rules.", "A separate test, same rules.") : sh("Fully automated, long and short, flat every night.", "Fully automated, flat every night.")) }),
      h("div", { class: "hero-r" },
        n3(A.cagr, "spct", "a year on average", B ? `Nasdaq-100 ${spct(B.cagr)}` : ""),
        n3(A.mdd, "pct", "worst fall from a high", B ? `Nasdaq-100 ${pct(B.mdd)}` : ""),
        n3(A.sharpe, "n2", sh("Sharpe, return for the risk taken", "Sharpe, return for the risk"), B ? `Nasdaq-100 ${x2(B.sharpe)}` : "")));
  }
  const QFACTS = () => [["Data set", "Nasdaq-100 ETF (QQQ), 1-minute data"], ["History", ""], ["Role", "A test on data never used to build the rules - not part of the futures results"],
    ["Rules", "Exactly the futures rules, unchanged"], ["Costs", "The futures cost model; the test's decision was taken at 3× costs"], ["Benchmark", "Buy & hold QQQ, regular-session close to close, price only (no dividends)"]];
  function overview() {
    const a = m(), b = bm(), E = S.equity, A = S.metrics.All, TM = Math.max(...Object.values(S.trailing).concat(Object.values(S.bench_trailing || {})).filter(ok).map(Math.abs));
    const RG = [["1Y", 1], ["3Y", 3], ["5Y", 5], ["10Y", 10], ["All", 99]], R = RG[Math.min(st.range, RG.length - 1)];
    const end = new Date(E.x[E.x.length - 1] + "T00:00:00"), from = new Date(end); from.setFullYear(end.getFullYear() - R[1]);
    let i0 = E.x.findIndex(d => new Date(d + "T00:00:00") >= from); if (i0 < 0 || R[1] === 99) i0 = 0;
    const reb = arr => arr ? arr.slice(i0).map(v => ok(v) ? (1 + v) / (1 + arr[i0]) - 1 : null) : null;
    const xs = E.x.slice(i0), ss = reb(E.strat), bs = reb(E.bench);
    return [
      hero(),
      L.tape(S.yearly.x.map((x, k) => [x, spct(S.yearly.strat[k]), tone(S.yearly.strat[k])])),
      !Q && S.bench_metrics && S.yearly.bench ? best() : null,
      !Q ? h("div", { class: "sec best" }, reason(), stay(), lasts(), h("div", { class: "mo-b" }, whyBtn("story", 3, "What NISS is not"), whyBtn("story", 4, "How it was built"))) : null,
      why(),
      section("overview", ["Performance", "At a glance"], null,
        perTabs(),
        h("div", { class: "kpis" }, st.level === "simple" ? [
          kpi(sh("Average growth a year", "Growth a year"), count(a.cagr, "spct"), b ? "index " + spct(b.cagr) : "", "accent", G.CAGR, b && [a.cagr, b.cagr]),
          kpi(sh("Worst fall from a high", "Worst fall"), count(a.mdd, "pct"), b ? "index " + pct(b.mdd) : "", "down", G["Max drawdown"], b && [a.mdd, b.mdd]),
          kpi(sh("Return for the risk (Sharpe)", "Return for risk"), count(a.sharpe, "n2"), b ? "index " + x2(b.sharpe) : "", "", G["Sharpe ratio"], b && [a.sharpe, b.sharpe]),
          kpi("Months in profit", count(a.win_months, "pct"), b ? "index " + pct(b.win_months) : "", "", G["Positive months"], b && [a.win_months, b.win_months])] : [
          kpi("CAGR", count(a.cagr, "spct"), b ? "benchmark " + spct(b.cagr) : "", "accent", G.CAGR, b && [a.cagr, b.cagr]),
          kpi("Sharpe ratio", count(a.sharpe, "n2"), b ? "benchmark " + x2(b.sharpe) : "", "", G["Sharpe ratio"], b && [a.sharpe, b.sharpe]),
          kpi("Sortino ratio", count(a.sortino, "n2"), b ? "benchmark " + x2(b.sortino) : "", "", G["Sortino ratio"], b && [a.sortino, b.sortino]),
          kpi("Max drawdown", count(a.mdd, "pct"), b ? "benchmark " + pct(b.mdd) : "", "down", G["Max drawdown"], b && [a.mdd, b.mdd]),
          kpi("Volatility", count(a.vol, "pct"), b ? "benchmark " + pct(b.vol) : "", "", G["Volatility (ann.)"], b && [a.vol, b.vol]),
          kpi("Calmar ratio", count(a.calmar, "n2"), "CAGR / max drawdown", "", G["Calmar ratio"], b && [a.calmar, b.calmar]),
          kpi("Positive months", count(a.win_months, "pct"), "positive years " + pct(a.win_years, 0), "", G["Positive months"], b && [a.win_months, b.win_months]),
          kpi("Correlation to index", ok(a.corr) ? count(a.corr, "n2") : "–", ok(a.beta) ? "beta " + x2(a.beta) : "", "", G["Correlation to index"])]),
        card("", h("div", { class: "card-h" }, h("h3", {}, "Growth of capital"),
          tabs(RG.map(x => x[0]), Math.min(st.range, RG.length - 1), k => { st.range = k; st.rerender(); }, "mini")),
          lineChart({ labels: xs, xFmt: (d, f) => f ? d : (R[1] <= 5 ? mY(d) : yr(d)), yFmt: v => pct(v, 0), tipFmt: v => spct(v, 1), height: 300,
            series: [{ name: "Strategy", color: C.s, values: ss }, ...(bs ? [{ name: BN, color: C.b, values: bs, area: false, width: 1.3 }] : [])] }),
          h("p", { class: "cap" }, (R[1] === 99 ? "Compounded, full history." : `Last ${R[0]}, rebased to 0% at the start of the window.`) + " Month-end values.")),
        h("div", { class: "grid2" },
          card("", h("h3", {}, "Key facts"), h("dl", { class: "facts" }, (Q ? QFACTS() : F.keyFacts).map(([k, v]) => [k, k === "History" ? `${mY(A.start)} – ${mY(A.end)}, 1-minute data` : tx(Q ? "factsQQQ" : "facts", k, v)])
            .flatMap(([k, v]) => [h("dt", {}, k), h("dd", {}, v)]),
            h("dt", {}, "Capital basis"), h("dd", {}, capTxt()))),
          Q ? card("", h("h3", {}, "Year by year"), table(["Year", "Strategy", "Buy & hold"], S.yearly.x.map((x, k) => [x, cell(S.yearly.strat[k], spct), cell(S.yearly.bench ? S.yearly.bench[k] : null, spct)]), { cls: "flat" })) :
          card("", h("h3", {}, "Trailing returns"), table(["Period", "Strategy", S.bench_trailing ? "Benchmark" : null].filter(Boolean),
            Object.keys(S.trailing).map(k => [k, barCell(S.trailing[k], spct, TM), ...(S.bench_trailing ? [barCell(S.bench_trailing[k], spct, TM)] : [])]), { cls: "flat tight" }))))];
  }
  const SHORT = { "Sharpe 95% interval (block bootstrap)": "Sharpe, 95% range", "Probabilistic Sharpe (vs 0)": "Chance Sharpe > 0", "Daily CVaR 95% (expected shortfall)": "Daily CVaR 95%", "Payoff ratio (avg win / avg loss)": "Avg win / avg loss",
    "Max consecutive winning days": "Longest win streak", "Max consecutive losing days": "Longest loss streak", "Avg. drawdown length (days)": "Average length, days", "Longest drawdown (days)": "Longest, days", "Avg. drawdown": "Average depth",
    "t-statistic (mean daily return)": "t-statistic", "Time in market (days with a trade)": "Days with a trade", "Kurtosis (excess)": "Kurtosis" };
  const BOARD = () => [
    ["Returns", [["Cumulative return", "cum", "spct0", 1], ["CAGR", "cagr", "spct", 1], ["Expected daily", "exp_daily", "spct3", 1], ["Expected monthly", "exp_monthly", "spct2", 1], ["Expected yearly", "exp_yearly", "spct", 1],
      ["Best day", "best_day", "spct2", 1], ["Worst day", "worst_day", "spct2", 1], ["Best month", "best_month", "spct", 1], ["Worst month", "worst_month", "spct", 1], ["Best year", "best_year", "spct", 1], ["Worst year", "worst_year", "spct", 1],
      ["Avg. up month", "avg_up_month", "spct", 1], ["Avg. down month", "avg_down_month", "spct", 1], ["Time in market (days with a trade)", "time_in_market", "pct0"]]],
    ["Return for the risk", [["Sharpe", "sharpe", "n2"], ["Sharpe 95% interval (block bootstrap)", "ci"], ["Probabilistic Sharpe (vs 0)", "psr", "pct"], ["Sortino", "sortino", "n2"], ["Sortino / √2", "sortino_sqrt2", "n2"], ["Omega", "omega", "n2"], ["Calmar", "calmar", "n2"], ["Volatility (ann.)", "vol", "pct"]]],
    ["Drawdowns", [["Max drawdown", "mdd", "pct", 1], ["Longest drawdown (days)", "longest_dd_days", "n0"], ["Avg. drawdown", "avg_dd", "pct2", 1], ["Avg. drawdown length (days)", "avg_dd_days", "n0"], ["Recovery factor", "recovery", "n2"], ["Ulcer index", "ulcer", "n3"]]],
    ["Shape and tails", [["Daily VaR 95%", "var95", "spct2", 1], ["Daily CVaR 95% (expected shortfall)", "cvar95", "spct2", 1], ["Skew", "skew", "n2"], ["Kurtosis (excess)", "kurt", "n2"], ["Tail ratio", "tail_ratio", "n2"], ["Outlier win ratio", "outlier_win", "n2"], ["Outlier loss ratio", "outlier_loss", "n2"]]],
    ["Against the index", S.has_bench ? [["Beta", "beta", "n2"], ["Alpha (ann.)", "alpha", "spct", 1], ["Correlation", "corr", "n2"], ["R²", "r2", "n2"], ["Information ratio", "info_ratio", "n2"]] : []],
    ["Is it luck?", [["t-statistic (mean daily return)", "t_stat", "n2"], ["p-value", "p_value", "pv"]]],
    ["Wins and losses", [["Win days", "win_days", "pct"], ["Win months", "win_months", "pct"], ["Win quarters", "win_quarters", "pct"], ["Win years", "win_years", "pct0"], ["Payoff ratio (avg win / avg loss)", "payoff", "n2"], ["Profit factor", "profit_factor", "n2"],
      ["Gain / pain ratio", "gain_pain", "n2"], ["Gain / pain (monthly)", "gain_pain_1m", "n2"], ["Common sense ratio", "common_sense", "n2"], ["CPC index", "cpc", "n2"], ["Kelly criterion", "kelly", "pct"],
      ["Max consecutive winning days", "max_cons_wins", "n0"], ["Max consecutive losing days", "max_cons_losses", "n0"]]],
    ...(st.priv ? [[`Dollars (${st.unit}, not compounded)`, [["Profit a year", "usd_year", "susd", 1], ["Total profit", "usd_total", "susd", 1], ["Max drawdown $", "usd_mdd", "usd", 1], ["Best day $", "usd_best_day", "susd", 1], ["Worst day $", "usd_worst_day", "susd", 1]]]] : [])].filter(g => g[1].length);
  function statistics() {
    const a = m(), b = bm(), OWN = { beta: 1, corr: 1, r2: 1 };                       
    const val = (o, k, f) => !o ? "" : k === "ci" ? (ok(o.sharpe_ci_lo) ? `${x2(o.sharpe_ci_lo)} – ${x2(o.sharpe_ci_hi)}` : "–") : ok(o[k]) ? L.FMT[f](o[k]) : "–";
    const idx = (o, k, f) => k in OWN || k === "alpha" || k === "info_ratio" || k.startsWith("usd_") ? "" : val(o, k, f);
    const det = h("div", { class: "det" }), rows = [];
    const show = (t, k, f, el) => {
      rows.forEach(r => r.classList.toggle("sel", r === el));
      const nums = k === "ci" ? "sharpe" : k, all = ORD.map(i => S.metrics[P[i]][nums]).concat(S.bench_metrics && !(k in OWN) ? [S.bench_metrics.All[nums]] : []).filter(ok), mx = Math.max(...all.map(Math.abs), 1e-9);
      const col = (n, sub, o, c, txt) => h("div", { class: "det-c " + c }, h("div", { class: "det-b" }, h("i", { style: `height:${ok(o[nums]) ? Math.max(3, Math.abs(o[nums]) / mx * 100) : 0}%` })), h("b", {}, txt || "–"), h("small", {}, n, h("em", {}, sub)));
      det.replaceChildren(h("div", { class: "det-t" }, h("b", {}, t), h("p", {}, G[t] || "")),
        ...ORD.map(i => col(P[i], TAG(P[i]), S.metrics[P[i]], P[i] === pName() ? "on" : "", val(S.metrics[P[i]], k, f))), ...(S.bench_metrics && idx(S.bench_metrics.All, k, f) ? [col("Index", "all years", S.bench_metrics.All, "ix", val(S.bench_metrics.All, k, f))] : []));
    };
    const line = ([t, k, f, c]) => {
      const el = h("button", { class: "mt", type: "button", style: `--r:${rows.length % 14}` }, h("span", {}, SHORT[t] || t), h("b", { class: c ? tone(a[k]) : "" }, k === "ci" ? val(a, k) : ok(a[k]) ? count(a[k], f) : "–"), h("i", {}, idx(b, k, f)));
      const on = () => show(t, k, f, el); el.addEventListener("pointerenter", on); el.addEventListener("focus", on); el.addEventListener("click", on); rows.push(el); return el; };
    const groups = BOARD().map(([t, l]) => h("div", { class: "bg" }, h("h3", {}, t), l.map(line)));
    const take = (...k) => h("div", { class: "bcol" }, k.map(i => groups[i]).filter(Boolean));
    const board = S.has_bench ? [take(0, 7), take(1, 2), take(3, 4, 5), take(6)] : [take(0, 6), take(1, 2), take(3, 4), take(5)];
    show("Sharpe", "sharpe", "n2", rows[14]);
    return [section("statistics", ["Tearsheet", "Full statistics"], sh("Every standard performance statistic for the chosen period: the strategy, and the benchmark in grey. Point at a line to compare it across all periods.", "Strategy, with the benchmark in grey. Tap a line to compare periods."),
      perTabs(), card("sboard", det, h("div", { class: "bcols" }, board)))];
  }
  function returns() {
    const Y = S.yearly, yt = Object.keys(S.monthly).map(k => Y.strat[Y.x.findIndex(x => x.startsWith(k))]);
    const dd = S.dist_daily, ctr = e => e.slice(0, -1).map((v, i) => (v + e[i + 1]) / 2);
    return [section("returns", ["Returns", "Month by month, year by year"], "Monthly and yearly returns, and how daily results are distributed.", ...views("returns", [
      ["Months", () => card("fit", heatmap(S.monthly, yt), L.isNarrow() ? h("p", { class: "cap" }, "In %, rounded. Green = gain, red = loss.") : null)],
      ["Years", () => card("fit", h("h3", {}, YB ? `Ahead of the index in ${YB[0]} of ${YB[1]} years` : "Yearly returns"),
        L.pairBars({ labels: Y.x, a: Y.strat, b: Y.bench, nameA: "NISS", nameB: BN, colA: C.s, colB: C.b, height: 270 }),
        yearStrip(Y.x, [["NISS", Y.strat], ...(Y.bench ? [["Index", Y.bench], ["Gap", Y.strat.map((v, k) => v - Y.bench[k])]] : []), ]),
        st.priv && Y.usd ? table(["Year", `$ (${st.unit})`], Y.x.map((x, k) => [x, cell(Y.usd[k], susd)]), { cls: "flat tight" }) : null,
        YB ? h("p", { class: "cap" }, sh("It falls behind in strong rising years and is far ahead in falling ones. * 2026 up to the last day of data.", "Behind in strong rising years, far ahead in falling ones.")) : null)],
      ["Patterns", () => h("div", { class: "grid2" },
        card("fit", h("h3", {}, "How big is a day?"), lineChart({ labels: ctr(dd.edges), xFmt: v => spct(v, 1), yFmt: v => num(v, 0) + "%", tipFmt: v => num(v, 1) + "% of days", height: 190, w: 560, ticksX: 5,
          series: [{ name: "Strategy", color: C.s, values: dd.pct }, ...(S.dist_daily_bench ? [{ name: "Benchmark", color: C.b, values: S.dist_daily_bench.pct, area: false }] : [])] })),
        card("fit", h("h3", {}, "How big is a month?"), lineChart({ labels: ctr(S.dist_monthly.edges), xFmt: v => spct(v, 0), yFmt: v => num(v, 0) + "%", tipFmt: v => num(v, 1) + "% of months", height: 190, w: 560, ticksX: 5, series: [{ name: "Strategy", color: C.s, values: S.dist_monthly.pct }] }),
          h("p", { class: "cap" }, "Many small losses, fewer but larger gains.")),
        card("fit", h("h3", {}, "By weekday (yearly pace)"), lineChart({ labels: ["Mon", "Tue", "Wed", "Thu", "Fri"], yFmt: v => pct(v, 0), tipFmt: v => spct(v, 1), height: 180, w: 560, series: [{ name: "Strategy", color: C.s, values: S.weekday }] })),
        card("fit", h("h3", {}, "By calendar month (average)"), lineChart({ labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], yFmt: v => pct(v, 1), tipFmt: v => spct(v, 2), height: 180, w: 560, series: [{ name: "Strategy", color: C.s, values: S.month_of_year }] })))]]))];
  }
  function drawdowns() {
    const U = S.underwater, a = m();
    return [section("drawdowns", ["Risk", "Drawdowns"], "Peak-to-trough declines of the compounded account.",
      perTabs(),
      h("div", { class: "kpis" },
        kpi("Max drawdown", count(a.mdd, "pct"), pName(), "down", G["Max drawdown"]), kpi("Longest drawdown", h("span", {}, count(a.longest_dd_days, "n0"), h("small", {}, " days")), sh("trading days to a new high", "to a new high"), "", G["Longest drawdown (days)"]),
        kpi("Average drawdown", count(a.avg_dd, "pct"), num(a.avg_dd_days) + " days on average", "", G["Avg. drawdown"]), kpi("Recovery factor", count(a.recovery, "n2"), sh("cumulative return / max drawdown", "return / max drawdown"), "", G["Recovery factor"])),
      h("div", { class: "split" },
        card("fit", h("h3", {}, "How far below the last high"), lineChart({ labels: U.x, xFmt: (d, f) => f ? (st.priv ? "week of " + d : mY(d)) : yr(d), yFmt: v => pct(v, 0), tipFmt: v => pct(v, 1), height: 330, w: 640, ticksX: 5,
          series: [{ name: "Strategy", color: C.dn, values: U.strat, fill: .22 }, ...(U.bench ? [{ name: BN, color: C.b, values: U.bench, area: false, width: 1.2 }] : [])] })),
        card("fit", h("h3", {}, "Ten worst falls"), table(["From", "Back at the high", "Days", "Depth"],
          S.dd_worst.map(d => [mY(d.start), /^\d/.test(d.end) ? mY(d.end) : d.end, num(d.days), { v: pct(d.depth, 1), cls: "down", bar: d.depth / S.dd_worst[0].depth }]), { cls: "flat tight" }))))];
  }
  function rolling() {
    const R = S.rolling, xf = (d, f) => f ? (st.priv ? "week of " + d : mY(d)) : yr(d);
    return [section("rolling", ["Stability", "Rolling statistics"], "How stable the risk and return profile has been through time.",
      card("", h("h3", {}, "Rolling Sharpe ratio (6 months)"), lineChart({ labels: R.x, xFmt: xf, yFmt: v => x2(v, 1), height: 190, series: [{ name: "Strategy", color: C.s, values: R.sharpe }] })),
      h("div", { class: "grid2" }, card("", h("h3", {}, sh("Rolling volatility (3 months, annualised)", "Rolling volatility (3 months)")), lineChart({ labels: R.x, xFmt: xf, yFmt: v => pct(v, 0), height: 210, w: 560, ticksX: 5,
        series: [{ name: "Strategy", color: C.s, values: R.vol }, ...(R.bench_vol ? [{ name: BN, color: C.b, values: R.bench_vol, area: false }] : [])] })),
      R.beta ? card("", h("h3", {}, "Rolling beta to the Nasdaq-100 (6 months)"), lineChart({ labels: R.x, xFmt: xf, yFmt: v => x2(v, 2), height: 210, w: 560, ticksX: 5, series: [{ name: "Beta", color: C.o, values: R.beta, area: false }] }),
        Q ? null : h("p", { class: "cap" }, sh("Close to zero through every market phase: returns do not come from market direction.", "Near zero: returns do not come from market direction."))) : null))];
  }
  let mcCache = { key: "", res: null };
  function montecarloPub() {
    const MP = S.mc_pub, srcK = Object.keys(MP), src = srcK[Math.min(st.mcSrc, srcK.length - 1)], H = ["63", "126", "252"][st.mcH], R = MP[src][H];
    const hz = ["3 months", "6 months", "12 months"][st.mcH], B = R.band;
    return [section("montecarlo", ["Simulation", "Monte Carlo — 10,000 paths"], L.isNarrow() ? `Possible futures of ${R.days} trading days, from reshuffled 5-day blocks of real daily returns.` :
      `10,000 possible futures of ${R.days} trading days, built by resampling 5-day blocks of the strategy's real daily returns (computed when the report is built). The lines are percentiles of all paths: the median, the middle half (25th–75th) and the bad and good cases (5th and 95th).`,
      h("div", { class: "controls" },
        h("div", { class: "ctl" }, h("small", {}, "History resampled"), tabs(srcK.map(k => k === "All" ? "All " + yr(S.metrics.All.start) + "–" + yr(S.metrics.All.end) : (Q ? k : "Out-of-sample " + k)), srcK.indexOf(src), k => { st.mcSrc = k; st.rerender(); })),
        h("div", { class: "ctl" }, h("small", {}, "Horizon"), tabs(["3 months", "6 months", "12 months"], st.mcH, k => { st.mcH = k; st.rerender(); }))),
      h("div", { class: "kpis" },
        kpi(sh(`Median ${hz} return`, "Median return"), count(R.p50, "spct"), sh(`5% worst ${spct(R.p5)} · 5% best ${spct(R.p95)}`, `${spct(R.p5, 0)} bad · ${spct(R.p95, 0)} good case`), "accent", "Half of the simulated paths end above this, half below."),
        kpi(sh("Probability of a loss", "Chance of a loss"), count(R.lose, "pct"), sh(`share of paths below zero after ${hz}`, `of paths, after ${hz}`), R.lose > .1 ? "down" : "", "Share of all simulated paths that end with a loss."),
        kpi("Median max drawdown", count(R.mdd50, "pct"), sh(`worst 5% ${pct(R.mdd5)} · worst 1% ${pct(R.mdd1)}`, `worst 5%: ${pct(R.mdd5)}`), "down", "Typical deepest drop along a path, and the bad cases."),
        kpi(sh("Drawdown deeper than 15%", "Falls over 15%"), count(R.d15, "pct"), `10%: ${pct(R.d10)} · 20%: ${pct(R.d20)}`, "", "Probability that a path falls more than 15% (10%, 20%) from a peak at some point.")),
      card("", h("h3", {}, "The range of outcomes, day by day"), lineChart({ labels: R.x, xFmt: (d, f) => (f ? "trading day " : "day ") + d, yFmt: v => pct(v, 0), tipFmt: v => spct(v, 1), height: 300, ticksX: 6,
        series: [{ name: "Good case (95th)", color: C.up, values: B["95"], dash: "5 4", area: false }, { name: "75th", color: C.s2, values: B["75"], area: false, width: 1.2 },
          { name: "Median", color: C.s, values: B["50"] }, { name: "25th", color: C.s2, values: B["25"], area: false, width: 1.2 },
          { name: "Bad case (5th)", color: C.dn, values: B["5"], dash: "5 4", area: false }] })),
      h("div", { class: "grid2" },
        card("", h("h3", {}, `${hz} return — all paths`), lineChart({ labels: R.term.x, xFmt: v => spct(v, 0), yFmt: v => num(v, 0) + "%", tipFmt: v => num(v, 2) + "% of paths", ticksX: 5, height: 230, w: 560, series: [{ name: "paths", color: C.s, values: R.term.y }] })),
        card("", h("h3", {}, "Max drawdown — all paths"), lineChart({ labels: R.mdd.x, xFmt: v => pct(v, 0), yFmt: v => num(v, 0) + "%", tipFmt: v => num(v, 2) + "% of paths", ticksX: 5, height: 230, w: 560, series: [{ name: "paths", color: C.dn, values: R.mdd.y }] }))),
      table(sh([Q ? "Horizon (" + POOS + " history)" : "Horizon (out-of-sample history)", "Bad case (5th pct)", "Median", "Good case (95th pct)", "Probability of a loss"], ["From " + POOS, "Bad (5%)", "Median", "Good (95%)", "Loss"]),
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
    return [section("montecarlo", ["Simulation", "Monte Carlo — " + num(paths) + " paths"], L.isNarrow() ? `Each line is one possible future of ${days} ${unit}, from reshuffled 5-day blocks of real daily returns.` :
      `Every line is one possible future: ${num(paths)} paths of ${days} ${unit}, built by resampling 5-day blocks of the strategy's real daily returns in random order. Blue paths end in profit, red paths in a loss. White = median, dashed = 5th and 95th percentiles.` +
        (pub ? " The paths were simulated when the report was built and are drawn every 5 trading days; the real day-by-day history is not in the page." : ""),
      h("div", { class: "controls" },
        h("div", { class: "ctl" }, h("small", {}, "History resampled"), tabs(srcK.map(k => k === "All" ? "All " + yr(S.metrics.All.start) + "–" + yr(S.metrics.All.end) : (Q ? k : "Out-of-sample " + k)), srcK.indexOf(src), k => { st.mcSrc = k; st.rerender(); })),
        h("div", { class: "ctl" }, h("small", {}, "Horizon"), tabs(["3 months", "6 months", "12 months"], st.mcH, k => { st.mcH = k; st.rerender(); })),
        pub ? null : h("div", { class: "ctl" }, h("small", {}, "Paths"), tabs(["1,000", "10,000"], st.mcN, k => { st.mcN = k; st.rerender(); })),
        pub ? null : h("button", { class: "btn primary", type: "button", onclick: () => { st.seed = (st.seed * 48271 + 11) % 2147483647; st.rerender(); } }, "↻ Run again")),
      h("div", { class: "kpis" },
        kpi(sh(`Median ${hz} return`, "Median return"), count(R.p50, "spct"), sh(`5% worst ${spct(R.p5)} · 5% best ${spct(R.p95)}`, `${spct(R.p5, 0)} bad · ${spct(R.p95, 0)} good case`), "accent", "Half of the simulated paths end above this, half below."),
        kpi(sh("Probability of a loss", "Chance of a loss"), count(R.lose, "pct"), sh(`share of paths below zero after ${hz}`, `of paths, after ${hz}`), R.lose > .1 ? "down" : "", "Share of all simulated paths that end with a loss."),
        kpi("Median max drawdown", count(R.mdd50, "pct"), sh(`worst 5% ${pct(R.mdd5)} · worst 1% ${pct(R.mdd1)}`, `worst 5%: ${pct(R.mdd5)}`), "down", "Typical deepest drop along a path, and the bad cases."),
        kpi(sh("Drawdown deeper than 15%", "Falls over 15%"), count(R.d15, "pct"), `10%: ${pct(R.d10)} · 20%: ${pct(R.d20)}`, "", "Probability that a path falls more than 15% (10%, 20%) from a peak at some point.")),
      ...views("mc", [["The paths", () => card("mc-card", mcCanvas(R, 310), h("p", { class: "cap" }, sh("Blue paths end in profit, red in a loss. The solid line is the middle path; 9 in 10 paths end between the dashed lines. Point at the chart, or touch it, to read the values.", "Blue = profit, red = loss. Solid = the middle path; 9 in 10 end between the dashed lines. Touch the chart to read it.")))],
      ["Where they end", () => [h("div", { class: "grid2" },
        card("", h("h3", {}, `${hz} return — all paths`), lineChart({ labels: th.x, xFmt: v => spct(v, 0), yFmt: v => num(v, 0) + "%", tipFmt: v => num(v, 2) + "% of paths", ticksX: 5, height: 175, w: 560, series: [{ name: "paths", color: C.s, values: th.y }] })),
        card("", h("h3", {}, "Max drawdown — all paths"), lineChart({ labels: mh.x, xFmt: v => pct(v, 0), yFmt: v => num(v, 0) + "%", tipFmt: v => num(v, 2) + "% of paths", ticksX: 5, height: 175, w: 560, series: [{ name: "paths", color: C.dn, values: mh.y }] }))),
      pub && S.mc_pub ? table(sh([Q ? "Horizon (" + POOS + " history)" : "Horizon (out-of-sample history)", "Bad case (5th pct)", "Median", "Good case (95th pct)", "Probability of a loss"], ["From " + POOS, "Bad (5%)", "Median", "Good (95%)", "Loss"]),
        [["3 months", "63"], ["6 months", "126"], ["12 months", "252"]].map(([t, d]) => { const x = (S.mc_pub[POOS] || S.mc_pub.All)[d]; return [t, cell(x.p5, spct), cell(x.p50, spct), cell(x.p95, spct), pct(x.lose, 1)]; }), { cls: "flat" }) :
      S.mc ? table(["Horizon (reference run, 10,000 paths, out-of-sample)", "Bad case (5th pct)", "Median", "Good case (95th pct)", "Probability of a loss"],
        Object.keys((S.mc[POOS] || S.mc.All).horizons).map(k => { const x = (S.mc[POOS] || S.mc.All).horizons[k]; return [k, cell(x.p5, spct), cell(x.p50, spct), cell(x.p95, spct), pct(x.lose, 1)]; })) : null]]]))];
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
    const pn = S.periods[k], rowsP = PL.map(p => row(p, k)), pname = k === 0 ? "the whole history" : pn;
    const none = () => card("note", h("p", {}, "No 12-month run starts in this period yet."));
    const flow = (t, v, mx, c, sub) => h("div", { class: "fl" }, h("span", {}, t), h("div", { class: "fl-b" }, h("i", { class: c, style: `width:${v / mx * 100}%` })), h("b", {}, count(v, "usd")), h("small", {}, sub));
    const short = () => { if (!R) return none(); const y = R.year;
      return [card("say-c", h("p", { class: "say" }, sh("With the ", ""), h("b", {}, PP_.name), sh(" plan, over ", " plan, "), h("b", {}, pname), sh(", a typical 12 months ends with ", ": a typical 12 months leaves "), h("b", { class: tone(y.net_med) }, count(y.net_med, "susd")), sh(" in your pocket, after every fee.", " after every fee.")),
          L.rangeBar(y.net_bad, y.net_med, y.net_good), h("p", { class: "cap" }, sh("Bad year = only 1 run in 10 did worse. Good year = only 1 run in 10 did better.", "Bad / good year: only 1 run in 10 did worse / better."))),
        h("div", { class: "split" },
          card("fit", h("h3", {}, sh("Money in, money out, in an average year", "Money in and out, average year")), flow("You pay", y.fees, y.got, "dn", `${num(y.evals, 1)} evaluations`), flow("You receive", y.got, y.got, "up", `${num(y.payouts, 1)} payouts, your 90%`)),
          h("div", { class: "kpis two" },
            kpi(sh("Years that end in profit", "Years in profit"), h("span", {}, count(y.pos, "n0"), "%"), "of all 12-month runs", "", "Share of all 12-month windows that ended with more money than was put in."),
            kpi("First payout after", h("span", {}, count(y.first, "n0"), h("small", {}, " trading days")), sh("from the first evaluation bought", "from the first fee"), "", "Trading days from buying the first evaluation to the first payout."),
            kpi(sh("Money you need to start", "Money to start"), count(y.oop_p90, "usd"), `typical run ${usd(y.oop_med)}`, "", "The most fees paid before payouts covered them: enough for 9 runs out of 10."),
            kpi(sh("One evaluation is worth", "Evaluation worth"), count(R.funnel.ev, "susd"), "on average, after its fee", R.funnel.ev >= 0 ? "up" : "down", "Pass rate × average $ per funded account − the evaluation fee.")))]; };
    const fate = () => { if (!R) return none(); const N = R.funnel, pass = Math.round(N.pass_), paid = Math.round(N.pass_ * N.paid / 100), lv = N.pass_ * N.live / 100, live = Math.round(lv);
      const G4 = [["f-live", live, `reach the live account (${FN.live} payouts)`, lv > 0 && lv < 1 ? `exactly ${num(lv, 1)} in 100` : "every payout taken"], ["f-paid", paid - live, "get paid, then the account is lost", sh(`${num(N.npay, 1)} payouts per funded account on average, ≈ ${usd(N.per_pay)} each`, `${num(N.npay, 1)} payouts per account, ≈ ${usd(N.per_pay)} each`)],
        ["f-pass", pass - paid, "pass, but never get a payout", `${num(100 - N.paid)}% of funded accounts`], ["f-fail", 100 - pass, "fail the evaluation", "the fee is lost"]];
      const dots = G4.flatMap(([c, n]) => Array.from({ length: Math.max(0, n) }, () => c)), y = R.year;
      return [card("fate", h("h3", {}, sh("Buy 100 evaluations. What happens to them?", "What happens to 100 evaluations")), h("div", { class: "fate-g" },
          h("div", { class: "dots big", role: "img", "aria-label": G4.map(g => `${g[1]} ${g[2]}`).join(", ") }, dots.map((c, i) => h("i", { class: c, style: `--d:${i * 14}ms` }))),
          h("ul", {}, G4.map(([c, n, t, sub]) => h("li", { class: c }, h("b", {}, count(n, "n0")), h("span", {}, t, h("small", {}, sub))))))),
        card("fit", h("div", { class: "chain" }, [[y.evals, "evaluations a year"], [y.passed, "passed"], [y.paid, "accounts paid"], [y.payouts, "payouts"]].flatMap(([v, t], j) => [j ? L.icon("next") : null, h("span", {}, h("b", {}, count(v, "n1")), t)]))),
        st.level === "expert" ? L.funnelView(N, y, { live: FN.live, color: COLS[st.pp % COLS.length] }) : null]; };
    const series = PL.flatMap((p, j) => [
      { name: p.name + " — typical", color: COLS[j % COLS.length], values: ORD.map(q => { const r = row(p, q); return r ? r.year.net_med : null; }) },
      { name: p.name + " — bad (10%)", color: COLS[j % COLS.length], dash: "6 5", area: false, values: ORD.map(q => { const r = row(p, q); return r ? r.year.net_bad : null; }) }]);
    const cmp = () => card("fit", h("h3", {}, sh("A typical year (solid) and a bad year (dashed), in every period", "Typical year (solid), bad year (dashed)")), lineChart({ labels: tabsP, yFmt: v => usd(v), tipFmt: v => susd(v), height: L.isNarrow() ? 230 : 185, series }),
      L.isNarrow() ? table(["Typical year", ...PL.map(p => p.name)], ORD.map((q, i) => [tabsP[i], ...PL.map((p, j) => { const r = row(p, q); return { v: r ? susd(r.year.net_med) : "–", cls: j === st.pp ? "pick" : "" }; })]), { cls: "flat tight" }) :
      table(["Typical year", ...tabsP], PL.map((p, j) => ({ cls: j === st.pp ? "hl" : "", cells: [p.name, ...ORD.map(q => { const r = row(p, q); return r ? susd(r.year.net_med) : "–"; })] })), { cls: "flat tight" }));
    const ri = k - 1;                                          
    const rnd = X && X.random && ri >= 0 && ri < 3 ? card("fit", h("h3", {}, "The same account, traded by a coin flip"), table(["Metric", "Algorithm", "Random (median)"],
      X.random.rows.map(r => [r[0], { v: r[ri + 1][0], cls: "up" }, r[ri + 1][1]]), { cls: "flat" }),
      h("p", { class: "cap" }, sh(`1,000 simulated traders with the same timing, size and costs but a coin-flip direction. The algorithm beats ${X.random.beats[ri]} of them. Compared at one standard size, so the pass rate here differs from the plans above.`, `It beats ${X.random.beats[ri]} of 1,000 simulated coin-flip traders with the same timing, size and costs. One standard size, so the pass rate differs from the plans.`))) : null;
    const sideRows = [
      ["Typical 12 months", r => susd(r.year.net_med), "median of every 12-month run, after every fee"],
      ["Bad 12 months", r => susd(r.year.net_bad), "worst 10% of the runs"], ["Good 12 months", r => susd(r.year.net_good), "best 10% of the runs"],
      [sh("Runs that ended in profit", "Runs in profit"), r => num(r.year.pos) + "%", ""],
      [sh("Money put in before it pays for itself", "Money in before break-even"), r => usd(r.year.oop_med) + " · " + usd(r.year.oop_p90), "typical · 9 runs in 10"],
      ["First payout after", r => num(r.year.first) + " trading days", "from the first evaluation bought"],
      ["Evaluations bought a year", r => num(r.year.evals, 1), ""], ["Fees a year", r => usd(r.year.fees), ""], ["Payouts a year", r => usd(r.year.got), "after the 90% split"],
      ["Net a month (typical)", r => r.month ? susd(r.month.net_med) : "–", "median month"],
      ["Evaluations passed", r => num(r.funnel.pass_) + "%", ""], ["Payouts per funded account", r => num(r.funnel.npay, 1), ""],
      ["Value of one evaluation", r => susd(r.funnel.ev), "pass rate × $ per funded account − fee"]];
    const side = () => rowsP.some(Boolean) ? card("fit", table(["", ...PL.map((p, j) => h("span", { class: "th2" + (j === st.pp ? " blue" : "") }, p.name, h("small", {}, p.sub)))], sideRows.map(([t, f, sub]) =>
        [h("span", { class: "th2 l" }, t, sub ? h("small", {}, sub) : null), ...rowsP.map((r, j) => ({ v: r ? f(r) : "–", cls: j === st.pp ? "pick" : "" }))]), { cls: "flat tight" }),
      h("p", { class: "cap" }, sh("One account at a time. Every 12-month run started on every trading day of the period.", "One account at a time, a 12-month run from every trading day."))) : none();
    const MS = rowsP.map(r => r && r.month && r.month.cum_med ? r.month : null);
    const mlen = Math.max(0, ...MS.map(m => m ? m.cum_med.length : 0));
    const monthly = () => mlen ? card("fit", h("h3", {}, "Your pocket, month by month"), lineChart({ labels: Array.from({ length: mlen }, (_, i) => "month " + (i + 1)),
      xFmt: (v, f) => f ? v : v.replace("month ", "M"), yFmt: v => usd(v), tipFmt: v => susd(v), height: 240,
      series: PL.flatMap((p, j) => MS[j] ? [{ name: p.name + " — typical", color: COLS[j % COLS.length], values: MS[j].cum_med, area: false },
        ...(MS[j].cum_bad ? [{ name: p.name + " — bad (10%)", color: COLS[j % COLS.length], values: MS[j].cum_bad, dash: "6 5", area: false }] : [])] : []) }),
      h("p", { class: "cap" }, sh("Payouts received minus fees paid since the first evaluation, month by month (solid = typical run, dashed = worst 10%). Below zero = money still in; it crosses zero when the payouts have paid back the fees.", "Payouts minus fees (solid = typical, dashed = worst 10%). Below zero = fees not yet paid back."))) : none();
    return [section("prop", ["Prop firm", "On a $50K funded-trader account"],
      sh("What the algorithm's real daily results would have produced on a futures prop-firm account — evaluation, funded account and payouts — started on every trading day of the history and run for 12 months, with the firm's exact rules and fees. One account at a time. Dollar figures, after all fees and the 90% profit split.", "The backtest on a futures prop-firm account: 12-month runs from every trading day, with the firm's rules, all fees and the 90% split."),
      h("div", { class: "controls" }, h("div", { class: "ctl" }, h("small", {}, "Plan"), planTabs), h("div", { class: "ctl" }, h("small", {}, "Period"), perTabsP)),
      ...views("prop", [["In short", short, "Summary"], ["100 evaluations", fate, "100 evals"], ["Month by month", monthly, "Monthly"], ["Compare the plans", side, "Plans"], ["Every period", cmp, "Periods"], rnd ? ["Against a coin flip", () => rnd, "vs coin flip"] : null,
        X ? ["The rules", () => card("fit", h("dl", { class: "facts" }, X.account.flatMap(([a, v]) => [h("dt", {}, a), h("dd", {}, tx("account", a, v))])), h("p", { class: "cap" }, "The plan was chosen on " + PIS + " only.")), "Rules"] : null]),
      h("p", { class: "cap" }, PP_.name + ": " + PP_.sub + ". " + sh("Simulated from the backtest's daily results with the firm's rules and fees. Not real payouts: those are on the Track log.", "Simulated, not real payouts: those are on the Track log.")))];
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
        d: sh("Ten years before any futures data used, with the dot-com crash and 2008. Same rules, unchanged.", "Ten earlier years, with the dot-com crash and 2008. Same rules."),
        r: sh("Profitable at 3× costs, significant after correction for multiple tests (p < 0.05), better than 95% of 1,000 random-direction traders, and positive in both halves.", "profit at 3× costs, corrected p < 0.05, beats 95% of 1,000 random traders, both halves positive."),
        o: (a ? `${spct(a.strat.cum, 0)} vs ${spct(a.bh.cum, 0)} buy & hold · ` : "") + `${pv(Q.p_holm)} · beats ${num(Q.beat)}% of random traders` +
          (Q.overlap && !L.isNarrow() ? ` · tracks the futures on the ${num(Q.overlap.days)} days both exist (correlation ${x2(Q.overlap.corr)})` : "") });
    }
    if (Hh) { const a = vsOf(RS.nq_vs && RS.nq_vs.periods, "2010–2013");
      T.push({ v: Hh.verdict === "PASS" ? "pass" : "fail", t: `Nasdaq-100 futures, ${mY(Hh.start)} – ${yr(Hh.end)}`,
        d: sh("The futures years before the ones used to build the rules: a calm, steadily rising market.", "The years before the rules were built: a calm, rising market."),
        r: sh("Profitable at 3× costs, significant after correction for multiple tests (p < 0.05), better than 95% of 1,000 random-direction traders.", "profit at 3× costs, corrected p < 0.05, beats 95% of 1,000 random traders."),
        o: (a ? `${spct(a.strat.cum, 0)} vs ${spct(a.bh.cum, 0)} buy & hold · ` : "") + `${pv(Hh.p_holm)} · ` +
          (Hh.positive_3x ? sh("positive, but not statistically significant: too small an edge over 3.5 years to tell apart from luck", "positive, but not statistically significant") : "not positive") });
    }
    if (Fw && Fr) T.push({ v: Fr.verdict === "PASS" ? "pass" : Fr.verdict === "FAIL" ? "fail" : "info", t: `After the report: ${mY(Fw.start)} – ${mY(Fw.end)}`,
      d: sh("The months after the last day of the report's data, never used for anything", "Months never used for anything") + (Fr.n_filled ? sh(` (${Fr.n_filled} days with gaps in the main data file filled from the micro contract).`, ` (${Fr.n_filled} days with gaps filled from the micro contract).`) : "."),
      r: sh("Result at or above the 5th percentile of all windows of the same length in the out-of-sample years - with and without the filled days.", "at or above the 5th percentile of same-length out-of-sample windows, with and without the filled days."),
      o: `${spct(Fw.ret)} in ${num(Fw.days)} trading days` + (ok(Fw.bench_ret) ? ` (buy & hold ${spct(Fw.bench_ret)})` : "") + ` · better than ${num(Fr.pctl)}% of earlier windows${sh(" - in line with the backtest", "")}` });
    return T;
  }
  function unseen() {
    const T = unseenTests();
    if (!T.length) return null;
    const mk = v => v === "pass" ? badge("ok", "passed") : v === "fail" ? badge("no", "not passed") : badge("mid", "info");
    return card("", h("h3", {}, "Tested on data it had never seen"),
      h("div", { class: "checks" }, T.map(x => h("div", { class: "chk" }, h("div", {}, h("b", {}, x.t), h("p", {}, x.d),
        h("p", {}, h("span", { class: "rule" }, sh("Rule, fixed before the test: ", "Rule, set before: ")), x.r), h("p", { class: "res" }, x.o)), mk(x.v)))),
      h("p", { class: "cap" }, sh("A test that did not pass is shown as it came out. Not passing here means the result was positive but too small to be called significant - not that it lost money.", "Not passed = positive, but too small to be called significant. It did not lose money.")));
  }
  function vsTable(rows, title, note) {
    if (!rows || !rows.length) return null;
    const K = [["cum", "Total return", v => spct(v, 0), 1], ["cagr", "CAGR", v => spct(v, 1), 1], ["mdd", "Max drawdown", v => pct(v, 1), 1], ["sharpe", "Sharpe", x2, 1], ["calmar", "Calmar", x2, 1]];
    const better = (k, a, b) => k === "mdd" ? a > b : a > b;
    return card("", h("h3", {}, title), table(["Period", ...K.map(k => h("span", { class: "th2" }, k[1], h("small", {}, "NISS / index")))],
      rows.map(x => [x.period === "All" ? `All ${yr(x.start)}–${yr(x.end)}` : x.period, ...K.map(([k, , f]) => ({ v: h("span", {}, h("b", {}, f(x.strat[k])), h("span", { class: "muted" }, h("i", {}, " / "), f(x.bh[k]))),
        cls: better(k, x.strat[k], x.bh[k]) ? "win" : "" }))]), { cls: "flat sticky1 vs" }),
      h("p", { class: "cap" }, sh("Highlighted = the strategy did better. ", "Green = NISS did better. ") + (note || "")));
  }
  function qqqBlock() {
    const Q = RS.qqq; if (!Q || !Q.curve) return null;
    const a = vsOf(Q.vs, "All"), Y = Q.years || {}, ys = Object.keys(Y);
    return [card("fit", h("h3", {}, a ? `${yr(Q.start)} – ${yr(Q.end)}, a lost decade: the index ${spct(a.bh.cum, 0)}, the same rules ${spct(a.strat.cum, 0)}` : "QQQ"),
        lineChart({ labels: Q.curve.x, xFmt: (d, f) => f || Q.curve.x.length <= 24 ? mY(d + "-01") : d.slice(0, 4), yFmt: v => pct(v, 0), tipFmt: v => spct(v, 1), height: 220,
          series: [{ name: "Strategy", color: C.s, values: Q.curve.strategy }, { name: "Buy & hold QQQ", color: C.b, values: Q.curve.buyhold, area: false, width: 1.3 }] }),
        ys.length ? yearStrip(ys, [["NISS", ys.map(y => Y[y].strategy)], ["QQQ", ys.map(y => Y[y].buyhold)]]) : null,
        h("p", { class: "cap" }, sh("QQQ is the fund on the Nasdaq-100, used because the futures data starts in 2010. Month-end values, price only (no dividends).", "QQQ = the fund on the Nasdaq-100. Month-end values, no dividends.")))];
  }
  function validation(extra) {
    const mk = v => v === "pass" ? badge("ok", "passed") : v === "fail" ? badge("no", "failed") : badge("mid", "info");
    const UT = unseenTests(), items = F.tests.flatMap(g => g.items).map(t => t[2]).concat(UT.map(x => x.v));
    const passed = items.filter(v => v === "pass").length, total = items.filter(v => v !== "info").length, failed = total - passed;
    const IS = S.metrics[PIS], OOS = S.metrics[POOS], PP = [PH, PIS, POOS, PREC].filter(Boolean);
    return [section("validation", ["Validation", "Every test it went through"], sh("Each check tries to break the result in a different way. Decision rules were written before each test was run.", "Each check tries to break the result. The rules were written first."),
      ...views("val", [["Scoreboard", () => [
      h("div", { class: "kpis" }, kpi("Checks passed", h("span", {}, count(passed, "n0"), h("small", {}, " / " + total)), failed ? sh(`${failed} not passed - shown below as it came out`, `${failed} not passed, shown below`) : "no check failed", "accent"),
        kpi("Out-of-sample Sharpe", count(OOS.sharpe, "n2"), "in-sample " + x2(IS.sharpe), "", G.Sharpe), kpi("Probabilistic Sharpe", count(OOS.psr, "pct"), sh("out-of-sample, vs a Sharpe of 0", "out-of-sample, vs 0"), "", G["Probabilistic Sharpe (vs 0)"]),
        kpi("Sharpe 95% interval", h("span", {}, x2(OOS.sharpe_ci_lo), "–", x2(OOS.sharpe_ci_hi)), sh("out-of-sample, block bootstrap", "out-of-sample"), "", G["Sharpe 95% interval (block bootstrap)"])),
      card("fit", h("div", { class: "board" }, F.tests.flatMap(g => g.items).map(t => [t[0], t[2]]).concat(UT.map(x => [x.t, x.v])).map(([t, v], i) =>
        h("span", { class: "bd " + (v === "info" ? "mid" : v), style: `--d:${i * 90}ms` }, h("i", { "aria-hidden": "true" }, v === "pass" ? "✓" : v === "fail" ? "✕" : "i"), t, h("small", {}, v === "pass" ? "passed" : v === "fail" ? "not passed" : "info")))))], "Score"],
      UT.length ? ["Years it had never seen", unseen, "Unseen years"] : null,
      ["Every test", () => h("div", { class: "grid3 tests" }, F.tests.flatMap(g => g.items.map(t => card("fit", h("div", { class: "card-h" }, h("h3", {}, t[0], h("small", {}, g.g)), mk(t[2])), h("p", {}, fill(tx("tests", t[0], t[1]))))))), "All tests"],
      RS.nq_vs ? ["Against buy & hold", () => [vsTable(RS.nq_vs.periods, "Nasdaq-100 futures, every period", YB ? sh(`Ahead in ${YB[0]} of ${YB[1]} calendar years - the lead over the whole history comes from the falling years.`, `Ahead in ${YB[0]} of ${YB[1]} years; the lead comes from the falling ones.`) : ""),
        RS.qqq && RS.qqq.vs ? vsTable(RS.qqq.vs, sh("The QQQ fund, before the futures data starts", "The QQQ fund, 2000–2010"), sh("2000–2007 includes the dot-com crash, 2008–2010 the financial crisis and the rebound.", "Includes the dot-com crash and 2008.")) : null], "vs buy & hold"] : null,
      RS.qqq && RS.qqq.curve ? ["2000 – 2010", qqqBlock] : null,
      ["Periods and costs", () => h("div", { class: "split" },
      card("", h("h3", {}, "Every period side by side"), table(["", ...PP.map(p => h("span", { class: "th2" }, p, h("small", {}, TAG(p))))], [
        ["CAGR", ...PP.map(p => cell(S.metrics[p].cagr, spct))], ["Sharpe", ...PP.map(p => x2(S.metrics[p].sharpe))], ["Sortino", ...PP.map(p => x2(S.metrics[p].sortino))],
        ["Max drawdown", ...PP.map(p => ({ v: pct(S.metrics[p].mdd), cls: "down" }))], ["Positive months", ...PP.map(p => pct(S.metrics[p].win_months, 0))], ["t-statistic", ...PP.map(p => x2(S.metrics[p].t_stat))],
        ["p-value", ...PP.map(p => pv(S.metrics[p].p_value).replace("p = ", "").replace("p < ", "< "))]], { cls: "flat sticky1" })),
      card("", h("h3", {}, sh("Transaction-cost stress (full history)", "With higher costs (full history)")), table(["Costs", "CAGR", "Sharpe", "Max drawdown"],
        S.cost_stress.map(c => [c.mult === 1 ? "as tested (1×)" : c.mult + "× costs", cell(c.cagr, spct), x2(c.sharpe), { v: pct(c.mdd), cls: "down" }]), { cls: "flat" }),
        h("p", { class: "cap" }, sh("Extra cost per trade applied on every trading day at the average trade frequency (approximation).", "Approximation, at the average trade frequency.")))), "Periods"],
      ["How it was done", () => [extra || null, card("fit", h("dl", { class: "facts" }, F.process.flatMap(([k, v]) => [h("dt", {}, k), h("dd", {}, tx("process", k, v))])))], "Method"]]))];
  }
  function validationQQQ() {
    const A = S.metrics.All, B = S.bench_metrics ? S.bench_metrics.All : null, QR = (window.STATS_NQ && window.STATS_NQ.research || {}).qqq;
    const T = QR ? [{ v: QR.verdict === "PASS" ? "pass" : "fail", t: `The test on QQQ, ${yr(A.start)} – ${yr(A.end)}`,
      d: sh("Run once, with the decision rule written first. The rules were not changed for it.", "Run once, rules unchanged, decision rule written first."),
      r: sh("Profitable at 3× costs, significant after correction for multiple tests (p < 0.05), better than 95% of 1,000 random-direction traders, and positive in both halves (", "profit at 3× costs, corrected p < 0.05, beats 95% of 1,000 random traders, both halves positive (") + P.slice(1).join(", ") + ").",
      o: `${pv(QR.p_holm)} · beats ${num(QR.beat)}% of random traders` + (QR.overlap && !L.isNarrow() ? ` · on the ${num(QR.overlap.days)} days in 2010 that both data sets cover, the daily results of QQQ and the futures correlate ${x2(QR.overlap.corr)}` : "") }] : [];
    const mk = v => v === "pass" ? badge("ok", "passed") : badge("no", "not passed");
    return [section("validation", ["Validation", "The QQQ test"], sh("Why this data set exists, what was decided before looking at it, and how it came out.", "Why it exists, what was decided first, how it came out."),
      ...views("valq", [["The verdict", () => [h("div", { class: "kpis" }, kpi("Verdict", QR ? QR.verdict === "PASS" ? "Passed" : "Not passed" : "–", "rule fixed before the test", QR && QR.verdict === "PASS" ? "up" : "down"),
        kpi("p-value", QR ? pv(QR.p_holm).replace("p = ", "").replace("p < ", "< ") : "–", "Holm-adjusted, at 3× costs", "", G["p-value"]),
        kpi("Beats random traders", QR ? num(QR.beat) + "%" : "–", sh("1,000 coin-flip traders, same trades", "of 1,000 coin-flip traders"), ""),
        kpi("Tracks the futures", QR && QR.overlap ? x2(QR.overlap.corr) : "–", sh("daily correlation on the shared 2010 days", "daily correlation, 2010"), "")),
      T.length ? card("", h("h3", {}, "The test"), h("div", { class: "checks" }, T.map(x => h("div", { class: "chk" }, h("div", {}, h("b", {}, x.t), h("p", {}, x.d),
        h("p", {}, h("span", { class: "rule" }, sh("Rule, fixed before the test: ", "Rule, set before: ")), x.r), h("p", { class: "res" }, x.o)), mk(x.v))))) : null]],
      B ? ["Against buy & hold", () => card("", h("h3", {}, "Compared with buy & hold"), table(["", ...P.map(p => h("span", { class: "th2" }, p, h("small", {}, TAG(p))))], [
        ["Total return", ...P.map(p => h("span", {}, h("b", {}, spct(S.metrics[p].cum, 0)), h("span", { class: "muted" }, " / " + spct(S.bench_metrics[p].cum, 0))))],
        ["CAGR", ...P.map(p => h("span", {}, h("b", {}, spct(S.metrics[p].cagr)), h("span", { class: "muted" }, " / " + spct(S.bench_metrics[p].cagr))))],
        ["Max drawdown", ...P.map(p => h("span", {}, h("b", {}, pct(S.metrics[p].mdd)), h("span", { class: "muted" }, " / " + pct(S.bench_metrics[p].mdd))))],
        ["Sharpe", ...P.map(p => h("span", {}, h("b", {}, x2(S.metrics[p].sharpe)), h("span", { class: "muted" }, " / " + x2(S.bench_metrics[p].sharpe))))],
        ["Calmar", ...P.map(p => h("span", {}, h("b", {}, x2(S.metrics[p].calmar)), h("span", { class: "muted" }, " / " + x2(S.bench_metrics[p].calmar))))]], { cls: "flat sticky1" }),
        h("p", { class: "cap" }, "Strategy / buy & hold QQQ.")), "vs buy & hold"] : null,
      ["Costs", () => card("", h("h3", {}, "Transaction-cost stress"), table(["Costs", "CAGR", "Sharpe", "Max drawdown"],
        S.cost_stress.map(c => [c.mult === 1 ? "as tested (1×)" : c.mult + "× costs", cell(c.cagr, spct), x2(c.sharpe), { v: pct(c.mdd), cls: "down" }]), { cls: "flat" }),
        h("p", { class: "cap" }, sh("2000s spreads were wider than today's: the test's decision was taken at 3× costs.", "Spreads were wider then, so the decision was taken at 3× costs.")))],
      ["Why QQQ", () => card("note", h("h3", {}, "Why a separate data set"), h("p", {}, sh("The futures data starts in 2010. To see the rules in the 2000 – 2002 crash and in 2008, they were run on QQQ, the exchange-traded fund on the same index. " +
        "It is a different instrument (shares, regular hours, prices without dividends), so its numbers are kept apart from the futures results and never added to them. The futures are what the algorithm trades.",
        "The futures data starts in 2010. QQQ, the fund on the same index, shows the rules in the 2000 – 2002 crash and in 2008. Its numbers are never added to the futures results.")))]]))];
  }
  function story() {
    const A = window.ABOUT;
    if (!A) return [section("story", "Why NISS", "Not available in this build.")];
    const glossary = (rows) => h("div", { class: "grid2 gl" }, rows.map(([t, d]) => card("gl-c", h("h3", {}, t), h("p", {}, tx("words", t, d)))));
    return [section("story", ["Why NISS", "Why it exists, and why it has held"], null, ...views("story", [
      ["Why it exists", () => [reason(), h("p", { class: "story-intro" }, tx("why", "intro", A.intro)), h("div", { class: "kpis story-n" }, A.numbers.map(([v, t]) => kpi("", v === "Running" ? h("span", { class: "live" }, v) : L.countText(v), t, "accent")))], "Why"],
      !Q ? ["What makes it last", lasts, "Why it lasts"] : null, ["The long run", stay, "Long run"], !Q ? ["What it is not", isnt, "What it is not"] : null,
      ["How it was built", () => h("ol", { class: "road" }, A.journey.map(([t, d]) => h("li", { class: "reveal" }, h("b", {}, t), h("p", {}, tx("journey", t, d))))), "The build"],
      st.level === "expert" ? ["Methodology", () => glossary(A.experts)] : ["The words, explained", () => glossary(A.beginners), "Glossary"]]))];
  }
  const CH = window.CHANGES || null;
  function changes() {
    const X = CH, KB = { adopted: ["ok", "adopted"], rejected: ["no", "rejected"], tested: ["mid", "tested"], watch: ["mid", "watch list"] };
    const cv = X.curve, lastY = X.years.length ? X.years[X.years.length - 1].y : "";
    const top = lineChart({ labels: cv.x, xFmt: (d, f) => f ? d : String(d).slice(0, 4), yFmt: v => pct(v, 0), tipFmt: v => spct(v, 1), height: 245,
      series: [{ name: "Frozen rules", color: C.s, values: cv.orig }, ...(cv.v2 ? [{ name: "v2 (from Dec 2026)", color: C.o, values: cv.v2, area: false, width: 1.4 }] : [])] });
    const mini = c => card("ymini", h("div", { class: "card-h" }, h("h3", {}, String(c.y)), badge(c.ret > 0 ? "ok" : "no", spct(c.ret, 1))),
      lineChart({ labels: ["start", ...c.x], yFmt: v => pct(v, 0), tipFmt: v => spct(v, 1), height: 190, w: 300,
        series: [{ name: String(c.y), color: c.ret > 0 ? C.up : C.dn, values: c.c }] }),
      h("p", { class: "cap" }, `Sharpe ${x2(c.sharpe)} · max drawdown ${pct(c.mdd, 1)}` + (c.v2 ? ` · v2 ${spct(c.v2.ret, 1)}` : "")));
    return [section("changes", ["Changelog", "What changed - and what did not"],
      sh(`The rules were frozen at the end of ${yr(X.frozen)} and are the headline track record. Changes adopted later are shown next to them, never instead of them, and are judged on new data only.`, `Rules frozen at the end of ${yr(X.frozen)}. Later changes are shown next to them, never instead, and judged on new data only.`),
      ...views("chg", [["Summary", () => [
      h("div", { class: "kpis" },
        kpi("Rules frozen", yr(X.frozen), "never re-tuned since", ""),
        kpi("Changes adopted", String(X.log.filter(e => e.kind === "adopted").length), sh("since the rules were frozen", "since then"), ""),
        kpi("Variants tested", String(X.sprint.tested), sh(`research sprint, ${mY(X.sprint.date)}`, mY(X.sprint.date)), ""),
        kpi("Positive years", `${X.green[0]} / ${X.green[1]}`, `frozen rules, ${X.years.length ? X.years[0].y : ""}–${lastY}`, "up")),
      card("", h("h3", {}, "Growth of capital - frozen rules" + (X.has_v2 ? " and v2" : "")), top,
        h("p", { class: "cap" }, "Compounded." + (X.has_v2 ? sh(` v2 is drawn over the whole history for comparison only: it was adopted on ${X.v2_from}, after these years were seen.`, ` v2 is for comparison only: adopted on ${X.v2_from}, after these years were seen.`) : "")))]],
      X.has_v2 ? ["Before and after", () => card("fit", h("h3", {}, "Frozen rules → with the change"), table(["Period", ...["Sharpe", "CAGR", "Max drawdown"].map(t => h("span", { class: "th2" }, t, h("small", {}, "frozen → v2")))],
        X.compare.map(p => [h("span", { class: "th2 l" }, p.period, h("small", {}, p.tag)), ...[["sharpe", v => x2(v)], ["cagr", v => spct(v, 1)], ["mdd", v => pct(v, 1)]].map(([k, f]) => ({ v: h("span", {}, h("span", { class: "muted" }, f(p.orig[k]) + " → "), h("b", {}, f(p.v2[k]))), cls: p.v2[k] > p.orig[k] ? "win" : "" }))]), { cls: "flat vs" }),
        h("p", { class: "cap" }, "Highlighted = better with the change.")), "Before / after"] : null,
      ["Every year", () => h("div", { class: "minis" }, X.years.map(mini)), "Years"],
      ["Research log", () => h("div", { class: "logcols" }, X.log.map(e => card("fit", h("div", { class: "card-h" }, h("h3", {}, e.title), badge(KB[e.kind][0], KB[e.kind][1])), h("p", {}, tx("log", e.title, e.text))))), "Research"]]))];
  }
  const TK = window.TRACK || null;
  const dMY = d => new Date(d + "T00:00:00").toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric" }), dM = d => dMY(d).replace(/, \d+$/, "");
  function track() {
    const A = TK.stages, ev = A.filter(x => x.stage === "evaluation"), fu = A.filter(x => x.stage === "funded"), pays = fu.flatMap(x => x.payouts);
    const hit = ev.filter(x => x.status === "target").length, pass = ev.filter(x => x.status === "passed").length, got = pays.reduce((a, p) => a + p.usd, 0), liveN = fu.filter(x => x.payouts.length >= TK.to_live).length;
    const step = (t, on, now, big, sub) => h("li", { class: on ? "done" : now ? "now" : "" }, h("i", {}, on ? L.icon("check") : ""), h("b", {}, t), h("span", {}, big), h("small", {}, sub));
    const ST = { target: ["ok", "target reached"], passed: ["ok", "passed"], running: ["mid", "running"], lost: ["no", "lost"] };
    const one = x => { if (x.status === "new") return card("fit trk new", h("div", { class: "card-h" }, h("h3", {}, `Funded account ${x.n} · ${usd(x.size)}`), badge("ok", "active")),
        h("p", {}, sh(`Open, no session in the log yet. The balance and the payouts appear here after the first one.`, "Open, no session in the log yet.")));
      const top = Math.max(x.need || 0, x.profit, 1), W = x.weeks;
      return card("fit trk", h("div", { class: "card-h" }, h("h3", {}, `${x.stage === "funded" ? "Funded account" : "Evaluation"} ${x.n} · ${usd(x.size)}`), h("span", { class: "muted small" }, `${dMY(x.start)} – ${dMY(x.last)}`), badge(...ST[x.status])),
        h("div", { class: "split" },
          h("div", {},
            x.need ? h("div", { class: "goal" }, h("div", { class: "goal-b" }, h("i", { style: `width:${Math.max(0, x.profit) / top * 100}%` }), h("em", { style: `left:${x.target / top * 100}%` }, h("small", {}, `base target ${usd(x.target)}`))),
              h("p", {}, h("b", { class: tone(x.profit) }, count(x.profit, "susd")), ` of ${usd(x.need)} needed`, info(`The target is ${usd(x.target)}, but no single day may be more than ${pct(TK.consistency, 0)} of the profit. The best day was ${usd(x.best)}, so the target moved up to ${usd(x.need)}.`))) : null,
            lineChart({ labels: [x.start, ...W.map(w => w[0])], xFmt: (d, f) => f ? "week to " + dMY(d) : dM(d), yFmt: v => usd(v), tipFmt: v => susd(v), height: 230, w: 640,
              series: [{ name: "Profit at the end of the week", color: C.s, values: [0, ...W.map(w => w[1] - x.size)] }, ...(x.need ? [{ name: "Needed to pass", color: C.up, values: [x.need, ...W.map(() => x.need)], dash: "5 5", area: false }] : [])] })),
          h("div", { class: "kpis two" },
            kpi(sh("Winning / losing days", "Win / lose days"), h("span", {}, count(x.up, "n0"), h("small", {}, " / "), count(x.down, "n0")), `${pct(x.up / Math.max(1, x.up + x.down), 0)} won · backtest ${pct(S.metrics.All.win_days / S.metrics.All.time_in_market, 0)}`),
            kpi("Best day", count(x.best, "susd"), "", "up"), kpi("Worst day", count(x.worst, "susd"), "", "down"),
            kpi("Deepest fall", count(x.fall, "susd"), "from its highest close", "down"),
            kpi(sh("Closest to losing it", "Closest to limit"), count(x.room, "usd"), sh("left above the loss limit, at a close", "left above it, at a close"), "", "The account is lost if it falls to the limit. This is the smallest distance left at the end of any day."),
            x.stage === "funded" ? kpi("Payouts", count(x.payouts.length, "n0"), usd(x.payouts.reduce((a, p) => a + p.usd, 0)), "up") : kpi("Balance", count(x.balance, "usd"), "at the last close")))); };
    return [section("track", ["Track log", "What has really run so far"], "Everything run outside the backtest, account by account, from the program's own log.",
      h("ol", { class: "steps4" },
        step("Evaluation", pass > 0, true, `${ev.length} run`, `${pass} passed` + (hit ? ` · ${hit} at the target` : "") + ` · ${ev.filter(x => x.status === "lost").length} lost`),
        step("Funded", fu.length > 0, pass > 0, fu.length ? `${fu.length} account${fu.length > 1 ? "s" : ""}` : "None yet", sh("payouts are possible from here", "payouts possible")),
        step("First payout", pays.length > 0, fu.length > 0, pays.length ? usd(got) : "None yet", pays.length ? `${pays.length} payouts` : "the first real money"),
        step("Live account", liveN > 0, pays.length > 0, liveN ? String(liveN) : "None yet", `after ${TK.to_live} payouts`)),
      ...(A.length ? A.slice().reverse().map(one) : [card("note", h("p", {}, "Nothing in the log yet."))]),
      h("p", { class: "cap" }, sh("An evaluation is a test on the firm's simulated account: its profit is not money received, only payouts are. ", "An evaluation runs on a simulated account: only payouts are money received. ") + (hit ? "“Target reached” is worked out from the closing balance; it turns into “passed” when the funded account starts. " : "") + (TK.last ? `Weekly balances, last session ${dMY(TK.last)}. ` : "") + (pass ? sh("“Passed” is entered by hand once the firm confirms it. ", "“Passed” = confirmed by the firm. ") : "") + "Too few days to judge the strategy."))];
  }
  function conclusions() {
    const A = S.metrics.All, B = S.bench_metrics.All, Y = S.yearly, [okN, allN] = testScore();
    const wi = Y.bench.indexOf(Math.min(...Y.bench.filter(ok))), best2 = Y.strat.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, 2).map(x => x[1]);
    const rest = arr => arr.reduce((a, v, i) => best2.includes(i) || !ok(v) ? a : a * (1 + v), 1) - 1, H = RS.history, hv = vsOf(RS.nq_vs && RS.nq_vs.periods, PH);
    const PL = window.FUNNEL && window.FUNNEL.plans, pf = Array.isArray(PL) ? PL.find(p => p.first) || PL[0] : null;
    const prow = pf ? (pf.rows.length === S.periods.length ? pf.rows[2] : pf.rows[1]) : null, PF = prow && prow.funnel;          
    const ran = TK && TK.stages.length ? TK.stages : null, wks = ran ? Math.round((new Date(TK.last) - new Date(ran[0].start)) / 6048e5) : 0, npay = ran ? ran.reduce((a, x) => a + x.payouts.length, 0) : 0;
    const li = (big, t, d) => h("li", { class: "reveal" }, h("b", {}, big), h("span", {}, t, h("small", {}, d)));
    const Y12 = prow && prow.year, build = pf && pf.rows.length === S.periods.length ? pf.rows[1].year : null, evs = ran ? ran.filter(x => x.stage === "evaluation") : [], okE = evs.filter(x => x.status === "passed").length, fun = ran ? ran.filter(x => x.stage === "funded").length : 0;
    const safe = Y12 && Y12.net_min > 0;                                         
    const FOR = [
      li(count(A.cum, "spct0"), "More growth, with smaller falls", sh(`Holding the Nasdaq-100 made ${spct(B.cum, 0)} over the same ${num(A.years, 0)} years. Worst fall: ${pct(A.mdd)}, against ${pct(B.mdd)}.`, `Index: ${spct(B.cum, 0)} in the same ${num(A.years, 0)} years. Worst fall ${pct(A.mdd)} vs ${pct(B.mdd)}.`)),
      (t3 => li(h("span", {}, count(t3.filter(v => v[0] > 0).length, "n0"), ` / ${t3.length}`), "Three-year stretches in profit", sh(`Whatever month you start in, ${SETS.length > 1 ? "2000–2026, on two data sets" : "2010–2026"}. Holding the index: ${t3.filter(v => v[1] > 0).length}.`, `Any starting month, ${SETS.length > 1 ? "2000–2026" : "2010–2026"}. The index: ${t3.filter(v => v[1] > 0).length}.`)))(SETS.flatMap(s => stretches(s[1], 36))),
      li(count(Y.strat[wi], "spct"), "It earned when the market fell", sh(`In ${Y.x[wi]} the index lost ${pct(Math.abs(Y.bench[wi]))}. Day by day the two are almost unrelated (correlation ${x2(A.corr)}).`, `${Y.x[wi]}: the index lost ${pct(Math.abs(Y.bench[wi]))}. Daily correlation ${x2(A.corr)}.`)),
      li(h("span", {}, count(okN, "n0"), ` / ${allN}`), "Tests passed", sh("Including tripled costs, late entries, years it had never seen and 1,000 coin-flip traders.", "Tripled costs, late entries, unseen years, 1,000 coin-flip traders.")),
      Y12 ? li(safe ? count(Y12.net_min, "susd") : h("span", {}, count(Y12.pos, "n0"), "%"), safe ? sh("Even the worst simulated prop year made money", "Worst simulated prop year") : "Prop-firm years that end in profit",
        sh(`${safe ? "The worst" : "Of all"} simulated 12 months started in ${POOS}, after every fee (${pf.name} plan).`, `${safe ? "12 months" : "Of all 12 months"} from ${POOS}, after fees (${pf.name}).`) + (build && build.net_min < 0 ? sh(` In ${PIS}, ${num(100 - build.pos)} of 100 years lost, at most ${usd(-build.net_min)}.`, ` ${PIS}: ${num(100 - build.pos)} of 100 lost, at most ${usd(-build.net_min)}.`) : "")) : null,
      okE ? li(h("span", {}, count(okE, "n0"), ` / ${evs.length}`), okE === 1 ? "First real evaluation passed" : "Real evaluations passed", sh(`Target reached in ${Math.round((new Date(evs[0].hit) - new Date(evs[0].start)) / 6048e5)} weeks, fully automated. The funded account is open.`, `In ${Math.round((new Date(evs[0].hit) - new Date(evs[0].start)) / 6048e5)} weeks, fully automated. Funded account open.`))
        : li("0 nights", "Nothing held overnight", "Every position is closed the same day, by rule and without a person deciding.")];
    const AGAINST = [
      li(PF ? h("span", {}, count(100 - Math.round(PF.pass_), "n0"), " / 100") : "–", "Many evaluations are lost", PF ? sh(`Each one costs its fee, and ${num(100 - PF.paid)}% of funded accounts never pay out.` + (safe ? ` The accounts that do pay covered it in every simulated year of ${POOS}.` : ""), `Each costs its fee. ${num(100 - PF.paid)}% of funded accounts never pay out.`) : ""),
      li(YB ? h("span", {}, count(YB[1] - YB[0], "n0"), ` / ${YB[1]}`) : "–", "Behind the index in most years", sh("In strong rising years, simply holding the index did better.", "Holding the index did better in strong rising years.")),
      li(count(rest(Y.strat), "spct0"), "Two years made the difference", sh(`Growth without ${best2.map(i => Y.x[i]).sort().join(" and ")}. The index made ${spct(rest(Y.bench), 0)} in the other years.`, `Growth without ${best2.map(i => Y.x[i]).sort().join(" and ")}. Index, same years: ${spct(rest(Y.bench), 0)}.`)),
      li(h("span", {}, count(A.longest_dd_days, "n0"), " days"), "Long waits", sh(`The longest stretch without a new high, in trading days. The index needed ${num(B.longest_dd_days)}.`, `Trading days without a new high. Index: ${num(B.longest_dd_days)}.`)),
      H && H.verdict !== "PASS" && hv ? li(spct(hv.strat.cum, 0), `One test not passed: ${PH}`, sh(`The index made ${spct(hv.bh.cum, 0)}. Positive, but could be luck (${pv(H.p_holm)}).`, `Could be luck (${pv(H.p_holm)}). Index: ${spct(hv.bh.cum, 0)}.`)) : null,
      li(ran ? h("span", {}, count(wks, "n0"), " weeks") : "0 weeks", "Little real history", ran ? `${evs.length} evaluation${evs.length > 1 ? "s" : ""}, ${fun} funded account${fun === 1 ? "" : "s"}, ${npay ? npay + " payouts" : "no payout yet"}, no audited record.${sh(" Trading at size is untested.", " Size untested.")}` : "No real account yet.")];
    return [section("conclusions", ["Conclusions", "The arguments for it are stronger"], "The case for it and the case against it, with the numbers behind each point.",
      h("div", { class: "verdict" }, h("div", { class: "vd pro" }, h("h3", {}, L.icon("check"), "For"), h("ul", {}, FOR)), h("div", { class: "vd con" }, h("h3", {}, L.icon("cross"), "Against"), h("ul", {}, AGAINST))),
      card("fit last", h("p", {}, h("b", {}, "Bottom line. "), sh("The arguments for weigh more: the edge survived tests built to break it, in rising and falling markets, and it passed its first real evaluation. The arguments against are real too: it leans on a few very good years, and about 400 ideas were tried on the way, which leaves some room for luck. What is missing is time. Until there are payouts to show, read every return here as a test result, not as income.", "The case for weighs more: the edge survived tests built to break it and passed its first real evaluation. Against: it leans on a few very good years, and about 400 ideas tried leave some room for luck. Until there are payouts, read every return as a test result, not income."))))];
  }
  function disclosures() {
    return [section("disclosures", ["Legal", "Important information"], null,
      h("div", { class: "grid3" }, F.disclosures.map(([t, d]) => card("", h("h3", {}, t), h("p", {}, d)))),
      card("note", h("p", {}, M.disclaimer), h("p", { class: "muted" }, `Statistics generated ${S.generated}.`)))];
  }
  function tabsFor(priv, X) {
    st.priv = priv;
    const t = [["overview", "Overview", overview], ["story", "Why NISS", story], ["statistics", "Statistics", statistics], ["returns", "Returns", returns], ["drawdowns", "Drawdowns", drawdowns],
      ["rolling", "Rolling", rolling], ["montecarlo", "Monte Carlo", montecarlo],
      ...(Q ? [["validation", "Validation", validationQQQ]] : [["prop", "Prop firm", prop], ["validation", "Validation", () => validation(X ? X.validationExtra() : null)]])];
    if (X && !Q) t.push(...X.tabs);
    if (TK && !Q) t.push(["track", "Track log", track]);
    if (CH && !Q) t.push(["changes", "Changelog", changes]);
    if (!Q && S.bench_metrics) t.push(["conclusions", "Conclusions", conclusions]);
    t.push(["disclosures", "Disclosures", disclosures]);
    return t;
  }
  return { tabsFor, prop };
};
