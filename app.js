(function () {
  "use strict";
  const L = window.LIB, { h, $, effects } = L, M = window.META;
  const X0 = window.EXTRA || null, UI = window.UI_TEXT || {};
  const st = { per: 2, mc: 0, priv: !!X0, level: "simple", rerender: () => render(true) };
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
  function render(keepScroll) {
    const y = keepScroll ? window.scrollY : 0, app = $("#app");
    app.innerHTML = "";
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
    const head = h("header", { class: "top glass" },
      h("div", { class: "brand" }, h("div", { class: "logo" }, h("span", {}, "N")),
        h("div", { class: "bt" }, h("h1", {}, M.title, UI.badge ? h("span", { class: "mode private" }, UI.badge) : null), h("p", {}, M.name + " · " + M.updated))),
      h("div", { class: "top-r" },
        h("div", { class: "lvl", role: "group", "aria-label": "Explanations" }, [["simple", "Simple"], ["expert", "Expert"]].map(([k, t]) =>
          h("button", { class: "lv" + (st.level === k ? " on" : ""), type: "button", title: k === "simple" ? "Plain-language explanations on every page" : "Technical view, no explanations",
            onclick: () => { st.level = k; try { localStorage.setItem("rep-level", k); } catch (e) { } render(true); } }, t))),
        h("button", { class: "btn icon", type: "button", title: light ? "Dark theme" : "Light theme", "aria-label": "Switch theme", onclick: () => {
          const l = document.documentElement.classList.toggle("light"); try { localStorage.setItem("rep-theme", l ? "light" : "dark"); } catch (e) {  } render(true); } }, light ? "☾" : "☀")));
    const D = window.DATASETS || {};
    const inst = HAS_Q ? h("div", { class: "dsbar" }, h("small", {}, "Data set"),
      L.tabs([D.nq || "Nasdaq-100 futures · 2010–2026", D.qqq || "QQQ ETF · 2000–2010"], st.inst === "qqq" ? 1 : 0, k => {
        const i = k ? "qqq" : "nq"; if (i === st.inst) return; useInst(i); try { localStorage.setItem("rep-inst", i); } catch (e) { } render(); }, "ds")) : null;
    const warn = st.inst === "qqq" && tab === "prop" ? h("div", { class: "dsnote glass" }, h("b", {}, "Futures data set"), h("p", {},
      "The prop-firm simulation always uses the Nasdaq-100 futures (2010 – 2026): a prop account trades futures, so the QQQ data set is not used here.")) :
      st.inst === "qqq" ? h("div", { class: "dsnote glass" }, h("b", {}, "Separate data set"), h("p", {}, D.qqqNote ||
      "You are looking at the Nasdaq-100 ETF (QQQ), 2000 – 2010: the same rules, unchanged, on years that were never used to build them. It is a different instrument and different years, so these numbers are kept apart from the futures results and never added to them. The futures (2010 – 2026) are what the algorithm trades.")) : null;
    const bar = h("nav", { class: "maintabs glass", role: "tablist" }, h("span", { class: "mpill" }),
      T.map(([id, label]) => h("button", { class: "mtab" + (id === tab ? " on" : ""), type: "button", role: "tab", onclick: () => {
        if (id === tab) return; tab = id; history.replaceState(null, "", "#" + id); render(); } }, label)));
    app.append(h("div", { class: "progress" }), head, h("div", { class: "wrap" }, bar,
      inst, h("main", { class: "page" }, warn, withPlain(cur[0], cur[2]()),
        h("footer", {}, h("p", {}, M.disclaimer), h("p", { class: "muted" }, UI.footer || window.STATS.site_footer || `© ${M.year} · ${M.title} · Confidential — for the intended recipient only.`)))));
    effects(); placeMain(); window.scrollTo(0, y);
  }
  function withPlain(id, secs) {
    const PL = st.inst === "qqq" && window.PLAIN_QQQ ? Object.assign({}, window.PLAIN, window.PLAIN_QQQ) : window.PLAIN;
    const txt = st.level === "simple" && PL ? PL[id] : null, first = Array.isArray(secs) ? secs[0] : secs;
    if (txt && first && first.querySelector) {
      const box = h("div", { class: "plain glass" }, h("b", {}, "In plain words"), h("p", {}, txt)), hd = first.querySelector(".sec-h");
      if (hd) hd.after(box);
      else return [box, ...(Array.isArray(secs) ? secs : [secs])];
    }
    return secs;
  }
  function placeMain() {
    const bar = $(".maintabs"); if (!bar) return;
    const on = $(".mtab.on", bar), pill = $(".mpill", bar); if (!on || !pill) return;
    pill.style.width = on.offsetWidth + "px"; pill.style.transform = `translateX(${on.offsetLeft}px)`;
    if (bar.scrollWidth > bar.clientWidth) on.scrollIntoView({ block: "nearest", inline: "center" });
  }
  window.addEventListener("scroll", () => { const p = $(".progress"); if (p) p.style.transform = `scaleX(${window.scrollY / Math.max(1, document.body.scrollHeight - innerHeight)})`; }, { passive: true });
  let narrow = L.isNarrow(), rt;
  window.addEventListener("resize", () => {
    placeMain(); document.querySelectorAll(".tabs").forEach(L.placePill); L.tables();
    clearTimeout(rt); rt = setTimeout(() => { if (L.isNarrow() !== narrow) { narrow = L.isNarrow(); render(true); } }, 200);   
  });
  window.addEventListener("hashchange", () => { const t = location.hash.slice(1); if (t && t !== tab) { tab = t; render(); } });
  render();
  window.addEventListener("load", () => setTimeout(() => window.scrollTo(0, 0), 0));   
})();
