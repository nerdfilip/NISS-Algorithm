window.LIB = (function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (k === "html") e.innerHTML = v;
      else e.setAttribute(k, v === true ? "" : v);
    }
    for (const c of kids.flat(Infinity)) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c)));
    return e;
  }
  const ok = v => v != null && isFinite(v);
  const num = (v, d = 0) => ok(v) ? Number(v).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }) : "–";
  const pct = (v, d = 1) => ok(v) ? (v * 100).toFixed(d) + "%" : "–";
  const spct = (v, d = 1) => ok(v) ? (v >= 0 ? "+" : "−") + Math.abs(v * 100).toFixed(d) + "%" : "–";
  const usd = (v, d = 0) => ok(v) ? (v < 0 ? "−$" : "$") + num(Math.abs(v), d) : "–";
  const susd = (v, d = 0) => ok(v) ? (v >= 0 ? "+$" : "−$") + num(Math.abs(v), d) : "–";
  const x2 = (v, d = 2) => ok(v) ? num(v, d) : "–";
  const FMT = { num, pct, spct, usd, susd, x2, n0: v => num(v), n1: v => num(v, 1), n2: v => num(v, 2) };
  const tone = v => !ok(v) ? "" : v > 0 ? "up" : v < 0 ? "down" : "";
  function count(v, fmt = "n2") {
    const f = typeof fmt === "function" ? fmt : FMT[fmt];
    return h("span", { class: "cnt", "data-to": ok(v) ? v : "", "data-fmt": typeof fmt === "string" ? fmt : "" }, f(ok(v) ? v : NaN));
  }
  function runCount(el) {
    const to = parseFloat(el.dataset.to), f = FMT[el.dataset.fmt];
    if (!isFinite(to) || !f || el.dataset.done) return;
    el.dataset.done = 1;
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = f(to); return; }
    const t0 = performance.now(), dur = 900;
    const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = f(to * e); if (k < 1) requestAnimationFrame(step); else el.textContent = f(to); };
    requestAnimationFrame(step);
  }
  const isNarrow = () => !!(window.matchMedia && matchMedia("(max-width: 640px)").matches);
  function lineChart({ labels, series, yFmt = num, xFmt = v => v, height = 280, zero = true, area = true, tipFmt, ticksX = 7, logo }) {
    const n = labels.length, dense = n > 24, nar = isNarrow();
    const W = nar ? 430 : 820, L = nar ? 46 : 64, R = nar ? 10 : 16, T = 14;
    if (nar) { height = Math.round(height * .85); ticksX = Math.min(ticksX, 4); }
    const stepL = nar && !dense && n > 7 ? Math.ceil(n / 6) : 1, showL = i => stepL === 1 || i % stepL === 0;
    const maxLen = dense ? 6 : Math.max(...labels.map(l => String(xFmt(l)).length));
    const rot = !dense && Math.ceil(n / stepL) * maxLen > (nar ? 34 : 70);
    const B = rot ? 26 + Math.min(90, 5.4 * maxLen) : 30, H = height + (rot ? B - 30 : 0);
    const all = series.flatMap(s => s.values).filter(ok);
    let lo = Math.min(...all, zero ? 0 : Infinity), hi = Math.max(...all, zero ? 0 : -Infinity);
    if (!isFinite(lo)) { lo = 0; hi = 1; }
    if (lo === hi) { lo -= 1; hi += 1; }
    const raw = (hi - lo) / 5, mag = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / mag;
    const st = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * mag;
    const tiny = lo < 0 && -lo < 0.12 * st;                  
    lo = tiny ? Math.min(lo * 1.4, -0.04 * st) : Math.floor(lo / st) * st; hi = Math.ceil(hi / st) * st;
    const t0 = tiny ? 0 : lo;
    const x = i => L + (n === 1 ? (W - L - R) / 2 : i * (W - L - R) / (n - 1));
    const y = v => T + (hi - v) * (H - T - B) / (hi - lo);
    const ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("class", "chart" + (dense ? " dense" : "") + (nar ? " narrow" : ""));
    const add = (tag, a, text, parent = svg) => { const e = document.createElementNS(ns, tag); for (const k in a) if (a[k] !== "" && a[k] != null) e.setAttribute(k, a[k]); if (text != null) e.textContent = text; parent.append(e); return e; };
    const defs = add("defs", {});
    for (let v = t0; v <= hi + st / 2; v += st) {
      add("line", { x1: L, x2: W - R, y1: y(v), y2: y(v), class: "grid" });
      add("text", { x: L - 8, y: y(v) + 4, "text-anchor": "end", class: "tick" }, yFmt(v));
    }
    if (lo < 0 && hi > 0) add("line", { x1: L, x2: W - R, y1: y(0), y2: y(0), class: "zero" });
    const xi = dense ? [...new Set(Array.from({ length: ticksX }, (_, k) => Math.round(k * (n - 1) / (ticksX - 1))))] : labels.map((_, i) => i).filter(showL);
    xi.forEach(i => add("text", { x: x(i), y: H - B + 18, "text-anchor": rot ? "end" : (dense && i === 0 ? "start" : dense && i === n - 1 ? "end" : "middle"), class: "tick",
      transform: rot ? `rotate(-35 ${x(i)} ${H - B + 18})` : "" }, xFmt(labels[i])));
    const base = y(Math.max(lo, Math.min(0, hi)));
    const groups = series.map((s, si) => {
      const g = add("g", { class: "series" });
      let d = "", pen = false, first = null, last = null;
      s.values.forEach((v, i) => { if (!ok(v)) { pen = false; return; } const px = x(i).toFixed(1), py = y(v).toFixed(1); d += (pen ? "L" : "M") + px + "," + py; pen = true; if (!first) first = px; last = px; });
      if (area && !s.dash && s.area !== false && first) {
        const gid = "g" + Math.random().toString(36).slice(2);
        const lg = add("linearGradient", { id: gid, x1: 0, x2: 0, y1: 0, y2: 1 }, null, defs);
        add("stop", { offset: "0%", "stop-color": s.color, "stop-opacity": s.fill ?? .16 }, null, lg);
        add("stop", { offset: "100%", "stop-color": s.color, "stop-opacity": 0 }, null, lg);
        add("path", { d: d + `L${last},${base}L${first},${base}Z`, fill: `url(#${gid})`, class: "area" }, null, g);
      }
      const pe = add("path", { d, fill: "none", stroke: s.color, "stroke-width": s.width || (dense ? 1.6 : 2.2), "stroke-dasharray": s.dash || "", pathLength: s.dash ? "" : 1,
        "stroke-linejoin": "round", "stroke-linecap": "round", class: s.dash ? "ln dashed" : "ln" }, null, g);
      if (!s.dash) pe.addEventListener("animationend", () => { pe.style.strokeDasharray = "none"; pe.style.strokeDashoffset = "0"; });
      if (!dense) s.values.forEach((v, i) => ok(v) && add("circle", { cx: x(i), cy: y(v), r: nar ? 2.6 : 3.4, fill: s.color, class: "dot", style: `--d:${i * 40}ms` }, null, g));
      return g;
    });
    const guide = add("line", { x1: 0, x2: 0, y1: T, y2: H - B, class: "guide" });
    const marks = series.map(s => add("circle", { r: 4, fill: s.color, class: "mark" }));
    const hit = add("rect", { x: L, y: T, width: W - L - R, height: H - T - B, fill: "transparent" });
    const tip = h("div", { class: "tip" }), wrap = h("div", { class: "chart-wrap" }, svg, tip);
    const hidden = new Set();
    const legend = series.length > 1 ? h("div", { class: "legend" }, series.map((s, si) => h("button", { class: "lg", type: "button", onclick: e => {
      hidden.has(si) ? hidden.delete(si) : hidden.add(si);
      groups[si].classList.toggle("off", hidden.has(si)); e.currentTarget.classList.toggle("off", hidden.has(si));
    } }, h("i", { style: `background:${s.color}` + (s.dash ? ";opacity:.6" : "") }), s.name))) : null;
    const tf = tipFmt || yFmt;
    const move = ev => {
      const r = svg.getBoundingClientRect(), mx = (ev.clientX - r.left) * W / r.width;
      const i = Math.max(0, Math.min(n - 1, Math.round((mx - L) / (W - L - R) * (n - 1))));
      guide.setAttribute("x1", x(i)); guide.setAttribute("x2", x(i)); guide.classList.add("on");
      series.forEach((s, si) => { const v = s.values[i], m = marks[si]; if (ok(v) && !hidden.has(si)) { m.setAttribute("cx", x(i)); m.setAttribute("cy", y(v)); m.classList.add("on"); } else m.classList.remove("on"); });
      tip.innerHTML = `<b>${xFmt(labels[i], true)}</b>` + series.map((s, si) => hidden.has(si) || !ok(s.values[i]) ? "" :
        `<div><i style="background:${s.color}"></i>${s.name}<span>${tf(s.values[i])}</span></div>`).join("");
      tip.classList.add("on");
      const px = x(i) / W * r.width, tw = tip.offsetWidth;
      tip.style.transform = `translate(${Math.max(0, Math.min(r.width - tw, px + (px > r.width * .6 ? -tw - 14 : 14)))}px, 6px)`;
    };
    const leave = () => { guide.classList.remove("on"); tip.classList.remove("on"); marks.forEach(m => m.classList.remove("on")); };
    hit.addEventListener("pointermove", move); hit.addEventListener("pointerdown", move);
    hit.addEventListener("pointerleave", ev => { if (ev.pointerType === "mouse") leave(); });
    hit.addEventListener("pointerup", ev => { if (ev.pointerType !== "mouse") setTimeout(leave, 2500); });
    return h("div", { class: "chart-box" }, wrap, legend);
  }
  function heatmap(monthly, yearTotals, fmt = v => spct(v, 1)) {
    const vals = Object.values(monthly).flat().filter(ok).map(Math.abs);
    const mx = Math.max(...vals, 1e-9);
    const cell = v => h("td", { class: "hm " + tone(v), style: ok(v) ? `--a:${Math.min(1, Math.abs(v) / mx).toFixed(3)}` : "" }, ok(v) ? fmt(v) : "");
    const M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return h("div", { class: "tbl-wrap glass reveal" }, h("table", { class: "heat" },
      h("thead", {}, h("tr", {}, h("th", {}, "Year"), M.map(m => h("th", {}, m)), h("th", {}, "Year"))),
      h("tbody", {}, Object.keys(monthly).map((yv, k) => h("tr", {}, h("th", {}, yv), monthly[yv].map(cell),
        h("td", { class: "yr " + tone(yearTotals[k]) }, ok(yearTotals[k]) ? fmt(yearTotals[k]) : ""))))));
  }
  const section = (id, title, lead, ...kids) => {
    let eb = null; if (Array.isArray(title)) { eb = title[0]; title = title[1]; }
    return h("section", { id, class: "sec" }, h("div", { class: "sec-h" }, eb ? h("div", { class: "eyebrow" }, eb) : null, h("h2", {}, title), lead ? h("p", { class: "lead" }, lead) : null), ...kids);
  };
  const card = (cls, ...kids) => h("div", { class: "card glass reveal " + (cls || "") }, ...kids);
  const kpi = (label, value, sub, cls, tip) => h("div", { class: "kpi glass reveal " + (cls || "") }, h("div", { class: "kl" }, label, tip ? info(tip) : null), h("div", { class: "kv" }, value), sub ? h("div", { class: "kn" }, sub) : null);
  function table(head, rows, opt = {}) {
    return h("div", { class: "tbl-wrap glass reveal" + (opt.cls ? " " + opt.cls : "") }, h("table", {},
      head ? h("thead", {}, h("tr", {}, head.map(c => h("th", {}, c)))) : null,
      h("tbody", {}, rows.map(r => {
        if (r && r.group) return h("tr", { class: "grp" }, h("th", { colspan: head ? head.length : 9 }, r.group));
        const cells = Array.isArray(r) ? r : r.cells;
        return h("tr", { class: (r && r.cls) || "" }, cells.map((c, i) => i === 0 ? h("th", {}, c) : h("td", { class: c && c.cls ? c.cls : "" }, c && c.v !== undefined ? c.v : c)));
      }))));
  }
  const badge = (cls, txt) => h("span", { class: "badge " + cls }, txt);
  function tabs(items, cur, onPick, cls = "") {
    const pill = h("span", { class: "pill" });
    const box = h("div", { class: "tabs " + cls, role: "tablist" }, pill, items.map((t, k) => h("button", { class: "tab" + (k === cur ? " on" : ""), type: "button", onclick: () => onPick(k) }, t)));
    requestAnimationFrame(() => placePill(box));
    return box;
  }
  function placePill(box) {
    const on = $(".tab.on", box), pill = $(".pill", box); if (!on || !pill) return;
    pill.style.width = on.offsetWidth + "px"; pill.style.transform = `translateX(${on.offsetLeft - 3}px)`;
  }
  function frac(pc) {
    if (!ok(pc)) return "–";
    const p = pc / 100;
    if (p <= 0.004) return "none";
    if (p >= 0.97) return "almost all";
    if (p < 0.09) return "1 in " + Math.round(1 / p);
    let best = null, be = 9;
    for (let d = 2; d <= 10; d++) {
      const n = Math.round(p * d);
      if (n < 1 || n >= d) continue;
      const e = Math.abs(n / d - p);
      if (e <= (d <= 5 ? 0.05 : 0.025)) { best = [n, d]; break; }      
      if (e < be) { be = e; best = [n, d]; }
    }
    return best[0] + " in " + best[1];
  }
  function funnelView(F, Y, o = {}) {
    if (!F) return null;
    const live = o.live || 5, color = o.color || "var(--blue)", d = F.dist || [];
    const atLeast = k => d.slice(k).reduce((a, b) => a + (b || 0), 0);
    const steps = [["Evaluations bought", 100], ["Passed", F.pass_], ["Funded account paid ≥ 1 payout", F.pass_ * F.paid / 100]];
    for (let k = 2; k < live; k++) steps.push([`≥ ${k} payouts`, F.pass_ * atLeast(k) / 100]);
    steps.push([`Reached live (${live} payouts)`, F.pass_ * atLeast(live) / 100]);
    const payingPerEval = F.pass_ * F.paid / 10000, paysPerEval = F.pass_ / 100 * F.npay;
    const bars = h("div", { class: "funnel" }, steps.map(([lb, v], k) => h("div", { class: "fn-row" },
      h("span", { class: "fn-l" }, lb),
      h("div", { class: "fn-bar" }, h("span", { style: `width:${Math.max(0.6, Math.min(100, v))}%;background:${color};opacity:${1 - k * 0.09}` })),
      h("b", { class: "fn-v" }, k === 0 ? "100" : (v >= 10 ? num(v) : num(v, 1))),
      h("small", { class: "fn-c" }, k === 0 ? "of 100" : k === 1 ? num(F.pass_) + "% pass" : k === 2 ? num(F.paid) + "% of funded" : ""))));
    const facts = h("div", { class: "kpis fn-k" },
      kpi("Evaluations passed", "≈ " + frac(F.pass_), `${num(F.pass_)}% · median ${num(F.d_pass)} trading days`, "accent",
        "Share of evaluations that reached the profit target before the drawdown limit."),
      kpi("Funded accounts that pay", "≈ " + frac(F.paid), `${num(F.paid)}% get ≥ 1 payout` + (F.paid >= 99.5 ? "" : ` · ≈ ${frac(100 - F.paid)} never pays`), "",
        "Of the evaluations that passed: share of funded accounts that took at least one payout before being lost."),
      kpi("Payouts per funded account", num(F.npay, 1), `≈ ${usd(F.per_pay)} each, after the split · 1st after ${num(F.d_first)} days`, "",
        "Average over every funded account, including the ones lost before any payout."),
      kpi(`Reach live (${live} payouts)`, "≈ " + frac(atLeast(live)), `${num(atLeast(live), 1)}% of funded accounts`, "",
        "Funded accounts that took every payout up to the live account."),
      kpi("One paying account every", h("span", {}, num(payingPerEval > 0 ? 1 / payingPerEval : null, 1), h("small", {}, " evaluations")),
        `${num(paysPerEval, 2)} payouts per evaluation bought`, "", "How many evaluations you buy, on average, for one funded account that pays."),
      kpi("Value of one evaluation", h("span", { class: F.ev >= 0 ? "up" : "down" }, susd(F.ev)), "expected, after its fee", F.ev >= 0 ? "up" : "down",
        "Pass rate × average $ per funded account − the evaluation fee."));
    const year = Y ? h("div", { class: "fn-year" }, h("small", {}, "A 12-month run (average)"),
      h("div", { class: "fn-chain" }, [[Y.evals, "evaluations"], [Y.passed, "passed"], [Y.paid, "accounts paid"], [Y.payouts, "payouts"]].flatMap(([v, t], k) =>
        [k ? h("i", {}, "→") : null, h("span", {}, h("b", {}, num(v, 1)), " " + t)]))) : null;
    return h("div", { class: "fn-wrap" }, facts, card("", h("h3", {}, "Out of 100 evaluations bought"), bars, year,
      F.mix && Object.keys(F.mix).length > 1 ? h("p", { class: "cap" }, "This plan buys two evaluation sizes; the funnel is weighted by how many of each it really buys.") : null));
  }
  function effects() {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in"); $$(".cnt", e.target).forEach(runCount); io.unobserve(e.target);
    }), { threshold: .08 });
    $$(".reveal").forEach((el, i) => { el.style.setProperty("--i", i % 6); io.observe(el); });
    $$(".glass").forEach(g => g.addEventListener("pointermove", e => { const r = g.getBoundingClientRect(); g.style.setProperty("--mx", (e.clientX - r.left) + "px"); g.style.setProperty("--my", (e.clientY - r.top) + "px"); }));
    $$(".tabs").forEach(placePill);
    tables();
  }
  function tables() { $$(".tbl-wrap").forEach(w => w.classList.toggle("scrollx", w.scrollWidth > w.clientWidth + 4)); }
  function placeTip(el) {
    const r = el.getBoundingClientRect(), vw = document.documentElement.clientWidth, w = Math.min(260, vw - 32);
    const cell = !!el.closest("td, th"), left = cell ? r.left : r.left + r.width / 2 - w / 2;
    const dx = left < 12 ? 12 - left : left + w > vw - 12 ? vw - 12 - (left + w) : 0;
    el.style.setProperty("--tx", Math.round(dx) + "px");
  }
  document.addEventListener("pointerover", e => { const i = e.target.closest && e.target.closest(".info"); if (i) placeTip(i); });
  document.addEventListener("focusin", e => { const i = e.target.closest && e.target.closest(".info"); if (i) placeTip(i); });
  function info(txt) { return txt ? h("span", { class: "info", tabindex: "0", "data-tip": txt }, "i") : null; }
  function mulberry(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function mcSim(rets, paths, days, block, seed) {
    const rnd = mulberry(seed), N = rets.length, eq = new Float32Array(paths * (days + 1)), mdd = new Float32Array(paths), term = new Float32Array(paths);
    for (let p = 0; p < paths; p++) {
      let v = 1, pk = 1, dd = 0, o = p * (days + 1); eq[o] = 0; let d = 0;
      while (d < days) { const st0 = Math.floor(rnd() * (N - block)); for (let k = 0; k < block && d < days; k++, d++) { v *= 1 + rets[st0 + k]; if (v > pk) pk = v; const x = v / pk - 1; if (x < dd) dd = x; eq[o + d + 1] = v - 1; } }
      mdd[p] = dd; term[p] = v - 1;
    }
    return mcStats(eq, mdd, term, paths, days);
  }
  function mcStats(eq, mdd, term, paths, days) {
    const q = (arr, pr) => arr[Math.min(arr.length - 1, Math.max(0, Math.floor(pr * (arr.length - 1))))];
    const pcts = [0.05, 0.25, 0.5, 0.75, 0.95], band = pcts.map(() => new Float32Array(days + 1)), col = new Float32Array(paths);
    for (let d = 0; d <= days; d++) { for (let p = 0; p < paths; p++) col[p] = eq[p * (days + 1) + d]; const sc = Float32Array.from(col).sort(); pcts.forEach((pr, k) => band[k][d] = q(sc, pr)); }
    const ts = Float32Array.from(term).sort(), ms = Float32Array.from(mdd).sort();
    let lose = 0, d10 = 0, d15 = 0, d20 = 0; for (let p = 0; p < paths; p++) { if (term[p] < 0) lose++; if (mdd[p] < -.10) d10++; if (mdd[p] < -.15) d15++; if (mdd[p] < -.20) d20++; }
    return { eq, term, mdd, band, paths, days, p5: q(ts, .05), p50: q(ts, .5), p95: q(ts, .95), lose: lose / paths, mdd50: q(ms, .5), mdd5: q(ms, .05), mdd1: q(ms, .01), d10: d10 / paths, d15: d15 / paths, d20: d20 / paths };
  }
  const b64i16 = b => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Int16Array(u.buffer); };
  function mcDecode(o, H) {
    const K = { 63: 12, 126: 24, 252: 48 }[H], P = o.pts.length, N = o.n, raw = o._raw || (o._raw = b64i16(o.paths)), md = b64i16(o.mdd[H]);
    const eq = new Float32Array(N * (K + 1)), term = new Float32Array(N), mdd = new Float32Array(N);
    for (let p = 0; p < N; p++) { for (let k = 0; k <= K; k++) eq[p * (K + 1) + k] = raw[p * P + k] / o.scale; term[p] = eq[p * (K + 1) + K]; mdd[p] = md[p] / o.scale; }
    return Object.assign(mcStats(eq, mdd, term, N, K), { unit: "week", dayOf: k => o.pts[k] });
  }
  function mcCanvas(R, height = 380) {
    const box = h("div", { class: "mc-box" }), cv = h("canvas", { class: "mc" }), tip = h("div", { class: "tip" });
    box.append(cv, tip);
    const draw = () => {
      const css = getComputedStyle(document.documentElement), C = k => css.getPropertyValue(k).trim();
      const W = box.clientWidth || 800, H = isNarrow() ? Math.min(height, 280) : height, dpr = window.devicePixelRatio || 1;
      cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + "px";
      const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      const L = 56, Rr = 14, T = 12, B = 28, D = R.days, P = R.paths;
      let lo = Math.min(R.band[0][D] * 1.6, -0.05), hi = R.band[4][D] * 1.25;
      for (let d = 0; d <= D; d++) { lo = Math.min(lo, R.band[0][d] - .03); }
      const raw = (hi - lo) / 5, mag = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / mag, stp = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * mag;
      lo = Math.floor(lo / stp) * stp; hi = Math.ceil(hi / stp) * stp;
      const x = d => L + d * (W - L - Rr) / D, y = v => T + (hi - v) * (H - T - B) / (hi - lo);
      g.font = "11px " + (C("--font") || "sans-serif"); g.fillStyle = C("--mut"); g.strokeStyle = C("--line"); g.lineWidth = 1;
      for (let v = lo; v <= hi + stp / 2; v += stp) { g.beginPath(); g.moveTo(L, y(v)); g.lineTo(W - Rr, y(v)); g.stroke(); g.textAlign = "right"; g.fillText(Math.round(v * 100) + "%", L - 8, y(v) + 4); }
      g.textAlign = "center"; [0, Math.round(D / 4), Math.round(D / 2), Math.round(3 * D / 4), D].forEach(d => g.fillText(R.dayOf ? "day " + R.dayOf(d) : (R.unit || "day") + " " + d, Math.min(W - 30, Math.max(L + 14, x(d))), H - 8));
      const stepD = Math.max(1, Math.floor(D / 90)), a = P > 5000 ? .045 : P > 2000 ? .06 : P > 500 ? .09 : .16;
      g.lineWidth = 1;
      for (let p = 0; p < P; p++) {
        const o = p * (D + 1), end = R.eq[o + D];
        g.strokeStyle = end >= 0 ? C("--blue2") : C("--dn"); g.globalAlpha = a;
        g.beginPath(); g.moveTo(x(0), y(0));
        for (let d = stepD; d <= D; d += stepD) g.lineTo(x(d), y(R.eq[o + d]));
        if (D % stepD) g.lineTo(x(D), y(end));
        g.stroke();
      }
      g.globalAlpha = 1;
      const line = (arr, col, w, dash) => { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); for (let d = 0; d <= D; d++) d ? g.lineTo(x(d), y(arr[d])) : g.moveTo(x(d), y(arr[d])); g.stroke(); g.setLineDash([]); };
      line(R.band[4], C("--ink2"), 1.4, [5, 4]); line(R.band[0], C("--dn"), 1.6, [5, 4]); line(R.band[2], C("--ink"), 2.4);
      g.strokeStyle = C("--line2"); g.beginPath(); g.moveTo(L, y(0)); g.lineTo(W - Rr, y(0)); g.stroke();
      box._geo = { x, y, L, Rr, W, D };
    };
    cv.addEventListener("mousemove", ev => {
      const G = box._geo; if (!G) return;
      const r = cv.getBoundingClientRect(), mx = ev.clientX - r.left, d = Math.max(0, Math.min(G.D, Math.round((mx - G.L) / (G.W - G.L - G.Rr) * G.D)));
      tip.innerHTML = `<b>${R.dayOf ? "Trading day " + R.dayOf(d) : (R.unit === "week" ? "Week " : "Day ") + d}</b>` + [["95th pct", 4], ["75th pct", 3], ["median", 2], ["25th pct", 1], ["5th pct", 0]].map(([n, k]) => `<div>${n}<span>${spct(R.band[k][d], 1)}</span></div>`).join("");
      tip.classList.add("on"); const tw = tip.offsetWidth; tip.style.transform = `translate(${Math.max(0, Math.min(r.width - tw, mx + (mx > r.width * .6 ? -tw - 14 : 14)))}px, 8px)`;
      box.style.setProperty("--gx", G.x(d) + "px"); box.classList.add("hover");
    });
    cv.addEventListener("mouseleave", () => { tip.classList.remove("on"); box.classList.remove("hover"); });
    requestAnimationFrame(draw);
    let tmr; window.addEventListener("resize", () => { clearTimeout(tmr); tmr = setTimeout(() => box.isConnected && draw(), 150); });
    return box;
  }
  return { isNarrow, tables, frac, funnelView, info, mcSim, mcStats, mcDecode, mcCanvas, h, $, $$, ok, num, pct, spct, usd, susd, x2, tone, count, lineChart, heatmap, section, card, kpi, table, badge, tabs, placePill, effects, FMT };
})();
