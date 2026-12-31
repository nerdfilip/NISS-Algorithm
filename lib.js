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
  const svg = (box, inner, cls) => h("span", { class: cls, "aria-hidden": "true", html: `<svg viewBox="0 0 ${box} ${box}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>` });
  const logo = () => svg(40, '<path class="lg1" pathLength="1" d="M7 32 13.5 10 24 30"/><path class="lg2" pathLength="1" d="M24 30 32.5 8"/><circle class="lg3" cx="32.5" cy="8" r="3.6"/>', "logo");
  const ICON = {
    overview: '<path d="M4.5 18.5a9 9 0 1 1 15 0"/><path d="m12 14 4-5"/><circle cx="12" cy="14" r="1"/>',
    story: '<path d="M12 6.5C10 5 7 4.5 3 4.5v13c4 0 7 .5 9 2 2-1.500 5-2 9-2v-13c-4 0-7 .5-9 2Zm0 0v13"/>',
    statistics: '<rect x="4" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="13.500" y="4" width="6.500" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="6.500" height="6.500" rx="1.500"/><path d="M13.500 20v-3M16.750 20v-6.500M20 20v-4.500"/>',
    returns: '<path d="M5 20v-8M12 20V4M19 20v-5"/>', drawdowns: '<path d="m3 6 6 6 4-4 8 9"/><path d="M21 11.500V17h-5.500"/>', rolling: '<path d="M3 12c3-9 6-9 9 0s6 9 9 0"/>',
    montecarlo: '<path d="M3 12h3c6 0 8-8 15-8M6 12h15M6 12c6 0 8 8 15 8"/>', prop: '<rect x="3" y="8" width="18" height="11.500" rx="2"/><path d="M9 8V5h6v3M3 13h18"/>',
    validation: '<path d="M12 3 4.500 6v6c0 4.800 3.200 7.300 7.500 9 4.300-1.700 7.500-4.200 7.500-9V6z"/><path d="m8.500 12 2.500 2.500 4.500-5"/>', track: '<path d="M5 21V4h13l-3 4.500 3 4.500H5"/>',
    changes: '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="8" r="2"/><path d="M6 7v10M18 10c0 5-8 3-10.500 7.500"/>',
    conclusions: '<path d="M12 4v16M8 20h8M5 7h14M5 7l-2.800 7h5.600zM19 7l-2.800 7h5.600z"/>', disclosures: '<path d="M6 3h8.500L19 7.500V21H6zM9.500 12.500h6M9.500 16.500h6"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400"/>', moon: '<path d="M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500Z"/>',
    play: '<path d="M8 5.500v13l10.500-6.500z" fill="currentColor"/>', pause: '<path d="M9 6v12M15 6v12" stroke-width="3.500"/>', replay: '<path d="M4.500 12a7.500 7.500 0 1 0 2.500-5.600L4.500 8.500M4.500 4v4.500H9"/>',
    check: '<path d="m5 12.500 4.500 4.500L19 7"/>', cross: '<path d="M6 6l12 12M18 6 6 18"/>', next: '<path d="M4 12h16M14 6l6 6-6 6"/>', tune: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>', menu: '<path d="M4 7h16M4 12h16M4 17h10"/>', dot: '<circle cx="12" cy="12" r="3.500"/>' };
  const icon = n => svg(24, ICON[n] || ICON.dot, "ic");
  function count(v, fmt = "n2") {
    const f = typeof fmt === "function" ? fmt : FMT[fmt];
    return h("span", { class: "cnt", "data-to": ok(v) ? v : "", "data-fmt": typeof fmt === "string" ? fmt : "" }, f(ok(v) ? v : NaN));
  }
  function runCount(el) {
    const to = parseFloat(el.dataset.to), f = FMT[el.dataset.fmt];
    if (!isFinite(to) || !f || el.dataset.done) return;
    el.dataset.done = 1;
    const from = parseFloat(el.dataset.from) || 0;
    animate(1100, k => { el.textContent = f(k < 1 ? from + (to - from) * (1 - Math.pow(1 - k, 4)) : to); });
  }
  function countText(txt) {
    const m = /^(\D*)(\d+(?:\.\d+)?)(.*)$/.exec(txt);
    return m ? h("span", {}, m[1], count(parseFloat(m[2]), m[2].includes(".") ? "n1" : "n0"), m[3]) : txt;
  }
  const still = () => !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  function animate(ms, fn) {
    if (still()) { fn(1); return; }
    const t0 = performance.now();
    const step = t => { const k = Math.max(0, Math.min(1, (t - t0) / ms)); fn(k); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  const inOut = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const onSeen = (el, fn) => { el.setAttribute("data-play", ""); el._play = () => { el._play = null; fn(); }; return el; };
  const isNarrow = () => !!(window.matchMedia && matchMedia("(max-width: 640px)").matches);
  function lineChart({ labels, series, yFmt = num, xFmt = v => v, height = 280, zero = true, area = true, tipFmt, ticksX = 7, w = 820 }) {
    const n = labels.length, dense = n > 24, nar = isNarrow();
    const W = nar ? 430 : w, mini = !nar && w < 400, L = nar || mini ? 46 : 64, R = nar ? 10 : 16, T = 14;
    if (nar) { height = Math.round(height * .85); ticksX = Math.min(ticksX, 4); }
    const stepL = (nar || mini) && !dense && n > 7 ? Math.ceil(n / (mini ? 4 : 6)) : 1, showL = i => stepL === 1 || i % stepL === 0;
    const maxLen = dense ? 6 : Math.max(...labels.map(l => String(xFmt(l)).length));
    const rot = !dense && Math.ceil(n / stepL) * maxLen > (nar ? 34 : W / 11.7);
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
    const cid = "c" + Math.random().toString(36).slice(2), cut = add("rect", { x: 0, y: -20, width: 0, height: H + 40 }, null, add("clipPath", { id: cid }, null, defs));
    const plot = add("g", { "clip-path": `url(#${cid})` });
    const groups = series.map((s, si) => {
      const g = add("g", { class: "series" }, null, plot);
      let d = "", pen = false, first = null, last = null;
      s.values.forEach((v, i) => { if (!ok(v)) { pen = false; return; } const px = x(i).toFixed(1), py = y(v).toFixed(1); d += (pen ? "L" : "M") + px + "," + py; pen = true; if (!first) first = px; last = px; });
      if (area && !s.dash && s.area !== false && first) {
        const gid = "g" + Math.random().toString(36).slice(2);
        const lg = add("linearGradient", { id: gid, x1: 0, x2: 0, y1: 0, y2: 1 }, null, defs);
        add("stop", { offset: "0%", "stop-color": s.color, "stop-opacity": s.fill ?? .16 }, null, lg);
        add("stop", { offset: "100%", "stop-color": s.color, "stop-opacity": 0 }, null, lg);
        add("path", { d: d + `L${last},${base}L${first},${base}Z`, fill: `url(#${gid})`, class: "area" }, null, g);
      }
      add("path", { d, fill: "none", stroke: s.color, "stroke-width": s.width || (dense ? 1.8 : 2.2), "stroke-dasharray": s.dash || "",
        "stroke-linejoin": "round", "stroke-linecap": "round", class: s.dash || s.area === false ? "ln" : "ln main" }, null, g);
      if (!dense) s.values.forEach((v, i) => ok(v) && add("circle", { cx: x(i), cy: y(v), r: nar ? 2.6 : 3.4, fill: s.color }, null, g));
      return g;
    });
    const time = typeof labels[0] === "string";                
    const heads = !dense ? [] : series.map((s, si) => s.dash ? null : { s, g: add("g", { class: "head" }, null, groups[si].parentNode.parentNode) }).filter(Boolean);
    heads.forEach(o => { add("circle", { r: 9, fill: o.s.color, class: "halo" }, null, o.g); add("circle", { r: 3.2, fill: o.s.color }, null, o.g); });
    const reveal = k => {
      const e = inOut(k), i = e * (n - 1), i0 = Math.floor(i), i1 = Math.min(n - 1, i0 + 1);
      cut.setAttribute("width", k < 1 ? x(i) : W + 20);
      heads.forEach(o => { const a = o.s.values[i0], b = o.s.values[i1], on = ok(a) && ok(b) && (k < 1 || time);
        o.g.style.opacity = on ? 1 : 0; if (on) o.g.setAttribute("transform", `translate(${x(i)} ${y(a + (b - a) * (i - i0))})`); });
    };
    const guide = add("line", { x1: 0, x2: 0, y1: T, y2: H - B, class: "guide" });
    const marks = series.map(s => add("circle", { r: 4, fill: s.color, class: "mark" }));
    const hit = add("rect", { x: L, y: T, width: W - L - R, height: H - T - B, fill: "transparent" });
    const tip = h("div", { class: "tip" }), wrap = h("div", { class: "chart-wrap" }, svg, tip);
    const hidden = new Set();
    const legend = series.length > 1 ? h("div", { class: "legend" }, series.map((s, si) => h("button", { class: "lg", type: "button", onclick: e => {
      hidden.has(si) ? hidden.delete(si) : hidden.add(si);
      groups[si].classList.toggle("off", hidden.has(si)); heads.forEach(o => o.s === s && o.g.classList.toggle("off", hidden.has(si))); e.currentTarget.classList.toggle("off", hidden.has(si));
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
    heads.forEach(o => { o.g.style.opacity = 0; });
    return onSeen(h("div", { class: "chart-box" }, wrap, legend), () => animate(document.querySelector(".swap") ? 700 : dense ? 1900 : 1100, reveal));
  }
  function heatmap(monthly, yearTotals, fmt = v => spct(v, 1)) {
    const nar = isNarrow(); if (nar) fmt = v => num(v * 100).replace(/^[-−]0$/, "0");      
    const vals = Object.values(monthly).flat().filter(ok).map(Math.abs);
    const mx = Math.max(...vals, 1e-9);
    const cell = (v, c, r) => h("td", { class: "hm " + tone(v), style: (ok(v) ? `--a:${Math.min(1, Math.abs(v) / mx).toFixed(3)};` : "") + `--d:${(c + r) * 28}ms` }, ok(v) ? fmt(v) : "");
    const M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return h("div", { class: "tbl-wrap glass reveal" }, h("table", { class: "heat" },
      h("thead", {}, h("tr", {}, h("th", {}, "Year"), M.map(m => h("th", {}, nar ? m[0] : m)), h("th", {}, nar ? "Total" : "Year"))),
      h("tbody", {}, Object.keys(monthly).map((yv, k) => h("tr", { style: `--r:${k}` }, h("th", {}, yv), monthly[yv].map((v, c) => cell(v, c, k)),
        h("td", { class: "yr " + tone(yearTotals[k]) }, ok(yearTotals[k]) ? fmt(yearTotals[k]) : ""))))));
  }
  const section = (id, title, lead, ...kids) => {
    let eb = null; if (Array.isArray(title)) { eb = title[0]; title = title[1]; }
    return h("section", { id, class: "sec" }, h("div", { class: "sec-h" }, eb ? h("div", { class: "eyebrow" }, eb) : null, h("h2", {}, words(title)), lead ? h("p", { class: "lead" }, lead) : null), ...kids);
  };
  const card = (cls, ...kids) => h("div", { class: "card glass reveal " + (cls || "") }, ...kids);
  const kpi = (label, value, sub, cls, tip, pair) => h("div", { class: "kpi glass reveal " + (cls || "") }, h("div", { class: "kl" }, label, tip ? info(tip) : null), h("div", { class: "kv" }, value),
    pair && pair.every(ok) ? pairLine(pair) : null, sub ? h("div", { class: "kn" }, sub) : null);
  const pairLine = ([a, b]) => { const mx = Math.max(Math.abs(a), Math.abs(b)) || 1;
    return h("div", { class: "vsb", "aria-hidden": "true" }, h("i", { style: `width:${Math.abs(a) / mx * 100}%` }), h("i", { style: `width:${Math.abs(b) / mx * 100}%` })); };
  function table(head, rows, opt = {}) {
    return h("div", { class: "tbl-wrap glass reveal" + (opt.cls ? " " + opt.cls : "") }, h("table", {},
      head ? h("thead", {}, h("tr", {}, head.map(c => h("th", {}, c)))) : null,
      h("tbody", {}, rows.map((r, ri) => {
        if (r && r.group) return h("tr", { class: "grp" }, h("th", { colspan: head ? head.length : 9 }, r.group));
        const cells = Array.isArray(r) ? r : r.cells;
        return h("tr", { class: (r && r.cls) || "", style: `--r:${Math.min(ri, 24)}` }, cells.map((c, i) => i === 0 ? h("th", {}, c) :
          h("td", { class: (c && c.cls ? c.cls : "") + (c && ok(c.bar) ? " bar" : ""), style: c && ok(c.bar) ? `--w:${Math.min(1, Math.abs(c.bar)) * 100}%` : null }, c && c.v !== undefined ? c.v : c)));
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
      [e.target, ...$$("[data-play]", e.target)].forEach(x => x._play && x._play());
    }), { threshold: .08 });
    $$(".reveal").forEach((el, i) => { el.style.setProperty("--i", i % 4); io.observe(el); });
    $$("[data-play]").forEach(el => { if (!el.closest(".reveal")) io.observe(el); });
    $$(".glass").forEach(g => g.addEventListener("pointermove", e => { const r = g.getBoundingClientRect(); g.style.setProperty("--mx", (e.clientX - r.left) + "px"); g.style.setProperty("--my", (e.clientY - r.top) + "px"); }));
    $$(".tabs").forEach(placePill);
    tables();
  }
  window.addEventListener("beforeprint", () => $$(".reveal, [data-play]").forEach(el => { el.classList.add("in"); if (el._play) el._play(); }));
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
    const layer = (W, H, dpr) => { const c = document.createElement("canvas"); c.width = W * dpr; c.height = H * dpr; const g = c.getContext("2d"); g.scale(dpr, dpr); return [c, g]; };
    const draw = moving => {
      const css = getComputedStyle(document.documentElement), C = k => css.getPropertyValue(k).trim();
      const W = box.clientWidth || 800, H = isNarrow() ? Math.min(height, 280) : height, dpr = window.devicePixelRatio || 1;
      cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + "px";
      const out = cv.getContext("2d"), [axes, gA] = layer(W, H, dpr), [fan, gF] = layer(W, H, dpr);
      let g = gA;
      const L = 56, Rr = 14, T = 12, B = 28, D = R.days, P = R.paths;
      let lo = Math.min(R.band[0][D] * 1.6, -0.05), hi = R.band[4][D] * 1.25;
      for (let d = 0; d <= D; d++) { lo = Math.min(lo, R.band[0][d] - .03); }
      const raw = (hi - lo) / 5, mag = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / mag, stp = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * mag;
      lo = Math.floor(lo / stp) * stp; hi = Math.ceil(hi / stp) * stp;
      const x = d => L + d * (W - L - Rr) / D, y = v => T + (hi - v) * (H - T - B) / (hi - lo);
      g.font = "11px " + (C("--font") || "sans-serif"); g.fillStyle = C("--mut"); g.strokeStyle = C("--line"); g.lineWidth = 1;
      for (let v = lo; v <= hi + stp / 2; v += stp) { g.beginPath(); g.moveTo(L, y(v)); g.lineTo(W - Rr, y(v)); g.stroke(); g.textAlign = "right"; g.fillText(Math.round(v * 100) + "%", L - 8, y(v) + 4); }
      g.textAlign = "center"; [0, Math.round(D / 4), Math.round(D / 2), Math.round(3 * D / 4), D].forEach(d => g.fillText(R.dayOf ? "day " + R.dayOf(d) : (R.unit || "day") + " " + d, Math.min(W - 30, Math.max(L + 14, x(d))), H - 8));
      const stepD = Math.max(1, Math.floor(D / 90)), a = P > 5000 ? .045 : P > 2000 ? .06 : P > 500 ? .09 : .16, win = C("--race"), loss = C("--dn");
      g = gF; g.lineWidth = 1; g.globalAlpha = a;
      for (let p = 0; p < P; p++) {
        const o = p * (D + 1), end = R.eq[o + D];
        g.strokeStyle = end >= 0 ? win : loss;
        g.beginPath(); g.moveTo(x(0), y(0));
        for (let d = stepD; d <= D; d += stepD) g.lineTo(x(d), y(R.eq[o + d]));
        if (D % stepD) g.lineTo(x(D), y(end));
        g.stroke();
      }
      g.globalAlpha = 1;
      const line = (arr, col, w, dash) => { g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash || []); g.beginPath(); for (let d = 0; d <= D; d++) d ? g.lineTo(x(d), y(arr[d])) : g.moveTo(x(d), y(arr[d])); g.stroke(); g.setLineDash([]); };
      line(R.band[4], C("--ink2"), 1.4, [5, 4]); line(R.band[0], C("--dn"), 1.6, [5, 4]); line(R.band[2], C("--ink"), 2.4);
      g.strokeStyle = C("--line2"); g.beginPath(); g.moveTo(L, y(0)); g.lineTo(W - Rr, y(0)); g.stroke();
      const paint = k => {
        const px = L + inOut(k) * (W - L);
        out.setTransform(1, 0, 0, 1, 0, 0); out.clearRect(0, 0, cv.width, cv.height); out.drawImage(axes, 0, 0);
        out.save(); out.beginPath(); out.rect(0, 0, px * dpr, cv.height); out.clip(); out.drawImage(fan, 0, 0); out.restore();
      };
      moving ? animate(2200, paint) : paint(1);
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
    onSeen(box, () => draw(true));
    let tmr; window.addEventListener("resize", () => { clearTimeout(tmr); tmr = setTimeout(() => box.isConnected && draw(), 150); });
    return box;
  }
  function morph(scenes, foot) {
    const N = 1000, n = scenes.length, rnd = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
    const gauss = i => Math.sqrt(-2 * Math.log(rnd(i, 1) + 1e-9)) * Math.cos(6.2832 * rnd(i, 2));
    const cv = h("canvas", { "aria-hidden": "true" }), txt = scenes.map(s => h("div", { class: "mo-t" }, h("h2", {}, s.t), h("p", {}, s.d), s.more || null));
    const go = k => { const r = box.getBoundingClientRect(); window.scrollTo({ top: window.scrollY + r.top - 60 + k / (n - 1) * (box.offsetHeight - pin.offsetHeight), behavior: "smooth" }); };
    const nav = h("div", { class: "mo-n" }, scenes.map((s, k) => h("button", { type: "button", "aria-label": s.t, onclick: () => go(k) })));
    const pin = h("div", { class: "mo-pin" }, cv, txt, nav, h("p", { class: "mo-f" }, foot)), box = h("section", { class: "mo" + (still() ? " flat" : ""), style: `--n:${n}` }, pin);
    if (still()) return box;                                              
    let W = 0, H = 0, T = [], LAB = [], COL, p = -1, on = -1, live = false;
    const rgb = c => { const x = c.replace("#", ""); return [0, 2, 4].map(k => parseInt(x.slice(k, k + 2), 16)); };
    function setup() {
      const css = getComputedStyle(document.documentElement), C = k => rgb(css.getPropertyValue(k).trim()), nar = isNarrow(), dpr = Math.min(2, window.devicePixelRatio || 1);
      COL = { s: C("--race"), b: C("--mut"), up: C("--up"), dn: C("--dn"), ink: C("--ink") }; W = pin.clientWidth; H = pin.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
      const x0 = nar ? 26 : W * .5, x1 = W - (nar ? 26 : Math.max(60, (W - 1240) / 2)), y0 = nar ? Math.max(H * .34, 215) : H * .16, y1 = nar ? H - 100 : H * .84, w = x1 - x0, hh = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      const bar = (i, of, x, yA, yB, bw) => { const c = 14, r = Math.ceil(of / c); return [x - bw / 2 + (i % c + .5) / c * bw, yA + (Math.floor(i / c) + .5) / r * (yB - yA)]; };
      const SH = {
        cloud: () => ({ at: i => [cx + gauss(i) * w * .2, cy + gauss(i + 5000) * hh * .2, rnd(i, 3) < .5 ? "up" : "dn", 1, 9], lab: [] }),
        pile: () => { const cols = 41, st = new Array(cols).fill(0), c = Array.from({ length: N }, (_, i) => Math.max(0, Math.min(cols - 1, Math.round(cols / 2 + gauss(i) * cols * .155)))), row = c.map(k => st[k]++), top = Math.max(...st), hot = [x0 + w * .97, y1 - hh * .3];
          return { at: i => i === 0 ? [...hot, "s", 4.2, 2] : [x0 + (c[i] + .5) / cols * w * .82, y1 - 24 - row[i] / top * hh * .8, "b", 1, .6],
            lab: [{ x: hot[0], y: hot[1] - 26, t: "NISS", c: "ink", f: 800, z: 17 }, { x: x0 + w * .41, y: y1 + 6, t: "1,000 coin-flip traders", c: "b", f: 600, z: 13 }] }; },
        updown: s => { const [a, b] = s.v, tot = a + Math.abs(b), k = Math.round(N * a / tot), z = y0 + 26 + (hh - 52) * a / tot, u = (hh - 52) / tot, bw = Math.min(130, w * .3), xa = x0 + w * .7, xb = x0 + w * .27;
          return { at: i => i < k ? [...bar(i, k, xa, z - 4, z - a * u, bw), "s", 1.25, .5] : [...bar(i - k, N - k, xb, z + 4, z + Math.abs(b) * u, bw), "b", 1.25, .5],
            lab: [{ x: xa, y: z - a * u - 14, t: s.lab[0], c: "ink", f: 900, z: nar ? 24 : 38 }, { x: xb, y: z + Math.abs(b) * u + (nar ? 26 : 38), t: s.lab[1], c: "b", f: 900, z: nar ? 24 : 38 }, { x: xa, y: z + 24, t: "NISS", c: "ink", f: 700, z: 14 }, { x: xb, y: z - 14, t: "Nasdaq-100", c: "b", f: 700, z: 14 }] }; },
        fall: s => { const [a, b] = s.v.map(Math.abs), k = Math.round(N * a / (a + b)), z = y0 + 34, u = (hh - 80) / b, bw = Math.min(150, w * .34), xa = x0 + w * .7, xb = x0 + w * .27, big = nar ? 24 : 38;
          return { at: i => i < k ? [...bar(i, k, xa, z, z + a * u, bw), "s", 1.25, .5] : [...bar(i - k, N - k, xb, z, z + b * u, bw), "b", 1.25, .5],
            lab: [{ x: xa, y: z - 16, t: "NISS", c: "ink", f: 700, z: 14 }, { x: xb, y: z - 16, t: "Nasdaq-100", c: "b", f: 700, z: 14 }, { x: xa, y: z + a * u + big, t: s.lab[0], c: "ink", f: 900, z: big }, { x: xb, y: z + b * u + big, t: s.lab[1], c: "b", f: 900, z: big }] }; },
        tests: s => { const [okN, all] = s.v, c = Math.ceil(Math.sqrt(all)), r = Math.ceil(all / c), g = Math.min(w / c, hh / r), per = N / all, q = Math.ceil(Math.sqrt(per)), ox = cx - g * c / 2, oy = cy - g * r / 2;
          return { at: i => { const b = Math.min(all - 1, Math.floor(i / per)), j = Math.floor(i - b * per); return [ox + (b % c + .14 + (j % q + .5) / q * .72) * g, oy + (Math.floor(b / c) + .14 + (Math.floor(j / q) + .5) / q * .72) * g, b < okN ? "up" : "dn", 1.15, .4]; }, lab: [] }; },
        logo: () => { const P = [[7, 32], [13.5, 10], [24, 30], [32.5, 8]], k = Math.min(w, hh) / 34, ln = [0, 1, 2].map(j => Math.hypot(P[j + 1][0] - P[j][0], P[j + 1][1] - P[j][1])), sum = ln[0] + ln[1] + ln[2];
          return { at: i => { let d = i / N * sum, j = 0; while (j < 2 && d > ln[j]) d -= ln[j++]; const f = d / ln[j], a = P[j], b = P[j + 1], nx = -(b[1] - a[1]) / ln[j], ny = (b[0] - a[0]) / ln[j], o = (rnd(i, 4) - .5) * 5;
            return [cx + (a[0] + (b[0] - a[0]) * f + nx * o - 20) * k, cy + (a[1] + (b[1] - a[1]) * f + ny * o - 20) * k, j === 2 ? "s" : "ink", 1.25, .8]; }, lab: [] }; } };
      const R = scenes.map(s => SH[s.shape](s)); T = R.map(r => Array.from({ length: N }, (_, i) => r.at(i))); LAB = R.map(r => r.lab);
    }
    function frame(now) {
      if (!live || !box.isConnected) { live = false; return; }
      if (W !== pin.clientWidth || H !== pin.clientHeight) setup();
      const r = box.getBoundingClientRect(), want = Math.max(0, Math.min(1, (60 - r.top) / Math.max(1, box.offsetHeight - pin.offsetHeight))) * (n - 1);
      p = p < 0 ? want : p + (want - p) * .14;
      const k = Math.min(n - 2, Math.floor(p)), f = Math.max(0, Math.min(1, (p - k - .24) / .52)), dark = !document.documentElement.classList.contains("light"), g = cv.getContext("2d"), dpr = cv.width / W;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); g.globalCompositeOperation = dark ? "lighter" : "source-over";
      const base = isNarrow() ? 1.7 : 2.5, t = now / 1000, S = T[k], E = T[k + 1];
      for (let i = N - 1; i >= 0; i--) {
        const e = inOut(Math.max(0, Math.min(1, f * 1.7 - rnd(i, 5) * .7))), a = S[i], b = E[i], arc = Math.sin(e * Math.PI) * (60 + rnd(i, 6) * 120) * (rnd(i, 7) < .5 ? -1 : 1), wob = a[4] + (b[4] - a[4]) * e;
        const x = a[0] + (b[0] - a[0]) * e + arc * .5 + Math.sin(t * 1.1 + i) * wob, y = a[1] + (b[1] - a[1]) * e - Math.abs(arc) * .6 + Math.cos(t * .9 + i * 1.7) * wob;
        const ca = COL[a[2]], cb = COL[b[2]], c = [0, 1, 2].map(j => Math.round(ca[j] + (cb[j] - ca[j]) * e)).join(","), sz = base * (a[3] + (b[3] - a[3]) * e);
        if (dark || sz > base * 2) { g.fillStyle = `rgba(${c},.13)`; g.beginPath(); g.arc(x, y, sz * 3, 0, 6.2832); g.fill(); }
        g.fillStyle = `rgba(${c},.92)`; g.beginPath(); g.arc(x, y, sz, 0, 6.2832); g.fill();
      }
      g.globalCompositeOperation = "source-over"; g.textAlign = "center"; const near = Math.round(p), al = Math.max(0, 1 - Math.abs(p - near) * 4.2), font = getComputedStyle(pin).fontFamily;
      LAB[near].forEach(l => { g.globalAlpha = al; g.fillStyle = `rgb(${COL[l.c].join(",")})`; g.font = `${l.f} ${l.z}px ${font}`; g.fillText(l.t, l.x, l.y); }); g.globalAlpha = 1;
      if (near !== on) { on = near; txt.forEach((e, j) => { e.classList.toggle("on", j === on); e.classList.toggle("past", j < on); e.inert = j !== on; }); [...nav.children].forEach((e, j) => e.classList.toggle("on", j === on)); }
      requestAnimationFrame(frame);
    }
    new IntersectionObserver(es => { const v = es[es.length - 1].isIntersecting; if (v && !live) { live = true; requestAnimationFrame(frame); } else if (!v) live = false; }).observe(box);
    return box;
  }
  const words = t => typeof t === "string" ? t.split(" ").map((w, i) => [i ? " " : null, h("span", { class: "w" }, h("i", { style: `--w:${i}` }, w))]) : t;
  function race({ x, a, b, nameA, nameB, start = 10000, phases = [], state, title, note }) {
    const n = x.length, money = s => s && s.map(v => start * (1 + (ok(v) ? v : 0))), A = money(a), B = money(b);
    const top = []; A.forEach((v, i) => top.push(Math.max(top[i - 1] || 0, v, B ? B[i] : 0)));
    const at = (s, i) => { const k = Math.floor(i), z = Math.min(n - 1, k + 1); return s[k] + (s[z] - s[k]) * (i - k); };
    const month = i => new Date(x[Math.round(i)] + "T00:00:00").toLocaleString("en-US", { month: "long", year: "numeric" });
    const yearOf = i => +x[i].slice(0, 4);
    const cv = h("canvas", { role: "img", "aria-label": `${usd(start)} in ${month(0)}: ${usd(A[n - 1])} with ${nameA}` + (B ? `, ${usd(B[n - 1])} with ${nameB}` : "") + ` by ${month(n - 1)}` });
    const big = h("b", { class: "race-big" }), when = h("span", {}), gap = h("p", { class: "race-gap" }), phase = h("span", { class: "race-ph" }), tip = h("span", { class: "race-tip" });
    const btn = h("button", { class: "btn race-btn", type: "button", onclick: () => { if (state.p >= 1) { state.p = 0; state.playing = true; } else state.playing = !state.playing; go(); } });
    const bar = h("input", { type: "range", min: 0, max: 1000, step: 1, "aria-label": "Move through the years", oninput: () => { state.playing = false; state.p = bar.value / 1000; go(); } });
    const stage = h("div", { class: "race-stage" }, cv, tip, h("div", { class: "race-t" }, title, h("p", { class: "race-q" }, `${usd(start)} in ${month(0)} would be`), big, h("p", { class: "race-when" }, "in ", when), gap));
    const box = h("div", { class: "race" }, stage, h("div", { class: "race-bar" }, btn, bar, phase), note);
    let sparks = [], live = false, seen = true, last = 0;
    function draw() {
      const css = getComputedStyle(document.documentElement), C = k => css.getPropertyValue(k).trim(), nar = isNarrow();
      const W = stage.clientWidth, H = stage.clientHeight, dpr = Math.min(2, window.devicePixelRatio || 1), i = state.p * (n - 1);
      if (!W) return;
      if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
      const g = cv.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      const span = Math.max(i, 30), hi = Math.max(start * 5, at(top, i) * 1.16), gut = nar ? 92 : Math.max(150, W * .13), foot = H - 30, room = H * (nar ? .52 : .84);
      const X = k => k / span * (W - gut), Y = v => foot - v / hi * room;
      const raw = hi / 4, mag = Math.pow(10, Math.floor(Math.log10(raw))), st = [1, 2, 2.5, 5, 10].find(m => m * mag >= raw) * mag;
      g.font = `500 11px ${C("--font")}`; g.lineWidth = 1; g.textAlign = "right";
      for (let v = 0; v <= hi; v += st) { g.strokeStyle = C("--line"); g.beginPath(); g.moveTo(0, Y(v)); g.lineTo(W, Y(v)); g.stroke(); }
      g.textAlign = "left"; g.fillStyle = C("--mut");
      const every = Math.ceil(span / 12 / (nar ? 4 : 9));
      for (let k = 1; k <= i; k++) if (yearOf(k) !== yearOf(k - 1) && (yearOf(k) - yearOf(0)) % every === 0) g.fillText(yearOf(k), X(k), H - 10);
      const path = s => { g.beginPath(); g.moveTo(X(0), Y(s[0])); for (let k = 1; k <= i; k++) g.lineTo(X(k), Y(s[k])); g.lineTo(X(i), Y(at(s, i))); };
      g.lineJoin = g.lineCap = "round";
      if (B) { path(B); g.strokeStyle = C("--mut"); g.lineWidth = 1.6; g.stroke(); }
      const blue = C("--race"), hx = X(i), va = at(A, i), vb = B ? at(B, i) : 0, hy = Y(va);
      path(A); g.lineTo(hx, foot); g.lineTo(0, foot); g.closePath();
      const fill = g.createLinearGradient(0, Y(at(top, i)), 0, foot); fill.addColorStop(0, blue + "55"); fill.addColorStop(1, blue + "00"); g.fillStyle = fill; g.fill();
      path(A); g.strokeStyle = blue; g.lineWidth = nar ? 2.4 : 3.2; g.shadowColor = blue; g.shadowBlur = 22; g.stroke(); g.shadowBlur = 0;
      const glow = g.createRadialGradient(hx, hy, 0, hx, hy, 150); glow.addColorStop(0, blue + (document.documentElement.classList.contains("light") ? "26" : "66")); glow.addColorStop(1, blue + "00"); g.fillStyle = glow; g.fillRect(hx - 150, hy - 150, 300, 300);
      sparks.forEach(q => { g.globalAlpha = q.life * .9; g.fillStyle = blue; g.beginPath(); g.arc(hx + q.x, hy + q.y, q.r, 0, 7); g.fill(); }); g.globalAlpha = 1;
      tip.style.transform = `translate(${hx}px, ${hy}px)`;
      let ya = hy, yb = B ? Y(vb) : 0; const d = 34 - Math.abs(ya - yb);
      if (B && d > 0) { const s = ya <= yb ? 1 : -1; ya -= s * d / 2; yb += s * d / 2; const low = Math.max(ya, yb) + 16 - foot; if (low > 0) { ya -= low; yb -= low; } }
      const tag = (t, v, yy, c, w) => { g.fillStyle = c; g.font = `${w} ${nar ? 11 : 13}px ${C("--font")}`; g.fillText(t, hx + 14, yy - 2); g.font = `600 ${nar ? 11 : 12}px ${C("--font")}`; g.fillText(usd(v), hx + 14, yy + 13); };
      if (B) tag(nar ? "Index" : "Nasdaq-100", vb, yb, C("--ink2"), 600);
      tag("NISS", va, ya, C("--ink"), 800);
      g.font = `500 11px ${C("--font")}`; g.fillStyle = C("--mut"); g.textAlign = "right";      
      for (let v = st; v <= hi; v += st) if (Math.abs(Y(v) - ya) > 34 && (!B || Math.abs(Y(v) - yb) > 34)) g.fillText(usd(v), W - 14, Y(v) - 6);
      big.textContent = usd(va); when.textContent = month(i); bar.value = Math.round(state.p * 1000); bar.style.setProperty("--p", state.p * 100 + "%");
      bar.setAttribute("aria-valuetext", month(i));
      if (B) { const df = va - vb; gap.className = "race-gap " + (df >= 0 ? "up" : "down"); gap.textContent = `${usd(Math.abs(df))} ${df >= 0 ? "ahead of" : "behind"} ${nameB}`; }
      const ph = phases.filter(q => q.from <= yearOf(Math.round(i))).pop(); phase.textContent = ph ? ph.text : "";
      const lb = state.p >= 1 ? "Replay" : state.playing ? "Pause" : "Play"; if (btn.textContent !== lb) btn.replaceChildren(icon(lb.toLowerCase()), lb);
      box.classList.toggle("run", state.playing);
    }
    function frame(t) {
      if (!box.isConnected || !seen) { live = false; return; }
      const dt = Math.max(0, Math.min(50, t - last)); last = t;        
      if (state.playing) {
        state.p = Math.min(1, state.p + dt / 10000); if (state.p >= 1) state.playing = false;
        sparks.push({ x: 0, y: 0, vx: -.4 - Math.random() * 1.6, vy: (Math.random() - .6) * 1.4, r: .6 + Math.random() * 1.5, life: 1 });
      }
      sparks = sparks.filter(q => { q.x += q.vx * dt / 16; q.y += q.vy * dt / 16; q.life -= dt / 1100; return q.life > 0; });
      draw();
      if (state.playing || sparks.length) requestAnimationFrame(frame); else live = false;
    }
    function go() { if (!live) { live = true; last = performance.now(); requestAnimationFrame(frame); } }
    if (still()) { state.p = 1; state.playing = false; }
    new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; if (seen) go(); }).observe(stage);
    new ResizeObserver(() => box.isConnected && draw()).observe(stage);
    return box;
  }
  function pairBars({ labels, a, b, nameA, nameB, colA, colB, height = 300 }) {
    const nar = isNarrow(), W = nar ? 430 : 1140, H = height, L = nar ? 42 : 52, T = 12, B = 28, n = labels.length, ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg"); svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("class", "chart" + (nar ? " narrow" : ""));
    const add = (tag, at, text) => { const e = document.createElementNS(ns, tag); for (const k in at) e.setAttribute(k, at[k]); if (text != null) e.textContent = text; svg.append(e); return e; };
    const all = [...a, ...(b || [])].filter(ok), st = .25, lo = Math.floor(Math.min(0, ...all) / st) * st, hi = Math.ceil(Math.max(0, ...all) / st) * st;
    const y = v => T + (hi - v) * (H - T - B) / (hi - lo), gw = (W - L) / n, bw = Math.min(20, (gw - (nar ? 5 : 14)) / 2);
    for (let v = lo; v <= hi + 1e-9; v += st) { add("line", { x1: L, x2: W, y1: y(v), y2: y(v), class: Math.abs(v) < 1e-9 ? "zero" : "grid" }); add("text", { x: L - 8, y: y(v) + 4, "text-anchor": "end", class: "tick" }, pct(v, 0)); }
    const tip = h("div", { class: "tip" }), wrap = h("div", { class: "chart-wrap" }, svg, tip);
    labels.forEach((l, k) => {
      const cx = L + gw * (k + .5);
      const one = (v, x0, c) => ok(v) && add("rect", { x: x0, y: Math.min(y(v), y(0)), width: bw, height: Math.max(1, Math.abs(y(v) - y(0))), rx: 2, fill: c, class: "pb", style: `transform-origin:0 ${y(0)}px;--d:${k * 45}ms` });
      one(a[k], cx - bw - 1, colA); if (b) one(b[k], cx + 1, colB);
      if (!nar || k % 3 === 0) add("text", { x: cx, y: H - 8, "text-anchor": "middle", class: "tick" }, l.replace(" YTD", nar ? "" : "*"));
      const hit = add("rect", { x: cx - gw / 2, y: T, width: gw, height: H - T - B, class: "pb-hit" });
      const show = () => {
        tip.innerHTML = `<b>${l}</b><div><i style="background:${colA}"></i>${nameA}<span>${spct(a[k])}</span></div>` + (b ? `<div><i style="background:${colB}"></i>${nameB}<span>${spct(b[k])}</span></div>` : "");
        tip.classList.add("on"); const r = svg.getBoundingClientRect(), px = cx / W * r.width, tw = tip.offsetWidth;
        tip.style.transform = `translate(${Math.max(0, Math.min(r.width - tw, px + (px > r.width * .6 ? -tw - 14 : 14)))}px, 6px)`;
      };
      hit.addEventListener("pointerenter", show); hit.addEventListener("pointerdown", show);
      hit.addEventListener("pointerleave", () => tip.classList.remove("on"));
    });
    return h("div", { class: "chart-box" }, wrap, h("div", { class: "legend" }, [[nameA, colA], ...(b ? [[nameB, colB]] : [])].map(([t, c]) => h("span", { class: "lg" }, h("i", { style: `background:${c}` }), t))));
  }
  function dayStory(steps) {
    const Yp = [92, 84, 96, 88, 101, 94, 108, 99, 112, 104, 96, 82, 88, 70, 76, 58, 64, 46, 52, 38, 44, 40, 47, 42, 45], IN = 10, OUT = 19, ns = "http://www.w3.org/2000/svg";
    const nar = isNarrow(), X = i => 20 + i * (nar ? 20 : 40), svg = document.createElementNS(ns, "svg"), W = nar ? 600 : 1140, H = 150;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("class", "day"); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "Drawing: the program watches, enters, exits, and holds nothing overnight");
    const add = (tag, at, text, p = svg) => { const e = document.createElementNS(ns, tag); for (const k in at) e.setAttribute(k, at[k]); if (text != null) e.textContent = text; p.append(e); return e; };
    const id = "d" + Math.random().toString(36).slice(2), cut = add("rect", { x: 0, y: 0, width: 0, height: H }, null, add("clipPath", { id }, null, add("defs", {})));
    const g = add("g", { "clip-path": `url(#${id})` }), line = (a, b) => Yp.slice(a, b + 1).map((v, k) => (k ? "L" : "M") + X(a + k) + "," + v).join("");
    add("rect", { x: X(24), y: 8, width: W - X(24), height: H - 40, class: "d-night" }, null, g);
    add("path", { d: line(0, 24), class: "d-px" }, null, g); add("path", { d: line(IN, OUT), class: "d-pos" }, null, g);
    [IN, OUT].forEach(i => add("circle", { cx: X(i), cy: Yp[i], r: 6, class: "d-dot" }, null, g));
    [[0, "9:30 open"], [IN, "in"], [OUT, "out"], [24, "16:00 close"]].forEach(([i, t]) => add("text", { x: X(i), y: H - 8, class: "tick", "text-anchor": i ? "middle" : "start" }, t, g));
    add("text", { x: (X(24) + W) / 2 + (nar ? 0 : 20), y: nar ? 82 : 62, class: "tick", "text-anchor": "middle" }, "overnight", g);
    const li = steps.map(([t, d], k) => h("li", {}, h("b", {}, t), h("p", {}, d))), at = [0, X(IN), X(OUT), X(24)];
    return onSeen(h("div", { class: "dayb" }, svg, h("ol", { class: "steps" }, li)), () => animate(6500, k => {
      const px = k * W; cut.setAttribute("width", px); li.forEach((e, j) => e.classList.toggle("on", px >= at[j])); }));
  }
  const tape = items => { const row = hid => h("div", { class: "tape-r", "aria-hidden": hid ? "true" : null }, items.map(([a, b, c]) => h("span", {}, a, h("b", { class: c }, b)))); return h("div", { class: "tape" }, h("div", { class: "tape-m" }, row(false), row(true))); };
  function rangeBar(lo, mid, hi, f = susd, names = ["bad year", "typical year", "good year"]) {
    const a = Math.min(0, lo), b = Math.max(hi, 1), at = v => (v - a) / (b - a) * 100;
    return h("div", { class: "rb" }, h("div", { class: "rb-l" }, h("i", { class: "rb-f", style: `left:${at(lo)}%;width:${at(hi) - at(lo)}%` }), h("i", { class: "rb-0", style: `left:${at(0)}%` }, h("small", {}, "$0")),
      [[lo, names[0], "lo"], [mid, names[1], "mid"], [hi, names[2], "hi"]].map(([v, t, c], k) => h("span", { class: "rb-m " + c, style: `left:${at(v)}%;--d:${500 + k * 220}ms` }, h("b", {}, f(v)), h("small", {}, t)))));
  }
  return { words, animate, morph, logo, icon, rangeBar, still, race, pairBars, dayStory, tape, countText, onSeen, isNarrow, tables, frac, funnelView, info, mcSim, mcStats, mcDecode, mcCanvas, h, $, $$, ok, num, pct, spct, usd, susd, x2, tone, count, lineChart, heatmap, section, card, kpi, table, badge, tabs, placePill, effects, FMT };
})();
