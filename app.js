(function () {
  "use strict";
  const L = window.LIB, { h, $, effects } = L, M = window.META;
  const X0 = window.EXTRA || null, UI = window.UI_TEXT || {};
  const st = { per: 2, mc: 0, priv: !!X0, level: "simple", rerender: fresh => render(true, fresh === true) };
  try { const lv = localStorage.getItem("rep-level"); if (lv === "expert" || lv === "simple") st.level = lv; } catch (e) { }
  try { const t = localStorage.getItem("rep-theme"); if (t === "light") document.documentElement.classList.add("light"); } catch (e) {  }
  if (!window.STATS) {
    const tpl = /index_[a-z]+\.html$/i.test(location.pathname);
    document.getElementById("app").append(h("div", { class: "empty" }, h("h2", {}, tpl ? "This is the template, not the report" : "No statistics found"),
      h("p", {}, tpl ? "Build the report first (python -m niss update), then open it with Open report.bat."
        : "data_stats.js is missing or could not be read next to this page. Run report_build.py again; if this persists press F12 → Console and send the red error."),
      h("p", { class: "muted" }, "This page: " + decodeURIComponent(location.pathname))));
    return;
  }
  window.STATS_NQ = window.STATS;
  const HAS_Q = !!window.STATS_QQQ;
  try { const v = localStorage.getItem("rep-inst"); if (HAS_Q && v === "qqq") st.inst = "qqq"; } catch (e) { }
  st.inst = st.inst || "nq";
  let SEC, SEC_NQ;
  function useInst(i) {
    st.inst = i; st.per = i === "qqq" ? 0 : 2; st.mcSrc = null; st.range = null; st.pp = null; st.ppr = null;
    window.STATS = window.STATS_NQ; SEC_NQ = window.SECTIONS(L, st);          
    if (i === "qqq") { window.STATS = window.STATS_QQQ; SEC = window.SECTIONS(L, st); } else SEC = SEC_NQ;
  }
  useInst(HAS_Q ? st.inst : "nq");
  let tab = location.hash.slice(1) || "overview";
  const mode = X0 ? "private" : "public";
  const GROUP = { overview: "", story: "", statistics: "Results", returns: "Results", drawdowns: "Results", rolling: "Results", montecarlo: "What could come", prop: "What could come",
    validation: "Proof", track: "Proof", changes: "Proof", conclusions: "Sum up", disclosures: "Sum up" };
  function render(keepScroll, fresh) {
    const y = keepScroll ? window.scrollY : 0, app = $("#app"), before = keepScroll ? L.$$(".cnt").map(e => e.dataset.to) : [];
    app.innerHTML = ""; app.classList.toggle("swap", !!keepScroll && !fresh);          
    const priv = mode === "private";
    const X = priv && X0 && st.inst !== "qqq" ? X0(L, st) : null;
    const T = SEC.tabsFor(priv, X);
    if (st.inst === "qqq" && !T.some(t => t[0] === "prop")) {                 
      const NQS = window.STATS_NQ;
      T.splice(T.findIndex(t => t[0] === "validation"), 0, ["prop", "Prop firm", () => { const ws = window.STATS; window.STATS = NQS;
        try { return SEC_NQ.prop(); } finally { window.STATS = ws; } }]);
    }
    if (!T.some(t => t[0] === tab)) tab = T[0][0];
    const cur = T.find(t => t[0] === tab);
    const light = document.documentElement.classList.contains("light");
    document.title = M.title + (UI.titleSuffix || "");
    const D = window.DATASETS || {}, MB = L.isNarrow() && window.MOBILE || {};              
    const inst = () => HAS_Q ? h("div", { class: "dsbar" }, h("small", {}, "Data set"),
      L.tabs([D.nq || "Futures 2010–2026", D.qqq || "QQQ 2000–2010"], st.inst === "qqq" ? 1 : 0, k => {
        const i = k ? "qqq" : "nq"; if (i === st.inst) return; useInst(i); try { localStorage.setItem("rep-inst", i); } catch (e) { } render(); }, "ds")) : null;
    const warn = st.inst === "qqq" && tab === "prop" ? h("div", { class: "dsnote glass" }, h("b", {}, "Futures data set"), h("p", {}, MB.noteProp ||
      "The prop-firm simulation always uses the Nasdaq-100 futures (2010 – 2026): a prop account trades futures, so the QQQ data set is not used here.")) :
      st.inst === "qqq" ? h("div", { class: "dsnote glass" }, h("b", {}, "Separate data set"), h("p", {}, MB.noteQQQ || D.qqqNote ||
      "You are looking at the Nasdaq-100 ETF (QQQ), 2000 – 2010: the same rules, unchanged, on years that were never used to build them. It is a different instrument and different years, so these numbers are kept apart from the futures results and never added to them. The futures (2010 – 2026) are what the algorithm trades.")) : null;
    let grp = "";
    const nav = h("nav", { class: "maintabs", role: "tablist", "aria-label": "Pages" }, h("span", { class: "mpill" }), T.map(([id, label]) => {
      const g = id in GROUP ? GROUP[id] : "Internal", hd = g !== grp ? h("small", { class: "mgrp" }, g) : null; grp = g;
      return [hd, h("button", { class: "mtab" + (id === tab ? " on" : ""), type: "button", role: "tab", "aria-selected": String(id === tab), onclick: () => goTo(id) }, L.icon(id), label)];
    }));
    const rail = h("aside", { class: "rail" },
      h("div", { class: "brand" }, L.logo(), h("div", { class: "bt" }, h("h1", {}, M.short, UI.badge ? h("span", { class: "mode private" }, UI.badge) : null), h("p", {}, "Updated " + String(M.updated).replace(/^([A-Z][a-z]{2})[a-z]+/, "$1")))),
      h("button", { class: "btn menu", type: "button", "aria-expanded": "false", "aria-label": "Menu and settings, page " + cur[1], onclick: e => toggleMenu(!e.currentTarget.closest(".rail").classList.contains("open")) }, h("span", {}, cur[1]), L.icon("menu"), L.icon("tune")),
      nav, h("div", { class: "sets" }, inst(),
      h("div", { class: "ctrls" },
        h("div", { class: "lvl", role: "group", "aria-label": "Explanations" }, [["simple", "Simple"], ["expert", "Expert"]].map(([k, t]) =>
          h("button", { class: "lv" + (st.level === k ? " on" : ""), type: "button", "aria-pressed": String(st.level === k), title: k === "simple" ? "Plain-language explanations on every page" : "Technical view, no explanations",
            onclick: () => { st.level = k; try { localStorage.setItem("rep-level", k); } catch (e) { } render(true); } }, t))),
        h("button", { class: "btn icon", type: "button", title: light ? "Dark theme" : "Light theme", "aria-label": light ? "Dark theme" : "Light theme", onclick: () => {
          const l = document.documentElement.classList.toggle("light"); try { localStorage.setItem("rep-theme", l ? "light" : "dark"); } catch (e) {  } render(true); } }, L.icon(light ? "moon" : "sun")))));
    const next = T[T.indexOf(cur) + 1];
    app.append(h("div", { class: "progress" }), rail, h("div", { class: "wrap" }, h("main", { class: "page" }, warn, withPlain(cur[0], cur[2]()),
        next ? h("button", { class: "next", type: "button", onclick: () => goTo(next[0]) }, h("small", {}, "Next"), h("b", {}, next[1]), L.icon("next")) : null,
        h("footer", {}, h("p", {}, MB.disclaimer || M.disclaimer), h("p", { class: "muted" }, UI.footer || window.STATS.site_footer || `© ${M.year} · ${M.title} · Confidential — for the intended recipient only.`)))));
    const now = L.$$(".cnt"); if (now.length === before.length) now.forEach((e, i) => { e.dataset.from = before[i]; });
    effects(); placeMain(); window.scrollTo(0, y);
  }
  st.go = goTo;
  function goTo(id) {
    if (id === tab) return;
    tab = id; history.replaceState(null, "", "#" + id);
    if (document.startViewTransition && !L.still()) document.startViewTransition(() => render()); else render();
  }
  function withPlain(id, secs) {
    const Z = st.inst === "qqq", MB = L.isNarrow() && window.MOBILE || {}, PL = Object.assign({}, window.PLAIN, MB.plain, Z && window.PLAIN_QQQ, Z && MB.plainQQQ);
    const txt = st.level === "simple" && PL ? PL[id] : null, first = Array.isArray(secs) ? secs[0] : secs;
    if (txt && first && first.querySelector) {
      const box = h("div", { class: "plain glass" }, h("p", {}, txt)), hd = first.querySelector(".sec-h");
      const ld = hd && hd.querySelector(".lead"); if (ld) ld.remove();          
      if (hd) hd.after(box);
      else return [first, box, ...[].concat(secs).slice(1)];                               
    }
    return secs;
  }
  function placeMain() {
    const bar = $(".maintabs"); if (!bar) return;
    const on = $(".mtab.on", bar), pill = $(".mpill", bar); if (!on || !pill) return;
    pill.style.width = on.offsetWidth + "px"; pill.style.height = on.offsetHeight + "px"; pill.style.transform = `translate(${on.offsetLeft}px, ${on.offsetTop}px)`;
    if (bar.scrollWidth > bar.clientWidth) bar.scrollLeft = on.offsetLeft - (bar.clientWidth - on.offsetWidth) / 2;
  }
  function toggleMenu(on) {
    const r = $(".rail"); if (!r || r.classList.contains("open") === on) return;
    r.classList.toggle("open", on); $(".menu", r).setAttribute("aria-expanded", String(on)); placeMain(); r.querySelectorAll(".tabs").forEach(L.placePill);
  }
  document.addEventListener("click", e => { if (!e.target.closest(".rail")) toggleMenu(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") toggleMenu(false); });
  window.addEventListener("scroll", () => { const p = $(".progress"); if (p) p.style.transform = `scaleX(${window.scrollY / Math.max(1, document.body.scrollHeight - innerHeight)})`; }, { passive: true });
  let narrow = L.isNarrow(), rt;
  window.addEventListener("resize", () => {
    placeMain(); document.querySelectorAll(".tabs").forEach(L.placePill); L.tables();
    clearTimeout(rt); rt = setTimeout(() => { if (L.isNarrow() !== narrow) { narrow = L.isNarrow(); render(true); } }, 200);   
  });
  document.fonts.ready.then(() => { placeMain(); document.querySelectorAll(".tabs").forEach(L.placePill); });      
  window.addEventListener("hashchange", () => { const t = location.hash.slice(1); if (t) goTo(t); });
  try { if (tab === "overview" && !L.still() && !sessionStorage.getItem("rep-intro")) {
    sessionStorage.setItem("rep-intro", "1"); const el = h("div", { class: "intro", "aria-hidden": "true" }, L.logo()); document.body.append(el); setTimeout(() => el.remove(), 2100);
  } } catch (e) { }
  render();
  window.addEventListener("load", () => setTimeout(() => window.scrollTo(0, 0), 0));   
})();
