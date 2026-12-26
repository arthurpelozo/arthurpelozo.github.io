/* Page behaviour: animated hero field, active section in the nav, active heading in case-page contents. */
{
  const A = new URL(".", document.currentScript.src).href;   // assets/, wherever the page sits
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

  /* --- hero: slow-drifting emission lines over a dot grid --- */
  const field = document.querySelector("canvas.field");
  if (field){
    const ctx = field.getContext("2d");
    const cols = ["--phys","--life","--econ","--sys","--lead"];
    let W = 0, H = 0, lines = [], raf = 0, visible = true;
    const seed = () => {
      lines = Array.from({length: Math.round(W/38)}, (_, i) => ({
        x: Math.random()*W, v: (Math.random() - .5)*.12, h: .25 + Math.random()*.75,
        c: cols[i % cols.length], ph: Math.random()*6.28, w: Math.random() < .2 ? 2 : 1
      }));
    };
    const size = () => { const b = field.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      W = b.width; H = b.height; field.width = W*d; field.height = H*d; ctx.setTransform(d,0,0,d,0,0); seed(); };
    const draw = t => {
      ctx.clearRect(0,0,W,H);
      for (const l of lines){
        if (!reduce){ l.x += l.v; if (l.x < -10) l.x = W + 10; if (l.x > W + 10) l.x = -10; }
        const pulse = .55 + .45*Math.sin(t/1600 + l.ph);
        const top = H*(1 - l.h*pulse*.9), col = css(l.c);
        const g = ctx.createLinearGradient(0, H, 0, top);
        g.addColorStop(0, col + "00"); g.addColorStop(.6, col + "40"); g.addColorStop(1, col + "C0");
        ctx.strokeStyle = g; ctx.lineWidth = l.w; ctx.beginPath(); ctx.moveTo(l.x, H); ctx.lineTo(l.x, top); ctx.stroke();
        ctx.fillStyle = col + "D0"; ctx.beginPath(); ctx.arc(l.x, top, l.w + 1.2, 0, 7); ctx.fill();
      }
      if (!reduce && visible) raf = requestAnimationFrame(draw);
    };
    size(); draw(0);
    new ResizeObserver(() => { size(); if (reduce) draw(0); }).observe(field);
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible && !reduce){ cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); } }).observe(field);
  }

  /* --- nav: mark the section in view --- */
  const links = [...document.querySelectorAll(".nav ul a[href^='#']")];
  if (links.length){
    const map = new Map(links.map(a => [a.getAttribute("href").slice(1), a]));
    const io = new IntersectionObserver(es => {
      es.forEach(e => { if (e.isIntersecting){ links.forEach(a => a.classList.remove("on")); map.get(e.target.id)?.classList.add("on"); } });
    }, {rootMargin: "-45% 0px -50% 0px"});
    map.forEach((a, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* --- case pages: contents follow the reader --- */
  const toc = [...document.querySelectorAll(".toc a")];
  if (toc.length){
    const map = new Map(toc.map(a => [a.getAttribute("href").slice(1), a]));
    const io = new IntersectionObserver(es => {
      es.forEach(e => { if (e.isIntersecting){ toc.forEach(a => a.classList.remove("on")); map.get(e.target.id)?.classList.add("on"); } });
    }, {rootMargin: "-20% 0px -70% 0px"});
    map.forEach((a, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

  /* --- reveal on scroll: section heads, cards, tiles, rows, figures --- */
  const groups = [[".shead", 0], [".grid > *", 1], [".tiles > *", 1], [".hl > li", 0], [".rows > li", 0], [".teach > *, .tcard", 0],
    [".ba > div", 1], [".pipe > div", 1], [".cols2 > div", 1], ["figure.real, .fig, .lab, .app", 0], [".edu-strip .wrap > div", 1], [".org-figs > div, .figs > div", 1], ["section[id] > h2", 0], [".traj", 0], [".metrics", 0], [".chap-h, .chap-txt, .netfig", 0], [".bento > *", 1], [".rgroups > div", 1], [".gsub", 0], [".facts > div", 1], [".situ > div, .sfigs > div", 1], [".evid > li", 1]];
  const seen = new Set();
  groups.forEach(([sel, stag]) => {
    const els = [...document.querySelectorAll(sel)].filter(e => !seen.has(e) && !e.closest(".hero"));
    if (sel === ".traj") els.forEach(t => [...t.children].forEach((li,k) => li.style.setProperty("--i", k)));
    els.forEach(e => { seen.add(e); e.classList.add("rv"); if (stag){ const sib = [...e.parentElement.children].indexOf(e); e.style.setProperty("--i", sib % 6); } });
  });
  if (reduce || !("IntersectionObserver" in window)) seen.forEach(e => e.classList.add("is-in"));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add("is-in"); io.unobserve(e.target); } }), {rootMargin: "0px 0px -8% 0px", threshold: .08});
    seen.forEach(e => io.observe(e));
  }

  /* --- numbers count up when they come into view --- */
  const counters = [...document.querySelectorAll("[data-count]")];
  const run = el => {
    const raw = el.dataset.count, m = raw.match(/^([+~]?)([\d,]+)(.*)$/); if (!m) return;
    const target = +m[2].replace(/,/g, ""), t0 = performance.now(), dur = 1400 + Math.min(800, target/4);
    const end = el.textContent, loc = document.documentElement.lang.startsWith("pt") ? "pt-BR" : "en-US";   // the Portuguese pages write 3.100, not 3,100
    const fmt = v => m[1] + Math.round(v).toLocaleString(loc) + m[3];
    const step = t => { const k = Math.min(1, (t - t0)/dur), e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(target*e); if (k < 1) requestAnimationFrame(step); else el.textContent = end; };
    requestAnimationFrame(step);
  };
  if (!reduce && counters.length){
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ run(e.target); io.unobserve(e.target); } }), {threshold: .6});
    counters.forEach(c => io.observe(c));
  }

  /* --- case pages: reading progress in the section colour --- */
  if (document.body.classList.contains("case") || document.querySelector(".toc")){
    const bar = document.createElement("div"); bar.className = "readbar"; document.body.appendChild(bar);
    const cc = getComputedStyle(document.querySelector(".toc")).getPropertyValue("--c").trim(); if (cc) bar.style.background = cc;
    const upd = () => { const h = document.documentElement, max = h.scrollHeight - h.clientHeight; bar.style.transform = `scaleX(${max > 0 ? h.scrollTop/max : 0})`; };
    addEventListener("scroll", upd, {passive: true}); upd();
  }

  /* --- lifecycle tracker fills on arrival --- */
  document.querySelectorAll(".track").forEach(t => { t.classList.add("rv"); if (reduce) t.classList.add("is-in"); else new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting){ t.classList.add("is-in"); o.disconnect(); } }), {threshold: .4}).observe(t); });

  requestAnimationFrame(() => document.documentElement.classList.add("ready"));

  /* --- the platforms of Crivo and Puente load only when someone gets near them --- */
  const chain = (base, files) => files.reduce((p, f) => p.then(() => new Promise((ok, no) => { const s = document.createElement("script"); s.src = `${base}${f}.js`; s.onload = ok; s.onerror = no; document.head.append(s); })), Promise.resolve());
  [["[data-portal]", A + "crivo/", ["rules", "engine", "data", "content", "portal", "student", "teacher"], e => CrivoPortal.mount(e, {lang: "en"})],
   ["[data-puente]", A + "puente/", ["data", "record", "cases", "platform", "public", "desk"], e => PuentePlatform.mount(e, {lang: "en"})]].forEach(([sel, base, files, mount]) => { const e = document.querySelector(sel); if (!e) return;
    const io = new IntersectionObserver(es => { if (!es.some(x => x.isIntersecting)) return; io.disconnect(); chain(base, files).then(() => mount(e)); }, {rootMargin: "500px 0px"}); io.observe(e); });
}
