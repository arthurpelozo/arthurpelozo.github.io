/* Drawing kit of the animated figures. A figure is a function of time: Fig.add(name, {loop, still, draw(g)}).
   It comes into view complete (at "still"), runs while it is on screen, starts again when the pointer enters, and stands still for people who ask for less motion. */
globalThis.Fig = (() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, all = {}, css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const rgb = h => { h = h.replace("#", ""); if (h.length === 3) h = [...h].map(x => x + x).join(""); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const alpha = (h, a) => `rgba(${rgb(h).join(",")},${a})`, mix = (a, b, k) => { const A = rgb(a), B = rgb(b); return `#${A.map((x, i) => Math.round(x + (B[i] - x)*k).toString(16).padStart(2, "0")).join("")}`; };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = x => { x = clamp(x); return x*x*(3 - 2*x); }, out = x => 1 - Math.pow(1 - clamp(x), 3), step = (t, a, d) => ease((t - a)/d), lerp = (a, b, k) => a + (b - a)*k;
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; };
  class G {
    constructor(c, w, h, t, p, ptr){ Object.assign(this, {c, w, h, t, p, ptr}); }
    text(s, x, y, o = {}){ const c = this.c; c.font = `${o.w || 400} ${o.s || 13}px "IBM Plex Sans", sans-serif`; c.textAlign = o.a || "left"; c.textBaseline = o.b || "alphabetic"; if (o.halo){ c.strokeStyle = o.halo; c.lineWidth = 4; c.lineJoin = "round"; c.strokeText(s, x, y); } c.fillStyle = o.c || this.p.ink; c.fillText(s, x, y); return c.measureText(s).width; }
    line(pts, col, w = 1, dash){ const c = this.c; c.strokeStyle = col; c.lineWidth = w; c.lineJoin = c.lineCap = "round"; c.setLineDash(dash || []); c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); c.setLineDash([]); }
    area(pts, col){ const c = this.c; c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); }
    dot(x, y, r, col, ring){ if (r <= 0) return; const c = this.c; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fillStyle = col; c.fill(); if (ring){ c.strokeStyle = ring; c.lineWidth = 1.6; c.stroke(); } }
    ell(x, y, a, b, rot, col, ring, lw = 1.4){ const c = this.c; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), rot || 0, 0, 6.2832); if (col){ c.fillStyle = col; c.fill(); } if (ring){ c.strokeStyle = ring; c.lineWidth = lw; c.stroke(); } }
    box(x, y, w, h, r, col, ring, lw = 1){ const c = this.c; c.beginPath(); c.roundRect(x, y, w, h, r); if (col){ c.fillStyle = col; c.fill(); } if (ring){ c.strokeStyle = ring; c.lineWidth = lw; c.stroke(); } }
    clip(x, y, w, h, f){ const c = this.c; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); f(); c.restore(); }
    fade(a, f){ if (a <= 0) return; const c = this.c, was = c.globalAlpha; c.globalAlpha = was*clamp(a); f(); c.globalAlpha = was; }
    /* axes with ticks; returns the two scales */
    axes(r, X, Y, o = {}){ const {x, y, w, h} = r, sx = v => x + (v - X.lo)/(X.hi - X.lo)*w, sy = v => y + h - (v - Y.lo)/(Y.hi - Y.lo)*h, m = this.p.mut, s = o.s || 12;
      (Y.ticks || []).forEach(([v, l]) => { this.line([[x, sy(v)], [x + w, sy(v)]], this.p.line, 1); this.text(l, x - 8, sy(v) + 4, {c: m, a: "right", s}); });
      this.line([[x, y + h], [x + w, y + h]], m, 1); (X.ticks || []).forEach(([v, l, a]) => { this.line([[sx(v), y + h], [sx(v), y + h + 4]], m, 1); this.text(l, sx(v), y + h + 18, {c: m, a: a || "center", s}); });
      if (X.name) this.text(X.name, x + w/2, y + h + 38, {a: "center", s: s + .5, w: 500}); if (Y.name) this.text(Y.name, o.left ?? x - 34, y - 14, {s: s + .5, w: 500}); return [sx, sy]; }
    letter(s, x, y){ this.text(s, x, y, {w: 600, s: 15}); }
    /* n panels: side by side when there is room, one under the other on a phone */
    panels(n, gap = 56, min = 250){ const {w, h} = this; if (typeof n === "number") n = Array(n).fill(1); const sum = n.reduce((a, b) => a + b, 0), row = w >= n.length*min; let at = 0;
      return n.map(k => { const full = (row ? w : h) - gap*(n.length - 1), d = full*k/sum, r = row ? {x: at, y: 0, w: d, h} : {x: 0, y: at, w, h: d}; at += d + gap; return r; }); }
  }
  function mount(cv){
    const f = all[cv.dataset.fig]; if (!f) throw new Error("no figure " + cv.dataset.fig);
    let t0 = null, on = false, raf = 0, last = 0, met = false; const ptr = {in: false, x: 0, y: 0};
    const paint = t => { const d = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (!w) return; if (cv.width !== Math.round(w*d) || cv.height !== Math.round(h*d)){ cv.width = Math.round(w*d); cv.height = Math.round(h*d); }
      const c = cv.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h); c.globalAlpha = 1; const col = getComputedStyle(cv).getPropertyValue(cv.dataset.c).trim() || css(cv.dataset.c);
      f.draw(new G(c, w, h, t, {c: col, mut: css("--muted"), ink: css("--ink"), line: css("--line"), bg: css(cv.dataset.bg || "--fig-bg"), hot: css("--hot"), cold: css("--cold"), dark: matchMedia("(prefers-color-scheme: dark)").matches}, ptr.in ? ptr : null)); };
    const tick = now => { if (!on) return; raf = requestAnimationFrame(tick); if (now - last < 21) return; last = now; t0 ??= now - (met ? 0 : (f.enter ?? f.still ?? 0)*1000); met = true; const t = ((now - t0)/1000) % f.loop; paint(t); if (f.fade !== false){ const o = clamp(Math.min((f.loop - t)/.5, t/.25)); cv.style.opacity = o < 1 ? o.toFixed(2) : ""; } };
    const still = () => paint(f.still ?? f.loop*.8);
    if (reduce) { new ResizeObserver(still).observe(cv); (document.fonts?.ready ?? Promise.resolve()).then(still); matchMedia("(prefers-color-scheme: dark)").addEventListener("change", still); f.ready?.(still); }
    else { new IntersectionObserver(es => { const v = es.at(-1).isIntersecting; if (v === on) return; on = v; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(tick); }, {rootMargin: "60px 0px"}).observe(cv); f.ready?.(() => {}); }
    cv.addEventListener("pointerenter", e => { if (e.pointerType !== "mouse") return; if (!reduce && f.again !== false) t0 = null; });
    cv.addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); ptr.in = true; ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top; if (reduce) still(); });
    cv.addEventListener("pointerleave", () => { ptr.in = false; if (reduce) still(); });
  }
  return {add: (n, f) => all[n] = f, start: () => document.querySelectorAll("canvas[data-fig]").forEach(mount), alpha, mix, clamp, ease, out, step, lerp, rng, all};
})();
