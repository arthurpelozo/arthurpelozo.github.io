/* Results: the 3,100 students as an audience, seen from the stage, one seat each. In front, the two courses (2 blocks of 150);
   behind them the olympiad programme (5 blocks of 200); in the balcony the management model, 50 organizations of 36 people. */
(() => {
  const cv = document.querySelector("canvas.hall"); if (!cv) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, TAU = Math.PI*2, top = document.createElement("canvas"); top.className = "hall"; top.setAttribute("aria-hidden", "true"); cv.after(top);
  let s = 20261223; const rnd = () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; };
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v)*k)), rgb = (c, o = 1) => `rgba(${c.join(",")},${o})`;
  const SKIN = [[255,220,184],[244,196,156],[222,166,124],[190,130,96],[150,98,74],[118,76,60]], CLOTH = [[74,62,92],[58,66,104],[92,64,84],[66,60,78],[104,82,86],[48,58,86]], ROSE = [226,178,232], LILAC = [160,152,250], NIGHT = [10,14,32];
  /* rows on arcs around a point behind the stage: distance, rise, blocks across, seats in a block, half-angle */
  const TIERS = [
    {g:0, rows:10, blocks:2, seats:15, d0:9.4, dd:1.02, h0:.05, dh:.37, span:.6, gap:.055, bands:0},
    {g:1, rows:20, blocks:5, seats:10, d0:21.5, dd:.98, h0:6.1, dh:.66, span:.62, gap:.03, bands:0},
    {g:2, rows:20, blocks:10, seats:9, d0:44, dd:1.02, h0:21.6, dh:1.02, span:.63, gap:.022, bands:4}];
  const people = [];
  for (const T of TIERS) for (let i = 0; i < T.rows; i++){ const band = T.bands ? Math.floor(i/T.bands) : 0, d = T.d0 + i*T.dd + band*.9, y = T.h0 + i*T.dh + band*1.05, seat = (2*T.span - (T.blocks - 1)*T.gap)/(T.blocks*T.seats);
    for (let b = 0; b < T.blocks; b++) for (let k = 0; k < T.seats; k++){ const a = -T.span + b*(T.seats*seat + T.gap) + (k + .5 + (i % 2 ? .22 : -.22) + (rnd() - .5)*.26)*seat;
      people.push({g:T.g, x:d*Math.sin(a), z:d*Math.cos(a) - 2, y:y + (rnd() - .5)*.13, k:.92 + .2*rnd(), l:.62 + .38*rnd(), hair:rnd(), o:rnd(), skin:SKIN[Math.floor(Math.pow(rnd(), 1.15)*SKIN.length)], cloth:CLOTH[Math.floor(rnd()*CLOTH.length)], d}); } }
  people.sort((p, q) => q.d - p.d || p.o - q.o);
  people.forEach(p => { const k = Math.min(1, (p.d - 9)/58); p.c = mix(k < .4 ? mix(p.skin, ROSE, Math.max(0, k - .1)/.3*.62) : mix(mix(p.skin, ROSE, .62), LILAC, (k - .4)/.6*.9), NIGHT, .72*(1 - p.l)); p.dark = mix(mix(p.cloth, [70,64,120], k*.6), NIGHT, .2 + .45*(1 - p.l) + .2*k); p.cap = mix([30,22,30], [88,58,48], p.hair*p.hair*.9); });
  const by = [0,1,2].map(g => people.filter(p => p.g === g));
  const c = cv.getContext("2d"), f = top.getContext("2d"); let W, H, X, Y, F, D, layers = [], now0 = 0, seen = false, raf = 0, on = -1, last = 0; const dim = [1,1,1], want = [1,1,1];
  const person = (q, p) => { const r = p.r, u = p.u, v = p.v;
    if (r < 2.1){ q.fillStyle = rgb(p.dark); q.fillRect(u - r*1.5, v + r*.7, r*3, r*1.7); q.fillStyle = rgb(p.c); q.beginPath(); q.arc(u, v, r, 0, TAU); q.fill(); return; }
    q.fillStyle = rgb(p.dark); q.beginPath(); q.moveTo(u - 2.15*r, v + 4.2*r); q.bezierCurveTo(u - 2.15*r, v + 1.7*r, u - 1.2*r, v + 1.35*r, u - .45*r, v + 1.15*r); q.lineTo(u + .45*r, v + 1.15*r); q.bezierCurveTo(u + 1.2*r, v + 1.35*r, u + 2.15*r, v + 1.7*r, u + 2.15*r, v + 4.2*r); q.fill();
    behind(q, p); q.fillStyle = rgb(mix(p.c, NIGHT, .3)); q.fillRect(u - .36*r, v + .6*r, .72*r, .75*r);
    q.fillStyle = rgb(p.c); q.beginPath(); q.ellipse(u, v, r*.86, r*1.05, 0, 0, TAU); q.fill();
    q.fillStyle = rgb(p.cap); q.beginPath(); q.ellipse(u, v - r*.16, r*.95, r*1.02, 0, Math.PI*.98, Math.PI*2.02); q.quadraticCurveTo(u + r*(p.o - .5), v - r*(.35 + .4*p.o), u - r*.93, v - r*.1); q.fill(); };
  /* hair that is seen around the head goes behind it */
  const behind = (q, p) => { const r = p.r, u = p.u, v = p.v; if (r < 2.1 || p.hair < .42) return; q.fillStyle = rgb(p.cap);
    if (p.hair < .72){ q.beginPath(); q.ellipse(u, v + r*.55, r*1.12, r*1.75, 0, 0, TAU); q.fill(); } else if (p.hair < .88){ q.beginPath(); q.arc(u, v - r*.3, r*1.36, 0, TAU); q.fill(); } else { q.beginPath(); q.arc(u, v - r*1.3, r*.5, 0, TAU); q.fill(); } };
  const size = () => { const b = cv.getBoundingClientRect(), g = getComputedStyle(cv), n = k => parseFloat(g.getPropertyValue(k)); D = Math.min(2, devicePixelRatio || 1); W = b.width; H = b.height; X = W*n("--hx"); Y = n("--hy"); F = n("--hf");
    for (const e of [cv, top]){ e.width = W*D; e.height = H*D; e.getContext("2d").setTransform(D,0,0,D,0,0); }
    for (const p of people){ p.u = X + F*p.x/p.z; p.v = Y - F*(p.y - 1.55)/p.z; p.r = Math.max(.75, F*.135*p.k/p.z); p.in = p.u > -20 && p.u < W + 20 && p.v < H + 20; }
    layers = by.map(l => { const e = document.createElement("canvas"); e.width = W*D; e.height = H*D; const q = e.getContext("2d"); q.setTransform(D,0,0,D,0,0); for (const p of l) if (p.in) person(q, p); return e; }); };
  const flat = () => { c.clearRect(0, 0, W, H); [2,1,0].forEach(g => { c.globalAlpha = dim[g]; c.drawImage(layers[g], 0, 0, W, H); }); c.globalAlpha = 1; };
  /* someone always has a question: hands go up and come down */
  let hands = [], filled = 0; const START = 2600;
  const raise = t => { const g = on >= 0 ? on : rnd() < .34 ? 0 : rnd() < .6 ? 1 : 2, p = by[g][Math.floor(rnd()*by[g].length)]; if (p.in && !hands.some(h => h.p === p)) hands.push({p, t, d:2200 + 2600*rnd(), side:rnd() < .5 ? -1 : 1}); };
  const hand = (h, t) => { const p = h.p, e = (t - h.t)/h.d, k = Math.min(1, Math.min(e, 1 - e)/.16), q = k*k*(3 - 2*k), r = p.r, sway = Math.sin(t/420 + p.o*9)*r*.18*q, x0 = p.u + h.side*1.62*r, y0 = p.v + 2.1*r, x1 = p.u + h.side*1.5*r + sway, y1 = y0 - q*4.7*r, xm = p.u + h.side*2.05*r + sway*.4, ym = y0 - q*2.3*r;
    const lit = mix(p.c, [255,238,218], .3); f.globalAlpha = dim[p.g];
    if (r >= 2.1){ f.lineCap = f.lineJoin = "round"; f.strokeStyle = rgb(p.dark); f.lineWidth = r*.92; f.beginPath(); f.moveTo(x0, y0); f.lineTo(xm, ym); f.stroke(); f.strokeStyle = rgb(p.c); f.lineWidth = r*.52; f.beginPath(); f.moveTo(xm, ym); f.lineTo(x1, y1); f.stroke();
      f.fillStyle = rgb(lit); f.beginPath(); f.ellipse(x1, y1 - r*.25, r*.36, r*.46, 0, 0, TAU); f.fill(); if (r > 3.6){ f.strokeStyle = rgb(lit); f.lineWidth = r*.17; f.beginPath(); for (let i = -1.5; i <= 1.5; i++){ f.moveTo(x1 + i*r*.17, y1 - r*.45); f.lineTo(x1 + i*r*.25, y1 - r*(1.12 - Math.abs(i)*.1)); } f.moveTo(x1 - h.side*r*.25, y1 - r*.1); f.lineTo(x1 - h.side*r*.62, y1 - r*.5); f.stroke(); } }
    else { f.fillStyle = rgb(lit); f.beginPath(); f.arc(x1, y1, Math.max(1, r*.7), 0, TAU); f.fill(); }
    const R = r >= 2.1 ? r*2.6 : 7, g = f.createRadialGradient(x1, y1, 0, x1, y1, R); g.addColorStop(0, `rgba(255,226,190,${(r >= 2.1 ? .2 : .42)*q})`); g.addColorStop(1, "rgba(255,226,190,0)"); f.fillStyle = g; f.fillRect(x1 - R, y1 - R, 2*R, 2*R); f.globalAlpha = 1; };
  const draw = t => { raf = 0; if (!seen) return; raf = requestAnimationFrame(draw); if (t - last < (t - now0 < START + 200 || on >= 0 ? 24 : 42)) return; last = t;
    if (filled < people.length){ const to = Math.min(people.length, Math.ceil(people.length*Math.pow(Math.min(1, (t - now0)/START), .8))); for (; filled < to; filled++) if (people[filled].in) person(c, people[filled]); if (filled === people.length) flat(); return; }
    let moved = false; for (let g = 0; g < 3; g++) if (Math.abs(want[g] - dim[g]) > .004){ dim[g] += (want[g] - dim[g])*.16; moved = true; } if (moved) flat();
    const n = (on >= 0 ? [34, 60, 90][on] : 26)*Math.min(1, W/1100 + .25); if (hands.length < n && rnd() < (on >= 0 ? .95 : .4)) raise(t); if (on >= 0 && hands.length < n) raise(t);
    hands = hands.filter(h => t - h.t < h.d); f.clearRect(0, 0, W, H); for (const h of hands) hand(h, t); };
  const still = () => { flat(); f.clearRect(0, 0, W, H); };
  const go = () => { if (reduce){ still(); return; } if (!raf) raf = requestAnimationFrame(draw); };
  size(); if (reduce) still();
  let first = true; new ResizeObserver(() => { if (first){ first = false; return; } size(); if (reduce || filled === people.length) flat(); else filled = 0; hands = []; }).observe(cv);
  new IntersectionObserver(es => { seen = es.at(-1).isIntersecting; if (seen && !now0) now0 = performance.now(); if (seen) go(); }, {threshold: .12}).observe(cv);
  document.querySelectorAll("[data-g]").forEach(el => { const to = v => () => { on = v; want.forEach((_, g) => { want[g] = v < 0 || v === g ? 1 : .16; }); if (reduce){ dim.splice(0, 3, ...want); still(); } }; el.addEventListener("pointerenter", to(+el.dataset.g)); el.addEventListener("pointerleave", to(-1)); el.addEventListener("focus", to(+el.dataset.g)); el.addEventListener("blur", to(-1)); });
})();
