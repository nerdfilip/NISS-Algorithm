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
  const SEC = window.SECTIONS(L, st);
  let tab = location.hash.slice(1) || "overview";
  const mode = X0 ? "private" : "public";
  function render(keepScroll) {
    const y = keepScroll ? window.scrollY : 0, app = $("#app");
    app.innerHTML = "";
    const priv = mode === "private";
    const X = priv && X0 ? X0(L, st) : null;
    const T = SEC.tabsFor(priv, X);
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
    const bar = h("nav", { class: "maintabs glass", role: "tablist" }, h("span", { class: "mpill" }),
      T.map(([id, label]) => h("button", { class: "mtab" + (id === tab ? " on" : ""), type: "button", role: "tab", onclick: () => {
        if (id === tab) return; tab = id; history.replaceState(null, "", "#" + id); render(); } }, label)));
    app.append(h("div", { class: "progress" }), head, h("div", { class: "wrap" }, bar,
      h("main", { class: "page" }, withPlain(cur[0], cur[2]()),
        h("footer", {}, h("p", {}, M.disclaimer), h("p", { class: "muted" }, UI.footer || window.STATS.site_footer || `© ${M.year} · ${M.title} · Confidential — for the intended recipient only.`)))));
    effects(); placeMain(); window.scrollTo(0, y);
  }
  function withPlain(id, secs) {
    const txt = st.level === "simple" && window.PLAIN ? window.PLAIN[id] : null, first = Array.isArray(secs) ? secs[0] : secs;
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
  window.addEventListener("resize", () => { placeMain(); document.querySelectorAll(".tabs").forEach(L.placePill); });
  window.addEventListener("hashchange", () => { const t = location.hash.slice(1); if (t && t !== tab) { tab = t; render(); } });
  render();
  window.addEventListener("load", () => setTimeout(() => window.scrollTo(0, 0), 0));   
})();
