/* Interactive labs for the case-study pages. Everything runs in the browser on synthetic data
   unless a lab says it uses published figures. Each lab mounts into <div class="lab" data-lab="name">. */
{
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const $ = (root, s) => root.querySelector(s);
const C = r => getComputedStyle(r).getPropertyValue("--c").trim() || css("--brand");
let SEED = 7;
const rnd = () => { SEED |= 0; SEED = SEED + 0x6D2B79F5 | 0; let t = Math.imul(SEED ^ SEED >>> 15, 1 | SEED);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const gauss = () => { let u = 0, v = 0; while(!u) u = rnd(); while(!v) v = rnd(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); };
const fmt = (v, d = 0) => v.toLocaleString("en-US", {minimumFractionDigits:d, maximumFractionDigits:d});
const money = v => "US$" + fmt(Math.round(v));
const alpha = (hex, a) => { const h = hex.replace("#",""); if (h.length < 6) return hex; const n = parseInt(h.slice(0,6), 16); return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`; };

function prep(cv){ const b = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
  cv.width = Math.max(1, b.width*d); cv.height = Math.max(1, b.height*d); const c = cv.getContext("2d"); c.setTransform(d,0,0,d,0,0); return [c, b.width, b.height]; }
/* simple chart frame: returns scale functions */
function frame(c, w, h, x0, x1, y0, y1, o = {}){
  const L = o.L ?? 48, R = w - (o.R ?? 12), T = o.T ?? 10, B = h - (o.B ?? 28);
  const sx = v => L + (v - x0)/(x1 - x0)*(R - L), sy = v => B - (v - y0)/(y1 - y0)*(B - T);
  c.strokeStyle = css("--line2"); c.lineWidth = 1; c.beginPath(); c.moveTo(L,T); c.lineTo(L,B); c.lineTo(R,B); c.stroke();
  c.fillStyle = css("--muted"); c.font = '12px "IBM Plex Sans"';
  (o.xt || []).forEach(([v,s]) => { c.textAlign = "center"; const m = c.measureText(s).width/2 + 2; c.fillText(s, Math.max(m, Math.min(w - m, sx(v))), B + 17); });
  (o.yt || []).forEach(([v,s]) => { c.textAlign = "right"; c.fillText(s, L - 6, sy(v) + 4);
    c.strokeStyle = css("--line"); c.beginPath(); c.moveTo(L + 1, sy(v)); c.lineTo(R, sy(v)); c.stroke(); });
  c.textAlign = "left";
  return {sx, sy, L, R, T, B};
}
const line = (c, pts, col, wdt = 1.8, dash) => { c.strokeStyle = col; c.lineWidth = wdt; c.setLineDash(dash || []); c.beginPath();
  pts.forEach(([x,y],i) => i ? c.lineTo(x,y) : c.moveTo(x,y)); c.stroke(); c.setLineDash([]); };
const dot = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const slider = (id, label, min, max, val, step = 1) => `<label>${label} <input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${val}"><output id="${id}-o"></output></label>`;
const plots = (n, caps) => `<div class="plots" style="--n:${n}">${caps.map((c,i) => `<figure><figcaption>${c}</figcaption><canvas data-i="${i}"></canvas></figure>`).join("")}</div>`;

const LABS = {};

/* ============ Unilever: PLS soft sensor ============ */
LABS.soft = root => {
  root.innerHTML = `<div class="lab-top">${slider("k","Latent components",1,8,3)}${slider("nz","Sensor noise",0,100,30)}
    <button id="drift" type="button" aria-pressed="false">Foul the pressure sensor</button><button id="new" type="button">New run</button></div>
    ${plots(2, ["Test period: estimate against lab value (mPa·s)", "Whole run: dots are lab samples, the line is the soft sensor"])}
    <div class="scores"><span>Test RMSE <b id="rmse"></b></span><span>R² on test <b id="r2"></b></span><span>Lab samples used <b id="ntr"></b></span><span>Largest weight <b id="top"></b></span></div>
    <p class="labnote">Simulated line with eight sensors. Viscosity follows an Arrhenius-type temperature law, rises with solids and thins with shear. Training uses only time steps with a lab value.</p>`;
  const NAMES = ["Thermometer A","Thermometer B","Flow","Pump pressure","Motor current","Density","Shear rate","Ambient temp."];
  const N = 480, SPLIT = Math.floor(N*.7), EVERY = 6; let run;
  const sim = () => { SEED = Math.floor(Math.random()*1e9); let T = 60, s = 30, g = 120, a = 24; run = [];
    for (let i = 0; i < N; i++){ T += .35*gauss() - .02*(T-60); s += .25*gauss() - .03*(s-30); g += 2.2*gauss() - .05*(g-120); a += .05*gauss();
      const mu = 900*Math.exp(-.035*(T-60))*(1 + .045*(s-30))*Math.pow(g/120, -.35);
      run.push({T, s, g, a, mu, flow: 50 - .004*mu + .8*gauss(), z: Array.from({length:8}, gauss), lz: gauss()}); } };
  const sens = (r, k, foul) => [r.T + k*.6*r.z[0], r.T + .4 + k*.6*r.z[1], r.flow + k*1.2*r.z[2], .9 + .0011*r.mu + .004*r.flow + k*.06*r.z[3] + (foul ? .35 : 0),
    12 + .0045*r.mu + k*.25*r.z[4], 1000 + 3.1*r.s + k*1.5*r.z[5], r.g + k*4*r.z[6], r.a + k*.5*r.z[7]];
  function pls(X, y, K){ const n = X.length, p = X[0].length, mx = Array(p).fill(0), sd = Array(p).fill(0);
    X.forEach(r => r.forEach((v,j) => mx[j] += v/n)); X.forEach(r => r.forEach((v,j) => sd[j] += (v-mx[j])**2/(n-1)));
    for (let j = 0; j < p; j++) sd[j] = Math.sqrt(sd[j]) || 1;
    const my = y.reduce((a,b) => a+b, 0)/n; let E = X.map(r => r.map((v,j) => (v-mx[j])/sd[j])), f = y.map(v => v-my); const W = [], P = [], Q = [];
    for (let a = 0; a < K; a++){ let w = Array(p).fill(0); E.forEach((r,i) => r.forEach((v,j) => w[j] += v*f[i]));
      const nw = Math.hypot(...w); if (nw < 1e-12) break; w = w.map(v => v/nw);
      const t = E.map(r => r.reduce((s,v,j) => s + v*w[j], 0)), tt = t.reduce((s,v) => s + v*v, 0);
      const pl = Array(p).fill(0); E.forEach((r,i) => r.forEach((v,j) => pl[j] += v*t[i]/tt)); const q = f.reduce((s,v,i) => s + v*t[i], 0)/tt;
      E = E.map((r,i) => r.map((v,j) => v - t[i]*pl[j])); f = f.map((v,i) => v - q*t[i]); W.push(w); P.push(pl); Q.push(q); }
    const A = W.length, M = Array.from({length:A}, (_,i) => Array.from({length:A}, (_,j) => P[i].reduce((s,v,k) => s + v*W[j][k], 0)));
    const Mi = inv(M), cc = Mi.map(r => r.reduce((s,v,j) => s + v*Q[j], 0)), Bv = Array(p).fill(0);
    for (let k = 0; k < A; k++) for (let j = 0; j < p; j++) Bv[j] += W[k][j]*cc[k];
    return {pred: x => my + x.reduce((s,v,j) => s + Bv[j]*(v-mx[j])/sd[j], 0), B: Bv}; }
  function inv(M){ const n = M.length, A = M.map((r,i) => [...r, ...Array.from({length:n}, (_,j) => +(i===j))]);
    for (let c = 0; c < n; c++){ let p = c; for (let r = c+1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      [A[c],A[p]] = [A[p],A[c]]; const d = A[c][c] || 1e-12; for (let j = 0; j < 2*n; j++) A[c][j] /= d;
      for (let r = 0; r < n; r++) if (r !== c){ const f = A[r][c]; for (let j = 0; j < 2*n; j++) A[r][j] -= f*A[c][j]; } }
    return A.map(r => r.slice(n)); }
  const upd = () => { const K = +$(root,"#k").value, nz = +$(root,"#nz").value/100, foul = $(root,"#drift").getAttribute("aria-pressed") === "true";
    $(root,"#k-o").textContent = K; $(root,"#nz-o").textContent = Math.round(nz*100) + "%";
    const X = run.map((r,i) => sens(r, nz, foul && i >= SPLIT)), lab = run.map(r => r.mu*(1 + .02*r.lz)), tr = [], te = [];
    for (let i = 0; i < N; i += EVERY) (i < SPLIT ? tr : te).push(i);
    const m = pls(tr.map(i => X[i]), tr.map(i => Math.log(lab[i])), K), est = X.map(x => Math.exp(m.pred(x)));
    const err = te.map(i => est[i] - lab[i]), mean = te.reduce((a,i) => a + lab[i], 0)/te.length;
    const sse = err.reduce((a,e) => a + e*e, 0), r2 = 1 - sse/te.reduce((a,i) => a + (lab[i]-mean)**2, 0);
    $(root,"#rmse").textContent = fmt(Math.sqrt(sse/te.length)) + " mPa·s"; $(root,"#r2").textContent = r2.toFixed(2).replace("-","−"); $(root,"#ntr").textContent = tr.length;
    $(root,"#top").textContent = NAMES[m.B.map((b,j) => [Math.abs(b),j]).sort((a,b) => b[0]-a[0])[0][1]];
    const col = foul ? css("--lead") : C(root), cvs = root.querySelectorAll("canvas");
    const all = te.map(i => lab[i]).concat(te.map(i => est[i])), lo = Math.min(...all)*.95, hi = Math.max(...all)*1.05;
    { const [c,w,h] = prep(cvs[0]); const tk = [lo,(lo+hi)/2,hi].map(v => [v, fmt(Math.round(v/10)*10)]);
      const f = frame(c,w,h,lo,hi,lo,hi,{xt:tk, yt:tk, R:22}); line(c, [[f.sx(lo),f.sy(lo)],[f.sx(hi),f.sy(hi)]], css("--line2"), 1, [4,4]);
      te.forEach(i => dot(c, f.sx(lab[i]), f.sy(est[i]), 3.4, col)); }
    { const [c,w,h] = prep(cvs[1]); const v = lab.concat(est), a = Math.min(...v)*.95, b = Math.max(...v)*1.05;
      const f = frame(c,w,h,0,N-1,a,b,{xt:[[SPLIT/2,"training"],[(SPLIT+N)/2,"test"]], yt:[a,(a+b)/2,b].map(x => [x, fmt(Math.round(x/10)*10)])});
      c.fillStyle = css("--bg2"); c.fillRect(f.sx(SPLIT), f.T, f.R - f.sx(SPLIT), f.B - f.T);
      line(c, est.map((e,i) => [f.sx(i), f.sy(e)]), col, 1.5);
      for (let i = 0; i < N; i += EVERY) dot(c, f.sx(i), f.sy(lab[i]), 2.4, css("--muted")); } };
  sim(); root.querySelectorAll("input").forEach(e => e.addEventListener("input", upd));
  $(root,"#drift").onclick = e => { const b = e.currentTarget; b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") === "true" ? "false" : "true"); upd(); };
  $(root,"#new").onclick = () => { sim(); upd(); };
  return upd;
};

/* ============ ROI calculator, shared by the engineering pages ============ */
LABS.roi = root => {
  const cfg = JSON.parse(root.dataset.cfg);
  root.innerHTML = `<div class="lab-top">${cfg.inputs.map(i => slider(i.id, i.label, i.min, i.max, i.val, i.step || 1)).join("")}</div>
    <div class="scores" id="roi-out"></div><p class="labnote">${cfg.note}</p>`;
  const f = new Function("v", cfg.calc);
  const upd = () => { const v = {}; cfg.inputs.forEach(i => { v[i.id] = +$(root,"#"+i.id).value; $(root,"#"+i.id+"-o").textContent = (i.pre || "") + fmt(v[i.id], i.d || 0) + (i.suf || ""); });
    $(root,"#roi-out").innerHTML = f(v).map(([k,val]) => `<span>${k} <b>${val}</b></span>`).join(""); };
  root.querySelectorAll("input").forEach(e => e.addEventListener("input", upd));
  return upd;
};
window.ROI = {fmt, money};

/* ============ Fitesa: reliability from maintenance records ============ */
LABS.pdm = root => {
  root.innerHTML = `<div class="lab-top">${slider("beta","True wear-out shape β",0.7,4,2.4,0.1)}${slider("prev","Current preventive interval (h)",1500,12000,5000,250)}${slider("cr","Failure cost / planned cost",2,20,8,0.5)}<button id="new" type="button">New set of records</button></div>
    ${plots(2, ["Reliability R(t): Kaplan–Meier from the records (steps), Weibull fit (colour), truth (dashed)", "Cost per operating hour of replacing at age T"])}
    <div class="scores"><span>Records <b id="rc"></b></span><span>Fitted shape β <b id="bh"></b></span><span>Fitted scale η <b id="eh"></b></span><span>Best interval T* <b id="ts"></b></span><span>Saving vs current interval <b id="sv"></b></span></div>
    <p class="labnote" id="nt"></p>`;
  const ETA = 6000, N = 140; let D = [];
  const sim = () => { SEED = Math.floor(Math.random()*1e9); D = Array.from({length:N}, () => ({u: rnd(), j: .85 + .3*rnd(), run: rnd() < .12, ra: rnd()})); };
  const R = (t, b, e) => Math.exp(-Math.pow(t/e, b));
  const fit = obs => { const F = obs.filter(o => o.d), r = F.length; if (r < 2) return null; const sl = F.reduce((s,o) => s + Math.log(o.t), 0)/r;
    const g = b => { let a = 0, c = 0; obs.forEach(o => { const p = Math.pow(o.t/1000, b); a += p*Math.log(o.t); c += p; }); return a/c - 1/b - sl; };
    let lo = .15, hi = 12; for (let k = 0; k < 60; k++){ const m = (lo + hi)/2; g(m) > 0 ? hi = m : lo = m; }
    const b = (lo + hi)/2, e = 1000*Math.pow(obs.reduce((s,o) => s + Math.pow(o.t/1000, b), 0)/r, 1/b); return {b, e, r}; };
  const cost = (T, b, e, cr) => { let I = 0, n = 200; for (let k = 0; k < n; k++){ const t = (k + .5)/n*T; I += R(t, b, e)*T/n; } const Rt = R(T, b, e); return (Rt + cr*(1 - Rt))/I; };
  const upd = () => { const beta = +$(root,"#beta").value, P = +$(root,"#prev").value, cr = +$(root,"#cr").value;
    $(root,"#beta-o").textContent = beta.toFixed(1); $(root,"#prev-o").textContent = P.toLocaleString("en-US"); $(root,"#cr-o").textContent = cr.toFixed(1) + "×";
    const obs = D.map(x => { const life = ETA*Math.pow(-Math.log(1 - x.u), 1/beta), cut = x.run ? x.ra*P*1.2 : P*x.j; return {t: Math.max(50, Math.min(life, cut)), d: life <= cut ? 1 : 0}; });
    const f = fit(obs), nf = obs.filter(o => o.d).length;
    $(root,"#rc").textContent = `${nf} failures, ${N - nf} censored`;
    if (!f){ return; }
    $(root,"#bh").textContent = f.b.toFixed(2); $(root,"#eh").textContent = Math.round(f.e).toLocaleString("en-US") + " h";
    const Tmax = 16000; let best = null, bT = Tmax;
    for (let T = 300; T <= Tmax; T += 100){ const cv = cost(T, f.b, f.e, cr); if (best === null || cv < best){ best = cv; bT = T; } }
    const rtf = cr/(f.e*Math.exp(lgam(1 + 1/f.b))), cP = cost(P, f.b, f.e, cr), wear = f.b > 1.1 && best < rtf*.98;
    $(root,"#ts").textContent = wear ? Math.round(bT/100)*100 + " h" : "run to failure";
    const ref = Math.min(cP, rtf), sav = wear ? 1 - best/ref : 1 - rtf/cP;
    $(root,"#sv").textContent = (sav >= 0 ? "" : "−") + Math.abs(Math.round(sav*100)) + "% cost per hour";
    $(root,"#nt").textContent = (wear ? `Fitted β > 1: parts wear out, so replacing them preventively pays; the cost per hour is lowest at about ${Math.round(bT/100)*100} operating hours. ` : `Fitted β close to 1, or failures cost little more than planned changes: failures are close to random in time, so early replacement only wastes parts. Run to failure and keep spares. `) +
      `Simulated records of ${N} part lives with Weibull scale ${ETA.toLocaleString("en-US")} h. Parts replaced preventively, or still running, are right-censored; the fit uses them as "survived at least this long".`;
    const col = C(root), cvs = root.querySelectorAll("canvas");
    { const [c,w,h] = prep(cvs[0]); const fr = frame(c,w,h,0,14000,0,1,{R:30, xt:[[0,"0 h"],[7000,"7,000"],[14000,"14,000 h"]], yt:[[0,"0"],[.5,"0.5"],[1,"1"]]});
      const ts = [...obs].sort((a,b) => a.t - b.t); let S = 1, nr = ts.length; const km = [[fr.sx(0), fr.sy(1)]];
      ts.forEach(o => { if (o.d){ km.push([fr.sx(o.t), fr.sy(S)]); S *= (1 - 1/nr); km.push([fr.sx(o.t), fr.sy(S)]); } nr--; });
      km.push([fr.sx(Math.min(14000, ts[ts.length-1].t)), fr.sy(S)]);
      line(c, km, css("--muted"), 1.4);
      const tr = [], ft = []; for (let t = 0; t <= 14000; t += 100){ tr.push([fr.sx(t), fr.sy(R(t, beta, ETA))]); ft.push([fr.sx(t), fr.sy(R(t, f.b, f.e))]); }
      line(c, tr, css("--faint"), 1.2, [4,4]); line(c, ft, col, 2.2);
      ts.filter(o => !o.d).forEach(o => { c.fillStyle = alpha(css("--ink"), .35); c.fillRect(fr.sx(o.t) - .5, fr.B - 6, 1, 6); });
      c.fillStyle = css("--muted"); c.fillText("ticks: censored records", fr.L + 6, fr.B - 10); }
    { const [c,w,h] = prep(cvs[1]); const vals = []; for (let T = 300; T <= 14000; T += 100) vals.push([T, cost(T, f.b, f.e, cr)]);
      const vmax = Math.min(Math.max(...vals.map(v => v[1])), best*4), vmin = best*.8;
      const fr = frame(c,w,h,0,14000,vmin,vmax,{L:92, R:30, xt:[[0,"0 h"],[7000,"T = 7,000"],[14000,"14,000 h"]], yt:[[best,"lowest"],[Math.min(rtf,vmax),"run to failure"]]});
      line(c, vals.map(([T,v]) => [fr.sx(T), fr.sy(Math.min(v, vmax))]), col, 2.2);
      if (rtf < vmax) line(c, [[fr.L, fr.sy(rtf)], [fr.R, fr.sy(rtf)]], css("--faint"), 1, [4,4]);
      c.strokeStyle = css("--lead"); c.lineWidth = 1.4; c.setLineDash([3,3]); c.beginPath(); c.moveTo(fr.sx(P), fr.T); c.lineTo(fr.sx(P), fr.B); c.stroke(); c.setLineDash([]);
      c.fillStyle = css("--lead"); c.fillText("current interval", Math.min(fr.sx(P) + 5, fr.R - 92), fr.T + 12);
      if (wear) dot(c, fr.sx(bT), fr.sy(best), 5, col); } };
  sim(); root.querySelectorAll("input").forEach(e => e.addEventListener("input", upd));
  $(root,"#new").onclick = () => { sim(); upd(); };
  return upd;
};
function lgam(x){ const g = [76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,.1208650973866179e-2,-.5395239384953e-5];
  let y = x, t = x + 5.5; t -= (x + .5)*Math.log(t); let s = 1.000000000190015; for (let j = 0; j < 6; j++) s += g[j]/++y; return -t + Math.log(2.5066282746310005*s/x); }

/* ============ Fitesa: who is about to reorder ============ */
LABS.reorder = root => {
  root.innerHTML = `<div class="lab-top">${slider("fx","Real against the dollar, last 4 weeks",-10,10,-4,1)}${slider("pp","Polypropylene price, last 4 weeks",-15,15,3,1)}${slider("hz","Horizon (weeks)",2,8,4)}<button id="new" type="button">New customer</button></div>
    ${plots(2, ["One customer: past orders and the weekly hazard of the next one", "Portfolio of 300 customers: orders captured when calling the top of each list"])}
    <div class="scores"><span>This customer, P(order in horizon) <b id="pc"></b></span><span>Top 20% of list captures, model <b id="cm"></b></span><span>Rhythm only <b id="cr"></b></span><span>Random calls <b id="cz"></b></span></div>
    <p class="labnote">Simulated customers, each with its own buying rhythm. The true weekly hazard rises as the time since the last order approaches the customer's usual interval, differs by customer, and shifts with the exchange rate for importing customers and with resin prices for price-sensitive ones (a weaker real makes Brazilian supply cheaper abroad; a resin rise pulls purchases forward). The model estimates that hazard with noise; "rhythm only" uses the interval alone.</p>`;
  let C0 = {}, P = [];
  const sig = x => 1/(1 + Math.exp(-x));
  const haz = (k, med, fx, pp, a = 0, ex = 1, ps = .5) => sig(-4.4 + 2.7*Math.min(k/med, 1.6) - .2*ex*fx + .1*ps*pp + a);
  const sim = () => { SEED = Math.floor(Math.random()*1e9);
    const med = 4 + Math.floor(rnd()*6), ords = []; let t = 0; while (t < 40){ t += Math.max(2, Math.round(med*(.7 + .6*rnd()))); if (t < 40) ords.push(t); }
    C0 = {med, ords, k: 40 - ords[ords.length-1]};
    P = Array.from({length:300}, () => { const m = 6 + rnd()*18; return {m, k: Math.floor(rnd()*m*1.3), a: 1.7*gauss(), e: .3*gauss(), ex: rnd() < .6 ? 1 : 0, ps: rnd(), u: Array.from({length:8}, rnd)}; }); };
  const upd = () => { const fx = +$(root,"#fx").value, pp = +$(root,"#pp").value, hz = +$(root,"#hz").value;
    $(root,"#fx-o").textContent = (fx > 0 ? "+" : "") + fx + "%"; $(root,"#pp-o").textContent = (pp > 0 ? "+" : "") + pp + "%"; $(root,"#hz-o").textContent = hz;
    const surv = (k, med, a, n) => { let s = 1; for (let j = 1; j <= n; j++) s *= 1 - haz(k + j, med, fx, pp, a); return 1 - s; };
    const pc = surv(C0.k, C0.med, 0, hz); $(root,"#pc").textContent = Math.round(pc*100) + "%";
    // portfolio: realized orders within horizon from true hazard
    const rows = P.map(c => { let ord = 0; for (let j = 1; j <= hz; j++){ if (c.u[j-1] < haz(c.k + j, c.m, fx, pp, c.a, c.ex, c.ps)){ ord = 1; break; } }
      const pm = (() => { let q = 1; for (let j = 1; j <= hz; j++) q *= 1 - haz(c.k + j, c.m, fx, pp, c.a + c.e, c.ex, c.ps); return 1 - q; })(), pr = (() => { let q = 1; for (let j = 1; j <= hz; j++) q *= 1 - sig(-4.4 + 2.7*Math.min((c.k + j)/c.m, 1.6)); return 1 - q; })();
      return {ord, pm, pr, z: rnd()}; });
    const tot = rows.reduce((s,r) => s + r.ord, 0) || 1;
    const curve = key => { const srt = [...rows].sort((a,b) => b[key] - a[key]); const out = [[0,0]]; let acc = 0; srt.forEach((r,i) => { acc += r.ord; out.push([(i+1)/srt.length, acc/tot]); }); return out; };
    const cm = curve("pm"), crv = curve("pr"), cz = curve("z"), at = (cv, q) => cv[Math.round(q*(cv.length-1))][1];
    $(root,"#cm").textContent = Math.round(at(cm,.2)*100) + "% of orders"; $(root,"#cr").textContent = Math.round(at(crv,.2)*100) + "%"; $(root,"#cz").textContent = Math.round(at(cz,.2)*100) + "%";
    const col = C(root), cvs = root.querySelectorAll("canvas");
    { const [c,w,h] = prep(cvs[0]); const fr = frame(c,w,h,0,40 + 8,0,1,{R:22, xt:[[0,"week 0"],[40,"now"],[48,"+8"]], yt:[[0,"0"],[.5,"0.5"],[1,"1"]]});
      C0.ords.forEach(t => { c.fillStyle = css("--ink"); c.fillRect(fr.sx(t) - 1.5, fr.B - 26, 3, 26); });
      c.fillStyle = css("--muted"); c.fillText(`orders, usual interval ≈ ${C0.med} weeks`, fr.L + 6, fr.B - 32);
      c.fillStyle = alpha(col, .12); c.fillRect(fr.sx(40), fr.T, fr.sx(40 + hz) - fr.sx(40), fr.B - fr.T);
      const pts = []; for (let j = 0; j <= 8; j++) pts.push([fr.sx(40 + j), fr.sy(haz(C0.k + j, C0.med, fx, pp))]);
      line(c, pts, col, 2.2); pts.forEach(([x,y]) => dot(c, x, y, 3, col));
      c.strokeStyle = css("--line2"); c.setLineDash([3,3]); c.beginPath(); c.moveTo(fr.sx(40), fr.T); c.lineTo(fr.sx(40), fr.B); c.stroke(); c.setLineDash([]); }
    { const [c,w,h] = prep(cvs[1]); const fr = frame(c,w,h,0,1,0,1,{R:22, xt:[[0,"0%"],[.2,"top 20%"],[1,"100%"]], yt:[[0,"0"],[.5,"50%"],[1,"100%"]]});
      line(c, cz.map(([x,y]) => [fr.sx(x), fr.sy(y)]), css("--faint"), 1.2, [4,4]);
      line(c, crv.map(([x,y]) => [fr.sx(x), fr.sy(y)]), css("--muted"), 1.6);
      line(c, cm.map(([x,y]) => [fr.sx(x), fr.sy(y)]), col, 2.4);
      c.strokeStyle = css("--line2"); c.beginPath(); c.moveTo(fr.sx(.2), fr.T); c.lineTo(fr.sx(.2), fr.B); c.stroke();
      c.fillStyle = col; c.fillText("model", fr.sx(.04), fr.sy(at(cm,.12)) - 8); c.fillStyle = css("--muted"); c.fillText("rhythm only", fr.sx(.44), fr.sy(at(crv,.44)) + 20); c.fillStyle = css("--faint"); c.fillText("random", fr.sx(.72), fr.sy(.72) + 20); } };
  sim(); root.querySelectorAll("input").forEach(e => e.addEventListener("input", upd));
  $(root,"#new").onclick = () => { sim(); upd(); };
  return upd;
};

/* ============ Navy: Newton's method for touchdown ============ */
LABS.landing = root => {
  root.innerHTML = `<div class="lab-top">${slider("amp","Deck heave amplitude (m)",0.2,3,1.2,0.1)}${slider("per","Heave period (s)",5,14,8,0.5)}${slider("vs","Sink rate (m/s)",0.5,4,2,0.1)}${slider("x0","Starting guess (s)",0,20,2,0.5)}</div>
    ${plots(2, ["Height above mean deck: aircraft (dashed) and deck (solid)", "Newton iterations: |f(t)| on a log scale"])}
    <div class="scores"><span>Touchdown at <b id="tt"></b></span><span>Relative contact speed <b id="vr"></b></span><span>Iterations <b id="it"></b></span><span>Deck moving <b id="dir"></b></span></div>
    <p class="labnote">A one-dimensional teaching model: the aircraft descends at a constant sink rate from 12 m while the deck heaves sinusoidally. Newton's method solves f(t) = z<sub>aircraft</sub>(t) − z<sub>deck</sub>(t) = 0. The delivered tool used more inputs (wind, thrust, speed, sea state) than this sketch.</p>`;
  const upd = () => { const A = +$(root,"#amp").value, P = +$(root,"#per").value, vs = +$(root,"#vs").value, x0 = +$(root,"#x0").value;
    [["amp",A.toFixed(1)],["per",P.toFixed(1)],["vs",vs.toFixed(1)],["x0",x0.toFixed(1)]].forEach(([k,v]) => $(root,`#${k}-o`).textContent = v);
    const w = 2*Math.PI/P, z0 = 12, phi = .7;
    const f = t => z0 - vs*t - A*Math.sin(w*t + phi), df = t => -vs - A*w*Math.cos(w*t + phi);
    let t = x0, its = [[t, Math.abs(f(t))]];
    for (let k = 0; k < 30 && Math.abs(f(t)) > 1e-9; k++){ const d = df(t); if (Math.abs(d) < 1e-9) break; t = t - f(t)/d; its.push([t, Math.abs(f(t))]); }
    // Newton finds a root near the guess; report the first contact by scanning too
    let first = null; for (let s = 0; s < 60; s += .002) if (f(s) <= 0){ first = s; break; }
    const deckV = A*w*Math.cos(w*t + phi), rel = vs + deckV;
    $(root,"#tt").textContent = t.toFixed(3) + " s" + (first !== null && Math.abs(first - t) > .05 ? ` (first contact ${first.toFixed(2)} s)` : "");
    $(root,"#vr").textContent = Math.abs(rel).toFixed(2) + " m/s"; $(root,"#it").textContent = its.length - 1; $(root,"#dir").textContent = deckV > 0 ? "up, toward the aircraft" : "down, away from it";
    const col = C(root), cvs = root.querySelectorAll("canvas"), T = Math.max(14, z0/vs + 3);
    { const [c,wd,h] = prep(cvs[0]); const fr = frame(c,wd,h,0,T,-A-1,z0+1,{xt:[[0,"0 s"],[T/2,(T/2).toFixed(0)+" s"],[T,T.toFixed(0)+" s"]], yt:[[0,"0 m"],[z0,z0+" m"]]});
      const deck = [], air = []; for (let s = 0; s <= T; s += T/300){ deck.push([fr.sx(s), fr.sy(A*Math.sin(w*s+phi))]); air.push([fr.sx(s), fr.sy(z0 - vs*s)]); }
      line(c, deck, css("--phys"), 2); line(c, air, col, 1.6, [6,4]);
      its.forEach(([x],i) => { if (x >= 0 && x <= T) dot(c, fr.sx(x), fr.sy(z0 - vs*x), i === its.length-1 ? 6 : 3.5, i === its.length-1 ? col : css("--faint")); }); }
    { const [c,wd,h] = prep(cvs[1]); const n = its.length, ys = its.map(([,e]) => Math.log10(Math.max(e, 1e-12)));
      const fr = frame(c,wd,h,0,Math.max(1,n-1),-12,Math.max(1,Math.ceil(Math.max(...ys))),{xt:[[0,"0"],[Math.max(1,n-1),String(Math.max(1,n-1))]], yt:[[0,"1"],[-6,"10⁻⁶"],[-12,"10⁻¹²"]]});
      line(c, ys.map((y,i) => [fr.sx(i), fr.sy(y)]), col, 2); ys.forEach((y,i) => dot(c, fr.sx(i), fr.sy(y), 3.5, col)); } };
  root.querySelectorAll("input").forEach(e => e.addEventListener("input", upd));
  return upd;
};

/* ============ Mercado Livre: fill from a photo via a point-density heat map ============ */
LABS.thermal = root => {
  root.innerHTML = `<div class="lab-top">${slider("dep","True cargo depth (share of trailer)",5,100,55)}${slider("ev","Stack evenness",0,100,70)}${slider("bw","Kernel bandwidth h (px)",3,24,10)}${slider("th","Density threshold",10,80,35)}<button id="new" type="button">New truck</button></div>
    ${plots(2, ["The driver's photo, rectified to the door frame, with detected feature points", "Kernel density heat map and the occupancy mask"])}
    <div class="scores"><span>Estimated fill <b id="est"></b></span><span>True fill <b id="tru"></b></span><span>Error <b id="err"></b></span><span>Cargo face depth <b id="dz"></b></span><span>Decision <b id="dec"></b></span></div>
    <p class="labnote">A synthetic trailer 13.6 m long photographed from 2.5 m behind the doors. Boxes produce corners and edges; walls and floor produce only sparse noise. Feature points are smoothed with a Gaussian kernel into a density map, thresholded into an occupancy mask, and the apparent size of the cargo face against the door frame gives its depth by the pinhole relation z = z₀(1/r − 1). Fill = occupied share of the face × (L − z)/L.</p>`;
  const Lm = 13.6, z0 = 2.5; let seed = 3;
  const upd = () => { const dep = +$(root,"#dep").value/100, ev = +$(root,"#ev").value/100, bw = +$(root,"#bw").value, thq = +$(root,"#th").value/100;
    $(root,"#dep-o").textContent = Math.round(dep*100) + "%"; $(root,"#ev-o").textContent = Math.round(ev*100) + "%"; $(root,"#bw-o").textContent = bw; $(root,"#th-o").textContent = Math.round(thq*100) + "%";
    const cvs = root.querySelectorAll("canvas"), col = C(root);
    const [c,w,h] = prep(cvs[0]); const [c2] = prep(cvs[1]);
    const zf = Lm*(1 - dep), s = z0/(z0 + zf), sB = z0/(z0 + Lm), cx = w/2, cy = h/2;
    const face = {x: cx - s*w/2, y: cy - s*h/2, w: s*w, h: s*h}, back = {x: cx - sB*w/2, y: cy - sB*h/2, w: sB*w, h: sB*h};
    SEED = seed; const pts = [];
    // walls
    const poly = (pp, fill) => { c.fillStyle = fill; c.beginPath(); pp.forEach(([x,y],i) => i ? c.lineTo(x,y) : c.moveTo(x,y)); c.closePath(); c.fill(); };
    poly([[0,0],[w,0],[face.x+face.w,face.y],[face.x,face.y]], "#c9ccd1"); poly([[0,h],[w,h],[face.x+face.w,face.y+face.h],[face.x,face.y+face.h]], "#9aa0a8");
    poly([[0,0],[face.x,face.y],[face.x,face.y+face.h],[0,h]], "#b5b9bf"); poly([[w,0],[face.x+face.w,face.y],[face.x+face.w,face.y+face.h],[w,h]], "#b5b9bf");
    c.fillStyle = "#d8dadd"; c.fillRect(face.x, face.y, face.w, face.h);
    if (dep < .99){ c.fillStyle = "#e3e4e6"; c.fillRect(back.x, back.y, back.w, back.h); }
    // cargo face: columns of boxes with heights
    let occ = 0; const ncol = 9, cw = face.w/ncol;
    if (dep > .02) for (let j = 0; j < ncol; j++){ const hf = Math.min(1, ev + (1 - ev)*rnd()*1.0 + (1-ev)*.1), ch = face.h*hf; occ += hf/ncol;
      let y = face.y + face.h; while (y > face.y + face.h - ch + 2){ const bh = Math.min(y - (face.y + face.h - ch), face.h*(.12 + .1*rnd())); if (bh < 2) break;
        const x0 = face.x + j*cw + 1, ww = cw - 2, y0 = y - bh; c.fillStyle = `hsl(${30 + 8*rnd()},${38 + 10*rnd()}%,${58 + 10*rnd()}%)`; c.fillRect(x0, y0, ww, bh - 1);
        c.strokeStyle = "rgba(60,40,20,.55)"; c.lineWidth = 1; c.strokeRect(x0 + .5, y0 + .5, ww - 1, bh - 2);
        const crn = [[x0,y0],[x0+ww,y0],[x0,y0+bh],[x0+ww,y0+bh]]; crn.forEach(p => pts.push(p));
        for (let q = 0; q < ww; q += 5) { pts.push([x0 + q, y0 + rnd()]); if (rnd() < .5) pts.push([x0 + q, y0 + bh - 1]); }
        for (let q = 0; q < bh; q += 6) pts.push([x0 + rnd(), y0 + q]);
        if (rnd() < .7){ const lx = x0 + ww*(.2 + .4*rnd()), ly = y0 + bh*(.3 + .3*rnd()); c.fillStyle = "#f6f2ea"; c.fillRect(lx, ly, ww*.3, bh*.22); for (let q = 0; q < 6; q++) pts.push([lx + rnd()*ww*.3, ly + rnd()*bh*.22]); }
        y = y0; } }
    for (let q = 0; q < 70; q++) pts.push([rnd()*w, rnd()*h]); // noise on walls and floor
    pts.forEach(([x,y]) => { c.fillStyle = alpha(col, .85); c.fillRect(x - 1, y - 1, 2.2, 2.2); });
    c.strokeStyle = "#fff"; c.lineWidth = 1; c.setLineDash([4,3]); c.strokeRect(face.x, face.y, face.w, face.h); c.setLineDash([]);
    // KDE on a grid
    const G = 4, gx = Math.ceil(w/G), gy = Math.ceil(h/G), Dn = new Float32Array(gx*gy), R3 = Math.ceil(3*bw/G);
    pts.forEach(([x,y]) => { const ix = Math.floor(x/G), iy = Math.floor(y/G);
      for (let a = -R3; a <= R3; a++) for (let b = -R3; b <= R3; b++){ const X = ix + a, Y = iy + b; if (X < 0 || Y < 0 || X >= gx || Y >= gy) continue; const d2 = ((a*G)**2 + (b*G)**2)/(bw*bw); Dn[Y*gx + X] += Math.exp(-.5*d2); } });
    let mx = 0; for (const v of Dn) if (v > mx) mx = v;
    const thr = thq*mx; let minx = 1e9, maxx = -1e9, area = 0;
    const ramp = v => { const A = [[12,20,60],[70,30,120],[200,50,90],[245,150,60],[252,240,170]], x = Math.max(0, Math.min(.999, v))*4, i = Math.floor(x), f = x - i; return `rgb(${A[i].map((q,k) => Math.round(q + (A[i+1][k]-q)*f)).join(",")})`; };
    for (let Y = 0; Y < gy; Y++) for (let X = 0; X < gx; X++){ const v = Dn[Y*gx + X]/mx; c2.fillStyle = ramp(Math.sqrt(v)); c2.fillRect(X*G, Y*G, G + .5, G + .5);
      if (Dn[Y*gx + X] >= thr){ area += G*G; const xx = X*G; if (xx < minx) minx = xx; if (xx + G > maxx) maxx = xx + G; } }
    c2.strokeStyle = "rgba(255,255,255,.9)"; c2.lineWidth = 1;
    for (let Y = 0; Y < gy; Y++) for (let X = 0; X < gx; X++){ const on = Dn[Y*gx + X] >= thr; if (!on) continue;
      const nb = [[1,0],[-1,0],[0,1],[0,-1]].some(([a,b]) => { const X2 = X + a, Y2 = Y + b; return X2 < 0 || Y2 < 0 || X2 >= gx || Y2 >= gy || Dn[Y2*gx + X2] < thr; });
      if (nb){ c2.fillStyle = "rgba(255,255,255,.95)"; c2.fillRect(X*G + 1, Y*G + 1, G - 2, G - 2); } }
    // estimate
    let est = 0, zhat = Lm;
    if (area > 0 && maxx > minx){ const r = Math.min(1, (maxx - minx)/w); zhat = Math.max(0, Math.min(Lm, z0*(1/r - 1))); const rr2 = Math.max(.02, r); const a = Math.min(1, area/(rr2*w*rr2*h)); est = a*(Lm - zhat)/Lm; }
    const tru = dep > .02 ? occ*dep : 0;
    $(root,"#est").textContent = Math.round(est*100) + "%"; $(root,"#tru").textContent = Math.round(tru*100) + "%";
    $(root,"#err").textContent = (est >= tru ? "+" : "−") + Math.abs(Math.round((est - tru)*100)) + " pp";
    $(root,"#dz").textContent = `${zhat.toFixed(1)} m (true ${zf.toFixed(1)} m)`;
    $(root,"#dec").textContent = est < .6 ? "hold, take more cargo" : "dispatch"; };
  root.querySelectorAll("input").forEach(e => e.addEventListener("input", upd));
  $(root,"#new").onclick = () => { seed = Math.floor(Math.random()*1e9); upd(); };
  return upd;
};

/* ============ GRACE: retrieval over a patient record ============ */
LABS.rag = root => {
  const notes = [
    ["2019-03","Primary care","Type 2 diabetes diagnosed. HbA1c 8.1%. Metformin started."],
    ["2019-09","Primary care","HbA1c 7.2%. Mild peripheral neuropathy in both feet."],
    ["2020-06","Cardiology","Hypertension. Losartan started. Echocardiogram normal."],
    ["2021-02","Emergency","Fall at home. Wrist sprain. No fracture on x-ray."],
    ["2021-11","Primary care","HbA1c 7.9%. Reports missed metformin doses."],
    ["2022-05","Ophthalmology","Mild non-proliferative diabetic retinopathy."],
    ["2023-01","Nephrology","eGFR 52. Albuminuria. Losartan dose increased."],
    ["2023-08","Primary care","Influenza vaccine. Blood pressure 138/86."],
    ["2024-04","Nephrology","eGFR 44. Metformin dose reduced for kidney function."],
    ["2024-10","Emergency","Hypoglycaemia episode after skipped meal."],
    ["2025-03","Primary care","HbA1c 7.4%. Foot exam: reduced sensation, no ulcer."]];
  const qs = {"Is metformin still safe for this patient?":"metformin kidney egfr dose safe", "How has diabetes control changed?":"hba1c diabetes control metformin", "Any risk of foot complications?":"foot neuropathy sensation ulcer", "What about blood pressure?":"hypertension losartan blood pressure"};
  root.innerHTML = `<div class="lab-top"><label>Question <select id="q">${Object.keys(qs).map(q => `<option>${q}</option>`).join("")}</select></label>${slider("rec","Recency weight",0,100,40)}${slider("k","Passages retrieved",1,6,3)}</div>
    <div style="padding:1rem 1.2rem" id="res"></div>
    <p class="labnote">A fictional record of eleven notes. Retrieval scores each note by TF-IDF cosine similarity to the question, blended with an exponential recency weight. In GRACE the same step fed a language model with only the retrieved passages and their dates, so every statement could cite its source note.</p>`;
  const tok = s => s.toLowerCase().replace(/[^a-z0-9 ]/g," ").split(/\s+/).filter(w => w.length > 2);
  const docs = notes.map(n => tok(n[1] + " " + n[2])), df = {};
  docs.forEach(d => new Set(d).forEach(w => df[w] = (df[w] || 0) + 1));
  const vec = ws => { const v = {}; ws.forEach(w => v[w] = (v[w] || 0) + 1); for (const w in v) v[w] *= Math.log(1 + notes.length/(df[w] || .5)); return v; };
  const cos = (a,b) => { let s = 0, na = 0, nb = 0; for (const w in a){ na += a[w]**2; if (b[w]) s += a[w]*b[w]; } for (const w in b) nb += b[w]**2; return na && nb ? s/Math.sqrt(na*nb) : 0; };
  const dv = docs.map(vec);
  const upd = () => { const q = $(root,"#q").value, r = +$(root,"#rec").value/100, k = +$(root,"#k").value; $(root,"#rec-o").textContent = Math.round(r*100) + "%"; $(root,"#k-o").textContent = k;
    const qv = vec(tok(qs[q])), last = 2025.25;
    const sc = notes.map((n,i) => { const y = +n[0].slice(0,4) + (+n[0].slice(5) - 1)/12, rec = Math.exp(-(last - y)/2); return {i, s: (1-r)*cos(qv, dv[i]) + r*.35*rec}; }).sort((a,b) => b.s - a.s);
    const top = new Set(sc.slice(0,k).map(x => x.i));
    $(root,"#res").innerHTML = `<ol style="list-style:none;padding:0;margin:0">${notes.map((n,i) => `<li style="display:grid;grid-template-columns:5.5rem 7.5rem 1fr 3.5rem;gap:.8rem;padding:.45rem .6rem;border-radius:8px;font-size:.92rem;${top.has(i) ? "background:color-mix(in srgb,var(--c) 12%,transparent);" : "color:var(--faint);"}">
      <span>${n[0]}</span><span>${n[1]}</span><span>${n[2]}</span><span style="text-align:right">${(sc.find(x => x.i === i).s).toFixed(2)}</span></li>`).join("")}</ol>`; };
  root.querySelectorAll("input,select").forEach(e => e.addEventListener("input", upd));
  return upd;
};

/* ============ IBL: holding and revising a prior ============ */
LABS.belief = root => {
  root.innerHTML = `<div class="lab-top">${slider("tau","Choice-history memory τ (trials)",1,40,8)}${slider("lam","Bayesian hazard rate",1,10,2)}<button id="new" type="button">New session</button></div>
    ${plots(1, ["Probability the stimulus appears on the left: true block (grey), choice-history model (colour), Bayesian change-point observer (dashed)"])}
    <div class="scores"><span>Choice-history fit (log-lik. per trial) <b id="ll1"></b></span><span>Bayesian observer fit <b id="ll2"></b></span><span>Trials to cross 50% after a switch <b id="lag"></b></span></div>
    <p class="labnote">A simulated session in the structure of the IBL task: blocks where the stimulus is on the left 80% or 20% of the time, with random block lengths. The simulated mouse follows a choice-history rule with τ = 6. The real analysis compared such models on held-out sessions from 107 mice.</p>`;
  let blocks, choices;
  const sim = () => { SEED = Math.floor(Math.random()*1e9); blocks = []; let p = rnd() < .5 ? .8 : .2;
    while (blocks.length < 600){ const L = 20 + Math.floor(rnd()*80); for (let i = 0; i < L; i++) blocks.push(p); p = 1 - p; } blocks.length = 600;
    choices = []; let e = .5; blocks.forEach(pb => { const side = rnd() < pb ? 1 : 0, contrast = rnd() < .3 ? 0 : 1;
      const pc = contrast ? (side ? .95 : .05) : e; const ch = rnd() < pc ? 1 : 0; choices.push({side, contrast, ch}); e += (ch - e)/6; }); };
  const upd = () => { const tau = +$(root,"#tau").value, lam = +$(root,"#lam").value/100; $(root,"#tau-o").textContent = tau; $(root,"#lam-o").textContent = (lam*100).toFixed(0) + "%";
    const h1 = [], h2 = []; let e = .5, post = .5, ll1 = 0, ll2 = 0, n0 = 0;
    choices.forEach(({side, contrast, ch}) => { h1.push(e); h2.push(post);
      if (!contrast){ n0++; ll1 += Math.log(Math.max(1e-6, ch ? e : 1-e)); ll2 += Math.log(Math.max(1e-6, ch ? .2 + .6*post : .8 - .6*post)); }
      e += (ch - e)/tau;
      const pr = post*(1-lam) + (1-post)*lam; const lL = side ? .8 : .2, lR = side ? .2 : .8; post = pr*lL/(pr*lL + (1-pr)*lR); });
    $(root,"#ll1").textContent = (ll1/n0).toFixed(3); $(root,"#ll2").textContent = (ll2/n0).toFixed(3);
    let lags = []; for (let t = 1; t < 600; t++) if (blocks[t] !== blocks[t-1]){ for (let k = t; k < Math.min(600, t + 80); k++){ if ((blocks[t] > .5) === (h1[k] > .5)){ lags.push(k - t); break; } } }
    lags.sort((a,b) => a-b); $(root,"#lag").textContent = lags.length ? lags[Math.floor(lags.length/2)] : "–";
    const [c,w,h] = prep(root.querySelector("canvas")); const f = frame(c,w,h,0,599,0,1,{xt:[[0,"trial 0"],[300,"300"],[599,"600"]], yt:[[0,"0"],[.5,".5"],[1,"1"]]});
    line(c, blocks.map((p,i) => [f.sx(i), f.sy(p)]), css("--line2"), 2);
    line(c, h2.map((p,i) => [f.sx(i), f.sy(.2 + .6*p)]), css("--muted"), 1.2, [4,3]);
    line(c, h1.map((p,i) => [f.sx(i), f.sy(p)]), C(root), 1.6); };
  sim(); root.querySelectorAll("input").forEach(e => e.addEventListener("input", upd)); $(root,"#new").onclick = () => { sim(); upd(); };
  return upd;
};

/* ============ TIA1: FRAP recovery ============ */
LABS.frap = root => {
  root.innerHTML = `<div class="lab-top"><button data-p="liquid" type="button" aria-pressed="true">Fresh granule</button><button data-p="aged" type="button" aria-pressed="false">Hardened granule</button><button data-p="tudca" type="button" aria-pressed="false">Hypothesis: with TUDCA</button>
    ${slider("mf","Mobile fraction",5,100,85)}${slider("th","Half-time t½ (s)",1,60,4)}</div>
    ${plots(1, ["Normalized fluorescence after photobleaching: simulated measurement (dots) and fitted recovery (line)"])}
    <div class="scores"><span>Fitted mobile fraction <b id="fm"></b></span><span>Fitted t½ <b id="ft"></b></span><span>Immobile fraction <b id="im"></b></span><span>Reading <b id="rd"></b></span></div>
    <p class="labnote">Simulated data from I(t) = M<sub>f</sub>(1 − e<sup>−t·ln2/t½</sup>) with measurement noise, fitted by least squares on a grid. The presets illustrate the hypothesis under test; they are not results.</p>`;
  const P = {liquid:[85,4], aged:[30,28], tudca:[70,7]};
  const upd = () => { const mf = +$(root,"#mf").value/100, th = +$(root,"#th").value; $(root,"#mf-o").textContent = Math.round(mf*100) + "%"; $(root,"#th-o").textContent = th + " s";
    SEED = 5; const ts = Array.from({length:61}, (_,i) => i*2), ys = ts.map(t => mf*(1 - Math.exp(-t*Math.LN2/th)) + .03*gauss());
    let best = [1e9,0,0]; for (let m = .05; m <= 1.001; m += .01) for (let h = 1; h <= 60; h += .5){ let s = 0; ts.forEach((t,i) => { const e = m*(1 - Math.exp(-t*Math.LN2/h)) - ys[i]; s += e*e; }); if (s < best[0]) best = [s,m,h]; }
    $(root,"#fm").textContent = Math.round(best[1]*100) + "%"; $(root,"#ft").textContent = best[2].toFixed(1) + " s"; $(root,"#im").textContent = Math.round((1-best[1])*100) + "%";
    $(root,"#rd").textContent = best[1] > .65 && best[2] < 10 ? "liquid-like, fast exchange" : best[1] < .45 ? "solid-like, most protein trapped" : "intermediate";
    const [c,w,h] = prep(root.querySelector("canvas")); const f = frame(c,w,h,0,120,0,1.1,{xt:[[0,"0 s"],[60,"60 s"],[120,"120 s"]], yt:[[0,"0"],[.5,".5"],[1,"1"]]});
    ys.forEach((y,i) => dot(c, f.sx(ts[i]), f.sy(y), 2.8, css("--muted")));
    line(c, Array.from({length:121}, (_,t) => [f.sx(t), f.sy(best[1]*(1 - Math.exp(-t*Math.LN2/best[2])))]), C(root), 2.2); };
  root.querySelectorAll("button[data-p]").forEach(b => b.onclick = () => { root.querySelectorAll("button[data-p]").forEach(x => x.setAttribute("aria-pressed","false")); b.setAttribute("aria-pressed","true");
    const [m,t] = P[b.dataset.p]; $(root,"#mf").value = m; $(root,"#th").value = t; upd(); });
  root.querySelectorAll("input").forEach(e => e.addEventListener("input", upd));
  return upd;
};

/* ============ Scarring: shift-share exposure ============ */
LABS.shift = root => {
  const dest = ["China","EU","US","Mercosur","Africa"], CT = [["Chile",[.38,.18,.14,.12,.02]],["Mexico",[.03,.06,.80,.02,.01]],["Kenya",[.04,.30,.08,.0,.35]],["Vietnam",[.17,.17,.29,.01,.02]],["Brazil",[.31,.14,.11,.13,.05]]];
  root.innerHTML = `<div class="lab-top">${dest.map((d,i) => slider("g"+i, d + " demand growth", -10, 15, [6,1,2,0,4][i])).join("")}</div>
    ${plots(1, ["Exposure of each country = Σ (export share to market) × (that market's demand growth), using fixed historical shares"])}
    <p class="labnote">Illustrative export shares. In the study, shares come from CEPII BACI trade data in a base period before each cohort enters the labour market, so the shock depends on foreign demand, not on choices made inside the country.</p>`;
  const upd = () => { const g = dest.map((_,i) => +$(root,"#g"+i).value/100); dest.forEach((_,i) => $(root,`#g${i}-o`).textContent = (g[i]*100).toFixed(0) + "%");
    const ex = CT.map(([n,s]) => [n, s.reduce((a,v,i) => a + v*g[i], 0)]);
    const [c,w,h] = prep(root.querySelector("canvas")); const f = frame(c,w,h,0,CT.length,-.1,.15,{L:70, xt:[], yt:[[-.1,"−10%"],[0,"0"],[.15,"+15%"]]});
    ex.forEach(([n,v],i) => { const x = f.sx(i + .2), x2 = f.sx(i + .8); c.fillStyle = v >= 0 ? C(root) : css("--lead");
      c.fillRect(x, Math.min(f.sy(v), f.sy(0)), x2 - x, Math.abs(f.sy(v) - f.sy(0)));
      c.fillStyle = css("--ink"); c.textAlign = "center"; c.fillText(n, (x+x2)/2, f.B + 17); c.fillText((v*100).toFixed(1) + "%", (x+x2)/2, (v >= 0 ? f.sy(v) - 6 : f.sy(v) + 15)); c.textAlign = "left"; }); };
  root.querySelectorAll("input").forEach(e => e.addEventListener("input", upd));
  return upd;
};

/* ============ Activation to livelihoods: one programme along the outcome chain (published estimates) ============ */
LABS.ladder = root => {
  /* [direction, headline, detail]: up, flat (no change detected), down, null (outside this comparison) */
  const P = [
    ["Jordan, wage voucher", "Employers received a voucher covering a young graduate's wage for six months.",
      [["up","+39.5 pp","employed at six months, while the voucher was active (SE 3.5)"], null, null, ["flat","+1.5 pp","employed at 27 months (SE 3.3)"]],
      "The jobs lasted as long as the voucher."],
    ["Côte d'Ivoire, apprenticeship", "A wage subsidy, a firm, vocational training, a contract and a certificate.",
      [["up","+36.5 pp","in an apprenticeship at two years (SE 2.2)"], ["up","0.74 to 0.77","additional positions per apprentice placed, after displacement"], ["up","+15%","labour earnings, against the control mean"], ["up","+9,394 CFA","earnings four years after the offer (SE 3,928)"]],
      "Mostly new positions, and an income gain that lasted."],
    ["Rwanda, entrepreneurship education", "Secondary-school teachers were trained intensively in active entrepreneurship teaching.",
      [["up","+4.5 pp","of students running a business (SE 2.2)"], ["down","−5.0 pp","in wage work (SE 1.8)"], ["flat","−US$0.77","earnings over two months (SE 0.74)"], null],
      "Students moved from wages to business and earned the same."],
    ["Ethiopia, factory job", "Applicants for industrial work were offered the job by lottery.",
      [["up","+10.8 pp","in industrial work in the past month (SE 3.4)"], ["down","−0.19 SD","physical health (SE 0.07)"], ["flat","+3.05 birr","weekly cash earnings (SE 4.48)"], null],
      "More factory work, the same pay and worse health."],
    ["Uganda, group grants", "Groups of young people received cash for training and business assets.",
      [["up","Higher","skilled-trade work and business assets"], null, ["up","+18,200 shillings","a month at four years (SE 5,000)"], ["flat","+4,200 shillings","a month at nine years (SE 8,500)"]],
      "Earnings rose early; by year nine the control group had caught up."],
    ["United States, Job Corps", "Residential education, vocational training, health care and help finding work.",
      [["up","+3.0 pp","of weeks employed in year four (SE 0.8)"], ["up","+12.9 pp","with a diploma or GED (SE 1.1)"], ["up","+US$15.91","weekly earnings (SE 3.87)"], ["up","Four years","after assignment, the gain was still there"]],
      "A costly, complete programme with gains at four years."]];
  const R = ["Activity", "Quality and additionality", "Livelihood", "After support ends"];
  const M = {up:"M5 14 12 7l7 7", flat:"M4 12h16", down:"M5 10l7 7 7-7"}, W = {up:"Rose", flat:"No change detected", down:"Fell"};
  root.innerHTML = `<div class="ld-tabs" role="tablist" aria-label="Programme">${P.map((p,i) => `<button role="tab" type="button" aria-selected="${!i}" data-i="${i}">${p[0]}</button>`).join("")}</div>
    <p class="ld-what"></p><ol class="ld"></ol><p class="ld-sum"></p>
    <p class="labnote">Offer effects from the paper's re-estimates, in each trial's own unit. pp: percentage points. SE: standard error.</p>`;
  const show = i => { const [n, what, steps, sum] = P[i];
    root.querySelectorAll(".ld-tabs button").forEach((b,k) => b.setAttribute("aria-selected", k === i));
    $(root,".ld-what").textContent = what; $(root,".ld-sum").textContent = sum;
    $(root,".ld").innerHTML = steps.map((s,k) => s ? `<li class="${s[0]}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${M[s[0]]}"/></svg><div><span>${R[k]}</span><b>${s[1]}</b><p>${s[2]}</p><em>${W[s[0]]}</em></div></li>` : `<li class="na"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="2.5"/></svg><div><span>${R[k]}</span><p>No headline estimate</p></div></li>`).join(""); };
  root.querySelector(".ld-tabs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) show(+b.dataset.i); });
  show(0);
  return () => {};
};

/* ============ CMI: maturity matrix ============ */
LABS.cmi = root => {
  const ind = [["e1","Federated enterprises per higher-education institution",0,60,12,"%"],["e2","Academic fields represented (diversity score)",1,5,2,""],["e3","Enterprises attending national events",0,100,40,"%"],
    ["g1","Evolution balance (net maturity flow)",-100,100,-10,"/100"],["g2","Human-capital management check",0,100,45,""],["g3","Financial sustainability",0,100,50,""],
    ["i1","Average holistic impact score",0,100,40,""],["i2","Impact projects",0,100,15,"%"],["i3","People benefited (index)",0,100,30,""]];
  root.innerHTML = `<div class="lab-top" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(17rem,1fr));gap:.6rem 1.4rem">
    <div style="grid-column:1/-1;display:flex;gap:.5rem;flex-wrap:wrap"><button data-p="em" type="button">Emerging example</button><button data-p="sc" type="button">Fast-scaling example</button><button data-p="nl" type="button">Small and strong example</button><button data-p="mo" type="button">Mature example</button></div>
    ${ind.map(([id,l,mn,mx,v]) => slider(id,l,mn,mx,v)).join("")}</div>
    ${plots(2, ["Where the confederation sits", "Pillar scores (0–100)"])}
    <div class="scores"><span>Network penetration <b id="px"></b></span><span>Quality and development <b id="py"></b></span><span>Cluster <b id="cl"></b></span><span>Mentorship prescription <b id="rx"></b></span></div>
    <p class="labnote">Indicators and clusters follow the CMI design document. Normalization and equal weights here are simplifications for the demo; in the pilot, thresholds are set with the confederations.</p>`;
  const presets = {em:[4,1,25,-30,25,20,30,10,10], sc:[45,2,30,-40,35,30,30,10,40], nl:[8,4,85,50,80,80,75,40,30], mo:[48,5,80,55,85,80,80,45,70]};
  const upd = () => { const v = {}; ind.forEach(([id,,mn,mx,,u]) => { v[id] = +$(root,"#"+id).value; $(root,`#${id}-o`).textContent = v[id] + (u === "/100" ? "" : u); });
    const n = (x,a,b) => Math.max(0, Math.min(100, (x-a)/(b-a)*100));
    const E = (n(v.e1,0,50) + n(v.e2,1,5) + n(v.e3,0,100))/3, G = (n(v.g1,-100,100) + v.g2 + v.g3)/3, I = (v.i1 + v.i2 + v.i3)/3;
    const X = E, Y = (n(v.g2,0,100) + n(v.g3,0,100) + v.i1 + n(v.g1,-100,100))/4;
    const cl = Y >= 50 ? (X >= 50 ? "Mature orchestrator" : "Niche leader") : (X >= 50 ? "Scaling" : "Emerging");
    const rx = {"Mature orchestrator":"mentor others", "Niche leader":"ecosystem growth", "Scaling":"focus on quality", "Emerging":"incubation and governance basics"}[cl];
    $(root,"#px").textContent = Math.round(X); $(root,"#py").textContent = Math.round(Y); $(root,"#cl").textContent = cl; $(root,"#rx").textContent = rx;
    const cvs = root.querySelectorAll("canvas"), col = C(root);
    { const [c,w,h] = prep(cvs[0]); const f = frame(c,w,h,0,100,0,100,{xt:[[0,"0"],[50,"penetration"],[100,"100"]], yt:[[0,"0"],[50,"quality"],[100,"100"]], L:56});
      [["Emerging",25,25],["Niche leaders",25,75],["Scaling",75,25],["Mature orchestrators",75,75]].forEach(([s,x,y]) => { c.fillStyle = css("--faint"); c.textAlign = "center"; c.fillText(s, f.sx(x), f.sy(y)); });
      c.textAlign = "left"; c.strokeStyle = css("--line2"); c.setLineDash([4,4]); c.beginPath(); c.moveTo(f.sx(50), f.T); c.lineTo(f.sx(50), f.B); c.moveTo(f.L, f.sy(50)); c.lineTo(f.R, f.sy(50)); c.stroke(); c.setLineDash([]);
      dot(c, f.sx(X), f.sy(Y), 9, col); }
    { const [c,w,h] = prep(cvs[1]); const f = frame(c,w,h,0,3,0,100,{xt:[], yt:[[0,"0"],[50,"50"],[100,"100"]]});
      [["Ecosystem",E,css("--phys")],["Governance",G,css("--sys")],["Impact",I,css("--life")]].forEach(([s,val,cc],i) => { const x = f.sx(i + .2), x2 = f.sx(i + .8);
        c.fillStyle = cc; c.fillRect(x, f.sy(val), x2 - x, f.B - f.sy(val)); c.fillStyle = css("--ink"); c.textAlign = "center"; c.fillText(s, (x+x2)/2, f.B + 17); c.fillText(Math.round(val), (x+x2)/2, f.sy(val) - 6); c.textAlign = "left"; }); } };
  root.querySelectorAll("button[data-p]").forEach(b => b.onclick = () => { presets[b.dataset.p].forEach((x,i) => $(root,"#"+ind[i][0]).value = x); upd(); });
  root.querySelectorAll("input").forEach(e => e.addEventListener("input", upd));
  return upd;
};

/* ============ CMI: evolution balance calculator ============ */
LABS.flow = root => {
  const w = [3,2.5,1.5,1.5,1.5];
  root.innerHTML = `<div class="lab-top" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.5rem 1.4rem">
    ${[1,2,3,4,5].map(k => slider("t"+k, `C${k} at start`, 0, 200, [120,80,50,25,10][k-1]) + (k < 5 ? slider("u"+k, `C${k} moved up`, 0, 100, [20,12,6,3][k-1]) : "<span></span>") + slider("d"+k, k < 5 ? `Fell into C${k}` : "C5 that regressed", 0, 100, [8,6,4,2,0][k-1])).join("")}</div>
    <div class="scores"><span>Evolution balance <b id="eb"></b></span><span>Reading <b id="er"></b></span></div>
    <p class="labnote">Score = Σ w<sub>k</sub>·(Up<sub>k</sub> − Down<sub>k</sub>)/Total<sub>k</sub>, with weights 3, 2.5, 1.5, 1.5, 1.5 and only the downward term for C5, as in the CMI design. Positive means the network's enterprises are maturing on balance.</p>`;
  const upd = () => { let s = 0; for (let k = 1; k <= 5; k++){ const T = +$(root,"#t"+k).value, U = k < 5 ? +$(root,"#u"+k).value : 0, D = +$(root,"#d"+k).value;
      $(root,"#t"+k+"-o").textContent = T; if (k < 5) $(root,"#u"+k+"-o").textContent = U; $(root,"#d"+k+"-o").textContent = D; if (T) s += w[k-1]*(U - D)/T; }
    $(root,"#eb").textContent = (s >= 0 ? "+" : "−") + Math.abs(s).toFixed(2); $(root,"#er").textContent = s >= .5 ? "mentor-level upward movement" : s > 0 ? "healthy, maturing" : "regressing on balance"; };
  root.querySelectorAll("input").forEach(e => e.addEventListener("input", upd));
  return upd;
};

/* ============ GCMP: the six months ============ */
LABS.gcmp = root => {
  const M = [["September","Governance and legal foundations","Legal (all clusters), Financial (clusters 1–2). Baseline GCMM assessment."],
    ["October","HR and internal organization","Human Resources (all clusters)."],["November","Network development and JE support","Enlargement and Development (clusters 1–3). Mid-programme check-in."],
    ["December","Partnerships and visibility","Partnerships, Public Affairs and Communication."],["January","Strategy and performance","Strategy (all clusters)."],
    ["February","Sustainability and handover","All dimensions, clusters 3–4 focus. Final GCMM assessment."]];
  const A = [["Check-in",5],["Action-item review",10],["Topic deep-dive",50],["GCMM self-assessment",10],["Next action items",10],["Wrap-up",5]];
  root.innerHTML = `<div class="lab-top" id="mb">${M.map((m,i) => `<button type="button" data-i="${i}" aria-pressed="${!i}">${m[0]}</button>`).join("")}</div>
    <div style="padding:1.2rem;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:1.5rem" id="mv"></div>
    <p class="labnote">From the programme's terms of reference. Pairs meet once a month for 90 minutes; the mentee works about five hours between sessions.</p>`;
  const upd = i => { root.querySelectorAll("#mb button").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.i === i)));
    $(root,"#mv").innerHTML = `<div><div style="font-size:.85rem;color:var(--muted)">Month ${i+1}</div><h3 style="margin:.2rem 0 .5rem">${M[i][1]}</h3><p style="color:var(--muted);margin:0">${M[i][2]}</p></div>
      <div><div style="font-size:.85rem;color:var(--muted);margin-bottom:.5rem">Every session, 90 minutes</div>${A.map(([s,m]) => `<div style="display:flex;align-items:center;gap:.6rem;margin:.25rem 0;font-size:.9rem"><span style="flex:none;width:10.5rem">${s}</span><span style="height:.6rem;border-radius:4px;background:var(--c);width:${m/50*48}%"></span><span style="color:var(--muted);white-space:nowrap">${m} min</span></div>`).join("")}</div>`; };
  root.querySelectorAll("#mb button").forEach(b => b.onclick = () => upd(+b.dataset.i));
  return () => upd(0);
};

/* ============ BPL: selection scorecard ============ */
LABS.bpl = root => {
  const D = ["Challenge and relevance","Deliberate response and implementation","Results or observable learning","Transferability and replication","Limitations and transparency"];
  root.innerHTML = `<div class="lab-top" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(18rem,1fr));gap:.6rem 1.4rem">${D.map((d,i) => slider("s"+i, d, 0, 3, 2)).join("")}</div>
    <div class="scores"><span>Total <b id="tot"></b></span><span>Suggested next step <b id="nx"></b></span></div>
    <p class="labnote">Anchors from the internal guidebook: 0 not demonstrated, 1 weak or unclear, 2 credible and usable, 3 strong, specific and well supported. The score supports the editorial decision; it never makes it on its own.</p>`;
  const upd = () => { const s = D.map((_,i) => +$(root,"#s"+i).value); s.forEach((v,i) => $(root,`#s${i}-o`).textContent = ["not shown","weak","credible","strong"][v]);
    const t = s.reduce((a,b) => a+b, 0); $(root,"#tot").textContent = t + " / 15";
    $(root,"#nx").textContent = s.includes(0) ? "ask the contributor to fill the gap" : t >= 11 ? "develop the case for publication" : t >= 8 ? "develop with editorial support" : "hold and request clarification"; };
  root.querySelectorAll("input").forEach(e => e.addEventListener("input", upd));
  return upd;
};


/* ============ Quanta: HCM assessment (Bassi and McMurrer, HBR 2007) ============ */
LABS.hcm = root => {
  const D = [["Leadership practices",["Communication","Inclusiveness","Supervisory skills","Executive skills","Leadership systems"]],
    ["Employee engagement",["Job design","Commitment to members","Time and workload","Engagement systems"]],
    ["Knowledge accessibility",["Availability of information","Collaboration","Information sharing","Knowledge systems"]],
    ["Workforce optimization",["Processes","Conditions","Accountability","Hiring","Performance systems"]],
    ["Learning capacity",["Innovation","Training","Development plans","Value and support","Learning systems"]]];
  const v = D.map(([,p]) => p.map(() => 3));
  root.innerHTML = `<div class="hcm-grid">${D.map(([d,p],i) => `<fieldset><legend>${d} <b id="h${i}"></b></legend>${p.map((n,j) => `<div class="hcm-r"><span>${n}</span><span class="seg">${[1,2,3,4,5].map(k => `<button type="button" data-i="${i}" data-j="${j}" data-k="${k}" aria-label="${n}: ${k}">${k}</button>`).join("")}</span></div>`).join("")}</fieldset>`).join("")}</div>
    <div class="scores"><span>HCM score <b id="ht"></b></span><span>Reading <b id="hr"></b></span><span>Weakest driver <b id="hw"></b></span></div>
    <p class="labnote">The structure and scoring of Laurie Bassi and Daniel McMurrer's human capital management assessment (Harvard Business Review, March 2007): 23 practices rated 1 to 5, drivers with five practices weighted by 0.8 so all five count equally, total out of 100. Their tool, which Quanta implemented; rate an organization you know.</p>`;
  const upd = () => {
    root.querySelectorAll(".seg button").forEach(b => b.setAttribute("aria-pressed", String(v[b.dataset.i][b.dataset.j] === +b.dataset.k)));
    const sub = D.map(([,p],i) => v[i].reduce((a,b) => a+b,0)*(p.length === 5 ? .8 : 1));
    sub.forEach((s,i) => $(root,"#h"+i).textContent = fmt(s,1) + " / 20");
    const t = sub.reduce((a,b) => a+b,0); $(root,"#ht").textContent = fmt(t,0) + " / 100";
    $(root,"#hr").textContent = t >= 90 ? "superior" : t >= 80 ? "adequate" : t >= 70 ? "marginal" : "poor";
    $(root,"#hw").textContent = D[sub.indexOf(Math.min(...sub))][0].toLowerCase(); };
  root.querySelectorAll(".seg button").forEach(b => b.onclick = () => { v[b.dataset.i][b.dataset.j] = +b.dataset.k; upd(); });
  return upd;
};

/* ============ Quanta: McKinsey Transformation Index (Okajima et al., 2023) ============ */
LABS.speedo = root => {
  const H = ["Performance","Organizational health","Talent and capabilities","Customer experience","ESG"];
  const R = ["Operating model","New businesses","Big strategic moves","Analytics","Digital and technology"];
  const HV = [4,3,5,6,2], RV = [3,2,4,6,5];
  root.innerHTML = `<div class="sp-cols"><div><h4>Holistic impact</h4>${H.map((n,i) => slider("a"+i, n, 0, 10, HV[i])).join("")}</div><div><h4>Business reinvention</h4>${R.map((n,i) => slider("b"+i, n, 0, 10, RV[i])).join("")}</div></div>
    <div class="sp-bar"><i class="z1"></i><i class="z2"></i><i class="z3"></i><b id="sp"></b></div><div class="sp-ax"><span>0</span><span>60</span><span>80</span><span>100</span></div>
    <div class="scores"><span>Holistic impact <b id="sa"></b></span><span>Business reinvention <b id="sb"></b></span><span>Total <b id="st"></b></span><span>Band <b id="sz"></b></span></div>
    <p class="labnote">Ten areas rated 0 to 10 by the leadership team, as in McKinsey's Transformation Index (Okajima, Pimenta da Gama, Pliego and Stul, 2023): below 60 lagging, 60 to 80 well performing, above 80 transformative. Quanta's own ratings are not reproduced here.</p>`;
  const upd = () => { const a = H.map((_,i) => +$(root,"#a"+i).value), b = R.map((_,i) => +$(root,"#b"+i).value);
    [...H.map((_,i) => "a"+i), ...R.map((_,i) => "b"+i)].forEach(id => $(root,`#${id}-o`).textContent = $(root,"#"+id).value);
    const sa = a.reduce((x,y) => x+y,0), sb = b.reduce((x,y) => x+y,0), t = sa + sb;
    $(root,"#sa").textContent = sa + " / 50"; $(root,"#sb").textContent = sb + " / 50"; $(root,"#st").textContent = t + " / 100";
    $(root,"#sz").textContent = t > 80 ? "transformative" : t >= 60 ? "well performing" : "lagging";
    $(root,"#sp").style.left = t + "%"; };
  root.querySelectorAll("input").forEach(e => e.addEventListener("input", upd));
  return upd;
};

/* ============ Quanta HRM: the model ============ */
LABS.hrm = root => {
  const S = {"Who we are":[["Purpose","Translate the reason the organization exists into hiring, development and succession criteria, and into the moments that matter in a member's journey."],["Values","Make values tangible: communicate them plainly, build them into every process from selection to evaluation, recognize them, and have leaders model them."],["Culture","Recognition, continuous feedback, growth paths and room to experiment, measured as organizational health rather than assumed."]],
    "How we operate":[["Decision-making","An objectives-driven model: company goals cascade to departments and individuals; teams choose how to reach them; decisions sit at the right level."],["Talent","Put the best people on the roles that create the most value, track it with people dashboards, and treat member experience as a performance lever."],["Structure","Organize around skills rather than fixed posts, so a team of 18-to-24-year-olds can reskill as projects and technology change."]],
    "How we grow":[["Learning","A blended journey: formal training plus peer coaching and learning networks, with every institutional training reviewed by the people team."],["Ecosystem","Partnerships that share data, code and skills, and an internal ecosystem where conduct and dynamics match the experience the organization promises."],["Platform","Systems that everyone can use, that treat sensitive information properly and that produce the analytics leaders need, automatically."]]};
  const B = [["Agile",30],["Employee-experience driven",30],["Leader-led",25],["Ulrich+",8],["Machine",7]];
  root.innerHTML = `<div style="padding:1.2rem 1.2rem .4rem"><div style="font-size:.85rem;color:var(--muted);margin-bottom:.5rem">Blend of reference models (approximate emphasis)</div>
    <div style="display:flex;height:2.2rem;border-radius:8px;overflow:hidden">${B.map(([n,p],i) => `<div title="${n}" style="width:${p}%;background:color-mix(in srgb,var(--c) ${100 - i*17}%,var(--bg2));display:flex;align-items:center;padding:0 .5rem;font-size:.8rem;color:${i < 3 ? "#fff" : "var(--ink)"};white-space:nowrap;overflow:hidden">${n}</div>`).join("")}</div></div>
    <div class="lab-top" id="sb" style="border-top:1px solid var(--line);margin-top:1rem">${Object.keys(S).map((k,i) => `<button type="button" aria-pressed="${!i}" data-k="${k}">${k}</button>`).join("")}</div>
    <div id="sv" style="padding:1.2rem;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1rem"></div>
    <p class="labnote">The three sectors and nine imperatives of the Quanta Model of HRM. The emphasis bar reflects the document's description: three primary models, two used for specific premises.</p>`;
  const upd = k => { root.querySelectorAll("#sb button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.k === k)));
    $(root,"#sv").innerHTML = S[k].map(([t,d]) => `<div style="border:1px solid var(--line);border-radius:10px;padding:1rem;background:var(--card)"><b style="font-weight:500;display:block;margin-bottom:.3rem">${t}</b><span style="color:var(--muted);font-size:.93rem">${d}</span></div>`).join(""); };
  root.querySelectorAll("#sb button").forEach(b => b.onclick = () => upd(b.dataset.k));
  return () => upd("Who we are");
};

/* ============ mount ============ */

/* ---------- static result figures (real numbers from the studies) ---------- */
const FIGS = {};
const OSDM = [["Immune Dysregulation","Adaptive Immune","Surface Marker/Receptor Signaling",-6.07,-2.24,-7.92,1,1,28,1.0],["Loss of Proteostasis","Cyto-Ribosome","Assembly",-5.58,-1.8,-10.67,1,1,6,1.0],["Loss of Proteostasis","Cyto-Ribosome","Subunit",-4.93,-2.91,-8.57,1,1,75,1.0],["Loss of Proteostasis","Cyto-Ribosome","Subunit: 60S",-4.85,-2.73,-8.95,1,1,45,1.0],["Loss of Proteostasis","Cyto-Ribosome","Subunit: 40S",-4.86,-2.38,-8.0,1,1,29,1.0],["Signaling pathways","ISR","Target-gene: Death Factors",5.1,1.76,8.36,1,0,8,1.0],["Mitochondrial dysfunction","Mito-Biogenesis","mtDNA Replication",-4.94,-1.68,-9.06,1,1,5,1.0],["Telomere attrition","Telomere attrition","Telomere pathway",-4.88,-1.36,-5.42,0,0,16,1.0],["Immune Dysregulation","Adaptive Immune","Antigen Presentation",4.74,2.28,6.41,1,1,9,1.0],["Epigenetic alterations","Histone Modifications","Histone & DNA Methylation",-4.78,-1.73,-6.39,1,1,12,1.0],["Loss of Proteostasis","Cyto-Ribosome","Cyto-Ribosome",-4.69,-2.81,-7.73,1,1,92,1.0],["Deregulated nutrient sensing","Metabolism","Fatty Acid Synthesis",4.63,1.68,5.49,1,0,6,1.0],["Genomic Instability","DNA Repair Mechanisms","BER",-4.58,-1.61,-4.39,0,0,19,1.0],["Altered intercellular communication","RAAS","RAAS",4.52,1.65,3.97,1,0,73,1.0],["Loss of Proteostasis","Cyto-Ribosome","Cyto-Translation",-4.45,-2.72,-6.44,1,1,133,1.0],["Signaling pathways","Iron/Heme related Pathways","Ferroptosis",4.34,1.56,5.09,0,0,8,0.8],["Epigenetic alterations","DNA Modifications","DNA Deamination",4.33,1.54,4.97,0,0,11,0.8],["Epigenetic alterations","Chromatin Remodeling/Organization","Chromatin Remodeling",-4.25,-2.17,-4.19,1,1,447,1.0],["Altered intercellular communication","RAAS","Tissue Damage",4.13,1.95,4.9,1,1,29,1.0],["Altered intercellular communication","RAAS","PANapoptosis",4.13,1.95,4.9,1,1,29,1.0],["Epigenetic alterations","Chromatin Remodeling/Organization","Chromatin Organization Regulation",-4.13,-1.54,-5.02,0,1,21,1.0],["Telomere attrition","Telomere attrition","Telomere Shortening: Downregulated",4.12,1.5,6.04,0,0,8,1.0],["Genomic Instability","DNA Repair Mechanisms","NHEJ",-4.12,-1.26,-8.21,0,0,6,1.0],["Altered intercellular communication","Impaired Synaptic Communication","Synaptic Vesicle Cycle",3.95,2.12,4.2,1,1,76,0.8],["Cellular Senescence","PANoptosis","Apoptosis",3.89,1.48,4.23,0,0,17,0.8],["Epigenetic alterations","Histone Modifications","Histone Modifications",-3.85,-1.96,-5.31,1,1,29,1.0],["Epigenetic alterations","Epigenetic Regulation","CpG Methylation",-3.87,-1.51,-5.69,0,1,13,1.0],["Epigenetic alterations","Histone Modifications","Histone Deacetylation",-3.8,-1.83,-5.13,1,1,30,1.0],["Telomere attrition","Telomere attrition","Lengthening",-3.78,-1.65,-4.45,1,1,49,1.0],["Signaling pathways","Iron/Heme related Pathways","Heme Metabolic process",3.77,1.77,2.99,1,1,27,1.0],["Immune Dysregulation","Chronic Inflammation","Inflammatory Response",3.75,2.09,2.97,1,1,190,1.0],["Stem cell exhaustion","Neural stem cell","Proliferation",-3.73,-1.79,-2.64,1,0,178,1.0],["Epigenetic alterations","Epigenetic Regulation","Gene Expression Repression",-3.64,-1.88,-3.71,1,1,119,1.0],["Stem cell exhaustion","Hematopoietic stem cell","Differentiation",-3.62,-1.68,-3.45,1,0,29,1.0],["Immune Dysregulation","Mito-innate immune","Inflammasome",3.61,1.56,6.38,0,0,6,1.0],["Immune Dysregulation","Adaptive Immune","Adaptive Immune",-3.6,-1.82,-3.36,1,0,60,0.8],["Genomic Instability","DNA Repair Mechanisms","DNA Repair Mechanisms",-3.55,-1.77,-4.41,1,0,28,1.0],["Telomere attrition","Telomere attrition","negative Regulation of Lengthening",-3.53,-1.67,-5.42,1,0,16,1.0],["Altered intercellular communication","Extracellular Matrix Remodeling","Organization",3.47,1.54,2.11,1,0,296,1.0],["Stem cell exhaustion","Stem cell","Development",3.4,1.3,3.13,0,0,86,1.0],["Cellular Senescence","PANoptosis","PANoptosis",3.37,1.43,3.25,0,0,32,0.8],["Immune Dysregulation","Chronic Inflammation","SARS-CoV-2 & COVID-19",3.35,1.87,5.17,1,1,9,0.8],["Cellular Senescence","PANoptosis","Regulators",3.34,1.32,4.5,0,0,8,0.8],["Altered intercellular communication","Extracellular Matrix Remodeling","Extracellular Matrix",3.31,1.72,2.77,1,1,280,1.0],["Epigenetic alterations","Chromatin Remodeling/Organization","Chromatin Organization",-3.25,-1.88,-2.67,1,1,839,1.0],["Signaling pathways","ISR","Target-gene: Cytokine/chemokine",3.25,2.12,3.38,1,0,15,1.0],["Signaling pathways","UPR","Sensor/initiator: ER",-3.25,-1.39,-5.66,0,0,6,1.0],["Loss of Proteostasis","Spliceosome","Spliceosome",-3.19,-2.16,-4.08,1,1,93,1.0],["Altered intercellular communication","Altered Paracrine/Autocrine Signaling","Autocrine Signaling",-3.12,-1.35,-4.91,0,0,5,0.8],["Autophagy","Autophagy","Peroxisome Autophagy",-3.1,-1.39,-4.18,0,0,10,0.8],["Altered intercellular communication","RAAS","Complement Activation / Fibrin Deposition",3.05,1.73,4.92,0,0,14,1.0],["Telomere attrition","Telomere attrition","positive Regulation of Lengthening",-3.03,-1.35,-4.37,0,0,16,0.8],["Telomere attrition","Telomere attrition","Capping",-3.0,-1.36,-3.25,0,0,31,0.8],["Epigenetic alterations","Chromatin Remodeling/Organization","Chromatin Remodeling Enzymes",-2.97,-1.96,-3.6,1,1,142,1.0],["Altered intercellular communication","Altered Paracrine/Autocrine Signaling","RTK Signaling",2.98,1.54,1.64,1,0,505,1.0],["Epigenetic alterations","Histone Modifications","Histone Acetylation",-2.97,-1.97,-3.76,1,1,50,1.0],["Immune Dysregulation","Chronic Inflammation","Asthma",2.91,2.65,3.36,1,1,29,1.0],["Signaling pathways","ISR","Target-gene",2.88,2.05,2.56,1,1,54,0.8],["Stem cell exhaustion","Neural stem cell","negative Regulation of Proliferation",2.88,1.52,3.14,0,0,28,0.8],["Epigenetic alterations","Non-Coding RNA Dysregulation","Regulation of gene silencing by RNA",-2.89,-1.32,-3.15,0,0,23,0.8],["Gut Dysbiosis","Immune response","Bacterial Invasion of Host Cells",2.87,1.82,2.27,1,0,66,1.0],["Stem cell exhaustion","Stem cell","Division",-2.83,-1.77,-2.97,1,0,41,0.8],["Altered intercellular communication","Extracellular Matrix Remodeling","Receptor Interaction",2.83,1.61,2.7,1,0,81,0.8],["Altered intercellular communication","Extracellular Matrix Remodeling","Disassembly",2.83,1.46,2.45,0,0,57,0.8],["Immune Dysregulation","Mito-innate immune","Activated by mtDNA",2.82,1.39,4.27,0,0,8,1.0],["Cellular Senescence","PANoptosis","Apoptosis: Intrinsic",2.83,1.21,4.53,0,0,6,0.8],["Immune Dysregulation","Innate Immune","Inflammation",2.78,1.62,3.43,0,0,17,1.0],["Cellular Senescence","PANoptosis","Necroptosis",2.78,1.44,4.2,0,0,7,0.8],["Genomic Instability","DNA Repair Mechanisms","HR",-2.76,-1.76,-5.49,1,0,8,0.8],["Autophagy","Autophagy","Microautophagy",-2.72,-1.38,-4.01,0,0,18,0.8],["Neurodegeneration pathways","Neurodegeneration pathways","Amyotrophic Lateral Sclerosis",2.72,1.08,1.74,0,0,50,1.0],["Cellular Senescence","PANoptosis","Necroptosis: NLRP3-I",2.68,1.42,5.34,0,0,5,0.8],["Loss of Proteostasis","Spliceosome","Alternative Splicing",-2.62,-1.69,-3.17,1,0,43,0.8],["Signaling pathways","UPR","Sensor/initiator",-2.63,-1.42,-4.64,0,0,7,1.0],["Gut Dysbiosis","Immune response","IL-17 Signaling Pathway",2.61,1.27,1.92,0,0,87,0.8]];
const hbars = (root, title, rows, total, note) => {
  root.innerHTML = `<figcaption>${title}</figcaption><canvas></canvas><p class="fignote">${note}</p>`;
  return () => { const cv = root.querySelector("canvas"); cv.style.height = (rows.length*44 + 34) + "px";
    const [c,w] = prep(cv), L = Math.min(250, w*.42), R = w - 64, col = C(root), mu = css("--muted"), ln = css("--line"), ink = css("--ink");
    c.font = '13px "IBM Plex Sans"';
    rows.forEach(([lab, v, strong], i) => { const y = 10 + i*44;
      c.fillStyle = ln; c.fillRect(L, y + 8, R - L, 16);
      c.fillStyle = strong ? col : mu; c.fillRect(L, y + 8, (R - L)*v/total, 16);
      c.fillStyle = ink; c.textAlign = "right"; c.fillText(lab, L - 12, y + 21);
      c.textAlign = "left"; c.fillText(v.toLocaleString("en-US"), L + (R - L)*v/total + 8, y + 21); });
    c.fillStyle = mu; c.textAlign = "left"; c.fillText(`of ${total.toLocaleString("en-US")}`, L, rows.length*44 + 28); };
};
FIGS.osd = root => hbars(root, "Gene modules with a significant dose response, by method", [["GSVA",75],["FGSEA",63],["CAMERA",32],["All three methods",28,1]], 236,
  "236 modules tested. Only the 28 that agree across all three methods are treated as findings. Source: project repository.");
FIGS.bclaf = root => hbars(root, "Genes at FDR < 0.05, by contrast", [["C1: doxorubicin, control background",10387],["Significant in both C1 and C4",9254],["C5: interaction",3493,1],["C5 with at least two-fold change",853,1]], 12232,
  "12,232 genes tested after filterByExpr. C5 cannot be attributed to BCLAF1 alone; see the confounding section. Source: analysis report.");
FIGS.fade = root => {
  root.innerHTML = `<div class="fade2"><div><figcaption>Jordan, wage voucher<span>Effect on employment, percentage points</span></figcaption><canvas style="height:250px"></canvas></div><div><figcaption>Uganda, group grants<span>Effect on monthly earnings, thousand 2008 shillings</span></figcaption><canvas style="height:250px"></canvas></div></div><p class="fignote">Offer effects with 95% confidence intervals. Shaded: the months in which the voucher was paid. Uganda's nine-year estimate is verified against the original authors' output.</p>`;
  return () => { const cvs = root.querySelectorAll("canvas"), col = C(root), mu = css("--muted"), ink = css("--ink");
    const draw = (cv, xs, xl, b, se, y0, y1, yt, band) => { const [c,w,h] = prep(cv), f = frame(c, w, h, xl[0], xl[1], y0, y1, {xt:xs.map(([v,l]) => [v,l]), yt, L:40, R:16});
      if (band) { c.fillStyle = alpha(mu.startsWith("#") ? mu : "#4A5466", .12); c.fillRect(f.sx(band[0]), f.T, f.sx(band[1]) - f.sx(band[0]), f.B - f.T); c.fillStyle = mu; c.font = '12px "IBM Plex Sans"'; c.textAlign = "left"; c.fillText(band[2], f.sx(band[0]) + 6, f.T + 15); }
      c.strokeStyle = mu; c.lineWidth = 1; c.beginPath(); c.moveTo(f.L, f.sy(0)); c.lineTo(f.R, f.sy(0)); c.stroke();
      line(c, xs.map(([v],i) => [f.sx(v), f.sy(b[i])]), col, 2);
      xs.forEach(([v],i) => { c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.moveTo(f.sx(v), f.sy(b[i] - 1.96*se[i])); c.lineTo(f.sx(v), f.sy(b[i] + 1.96*se[i])); c.stroke(); dot(c, f.sx(v), f.sy(b[i]), 5.5, col);
        c.font = '600 13px "IBM Plex Sans"'; c.fillStyle = ink; c.textAlign = "center"; c.fillText("+" + b[i], f.sx(v), f.sy(b[i] + 1.96*se[i]) - 7); }); c.textAlign = "left"; };
    draw(cvs[0], [[6,"6 months"],[27,"27 months"]], [0,30], [39.5,1.5], [3.5,3.3], -10, 56, [[0,"0"],[20,"20"],[40,"40"]], [0,6,""]);
    draw(cvs[1], [[2,"2 years"],[4,"4 years"],[9,"9 years"]], [0,10], [14.6,18.2,4.2], [4.1,5.0,8.5], -15, 38, [[0,"0"],[10,"10"],[20,"20"],[30,"30"]]); };
};
FIGS.osdcat = root => {
  const cats = {}; OSDM.forEach(x => { const k = x[0]; cats[k] = cats[k] || {up:0, dn:0, up3:0, dn3:0}; const all3 = x[6] && x[7];
    if (x[3] > 0){ cats[k].up++; if (all3) cats[k].up3++; } else { cats[k].dn++; if (all3) cats[k].dn3++; } });
  const rows = Object.entries(cats).sort((a,b) => (b[1].up + b[1].dn) - (a[1].up + a[1].dn));
  root.innerHTML = `<figcaption>Dose-responsive modules by hallmark: down with dose (left) and up with dose (right)</figcaption><canvas></canvas><p class="fignote">75 modules significant by GSVA at FDR &lt; 0.05. Dark: also significant by FGSEA and CAMERA (28). Every module moves in the same direction in at least four of the five donors. Source: module scan from the analysis.</p>`;
  return () => { const cv = root.querySelector("canvas"); cv.style.height = (rows.length*30 + 40) + "px";
    const [c,w] = prep(cv), mid = Math.min(w*.62, w - 150), u = Math.min(22, (w - mid - 30)/12), col = C(root), mu = css("--muted"), ln = css("--line"), ink = css("--ink"), fa = css("--faint");
    c.font = '12.5px "IBM Plex Sans"';
    c.strokeStyle = ln; c.beginPath(); c.moveTo(mid, 4); c.lineTo(mid, rows.length*30 + 8); c.stroke();
    rows.forEach(([k,v], i) => { const y = 10 + i*30;
      c.fillStyle = fa; c.fillRect(mid - v.dn*u, y, v.dn*u, 16); c.fillStyle = mu; c.fillRect(mid - v.dn3*u, y, v.dn3*u, 16);
      c.fillStyle = alpha(col,.35); c.fillRect(mid + 1, y, v.up*u, 16); c.fillStyle = col; c.fillRect(mid + 1, y, v.up3*u, 16);
      c.fillStyle = ink; c.textAlign = "right"; c.fillText(k, mid - Math.max(v.dn,0)*u - 8, y + 12.5);
      c.textAlign = "left"; c.fillStyle = mu; if (v.up) c.fillText(v.up, mid + v.up*u + 6, y + 12.5); });
    c.fillStyle = mu; c.textAlign = "right"; c.fillText("down with dose", mid - 8, rows.length*30 + 30); c.textAlign = "left"; c.fillText("up with dose", mid + 8, rows.length*30 + 30); };
};
FIGS.osdtop = root => {
  const top = [...OSDM].sort((a,b) => Math.abs(b[3]) - Math.abs(a[3])).slice(0, 18);
  root.innerHTML = `<figcaption>The 18 strongest dose responses: GSVA t statistic per Gy</figcaption><canvas></canvas><p class="fignote">Filled bars: significant by all three methods. Ribosome and translation modules fall with dose; antigen presentation, the integrated stress response and fatty acid synthesis rise. Numbers on the right are genes in the module.</p>`;
  return () => { const cv = root.querySelector("canvas"); cv.style.height = (top.length*26 + 34) + "px";
    const [c,w] = prep(cv), L = Math.min(330, w*.55), R = w - 40, x0 = -6.5, x1 = 6.5, sx = v => L + (v - x0)/(x1 - x0)*(R - L), col = C(root), mu = css("--muted"), ln = css("--line"), ink = css("--ink");
    c.font = '12px "IBM Plex Sans"';
    c.strokeStyle = ln; c.beginPath(); c.moveTo(sx(0), 2); c.lineTo(sx(0), top.length*26 + 6); c.stroke();
    top.forEach((x, i) => { const y = 6 + i*26, all3 = x[6] && x[7], lab = (x[1] + ": " + x[2]).slice(0, 52);
      c.fillStyle = all3 ? col : "transparent"; c.strokeStyle = col; c.lineWidth = 1.2;
      const a = Math.min(sx(0), sx(x[3])), b = Math.abs(sx(x[3]) - sx(0)); c.fillRect(a, y, b, 15); c.strokeRect(a, y, b, 15);
      c.fillStyle = ink; c.textAlign = "right"; c.fillText(lab, L - 10, y + 11.5);
      c.fillStyle = mu; c.textAlign = "left"; c.fillText(x[8], R + 8, y + 11.5); });
    [-6,-3,0,3,6].forEach(v => { c.fillStyle = mu; c.textAlign = "center"; c.fillText(v, sx(v), top.length*26 + 24); }); };
};

FIGS.sbso = root => {
  const rows = [["Low grade, low maths", 7.9, .8, 14.9, 403],["Low grade, high maths", 8.7, 2.5, 15.0, 205],["High grade, low maths", 14.3, 4.8, 23.8, 203],["High grade, high maths", 4.4, -1.2, 10.0, 416]];
  root.innerHTML = `<figcaption>Divergence in NEET at 22 by grade and mathematics at 15, percentage points, 95% CI</figcaption><canvas></canvas><p class="fignote">Groups split at the median of grade completed and of mathematics percentile at 15 (group sizes in brackets). Within the more schooled half, higher maths goes with a gap 9.9 points smaller (Holm-adjusted p = 0.03); the grade contrasts are not significant. Source: Table 5 of the paper.</p>`;
  return () => { const cv = root.querySelector("canvas"); cv.style.height = (rows.length*52 + 40) + "px";
    const [c,w] = prep(cv), L = Math.min(230, w*.42), R = w - 20, x0 = -5, x1 = 25, sx = v => L + (v - x0)/(x1 - x0)*(R - L), col = C(root), mu = css("--muted"), ln = css("--line"), ink = css("--ink");
    c.font = '13px "IBM Plex Sans"';
    [0,5,10,15,20,25].forEach(v => { c.strokeStyle = ln; c.lineWidth = 1; c.beginPath(); c.moveTo(sx(v), 6); c.lineTo(sx(v), rows.length*52 + 8); c.stroke(); c.fillStyle = mu; c.textAlign = "center"; c.fillText(v, sx(v), rows.length*52 + 26); });
    c.strokeStyle = mu; c.setLineDash([4,4]); c.beginPath(); c.moveTo(sx(7.9), 6); c.lineTo(sx(7.9), rows.length*52 + 8); c.stroke(); c.setLineDash([]);
    rows.forEach(([lab, b, lo, hi, n], i) => { const y = 30 + i*52, hl = i >= 2;
      c.strokeStyle = hl ? col : mu; c.lineWidth = 2.4; c.beginPath(); c.moveTo(sx(lo), y); c.lineTo(sx(hi), y); c.stroke();
      c.fillStyle = hl ? col : mu; c.beginPath(); c.arc(sx(b), y, 6, 0, 7); c.fill();
      c.fillStyle = ink; c.textAlign = "right"; c.fillText(`${lab} (${n})`, L - 12, y + 4); });
    c.fillStyle = mu; c.textAlign = "left"; c.fillText("dashed: overall divergence, 7.9", sx(8.3), 16); };
};
const mountFigs = () => document.querySelectorAll(".fig[data-fig]").forEach(el => { const fn = FIGS[el.dataset.fig]; if (!fn) return; const d = fn(el); d();
  let t; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(d, 120); }).observe(el); });

const mount = () => document.querySelectorAll(".lab[data-lab]").forEach(el => {
  const fn = LABS[el.dataset.lab]; if (!fn) return;
  const upd = fn(el); upd();
  let t; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => upd(), 120); }).observe(el);
});
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { mount(); mountFigs(); });
}
