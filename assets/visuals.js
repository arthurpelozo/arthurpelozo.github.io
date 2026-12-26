/* Small drawings for the teaching and leadership cards. They illustrate the work; they carry no data. */
(function(){
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function rng(seed){ return function(){ seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const alpha = (hex, a) => { if (!hex.startsWith("#")) return hex; const n = parseInt(hex.slice(1),16);
    return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`; };

  const K = c => getComputedStyle(c.canvas).getPropertyValue("--c").trim() || css("--brand");
  const V = {};

  /* PAMO: orbits */
  V.orbit = (c, w, h, t) => {
    const col = K(c), m = cv(c, "--line2"), cx = w*.5, cy = h*.5, tt = reduce ? 1 : t;
    c.fillStyle = cv(c, "--econ"); c.beginPath(); c.arc(cx, cy, Math.min(w,h)*.06, 0, 7); c.fill();
    [.16,.27,.38].forEach((rr,i) => { const R = Math.min(w,h)*rr*1.15;
      c.strokeStyle = m; c.beginPath(); c.ellipse(cx, cy, R*1.5, R, 0, 0, 7); c.stroke();
      for (let k = 0; k < 4 + i*3; k++){ const a = tt*(.5 - i*.12) + k*(6.283/(4 + i*3));
        c.fillStyle = [cv(c, "--phys"), cv(c, "--life"), cv(c, "--teach")][i]; c.beginPath(); c.arc(cx + Math.cos(a)*R*1.5, cy + Math.sin(a)*R, 3.2, 0, 7); c.fill(); } });
  };

  /* ===================== v6 visuals ===================== */
  const cv = (c, n) => getComputedStyle(c.canvas).getPropertyValue(n).trim() || css(n);
  const F = (w, k=.024, mn=10, mx=13.5) => `${Math.min(mx, Math.max(mn, w*k))}px "IBM Plex Sans"`;
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x+r,y); c.arcTo(x+w,y,x+w,y+h,r); c.arcTo(x+w,y+h,x,y+h,r); c.arcTo(x,y+h,x,y,r); c.arcTo(x,y,x+w,y,r); c.closePath(); };
  const ease = k => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 3);

  /* ---------- organizational development: small pictures for each programme ---------- */
  V.o_hrm = (c, w, h, t) => {
    const col = K(c), m = cv(c, "--muted"), ink = cv(c, "--ink"), labs = ["Purpose","Values","Culture","Decisions","Talent","Structure","Learning","Ecosystem","Platform"], grp = ["Who we are","How we operate","How we grow"];
    const L = w*.1, T = h*.16, cw = (w*.8)/3, ch = (h*.72)/3, hi = reduce ? 4 : Math.floor(t*1.2) % 9;
    for (let i = 0; i < 9; i++){ const cx = i % 3, cy = Math.floor(i/3), x = L + cx*cw + 4, y = T + cy*ch + 4, on = i === hi, same = Math.floor(i/3) === Math.floor(hi/3);
      rr(c, x, y, cw - 8, ch - 8, 8); c.fillStyle = on ? col : alpha(col, same ? .16 : .07); c.fill();
      c.fillStyle = on ? "#fff" : (same ? ink : m); c.font = F(w, .036, 11, 15); c.textAlign = "center"; c.fillText(labs[i], x + (cw - 8)/2, y + (ch - 8)/2 + 4); }
    c.fillStyle = col; c.font = F(w, .03, 11, 14); c.textAlign = "left"; c.fillText(grp[Math.floor(hi/3)], L + 4, h*.1);
  };
  V.o_journey = (c, w, h, t) => {
    const col = K(c), m = cv(c, "--muted"), ink = cv(c, "--ink"), st = ["Map","Plan","Train","Apply","Expose","Review"], L = w*.1, R = w*.9;
    const pts = st.map((s,i) => [L + (R - L)*i/5, h*.55 + (i % 2 ? -1 : 1)*h*.14]), k = reduce ? 1 : (t*.35) % 1.25;
    c.strokeStyle = alpha(col, .25); c.lineWidth = 2; c.beginPath(); pts.forEach(([x,y],i) => i ? c.lineTo(x,y) : c.moveTo(x,y)); c.stroke();
    const pos = Math.min(5, k*5/1), seg = Math.floor(pos), f = pos - seg;
    c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); pts.slice(0, seg + 1).forEach(([x,y],i) => i ? c.lineTo(x,y) : c.moveTo(x,y));
    if (seg < 5){ c.lineTo(pts[seg][0] + (pts[seg+1][0] - pts[seg][0])*f, pts[seg][1] + (pts[seg+1][1] - pts[seg][1])*f); } c.stroke();
    pts.forEach(([x,y],i) => { const on = i <= pos; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fillStyle = on ? col : cv(c, "--viz"); c.fill(); c.strokeStyle = col; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = on ? ink : m; c.font = F(w, .034, 10); c.textAlign = "center"; c.fillText(st[i], x, y + (i % 2 ? -14 : 22)); });
  };
  V.o_okr = (c, w, h, t) => {
    const col = K(c), m = cv(c, "--muted"), ink = cv(c, "--ink"), rows = [["Revenue signed", .62], ["Client NPS", .78], ["Sales cycle", .44], ["Curriculum done", .82]];
    const L = w*.08, R = w*.92, k = reduce ? 1 : ease((t % 6)/2.2);
    rows.forEach(([lab, v], i) => { const y = h*.18 + i*h*.19; c.fillStyle = m; c.font = F(w, .033, 10); c.textAlign = "left"; c.fillText(lab, L, y);
      rr(c, L, y + 7, R - L, 7, 3.5); c.fillStyle = alpha(col, .12); c.fill(); rr(c, L, y + 7, (R - L)*v*k, 7, 3.5); c.fillStyle = v >= .7 ? col : alpha(col, .6); c.fill();
      c.fillStyle = ink; c.textAlign = "right"; c.fillText((v*k).toFixed(2), R, y); });
  };
  V.o_cluster = (c, w, h, t) => {
    const col = K(c), m = cv(c, "--muted"), ink = cv(c, "--ink"), ax = ["Projects","Sales","Management","Team"], ext = 5, intl = [2.4, 2.1, 2.6, 1.7];
    const L = w*.08, R = w*.62, B = h*.84, T = h*.16, k = reduce ? 1 : ease((t % 6)/2.4), bw = (R - L)/4;
    for (let lv = 1; lv <= 5; lv++){ const y = B - (lv/5)*(B - T); c.strokeStyle = alpha(m, .15); c.beginPath(); c.moveTo(L, y); c.lineTo(w*.92, y); c.stroke(); }
    intl.forEach((v,i) => { const hh = (v/5)*(B - T)*k; rr(c, L + i*bw + 6, B - hh, bw - 12, hh, 4); c.fillStyle = alpha(col, .75); c.fill();
      c.fillStyle = m; c.font = F(w, .028, 10); c.textAlign = "center"; c.fillText(ax[i], L + i*bw + bw/2, B + 14); });
    const ex = w*.78, eh = (ext/5)*(B - T)*k; rr(c, ex - 18, B - eh, 36, eh, 4); c.fillStyle = alpha(m, .25); c.fill();
    c.fillStyle = m; c.fillText("results", ex, B + 14);
    c.fillStyle = ink; c.font = F(w, .036, 11); c.textAlign = "left"; c.fillText(`cluster 5 outside, ${(2.2*k).toFixed(1)} inside`, L, h*.1);
  };
  V.o_cmi = (c, w, h, t) => {
    const col = K(c), m = cv(c, "--muted"), ink = cv(c, "--ink"), L = w*.12, R = w*.9, T = h*.14, B = h*.82, mx = (L + R)/2, my = (T + B)/2;
    c.strokeStyle = alpha(m, .35); c.strokeRect(L, T, R - L, B - T); c.beginPath(); c.moveTo(mx, T); c.lineTo(mx, B); c.moveTo(L, my); c.lineTo(R, my); c.stroke();
    const q = ["Foundational","Reach first","Quality first","Mature"]; c.fillStyle = m; c.font = F(w, .026, 10); c.textAlign = "left";
    [[L, B], [L, T], [mx, B], [mx, T]].forEach(([x,y],i) => c.fillText(q[i], x + 6, i % 2 ? y + 14 : y - 6));
    const r = rng(8); for (let i = 0; i < 30; i++){ const x0 = .1 + .5*r(), y0 = .1 + .5*r(), dx = .25*r(), dy = .25*r(), k = reduce ? .5 : (Math.sin(t*.5 + i) + 1)/2;
      const x = L + (x0 + dx*k)*(R - L), y = B - (y0 + dy*k)*(B - T); c.fillStyle = alpha(col, i % 4 ? .5 : 1); c.beginPath(); c.arc(x, y, i % 4 ? 3.5 : 5, 0, 7); c.fill(); }
    if (w < 340) return;
    c.fillStyle = m; c.textAlign = "center"; c.fillText("governance and capital →", mx, h*.95); c.save(); c.translate(w*.06, my); c.rotate(-Math.PI/2); c.fillText("reach and impact →", 0, 0); c.restore();
  };
  V.o_gcmp = (c, w, h, t) => {
    const col = K(c), m = cv(c, "--muted"), L = w*.1, R = w*.9, n = 6, k = reduce ? 4 : (t*.6) % 7;
    for (let i = 0; i < n; i++){ const x1 = L + (R - L)*i/(n - 1), x2 = L + (R - L)*((i*3 + 2) % n)/(n - 1), yb = h*.72;
      const a = i < k ? 1 : .15; c.strokeStyle = alpha(col, .7*a); c.lineWidth = 1.8; c.beginPath(); c.moveTo(x1, yb); c.quadraticCurveTo((x1 + x2)/2, yb - h*.5 - Math.abs(x1 - x2)*.1, x2, yb); c.stroke(); }
    for (let i = 0; i < n; i++){ const x = L + (R - L)*i/(n - 1); c.fillStyle = col; c.beginPath(); c.arc(x, h*.72, 5, 0, 7); c.fill(); }
    c.fillStyle = m; c.font = F(w, .032, 10); c.textAlign = "center";
    for (let mo = 0; mo < 6; mo++){ const x = L + (R - L)*mo/5; c.fillStyle = mo < Math.min(6, k) ? col : alpha(m, .3); c.fillRect(x - 6, h*.88, 12, 4); }
    c.fillStyle = m; c.fillText("six monthly sessions per pair", w/2, h*.1);
  };
  V.o_bpl = (c, w, h, t) => {
    const col = K(c), m = cv(c, "--muted"), ink = cv(c, "--ink"), n = 7, k = reduce ? 3 : (t*.7) % 9;
    for (let i = 0; i < n; i++){ const y = h*.2 + i*h*.085, pass = [1,0,1,1,0,1,0][i], go = k > i, x = w*.1 + (go && pass ? (Math.min(1, k - i))*w*.42 : 0);
      rr(c, x, y, w*.36, h*.07, 4); c.fillStyle = go ? (pass ? col : alpha(m, .2)) : alpha(m, .35); c.globalAlpha = go && !pass ? .5 : 1; c.fill(); c.globalAlpha = 1; }
    c.strokeStyle = alpha(m, .4); c.setLineDash([3,3]); c.beginPath(); c.moveTo(w*.5, h*.16); c.lineTo(w*.5, h*.84); c.stroke(); c.setLineDash([]);
    c.fillStyle = m; c.font = F(w, .03, 10); c.textAlign = "left"; c.fillText("submitted", w*.1, h*.12); c.fillText("five criteria", w*.42, h*.95); c.fillText("published", w*.56, h*.12);
  };
  V.o_jedi = (c, w, h, t) => {
    const col = K(c), m = cv(c, "--muted"), ink = cv(c, "--ink"), cx = w/2, cy = h*.72, R = Math.min(w*.36, h*.56), v = reduce ? .62 : .35 + .5*(.5 + .5*Math.sin(t*.7));
    c.lineWidth = 10; c.lineCap = "round"; c.strokeStyle = alpha(col, .15); c.beginPath(); c.arc(cx, cy, R, Math.PI, 2*Math.PI); c.stroke();
    c.strokeStyle = col; c.beginPath(); c.arc(cx, cy, R, Math.PI, Math.PI*(1 + v)); c.stroke(); c.lineCap = "butt";
    for (let i = 1; i < 5; i++){ const a = Math.PI*(1 + i/5); c.fillStyle = cv(c, "--viz"); c.beginPath(); c.arc(cx + R*Math.cos(a), cy + R*Math.sin(a), 2.5, 0, 7); c.fill(); }
    c.fillStyle = ink; c.font = F(w, .06, 14, 20); c.textAlign = "center"; c.fillText(`stage ${1 + Math.floor(v*5)}`, cx, cy - 6);
    c.fillStyle = m; c.font = F(w, .03, 10); c.fillText("capability, not compliance", cx, cy + 18);
  };
  V.o_100 = (c, w, h, t) => {
    const col = K(c), m = cv(c, "--muted"), cols = 20, rows = 5, L = w*.08, R = w*.92, T = h*.22, B = h*.82, cw = (R - L)/cols, chh = (B - T)/rows, k = reduce ? 30 : Math.min(30, (t*12) % 45);
    for (let i = 0; i < 100; i++){ const x = L + (i % cols)*cw + cw/2, y = T + Math.floor(i/cols)*chh + chh/2, lat = i < 30, on = lat && i < k;
      c.fillStyle = on ? col : alpha(m, lat ? .3 : .18); c.beginPath(); c.arc(x, y, Math.min(cw, chh)*(on ? .32 : .22), 0, 7); c.fill(); }
    c.fillStyle = m; c.font = F(w, .03, 10); c.textAlign = "left"; c.fillText(`${Math.floor(k)} of the world's top 100 in Latin America`, L, h*.12);
  };
  V.o_net = (c, w, h, t) => {
    const col = K(c), m = cv(c, "--muted"), r = rng(42), N = 90, pts = [];
    for (let i = 0; i < N; i++){ const a = r()*Math.PI*2, d = Math.pow(r(), .6); pts.push([w/2 + Math.cos(a)*d*w*.44, h/2 + Math.sin(a)*d*h*.42, 1 + r()*3]); }
    c.strokeStyle = alpha(col, .1); c.lineWidth = .7;
    for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++){ const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]); if (d < w*.09){ c.beginPath(); c.moveTo(pts[i][0], pts[i][1]); c.lineTo(pts[j][0], pts[j][1]); c.stroke(); } }
    pts.forEach(([x,y,s],i) => { const p = reduce ? .5 : (Math.sin(t*1.3 + i*1.7) + 1)/2; c.fillStyle = alpha(col, .35 + .6*p*(i % 7 === 0 ? 1 : .4)); c.beginPath(); c.arc(x, y, s*(i % 7 === 0 ? 1 + .4*p : .8), 0, 7); c.fill(); });
  };
  V.o_event = (c, w, h, t) => {
    const col = K(c), m = cv(c, "--muted"), ink = cv(c, "--ink"), days = ["26","27","28","29","30"], L = w*.08, R = w*.92, T = h*.24, B = h*.84, cw = (R - L)/5, k = reduce ? 5 : (t*.8) % 7;
    days.forEach((d,i) => { const x = L + i*cw + 5; c.fillStyle = m; c.font = F(w, .03, 10); c.textAlign = "left"; c.fillText(`Aug ${d}`, x, T - 8);
      for (let s = 0; s < 4; s++){ const y = T + s*(B - T)/4 + 2, hands = s % 2 === 1, on = i + s*.25 < k; rr(c, x, y, cw - 10, (B - T)/4 - 6, 4);
        c.fillStyle = hands ? (on ? col : alpha(col, .15)) : alpha(m, on ? .28 : .1); c.fill(); } });
    c.fillStyle = ink; c.font = F(w, .03, 10); c.textAlign = "left"; c.fillText("talk, then a hands-on session, every day", L, h*.1);
  };
  V.o_clients = (c, w, h, t) => {
    const col = K(c), r = rng(5), L = w*.04, R = w*.96, s = reduce ? 0 : t*.5;
    [.3, .55, .8].forEach((yy, j) => { c.strokeStyle = alpha(col, .35 + j*.25); c.lineWidth = 1.6; c.beginPath();
      for (let i = 0; i <= 160; i++){ const x = i/160, v = Math.sin((x + s*(.3 + j*.2))*(8 + j*5)) * (.4 + .3*Math.sin(x*3 + j)); const px = L + x*(R - L), py = h*yy - v*h*.09; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); });
  };

  
  /* ---------- teaching: small pictures ---------- */
  V.o_code = (c, w, h, t) => {
    const col = K(c), m = cv(c, "--muted"), ink = cv(c, "--ink"), L = w*.08, T = h*.16, lh = h*.12;
    const lines = [[.22,.4],[.08,.55],[.08,.3,.25],[.16,.45],[.08,.6],[.22,.35]], k = reduce ? 99 : (t*1.6) % 11;
    rr(c, L - 10, T - 14, w*.84 + 20, lines.length*lh + 18, 8); c.fillStyle = alpha(ink, .05); c.fill();
    lines.forEach((ln, i) => { let x = L + ln[0]*w*.8; ln.slice(1).forEach((ww, j) => { const vis = Math.max(0, Math.min(1, k - i - j*.5)); if (!vis) return;
      rr(c, x, T + i*lh - 4, ww*w*.8*vis, 7, 3.5); c.fillStyle = j ? alpha(m, .4) : alpha(col, .85); c.fill(); x += ww*w*.8 + 6; }); });
    const cur = Math.min(lines.length - 1, Math.floor(k)); if (!reduce && k < lines.length + 1 && Math.floor(t*2) % 2){ c.fillStyle = col; c.fillRect(L + w*.75, T + cur*lh - 6, 2, 11); }
  };
  V.o_model = (c, w, h, t) => {
    const col = K(c), m = cv(c, "--muted"), L = w*.08, R = w*.92, T = h*.12, B = h*.86, r = rng(21), k = reduce ? 1 : ease((t % 6)/2.5);
    c.strokeStyle = alpha(m, .35); c.beginPath(); c.moveTo(L, B); c.lineTo(R, B); c.moveTo(L, T); c.lineTo(L, B); c.stroke();
    const f = x => .15 + .7/(1 + Math.exp(-(x - .5)*9));
    for (let i = 0; i < 46; i++){ const x = r(), y = f(x) + .13*gauss(r); c.fillStyle = alpha(y > f(x) ? col : m, .55); c.beginPath(); c.arc(L + x*(R - L), B - Math.max(0, Math.min(1, y))*(B - T), 2.6, 0, 7); c.fill(); }
    c.strokeStyle = col; c.lineWidth = 2.2; c.beginPath(); for (let i = 0; i <= 80*k; i++){ const x = i/80; i ? c.lineTo(L + x*(R - L), B - f(x)*(B - T)) : c.moveTo(L, B - f(0)*(B - T)); } c.stroke();
  };
  V.o_school = (c, w, h, t) => {
    const col = K(c), m = cv(c, "--muted"), ink = cv(c, "--ink"), r = rng(4), L = w*.08, cols = 14, rows = 5, gw = (w*.84)/cols, gh = (h*.6)/rows, risk = new Set();
    while (risk.size < 9) risk.add(Math.floor(r()*cols*rows));
    const k = reduce ? 1 : Math.min(1, (t % 6)/3);
    for (let i = 0; i < cols*rows; i++){ const x = L + (i % cols + .5)*gw, y = h*.24 + (Math.floor(i/cols) + .5)*gh, on = risk.has(i) && k*cols*rows > i;
      c.fillStyle = on ? col : alpha(m, .3); c.beginPath(); c.arc(x, y, Math.min(gw, gh)*.28, 0, 7); c.fill();
      if (on){ c.strokeStyle = alpha(col, .5); c.beginPath(); c.arc(x, y, Math.min(gw, gh)*.28 + 3 + 2*Math.sin(t*3 + i), 0, 7); c.stroke(); } }
    c.fillStyle = ink; c.font = F(w, .03, 10); c.textAlign = "left"; c.fillText("students flagged early for dropout risk", L, h*.13);
  };
  V.o_abroad = (c, w, h, t) => {
    const col = K(c), m = cv(c, "--muted"), r = rng(12), src = [], dst = [[w*.82, h*.25], [w*.88, h*.5], [w*.8, h*.72]];
    for (let i = 0; i < 9; i++) src.push([w*(.08 + .22*r()), h*(.2 + .65*r())]);
    dst.forEach(([x,y]) => { c.fillStyle = alpha(col, .2); c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); });
    src.forEach(([x,y],i) => { const [dx,dy] = dst[i % 3], k = reduce ? 1 : ((t*.35 + i*.13) % 1.3);
      c.strokeStyle = alpha(col, .18); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + dx)/2, Math.min(y, dy) - h*.25, dx, dy); c.stroke();
      if (k <= 1){ const q = ease(k), mx = (x + dx)/2, my = Math.min(y, dy) - h*.25, px = (1-q)*(1-q)*x + 2*(1-q)*q*mx + q*q*dx, py = (1-q)*(1-q)*y + 2*(1-q)*q*my + q*q*dy; c.fillStyle = col; c.beginPath(); c.arc(px, py, 2.6, 0, 7); c.fill(); }
      c.fillStyle = alpha(m, .55); c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); });
  };
  V.o_hack = (c, w, h, t) => {
    const col = K(c), m = cv(c, "--muted"), ink = cv(c, "--ink"), st = ["Problem","Teams","Prototype","Test"], L = w*.1, R = w*.9, y = h*.55, k = reduce ? 3 : (t*.8) % 5;
    st.forEach((s,i) => { const x = L + (R - L)*i/3, on = i <= k; if (i){ c.strokeStyle = alpha(col, on ? .8 : .2); c.lineWidth = 2; c.beginPath(); c.moveTo(x - (R - L)/3 + 12, y); c.lineTo(x - 12, y); c.stroke(); }
      rr(c, x - 11, y - 11, 22, 22, 6); c.fillStyle = on ? col : alpha(m, .2); c.fill(); c.fillStyle = on ? ink : m; c.font = F(w, .032, 10); c.textAlign = "center"; c.fillText(s, x, y + 30); });
  };
  V.o_match = (c, w, h, t) => {
    const col = K(c), m = cv(c, "--muted"), ink = cv(c, "--ink"), n = 6, L = w*.2, R = w*.8, k = reduce ? 6 : (t*1.2) % 9, pair = [2,0,4,1,5,3];
    c.font = F(w, .03, 10); c.fillStyle = m; c.textAlign = "center"; c.fillText("students", L, h*.12); c.fillText("companies", R, h*.12);
    for (let i = 0; i < n; i++){ const y1 = h*.22 + i*h*.12, y2 = h*.22 + pair[i]*h*.12;
      if (i < k){ c.strokeStyle = alpha(col, .6); c.lineWidth = 1.6; c.beginPath(); c.moveTo(L + 6, y1); c.bezierCurveTo((L + R)/2, y1, (L + R)/2, y2, R - 6, y2); c.stroke(); }
      c.fillStyle = col; c.beginPath(); c.arc(L, y1, 4.5, 0, 7); c.fill(); c.fillStyle = ink; rr(c, R - 5, y2 - 5, 10, 10, 2); c.fill(); }
  };
  V.o_code.rest = 9; V.o_model.rest = 4; V.o_school.rest = 4; V.o_abroad.rest = 1; V.o_hack.rest = 3; V.o_match.rest = 6;

  /* Unicamp courses: students from many programmes flow through two accredited courses into their own validated pipelines */
  V.courses = (c, w, h, t) => {
    const col = K(c), ink = cv(c, "--ink"), m = cv(c, "--muted"), progs = [cv(c, "--phys"), cv(c, "--life"), cv(c, "--econ"), cv(c, "--sys"), col];
    const hh = h*(w < 520 ? .44 : .64), S = [w*.07, hh*.55], A = [w*.46, hh*.24], B = [w*.46, hh*.86], E = [w*.84, hh*.55];
    const path = (p0, p1, q) => [(1-q)*(1-q)*p0[0] + 2*(1-q)*q*((p0[0]+p1[0])/2) + q*q*p1[0], (1-q)*(1-q)*p0[1] + 2*(1-q)*q*(p0[1]) + q*q*p1[1]];
    [[S,A],[S,B],[A,E],[B,E]].forEach(([p0,p1]) => { c.strokeStyle = alpha(col, .14); c.lineWidth = 14; c.lineCap = "round"; c.beginPath(); c.moveTo(p0[0], p0[1]); c.quadraticCurveTo((p0[0]+p1[0])/2, p0[1], p1[0], p1[1]); c.stroke(); });
    c.lineCap = "butt"; c.lineWidth = 1;
    const r = rng(19), N = 70;
    for (let i = 0; i < N; i++){ const ph = r(), tone = progs[Math.floor(r()*progs.length)], up = r() < .5, jit = (r() - .5)*8;
      const k = reduce ? ph : (t*.12 + ph) % 1; let x, y;
      if (k < .5){ [x, y] = path(S, up ? A : B, k/.5); } else { [x, y] = path(up ? A : B, E, (k - .5)/.5); }
      c.fillStyle = alpha(k < .5 ? tone : col, .9); c.beginPath(); c.arc(x, y + jit, 2.4, 0, 7); c.fill(); }
    const node = (p, lab, sub) => { c.font = F(w, .026, 11, 14); const tw = Math.max(c.measureText(lab).width, 40) + 22; p = [Math.min(p[0], w*.97 - tw/2), p[1]]; rr(c, p[0] - tw/2, p[1] - 15, tw, 30, 15);
      c.fillStyle = cv(c, "--card"); c.fill(); c.strokeStyle = alpha(col, .7); c.stroke(); c.fillStyle = ink; c.textAlign = "center"; c.fillText(lab, p[0], p[1] + 5);
      if (sub){ c.fillStyle = m; c.font = F(w, .019, 10, 12); c.fillText(sub, p[0], p[1] + 30); } };
    c.fillStyle = m; c.font = F(w, .019, 10, 12); c.textAlign = "left"; if (w < 520) c.fillText("students from many programmes", w*.04, h*.05); else { c.fillText("students from science, maths", w*.04, hh*.12); c.fillText("and engineering programmes", w*.04, hh*.12 + 14); }
    c.fillStyle = col; c.beginPath(); c.arc(S[0], S[1], 6, 0, 7); c.fill();
    node(A, "IMECC course"); node(B, "IFGW course"); node(E, "own pipeline"); c.fillStyle = m; c.font = F(w, .019, 10, 12); c.textAlign = "right"; c.fillText("designed and validated", w*.96, E[1] + 30);
  };

  /* v12 — Mercado Livre: a truck being loaded; cargo face moves toward the door, its boxes produce feature points,
     the points become a density map, and the fill estimate drives the dispatch decision */

  /* v12 — Fitesa maintenance: the plant's parts age along the reliability curve; the shaded window is the risk before the next planned stop */
  const _weib = V.weibull;

  /* v13 — Prospecting: every sourced company is placed by fit and by how recent its signal is; only those past the
     decision boundary become drafts, and drafts wait in the approval queue under the daily cap */
  V.courses.rest = 3;
  V.o_hrm.rest = 3; V.o_journey.rest = 3; V.o_okr.rest = 4; V.o_cluster.rest = 4; V.o_cmi.rest = 2; V.o_gcmp.rest = 5; V.o_bpl.rest = 5; V.o_jedi.rest = 2; V.o_100.rest = 3; V.o_net.rest = 2; V.o_clients.rest = 1; V.o_event.rest = 6;

  function mount(cv){
    const name = cv.dataset.viz, fn = V[name]; if (!fn) return;
    const ctx = cv.getContext("2d"); let raf = 0, t0 = performance.now(), running = false;
    const size = () => { const b = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(b.width*d); cv.height = Math.round(b.height*d); ctx.setTransform(d,0,0,d,0,0); return b; };
    let box = size();
    const frame = now => { ctx.clearRect(0,0,box.width,box.height); fn(ctx, box.width, box.height, (now - t0)/1000);
      if (running) raf = requestAnimationFrame(frame); };
    const rest = () => { ctx.clearRect(0,0,box.width,box.height); fn(ctx, box.width, box.height, fn.rest ?? 2); };
    rest();
    const host = cv.closest("a, .card, .feature") || cv;
    if (!reduce && cv.dataset.still === undefined){
      host.addEventListener("pointerenter", () => { if (!running){ running = true; raf = requestAnimationFrame(frame); } });
      host.addEventListener("pointerleave", () => { running = false; cancelAnimationFrame(raf); });
      host.addEventListener("focusin", () => { if (!running){ running = true; raf = requestAnimationFrame(frame); } });
      host.addEventListener("focusout", () => { running = false; cancelAnimationFrame(raf); });
    }
    new ResizeObserver(() => { box = size(); if (!running) rest(); }).observe(cv);
  }
  function gauss(r){ let u = 0, v = 0; while(!u) u = r(); while(!v) v = r(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); }
  const start = () => document.querySelectorAll("canvas[data-viz]").forEach(mount);
  document.fonts && document.fonts.ready ? document.fonts.ready.then(start) : addEventListener("load", start);
})();
