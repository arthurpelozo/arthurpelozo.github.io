/* Selected work: four pictures drawn with points and lines of light. Only the open panel, while in view, is animated. */
(() => {
  const gal = document.querySelector(".gal"); if (!gal) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, TAU = Math.PI*2, coarse = matchMedia("(max-width: 60rem)");
  const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; };
  const gs = r => Math.sqrt(-2*Math.log(1 - r()))*Math.cos(TAU*r()), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = x => x*x*(3 - 2*x);
  const ART = {};

  /* radiation crossing blood: ionizing tracks, as a cloud chamber shows them, over red cells */
  ART.tracks = (() => { const r = rng(11);
    const cells = Array.from({length:30}, () => ({x:r()*1.1 - .05, y:r()*1.05, s:.045 + .085*r()*r(), a:r()*3, q:.55 + .45*r(), v:.4 + r(), d:r()})).sort((a, b) => a.d - b.d);
    const tracks = [];
    const push = (p, k, c) => tracks.push({p, k, c, b:0});
    [[-.06,.18,1.06,.52],[-.05,.62,1.05,.30],[.30,-.05,.62,1.05],[1.05,.74,-.05,.88]].forEach(([x0,y0,x1,y1], n) => { const p = [], bend = (r() - .5)*.05;
      for (let i = 0; i < 420; i++){ const t = i/420, o = Math.sin(t*Math.PI)*bend; p.push([x0 + (x1 - x0)*t + gs(r)*.0016 + o, y0 + (y1 - y0)*t + gs(r)*.0022, .5 + .5*r()]); }
      push(p, 1, "226,252,244"); const birth = n*.9; tracks[tracks.length - 1].b = birth;
      for (let j = 0; j < 5; j++){ const t = .1 + .8*r(), X = x0 + (x1 - x0)*t, Y = y0 + (y1 - y0)*t, R = .03 + .11*r()*r(), sg = r() < .5 ? -1 : 1, a0 = Math.atan2(y1 - y0, x1 - x0) + sg*(.3 + .7*r()), q = [], turns = 1.2 + 2.2*r(); let x = X, y = Y, a = a0;
        const L = Math.round(130 + 1500*R); for (let i = 0; i < L; i++){ const f = 1 - i/L, rad = R*(.12 + .88*f); a += sg*turns*TAU/L*1.25; const ds = rad*turns*TAU/L*1.25; x += Math.cos(a)*ds; y += Math.sin(a)*ds; q.push([x + gs(r)*.0011, y + gs(r)*.0014, .35 + .5*r()*f + .15]); }
        push(q, .55, "104,232,190"); tracks[tracks.length - 1].b = birth + t*.8; } });
    return (c, w, h, t) => { const S = Math.max(w, h);
      const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#0B1716"); g.addColorStop(1, "#100608"); c.fillStyle = g; c.fillRect(0, 0, w, h);
      cells.forEach(p => { const x = (p.x + .012*Math.sin(t*.13*p.v + p.a))*w, y = (p.y + .012*Math.cos(t*.11*p.v + p.a))*h, R = p.s*S; c.save(); c.translate(x, y); c.rotate(p.a); c.scale(1, p.q);
        const m = c.createRadialGradient(0, 0, R*.05, 0, 0, R), o = .3 + .55*p.d; m.addColorStop(0, `rgba(92,14,26,${o*.55})`); m.addColorStop(.42, `rgba(140,24,38,${o*.8})`); m.addColorStop(.8, `rgba(205,52,62,${o})`); m.addColorStop(.94, `rgba(238,108,104,${o*.9})`); m.addColorStop(1, "rgba(238,108,104,0)");
        c.fillStyle = m; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.restore(); });
      c.globalCompositeOperation = "lighter"; const T = t % 13;
      tracks.forEach(k => { const age = T - k.b*.7 - .2; if (age <= 0) return; const n = Math.min(k.p.length, k.k === 1 ? age*620 : age*420) | 0, fade = clamp((13 - T)/1.6, 0, 1); c.fillStyle = `rgb(${k.c})`;
        for (let i = 0; i < n; i++){ const p = k.p[i], z = p[2]*k.k; c.globalAlpha = z*fade*.95; const s = k.k === 1 ? 1.15 + z*.9 : .85 + z*.7; c.fillRect(p[0]*w - s/2, p[1]*h - s/2, s, s); }
        if (k.k === 1){ c.globalAlpha = .055*fade; for (let i = 0; i < n; i += 5){ const p = k.p[i]; c.beginPath(); c.arc(p[0]*w, p[1]*h, 9, 0, TAU); c.fill(); } } });
      c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; }; })();
  ART.tracks.rest = 8;

  /* two cohorts as threads: the younger one follows the older until the shocks, then falls short of what was predicted */
  ART.threads = (() => { const r = rng(23), old = [], young = [];
    const path = (u, k) => .60 - .40*Math.pow(u, 1.25) + k*(.045 + .075*u) + .018*Math.sin(u*7 + k*3);
    for (let i = 0; i < 74; i++) old.push({k:gs(r)*.62, o:.12 + .2*r(), p:r(), v:.05 + .05*r(), f:r()*9});
    for (let i = 0; i < 128; i++){ const hit = r(); young.push({k:gs(r)*.62, o:.13 + .3*r(), p:r(), v:.05 + .06*r(), f:r()*9, d:hit < .22 ? .015 : .10 + .36*Math.pow(r(), .75), s:.56 + .1*r()}); }
    const y = (q, u, t) => path(u, q.k) + .006*Math.sin(t*.35 + q.f + u*5) + (q.d && u > q.s ? q.d*Math.pow((u - q.s)/(1 - q.s), 1.7) : 0);
    return (c, w, h, t) => { const g = c.createLinearGradient(0, h, w, 0); g.addColorStop(0, "#0E0803"); g.addColorStop(1, "#241203"); c.fillStyle = g; c.fillRect(0, 0, w, h);
      const m = c.createRadialGradient(w*.62, h*.42, 0, w*.62, h*.42, w*.75); m.addColorStop(0, "rgba(255,150,40,.24)"); m.addColorStop(1, "rgba(255,150,40,0)"); c.fillStyle = m; c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = "lighter"; const N = 46, line = (q, col, lw) => { c.strokeStyle = col; c.lineWidth = lw; c.globalAlpha = q.o; c.beginPath(); for (let i = 0; i <= N; i++){ const u = i/N; i ? c.lineTo(u*w, y(q, u, t)*h) : c.moveTo(0, y(q, 0, t)*h); } c.stroke(); };
      old.forEach(q => line(q, "#E07A14", 1.1)); young.forEach(q => line(q, "#FFD9A0", 1));
      const pulse = (q, col) => { const u = (q.p + t*q.v) % 1.05; if (u > 1) return; const yy = y(q, u, t)*h; c.fillStyle = col; c.globalAlpha = .16; c.beginPath(); c.arc(u*w, yy, 5, 0, TAU); c.fill(); c.globalAlpha = .95; c.beginPath(); c.arc(u*w, yy, 1.35, 0, TAU); c.fill(); };
      old.forEach((q, i) => i % 3 || pulse(q, "#FF9A3C")); young.forEach((q, i) => i % 2 || pulse(q, "#FFF1DA"));
      c.globalCompositeOperation = "source-over"; c.globalAlpha = .9; c.strokeStyle = "#FFF1DA"; c.lineWidth = 1.4; c.setLineDash([2, 7]); c.lineCap = "round"; c.beginPath(); for (let u = .5; u <= 1.001; u += .02) c[u === .5 ? "moveTo" : "lineTo"](u*w, path(u, 0)*h); c.stroke(); c.setLineDash([]); c.globalAlpha = 1; }; })();
  ART.threads.rest = 6;

  /* the globe in points, with the four confederations that piloted the index */
  ART.globe = (() => { const M = Uint8Array.from(atob("AAAAAICQEJJCBkJICggIIUMg5gAMhIADMnIAJszMkJhxEvP2ZlNee4t/f+Xt7/2dv7329v73ytp9f3t/f+2tvL2Vt/v3Vt7Oyln5Oysz5+ak3J2VlTNzWmbOyMm5OSE75+70zJyQnzNzen5OzM25OTk35+b03JyWm3Nzem5Oze25OTUn5+b0nJyak3Nzek5Oze25OTUnp+Z23Jyak3Nzam5Ozci4OT0nJ2bUnJyYkzEyek5Pzag4GTGn5ubUnJyYU3FyYkZNyKk4OTGnZsTknJiQUzFiYkZNyYkYMTGnZuTEjJyQkTNiakZMyOgZOSWjZ8TUjJiQUTNiSkZPiKkZMSWjJsSUjJ6SUXNiSkZNyCk5NSWnpsSUnJqSU3NqSk5BiSk5JSWnpMSUnJISU3NKSk5BqSkpJSWjoJSUnJISU1BKSk5BKSkoJSWipJQUnJJSUVJKCkxJKSkoJYWippQUkJJSQ0FKCgxJKSkgNYWCpJQUmJJSQUBqCgwJKSkgJYWCgNQUEBJSQUBKCg8BqSkgJIWCgNQUEIJSUkBoCgkBqSkgFIWAgNAUFoJSQkAoCgkBKSggBIWEgBAUEgJSQEAoCgsBIaAgBIWEgpAQEgJSUlEoKgkBIaEgBKSEghBQEgpSUkEIKAkFIaAoBJSEghBQEApSUkEIKAlFIaAgBJSEggBQEAoKUEEAKEhFBaAgABSAggBQEIoKUEEAKEgFBaAgEBWgggBQEIoKQFEgKkAFAaAgFBWggkBUAAoKQEEgKkJFBaAAFBWggkJUAAqKQAEhKkJFRaCAFBShAkJQAIqKQAEhKABFxaCAFBSBAmJQQAqKQAEhKAAHxaiAFBSBAmJQQAqKQAEhKgBFhKCAFBSAAmJQAAoKQAEpKAAFhKAAFBSAAkJQAAoKQAEpKAAFhKAIFBSBIlJQAAoIQFEoKAAFhKAAFBSBIlBQAIoIQFEoKAJFpaAIFBGBolBQAIoIQBEoIgJFIaAIFBGBolBABIoIQBEoIgJFIagIFBGBIlBEBIoCUBEoIgJFoIgIFAWhIlBEBIoCUBEoAkJFoIgIFAWhIlAEBIrAEREoAkJFoAgIFAEhIlAEBIpAEREoAkJFoAgIFAEjIlAEBIpAERAoAkJEoAgIFAEjIFAEhIhAERAoAEZAoAAIEAAiIFAAhIBAARAgAARAgAAIAAACIEAACAAAARAgAARAgAAIAAACIEAACAAAARAAAAQCAAAQAAACAAAACAAAABAAAAQCAAAQAAACIAAACAAAAAAAAAQAAAAQAAAAACAACAAAACAAAAAAAAAQAAAAQAAACAAAACAAAAAAAAAQAAAAQAAAAAAAACAAAAAAAAAAAAAAQAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"), q => q.charCodeAt(0)), N = 9000, G = Math.PI*(3 - Math.sqrt(5)), P = [], S = [];
    for (let i = 0; i < N; i++){ const y = 1 - 2*(i + .5)/N, k = Math.sqrt(1 - y*y), a = i*G; if (M[i >> 3] & 1 << (i & 7)) P.push([k*Math.cos(a), y, k*Math.sin(a), (i*7919 % 97)/97]); else if (i % 5 === 0) S.push([k*Math.cos(a), y, k*Math.sin(a)]); }
    const at = (la, lo) => { la *= Math.PI/180; lo *= Math.PI/180; return [Math.cos(la)*Math.cos(lo), Math.sin(la), Math.cos(la)*Math.sin(lo)]; };
    const C = [at(-15.8,-47.9), at(48.9,2.3), at(52.5,13.4), at(36.8,10.2)], ARC = [[0,1],[0,3],[1,2],[3,2],[0,2]];
    const slerp = (a, b, u) => { const d = clamp(a[0]*b[0] + a[1]*b[1] + a[2]*b[2], -1, 1), o = Math.acos(d), s = Math.sin(o), p = Math.sin((1 - u)*o)/s, q = Math.sin(u*o)/s, l = 1 + .34*o*Math.sin(Math.PI*u)*.55; return [0,1,2].map(i => (a[i]*p + b[i]*q)*l); };
    return (c, w, h, t) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#1C060B"); g.addColorStop(1, "#090306"); c.fillStyle = g; c.fillRect(0, 0, w, h);
      const R = Math.min(w*.47, h*.43), X = w*.5, Y = h*.42, th = (-20 + 15*Math.sin(t*.085))*Math.PI/180, tl = .33, cl = Math.cos(tl), sl = Math.sin(tl);
      const pr = p => { const a = p[0], b = p[2], X1 = b*Math.cos(th) - a*Math.sin(th), Z1 = a*Math.cos(th) + b*Math.sin(th), Yy = p[1]*cl - Z1*sl, Zz = p[1]*sl + Z1*cl; return [X + X1*R, Y - Yy*R, Zz]; };
      const halo = c.createRadialGradient(X, Y, R*.82, X, Y, R*1.5); halo.addColorStop(0, "rgba(255,80,96,.20)"); halo.addColorStop(.35, "rgba(255,80,96,.07)"); halo.addColorStop(1, "rgba(255,80,96,0)"); c.fillStyle = halo; c.fillRect(0, 0, w, h);
      const ball = c.createRadialGradient(X - R*.35, Y - R*.42, R*.1, X, Y, R); ball.addColorStop(0, "#4A101D"); ball.addColorStop(.7, "#1D070E"); ball.addColorStop(1, "#2C0912"); c.fillStyle = ball; c.beginPath(); c.arc(X, Y, R, 0, TAU); c.fill();
      c.globalCompositeOperation = "lighter"; c.fillStyle = "#FF6B78"; S.forEach(p => { const q = pr(p); if (q[2] > 0){ c.globalAlpha = .10*q[2] + .03; c.fillRect(q[0] - .5, q[1] - .5, 1, 1); } });
      P.forEach(p => { const q = pr(p); if (q[2] < 0){ return; } const k = q[2], s = (.75 + 1.0*k)*(R/210); c.fillStyle = p[3] > .86 ? "#FFE3DD" : "#FF8A8F"; c.globalAlpha = (.30 + .70*k)*(.62 + .38*p[3]); c.beginPath(); c.arc(q[0], q[1], s, 0, TAU); c.fill(); });
      ARC.forEach(([a, b], i) => { const L = 60, head = ((t*.16 + i*.21) % 1.25); let on = false; c.lineWidth = 1.25; c.strokeStyle = "#FFD3CC"; c.globalAlpha = .5; c.beginPath(); for (let k = 0; k <= L; k++){ const q = pr(slerp(C[a], C[b], k/L)); if (q[2] > -.05){ on ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); on = true; } else on = false; } c.stroke();
        if (head <= 1){ const q = pr(slerp(C[a], C[b], head)); if (q[2] > 0){ c.fillStyle = "#fff"; c.globalAlpha = .22; c.beginPath(); c.arc(q[0], q[1], 6, 0, TAU); c.fill(); c.globalAlpha = 1; c.beginPath(); c.arc(q[0], q[1], 1.9, 0, TAU); c.fill(); } } });
      C.forEach((p, i) => { const q = pr(p); if (q[2] < 0) return; const u = (t*.4 + i*.25) % 1; c.strokeStyle = "#FFE9E4"; c.globalAlpha = (1 - u)*.7; c.lineWidth = 1.2; c.beginPath(); c.arc(q[0], q[1], 4 + 15*u, 0, TAU); c.stroke(); c.fillStyle = "#fff"; c.globalAlpha = 1; c.beginPath(); c.arc(q[0], q[1], 3.1, 0, TAU); c.fill(); });
      c.globalAlpha = 1; c.globalCompositeOperation = "source-over"; }; })();
  ART.globe.rest = 5;

  /* night sea in points; the approach meets the deck in a lull of its motion */
  ART.sea = (() => { const r = rng(5), stars = Array.from({length:90}, () => [r(), r()*.36, r()]);
    const H = (x, z, t) => .52*Math.sin(x*1.1 + z*.7 - t*.75) + .34*Math.sin(-x*.75 + z*1.5 - t*1.02 + 1) + .18*Math.sin(x*2.3 + z*2.1 - t*1.5) + .1*Math.sin(x*4.2 - z*3.1 - t*2.1);
    return (c, w, h, t) => { const hor = h*.335, g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#06051A"); g.addColorStop(.33, "#1B1450"); g.addColorStop(.345, "#0D0A2C"); g.addColorStop(1, "#05040F"); c.fillStyle = g; c.fillRect(0, 0, w, h);
      const m = c.createRadialGradient(w*.62, hor, 0, w*.62, hor, w*.6); m.addColorStop(0, "rgba(170,140,255,.36)"); m.addColorStop(1, "rgba(170,140,255,0)"); c.fillStyle = m; c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = "lighter"; c.fillStyle = "#DCD6FF"; stars.forEach(s => { c.globalAlpha = .25 + .55*s[2]; c.fillRect(s[0]*w, s[1]*h, 1 + s[2]*.7, 1 + s[2]*.7); });
      const cam = 1.35, f = h*.95, pr = (x, y, z) => [w*.5 + x*f/z*.62, hor + (cam - y)*f/z*.42, z];
      for (let i = 0; i < 58; i++){ const z = 1.35 + 15*Math.pow(i/57, 2.1), n = 104, near = 1 - i/57; for (let j = 0; j < n; j++){ const x = (j/(n - 1) - .5)*z*2.35*Math.max(1, w/h*1.15) + (i % 2)*.02*z, y = H(x, z, t)*.34, q = pr(x, y, z); if (q[0] < -3 || q[0] > w + 3 || q[1] > h + 4) continue;
          const sl = H(x + .05, z - .12, t) - H(x, z, t), sp = clamp(.5 + sl*2.6, 0, 1), gl = Math.exp(-Math.pow((q[0] - w*.62)/(w*.13 + (q[1] - hor)*.22), 2)); c.fillStyle = sp > .72 || gl > .55 ? "#F0ECFF" : "#8F7BFF"; c.globalAlpha = clamp((.16 + .85*sp*sp + .75*gl*sp)*(.5 + .7*near), 0, 1); const s = .8 + 1.35*near; c.fillRect(q[0] - s/2, q[1] - s/2, s, s); } }
      const dz = 3.5, dy = H(.2, dz, t)*.16 + .30, tilt = (H(.7, dz, t) - H(-.3, dz, t))*.10, D = pr(.12, dy, dz), RX = w*.155 + 14, RY = RX*.27;
      c.globalCompositeOperation = "source-over"; c.save(); c.translate(D[0], D[1]); c.rotate(tilt); c.fillStyle = "rgba(7,6,24,.94)"; c.beginPath(); c.ellipse(0, 0, RX*1.18, RY*1.18, 0, 0, TAU); c.fill(); c.fillStyle = "rgba(12,10,40,.96)"; c.fillRect(-RX*1.18, 0, RX*2.36, RY*.55); c.beginPath(); c.ellipse(0, RY*.55, RX*1.18, RY*1.0, 0, 0, Math.PI); c.fill(); c.fillStyle = "#0C0A2A"; c.beginPath(); c.ellipse(0, 0, RX*1.18, RY*1.18, 0, 0, TAU); c.fill();
      c.globalCompositeOperation = "lighter"; c.strokeStyle = "#CFC4FF"; c.lineWidth = 1.5; c.globalAlpha = .95; c.beginPath(); c.ellipse(0, 0, RX, RY, 0, 0, TAU); c.stroke(); c.globalAlpha = .35; c.beginPath(); c.ellipse(0, 0, RX*1.18, RY*1.18, 0, 0, TAU); c.stroke(); c.globalAlpha = .9; c.lineWidth = 2; const a = RX*.26, b = RY*.5; c.beginPath(); c.moveTo(-a - b*.25, b); c.lineTo(-a + b*.35, -b); c.moveTo(a - b*.05, b); c.lineTo(a - b*.35, -b); c.moveTo(-a, 0); c.lineTo(a - b*.15, 0); c.stroke();
      for (let i = 0; i < 14; i++){ const q = i/14*TAU; c.fillStyle = "#fff"; c.globalAlpha = .5 + .5*Math.sin(t*2.2 - i*.9); c.beginPath(); c.arc(RX*1.18*Math.cos(q), RY*1.18*Math.sin(q), 1.6, 0, TAU); c.fill(); } c.restore();
      const A = [w*.99, h*.075], B = [w*.60, h*.10], E = [D[0], D[1]], bz = u => [(1-u)*(1-u)*A[0] + 2*u*(1-u)*B[0] + u*u*E[0], (1-u)*(1-u)*A[1] + 2*u*(1-u)*B[1] + u*u*E[1]];
      c.strokeStyle = "#E9E3FF"; c.lineWidth = 1.3; c.globalAlpha = .6; c.setLineDash([2, 7]); c.lineCap = "round"; c.beginPath(); for (let i = 0; i <= 50; i++){ const q = bz(i/50); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } c.stroke(); c.setLineDash([]);
      const u = ease(clamp((t % 9)/7.2, 0, 1)); for (let i = 0; i < 26; i++){ const v = u - i*.012; if (v < 0) break; const q = bz(v); c.fillStyle = "#fff"; c.globalAlpha = .5*Math.pow(1 - i/26, 2); c.beginPath(); c.arc(q[0], q[1], 2.6*(1 - i/30), 0, TAU); c.fill(); } const q = bz(u); const gl = c.createRadialGradient(q[0], q[1], 0, q[0], q[1], 20); gl.addColorStop(0, "rgba(255,255,255,.95)"); gl.addColorStop(.18, "rgba(222,212,255,.6)"); gl.addColorStop(1, "rgba(160,140,255,0)"); c.globalAlpha = 1; c.fillStyle = gl; c.fillRect(q[0] - 20, q[1] - 20, 40, 40);
      c.globalCompositeOperation = "source-over"; }; })();
  ART.sea.rest = 3.6;

  const P = [...gal.querySelectorAll(".gp")].map(el => ({el, cv:el.querySelector("canvas"), art:ART[el.querySelector("canvas").dataset.art], t:0, seen:false}));
  let open = 0, raf = 0, last = 0;
  const paint = p => { const d = Math.min(2, devicePixelRatio || 1), c = p.cv.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0); p.art(c, p.w, p.h, p.t); };
  const size = () => { const gap = parseFloat(getComputedStyle(gal).columnGap) || 0, W = gal.clientWidth, one = coarse.matches, grow = parseFloat(getComputedStyle(gal).getPropertyValue("--grow")), full = one ? W : (W - gap*(P.length - 1))*grow/(grow + P.length - 1); gal.style.setProperty("--open", full + "px");
    P.forEach(p => { const d = Math.min(2, devicePixelRatio || 1); p.w = full; p.h = p.el.clientHeight; p.cv.width = p.w*d; p.cv.height = p.h*d; p.cv.style.width = p.w + "px"; p.cv.style.height = p.h + "px"; if (!p.t) p.t = p.art.rest; paint(p); }); };
  let cost = 8;   /* a slow device gets fewer frames, never a busy page */
  const tick = now => { raf = 0; if (now - last >= Math.max(30, cost*2.4)){ const dt = Math.min(.1, (now - last)/1000), t1 = performance.now(); last = now; P.forEach((p, i) => { if (p.seen && (coarse.matches || i === open)){ p.t += dt; paint(p); } }); cost += (performance.now() - t1 - cost)*.15; } if (P.some(p => p.seen)) raf = requestAnimationFrame(tick); };
  const go = () => { if (!reduce && !raf){ last = performance.now(); raf = requestAnimationFrame(tick); } };
  const show = i => { if (i === open) return; open = i; P.forEach((p, k) => p.el.classList.toggle("on", k === i)); go(); };
  P.forEach((p, i) => { p.el.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") show(i); }); p.el.addEventListener("focus", () => show(i)); p.el.addEventListener("click", e => { if (!coarse.matches && i !== open){ e.preventDefault(); show(i); } }); });
  size(); let rt; new ResizeObserver(() => { clearTimeout(rt); rt = setTimeout(size, 120); }).observe(gal);
  const io = new IntersectionObserver(es => { es.forEach(e => { P.find(p => p.el === e.target).seen = e.isIntersecting; }); go(); }, {threshold:.12}); P.forEach(p => io.observe(p.el));
})();
