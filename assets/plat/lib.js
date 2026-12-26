/* Shared parts of the client platforms: seeded data, drawing in SVG, navigation and full screen.
   The look of each platform lives in its own files. All data is synthetic. */
globalThis.Plat = (() => {
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const seed = n => { let S = n | 0; const r = () => { S = S + 0x6D2B79F5 | 0; let t = Math.imul(S ^ S >>> 15, 1 | S); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0)/4294967296; };
  r.n = () => { let u = 0; while (!u) u = r(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*r()); }; r.in = (a, b) => a + (b - a)*r(); r.int = (a, b) => a + Math.floor((b - a + 1)*r()); r.pick = a => a[Math.floor(r()*a.length)]; return r; };
const f = (v, d = 0) => (Object.is(v, -0) || Math.abs(v) < .5*10**-d ? 0 : v).toLocaleString("en-US", {minimumFractionDigits:d, maximumFractionDigits:d}).replace("-", "−");
const sg = (v, d = 0) => (v > 0 && f(v, d) !== f(0, d) ? "+" : "") + f(v, d);
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
const mean = a => a.reduce((s, x) => s + x, 0)/a.length;
const sd = a => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m)**2, 0)/(a.length - 1)); };
const q = (a, p) => { const s = [...a].sort((x, y) => x - y), i = (s.length - 1)*p, k = Math.floor(i); return s[k] + (s[Math.min(k + 1, s.length - 1)] - s[k])*(i - k); };
const hm = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m/60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"); };
const day = (d, o = {day:"numeric", month:"short"}) => new Date(Date.UTC(2026, 11, 21 + d)).toLocaleDateString("en-GB", {...o, timeZone:"UTC"});   // day 0 = Monday, 21 December 2026
const at = (x, y, s, c = "", k = "") => `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" class="${c}"${k}>${s}</text>`;
const ln = (x1, y1, x2, y2, c = "") => `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="${c}"/>`;
const rc = (x, y, w, h, c = "", k = "") => `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(0, w).toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" class="${c}"${k}/>`;
const path = pts => pts.map((p, i) => (i && !p.gap ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("");
const pl = (pts, c = "") => `<path d="${path(pts)}" class="${c}"/>`;
const area = (up, lo, c = "") => `<path d="${path(up)}${[...lo].reverse().map(p => "L" + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("")}Z" class="${c}"/>`;
const svg = (w, h, s, label = "") => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${s}</svg>`;
/* A frame with scales, grid lines and tick labels. xt and yt are [value, label]. */
const frame = (w, h, {x, y, xt = [], yt = [], l = 34, r = 8, t = 8, b = 20}) => { const X = v => l + (v - x[0])/(x[1] - x[0])*(w - l - r), Y = v => h - b - (v - y[0])/(y[1] - y[0])*(h - t - b);
  const g = yt.map(([v, s]) => ln(l, Y(v), w - r, Y(v), "gr") + at(l - 5, Y(v) + 3.5, s, "ax e")).join("") + xt.map(([v, s], i) => at(cl(X(v), l, w - r), h - 5, s, "ax " + (X(v) > w - r - 14 ? "e" : X(v) < l + 10 ? "" : "m"))).join("") + ln(l, h - b, w - r, h - b, "bl");
  return {X, Y, g, l, r, t, b, w, h}; };
const tbl = (head, rows, c = "", cap = "") => `<div class="tw"><table class="${c}">${cap ? `<caption>${cap}</caption>` : ""}<thead><tr>${head.map(x => `<th scope="col"${x[0] === ">" ? ' class="n"' : ""}>${x.replace(/^>/, "")}</th>`).join("")}</tr></thead><tbody>${rows.map(r => { const o = Array.isArray(r) ? {c:r} : r; return `<tr${o.k ? ` class="${o.k}"` : ""}${o.a ? ` ${o.a}` : ""}>${o.c.map((x, i) => `<td${head[i] && head[i][0] === ">" ? ' class="n"' : ""}>${x}</td>`).join("")}</tr>`; }).join("")}</tbody></table></div>`;
/* Bring the old tree to the new one without touching the control in use, so a slider can be dragged and a field typed in while the screen redraws. */
function patch(o, n, keep){
  if (o === keep) return;
  if (!o.contains(keep) || o.nodeName !== n.nodeName || o.childNodes.length !== n.childNodes.length){ o.replaceWith(n); return; }
  for (const a of [...o.attributes]) if (!n.hasAttribute(a.name)) o.removeAttribute(a.name);
  for (const a of n.attributes) if (o.getAttribute(a.name) !== a.value) o.setAttribute(a.name, a.value);
  const from = [...n.childNodes]; [...o.childNodes].forEach((x, i) => patch(x, from[i], keep));
}
/* Mount: p = {cls, html(state), plots, act, tick, ms, state()} */
function mount(root, p){
  root.classList.add("plat", p.cls); let s = p.state(), vis = false;
  const paint = () => root.querySelectorAll("[data-pl]").forEach(e => { const fn = p.plots[e.dataset.pl], w = Math.floor(e.clientWidth), h = Math.floor(e.clientHeight); if (fn && w > 20 && h > 10) e.innerHTML = fn(w, h, s, e.dataset); });
  const draw = () => { const a = root.contains(document.activeElement) ? document.activeElement : null, k = a && a.dataset.k, sel = a && a.selectionStart, keep = [...root.querySelectorAll("[data-keep]")].map(e => [e.dataset.keep, e.scrollLeft, e.scrollTop]);
    const live = a && a.matches("input[type=range], input[type=text], textarea") ? a : null;
    if (live){ const t = document.createElement("div"); t.innerHTML = p.html(s); const from = [...t.childNodes], old = [...root.childNodes]; if (from.length === old.length) old.forEach((x, i) => patch(x, from[i], live)); else root.innerHTML = p.html(s); } else root.innerHTML = p.html(s);
    keep.forEach(([n, x, y]) => { const e = root.querySelector(`[data-keep="${n}"]`); if (e){ e.scrollLeft = x; e.scrollTop = y; } }); paint();
    if (k && document.activeElement !== a){ const e = root.querySelector(`[data-k="${CSS.escape(k)}"]`); if (e){ e.focus({preventScroll:true}); if (sel != null && e.setSelectionRange && /text/.test(e.type || "")) e.setSelectionRange(sel, sel); } }
    if (p.after) p.after(root, s); };
  const full = on => { const is = root.classList.contains("is-full"); if (on === undefined) on = !is; if (on === is) return;
    if (on){ root._mark = document.createComment("platform"); root.before(root._mark); document.body.append(root); document.body.style.overflow = "hidden"; } else { root._mark.replaceWith(root); document.body.style.overflow = ""; root.scrollIntoView({block:"center", behavior:"instant"}); }
    root.classList.toggle("is-full", on); draw(); const b = root.querySelector('[data-a="full"]'); if (b) b.focus({preventScroll:true}); };
  root.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (!b || !root.contains(b) || /^(INPUT|SELECT|TEXTAREA)$/.test(b.tagName) && b.type !== "checkbox") return; if (b.dataset.a === "full") return full(); p.act[b.dataset.a](s, b.dataset, b); draw(); });
  root.addEventListener("input", e => { const b = e.target.closest("[data-a]"); if (!b || b.type === "checkbox" || b.type === "button") return; const r = p.act[b.dataset.a](s, {...b.dataset, v:b.value}, b); if (r !== false) draw(); });
  root.addEventListener("keydown", e => { if (e.key === "Escape" && root.classList.contains("is-full")) full(false); const r = e.target.closest("tr[data-a]"); if (r && (e.key === "Enter" || e.key === " ")){ e.preventDefault(); r.click(); } });
  if (p.tick && !reduce){ new IntersectionObserver(x => vis = x[0].isIntersecting).observe(root); setInterval(() => { if (!vis || document.hidden) return; const r = p.tick(s, root); if (r === true) draw(); else if (r) paint(); }, p.ms || 2000); }
  root.restart = () => { s = p.state(); draw(); };
  let w0 = 0; return () => { if (root.clientWidth !== w0){ w0 = root.clientWidth; draw(); } };
}
const fullBtn = `<button type="button" class="pf" data-a="full" data-k="full" aria-label="Full screen" title="Full screen"><svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true"><path d="M1 4.5V1h3.5M8.5 1H12v3.5M12 8.5V12H8.5M4.5 12H1V8.5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></button>`;
return {seed, f, sg, cl, mean, sd, q, hm, day, at, ln, rc, pl, area, path, svg, frame, tbl, mount, fullBtn, reduce};
})();
