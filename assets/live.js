/* The two projects whose interface is the project: the card shows it working. The full interface is on the project's page. */
(() => {
  const A = new URL(".", document.currentScript.src).href;   // assets/, wherever the page sits
  const host = [...document.querySelectorAll(".live")]; if (!host.length) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, wait = ms => new Promise(r => setTimeout(r, ms));
  const load = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
  const RUN = {grace: async u => { await u.wait(4600); await u.point(".ehr-ins li:nth-child(1)", .6); await u.wait(1900); await u.click('.ehr-ins li:nth-child(1) .cite:last-child'); await u.wait(2400); await u.click('#gt [data-t="1"]'); await u.wait(2300); await u.click('.ehr-ask [data-i="1"]'); await u.wait(2200); await u.click('.ehr-ask [data-i="2"]'); await u.wait(3000); await u.click('#gt [data-t="2"]'); await u.wait(3200); }};
  const CURSOR = '<svg viewBox="0 0 24 24" width="30"><path d="M4 2l15 11.500-6.800.900 3.900 7.300-2.900 1.500-3.800-7.400L4 20.500z" fill="#111827" stroke="#fff" stroke-width="1.600"/></svg>';
  function dash(el, id){
    const W = 900, stage = document.createElement("div"); stage.className = "lv-stage"; stage.innerHTML = `<div class="app" data-dash="${id}"></div><div class="bcur" aria-hidden="true">${CURSOR}</div>`; el.append(stage);
    const app = stage.firstElementChild, cur = stage.lastElementChild; let z = 1, turn = 0; Dash.mount(app);
    const fit = () => { z = el.clientWidth/W; stage.style.width = W + "px"; stage.style.height = el.clientHeight/z + "px"; stage.style.transform = `scale(${z})`; }; fit(); new ResizeObserver(fit).observe(el);
    const q = s => app.querySelector(s);
    async function perform(){ const me = ++turn, ok = () => { if (me !== turn) throw 0; }; let last = null;
      const u = {wait: async ms => { ok(); await wait(ms); ok(); }, point: async (s, dx = .5, dy = .6) => { ok(); const e = q(s); if (!e) throw 0; const v = stage.getBoundingClientRect(), r = e.getBoundingClientRect(); cur.style.transform = `translate(${(r.left - v.left + r.width*dx)/z}px,${(r.top - v.top + r.height*dy)/z}px)`; await u.wait(820); },
        click: async s => { await u.point(s); cur.classList.add("tap"); await u.wait(130); cur.classList.remove("tap"); const e = q(s); if (!e) throw 0; e.dispatchEvent(new MouseEvent("click", {bubbles: true})); await u.wait(80); }};
      cur.hidden = false; try { while (true){ app.restart?.(); await RUN[id](u); await u.wait(1200); } } catch (e){ if (e !== 0) throw e; } }
    cur.hidden = true; return v => { if (v) perform(); else { turn++; cur.hidden = true; } };
  }
  host.forEach(el => { let play = null, seen = false; el.inert = true;
    const start = async () => { if (el.dataset.demo === "crivo"){ for (const f of ["rules", "engine", "data", "content", "portal", "student", "teacher", "tour"]) await load(`${A}crivo/${f}.js`); const d = document.createElement("div"); d.className = "lv-tour"; el.append(d); CrivoPortal.tour(d, {width: el.clientWidth < 560 ? 720 : 1180, lang: "en"}); }
      else { if (!globalThis.Dash) await load(A + "dashboards.js"); play = dash(el, el.dataset.demo); if (seen && !reduce) play(true); } };
    new IntersectionObserver((es, o) => { if (!es[0].isIntersecting) return; o.disconnect(); start(); }, {rootMargin: "700px 0px"}).observe(el);
    new IntersectionObserver(es => { const v = es.at(-1).isIntersecting; if (v === seen) return; seen = v; if (!reduce) play?.(v); }, {threshold: .25}).observe(el);
  });
})();
