/* The platform in use, for a small card: the same component, moved by a cursor. It runs only while it is on screen.
   CrivoPortal.tour(element, {lang, width}) */
CrivoPortal.tour = (host, {lang = "en", width = 1180} = {}) => {
  const stage = document.createElement("div"); stage.inert = true; stage.setAttribute("aria-hidden", "true"); stage.style.cssText = `position:absolute;left:0;top:0;width:${width}px;transform-origin:0 0`; host.append(stage);
  const p = CrivoPortal.mount(stage, {lang, tour: true}), {S, act, root, app} = p, wait = ms => new Promise(r => setTimeout(r, ms)), $ = q => root.querySelector(q);
  let scale = 1, cam = 0, spot = [width*.62, 260], live = false, turn = 0;
  const fit = () => { scale = host.clientWidth/width; stage.style.transform = `scale(${scale})`; stage.style.height = app.style.height = host.clientHeight/scale + "px"; }; new ResizeObserver(fit).observe(host); fit();
  const cur = document.createElement("div"); cur.className = "cur"; cur.innerHTML = '<svg viewBox="0 0 24 24" width="26"><path d="M4 2l15 11.5-6.8.9 3.9 7.3-2.9 1.500-3.800-7.400L4 20.500z" fill="#1c2430" stroke="#fff" stroke-width="1.600"/></svg>'; root.append(cur);
  const place = () => { cur.style.transform = `translate(${spot[0]}px,${spot[1]}px)`; };
  const steady = () => { const m = $(".roll"); m.style.transition = "none"; m.style.transform = `translateY(${-cam}px)`; m.offsetHeight; m.style.transition = ""; place(); };
  /* scrolls the page, if needed, until the element is comfortably in view */
  const see = async q => { const e = $(q), a = e.getBoundingClientRect(), b = app.getBoundingClientRect(), y = (a.top - b.top)/scale, H = b.height/scale; if (y > 110 && y < H - 70) return; cam = Math.max(0, cam + y - H*.5); $(".roll").style.transform = `translateY(${-cam}px)`; await wait(900); };
  const point = async (q, dx = .5, dy = .6) => { await see(q); const a = $(q).getBoundingClientRect(), b = app.getBoundingClientRect(); spot = [(a.left - b.left + a.width*dx)/scale, (a.top - b.top + a.height*dy)/scale]; place(); await wait(820); };
  const tap = async (q, f, keep = true) => { await point(q); cur.classList.add("tap"); await wait(120); cur.classList.remove("tap"); f(); if (!keep) cam = 0; steady(); };
  const WORD = "As estradas tem", find = () => S.read.live.find(m => m.passage === WORD);
  const reset = () => { Object.assign(S, p.K.fresh(), {lang}); S.page.student = "item"; S.tab.item = "essay"; S.seen.ana = true; cam = 0; p.render(); steady(); };
  async function once(alive){
    const step = async f => { if (!alive()) throw 0; await f(); if (!alive()) throw 0; };
    reset(); await step(() => wait(1400)); await step(() => tap('[data-k="read"]', () => act("read"), false)); await step(() => wait(1700));
    await step(() => tap(`[data-k="mk${S.read.live.indexOf(find())}"]`, () => { S.sel = find(); p.paper(true); })); await step(() => wait(1500)); await step(() => point(`.un mark[data-i="${S.read.live.indexOf(find())}"]`, .85));
    const at = S.text.indexOf(WORD) + WORD.length - 2; for (const v of ["", "ê"]){ p.edited(S.text.slice(0, at) + v + S.text.slice(at + (v ? 0 : 1))); await step(() => wait(300)); } await step(() => wait(1500));
    S.role = "teacher"; S.page.teacher = "activity"; cam = 0; p.render(); steady(); await step(() => wait(1900)); await step(() => tap('[data-k="rvana"]', () => act("review", "ana"), false)); await step(() => wait(1300));
    for (const [i, v] of [[0, 120], [1, 160], [2, 120], [3, 120], [4, 80]]) await step(() => tap(`[data-k="p${i}.${v}"]`, () => act("points", `${i}.${v}`))); await step(() => wait(900));
    await step(() => tap('[data-k="tbcomments"]', () => act("tab", "side.comments"), false)); await step(() => wait(900)); for (const i of [0, 1]) await step(() => tap(`[data-k="in${i}"]`, () => act("decide", i + ".in"))); await step(() => wait(500));
    await step(() => tap('[data-k="rel"]', () => act("release", "ana"))); await step(() => wait(1500)); await step(() => tap('[data-k="nvreports"]', () => act("page", "reports"), false)); await step(() => wait(3400));
  }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches){ setTimeout(() => { reset(); act("read"); S.sel = find(); p.render(); cur.hidden = true; }, 400); return; }
  new IntersectionObserver(async es => { const on = es.at(-1).isIntersecting; if (on === live) return; live = on; if (!on){ turn++; return; } const mine = ++turn; while (mine === turn){ try { await once(() => mine === turn); } catch (e){ if (e !== 0) throw e; } } }, {threshold: .3}).observe(host);
};
