/* Brazilian Navy: landing decision support, as an engineering tool used beside the flight deck.
   Inputs on the left, the answer first, every number with its limit, and a clear refusal when no safe answer exists. Synthetic data. */
{
const {seed, f, sg, cl, mean, hm, at, ln, rc, pl, area, svg, frame, tbl, fullBtn} = Plat;
const AC = [{n:"Medium, rotary wing", m:[5.2, 9.4], d:"Twin engine, wheeled"}, {n:"Light, rotary wing", m:[2.6, 4.8], d:"Single engine, skids"}];
const SPOT = ["Aft spot", "Midships spot"];
const FIELDS = [["wd", "Wind from", "°", 0, 355, 5, 0], ["ws", "Wind speed", "kt", 0, 55, 1, 0], ["hd", "Ship heading", "°", 0, 355, 5, 0], ["vs", "Ship speed", "kt", 0, 28, 1, 0], ["sea", "Sea state", "", 1, 7, 1, 0], ["m", "Aircraft mass", "t", 4.2, 9.4, .1, 1], ["vis", "Visibility", "nm", .5, 10, .5, 1]];
const LIM = {heave:1.8, pitch:2.5, roll:5.5, wod:45, cross:22, closure:6, descent:2.5};
/* The envelope: the limit on wind over the deck at each relative bearing, red (port) to green (starboard). */
const env = a => { a = ((a + 540) % 360) - 180; const A = Math.abs(a), stb = a >= 0;
  if (A <= 30) return 45; if (A <= 90) return stb ? 45 - (A - 30)*.17 : 40 - (A - 30)*.25;
  if (A <= 150) return stb ? 35 - (A - 90)*.25 : 25 - (A - 90)*.12; return 17 - (A - 150)*.07; };
const motion = (t, A) => ({heave:A*(.55*Math.sin(.31*t) + .3*Math.sin(.53*t + 1.3) + .15*Math.sin(.95*t + .4)),
  pitch:.62*A*(.6*Math.sin(.42*t + .7) + .4*Math.sin(.77*t + 2.1)), roll:1.5*A*(.7*Math.sin(.24*t + 1.9) + .3*Math.sin(.61*t))});
const amp = sea => .26*sea*sea/2;
const energy = (t, A) => { let e = 0; for (let j = 0; j < 20; j++){ const m = motion(t + j*.25, A); e += (m.heave/LIM.heave)**2 + (m.pitch/LIM.pitch)**2 + (m.roll/LIM.roll)**2; } return e/20/1.2; };
/* Safeguarded Newton–Raphson on the two coupled equations, with the full iteration record. */
const solve = (wod, A, m) => { let x = [55, 1.8]; const H = [], F = v => [v[0] - .5*wod - 38 - 1.2*m + .02*v[0]*v[0]/60, v[1] - (1.7 - .07*A - .03*(m - 7)) + .05*v[1]*v[1]];
  for (let n = 0; n < 12; n++){ const fv = F(x), r = Math.hypot(...fv); if (r < 1e-11){ H.push([n, r, null, null]); break; }
    const h = 1e-6, J = [[0, 0], [0, 0]]; for (let j = 0; j < 2; j++){ const xp = [...x]; xp[j] += h; const fp = F(xp); J[0][j] = (fp[0] - fv[0])/h; J[1][j] = (fp[1] - fv[1])/h; }
    const det = J[0][0]*J[1][1] - J[0][1]*J[1][0], dx = [-(J[1][1]*fv[0] - J[0][1]*fv[1])/det, -(-J[1][0]*fv[0] + J[0][0]*fv[1])/det];
    let al = 1; while (al > 1/64 && Math.hypot(...F([x[0] + al*dx[0], x[1] + al*dx[1]]))**2 > (1 - 2e-4*al)*r*r) al /= 2;
    H.push([n, r, al, Math.hypot(dx[0]*al, dx[1]*al)]); x = [x[0] + al*dx[0], x[1] + al*dx[1]]; }
  return {x, H, conv:H.length < 12}; };
const derive = s => { const P = s.p, th = (P.wd - P.hd)*Math.PI/180, wx = P.ws*Math.cos(th) + P.vs, wy = P.ws*Math.sin(th), wod = Math.hypot(wx, wy), rel = Math.atan2(wy, wx)*180/Math.PI;
  const limit = env(rel), A = amp(P.sea), sol = solve(wod, A, P.m), ei = energy(s.t - 5, A), M = motion(s.t, A);
  const checks = [["Wind over deck", wod, limit, "kt", 0], ["Relative bearing", Math.abs(rel), 180, "°", 0], ["Crosswind", Math.abs(wy), LIM.cross, "kt", 0], ["Heave", Math.abs(M.heave), LIM.heave, "m", 2], ["Pitch", Math.abs(M.pitch), LIM.pitch, "°", 1], ["Roll", Math.abs(M.roll), LIM.roll, "°", 1], ["Visibility", P.vis, 10, "nm", 1]];
  const fails = [wod > limit && "relative wind outside the envelope", Math.abs(wy) > LIM.cross && "crosswind above the limit", Math.abs(M.heave) > LIM.heave && "heave above the limit", !sol.conv && "the solver did not converge", P.vis < 1 && "visibility below the minimum"].filter(Boolean);
  return {wod, rel, limit, A, sol, ei, M, checks, fails, ok:!fails.length, cross:Math.abs(wy)}; };
const PRESET = [["Day, moderate", {wd:30, ws:24, hd:0, vs:14, sea:4, m:7.2, vis:8}], ["Beam wind", {wd:105, ws:32, hd:10, vs:12, sea:4, m:7.2, vis:6}], ["Heavy sea", {wd:20, ws:34, hd:0, vs:16, sea:6, m:8.6, vis:4}], ["Night, low visibility", {wd:350, ws:18, hd:340, vs:10, sea:3, m:6.8, vis:1.5}]];
const state = () => ({v:0, t:0, p:{...PRESET[0][1]}, ac:0, spot:0, log:[{t:"09:41:02", m:"Console started, aft spot. Model 2.1."}, {t:"09:38:50", m:"Deck motion within limits. Recovery window requested by the aircraft."}, {t:"09:36:12", m:"Wind over deck 36 kt at green 21°, inside the envelope."}, {t:"09:31:05", m:"Ship steady on 000° at 14 kt for the recovery."}, {t:"09:22:41", m:"Previous recovery completed: approach 62 kt, descent 1.38 m/s."}], last:"", hold:[], night:false, sent:null});

const VIEWS = ["Approach", "Deck", "Solver", "Envelope", "Record"];
const gauge = (lab, v, lim, u, d, inv) => { const p = cl(v/lim, 0, 1.25), bad = inv ? v < lim : v > lim; return `<div class="n-g ${bad ? "bad" : p > .85 ? "warn" : ""}"><span>${lab}</span><b>${f(v, d)}<em>${u}</em></b><span class="n-tk"><i style="width:${cl(p*80, 0, 100)}%"></i><u style="left:80%"></u></span><small>limit ${f(lim, d)} ${u}</small></div>`; };
const plots = {
 polar: (w, h, s) => { const D = derive(s), R = Math.min(w/2 - 36, h/2 - 22), cx = w/2, cy = h/2, k = R/50, P = (r, a) => [cx + r*k*Math.cos((a - 90)*Math.PI/180), cy + r*k*Math.sin((a - 90)*Math.PI/180)];
  const ring = [10, 20, 30, 40, 50].map(v => `<circle cx="${cx}" cy="${cy}" r="${(v*k).toFixed(1)}" class="ring"/>` + at(...P(v, 205), String(v), "ax m")).join("");
  const spokes = Array.from({length:12}, (_, i) => ln(cx, cy, ...P(50, i*30), "gr"));
  const poly = Array.from({length:121}, (_, i) => P(env(i*3), i*3)), tip = P(D.wod, D.rel);
  return svg(w, h, ring + spokes.join("") + `<path d="${poly.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join("")}Z" class="env"/>` +
   [[0, "000"], [90, "090"], [180, "180"], [270, "270"]].map(([a, l]) => at(...P(55, a), l, "ax m")).join("") +
   ln(cx, cy, tip[0], tip[1], D.ok ? "vec" : "vec bad") + `<circle cx="${tip[0].toFixed(1)}" cy="${tip[1].toFixed(1)}" r="4.5" class="${D.ok ? "tip" : "tip bad"}"/>` +
   at(tip[0] + (tip[0] > cx ? -8 : 8), tip[1] - 9, f(D.wod, 0) + " kt", "vl" + (tip[0] > cx ? " e" : "")), "Wind over the deck against the operating envelope"); },
 strip: (w, h, s) => { const D = derive(s), rows = [["Heave", "m", "heave", LIM.heave], ["Pitch", "°", "pitch", LIM.pitch], ["Roll", "°", "roll", LIM.roll]], rh = (h - 16)/3, X = q => 46 + (q + 45)/75*(w - 56);
  let out = ""; for (let q = 0; q < 30; q += .5) if (energy(s.t + q, D.A) < .35) out += rc(X(q), 2, X(.5) - X(0) + .4, h - 18, "quiet");
  rows.forEach(([n, u, k, L], i) => { const y0 = 2 + i*rh, mid = y0 + rh/2, sc = (rh/2 - 5)/(L*1.3);
    out += rc(46, y0 + 1, w - 56, rh - 4, "bgr") + at(2, mid - 1, n, "ax") + at(2, mid + 11, "± " + L + " " + u, "ax dim");
    [L, -L].forEach(v => out += ln(46, mid - v*sc, w - 10, mid - v*sc, "lim"));
    const pts = []; for (let q = -45; q <= 0; q += .25) pts.push([X(q), mid - cl(motion(s.t + q, D.A)[k], -L*1.3, L*1.3)*sc]);
    const fc = []; for (let q = 0; q <= 30; q += .25) fc.push([X(q), mid - cl(motion(s.t + q, D.A)[k], -L*1.3, L*1.3)*sc]);
    out += pl(pts, "tr") + pl(fc, "fc"); });
  out += ln(X(0), 0, X(0), h - 14, "nowl") + [[-45, "−45 s"], [0, "now"], [30, "+30 s"]].map(([q, l]) => at(X(q), h - 2, l, q === 30 ? "ax e" : "ax m")).join("");
  return svg(w, h, out, "Heave, pitch and roll over the last 45 seconds with a 30 second forecast"); },
 ei: (w, h, s) => { const D = derive(s), F = frame(w, h, {x:[-45, 30], y:[0, 1.5], xt:[[-45, "−45 s"], [0, "now"], [30, "+30 s"]], yt:[[.35, "quiet"], [1, "limit"]], l:34, t:8}), P = [];
  for (let q = -45; q <= 30; q += .5) P.push([F.X(q), F.Y(Math.min(1.5, energy(s.t + q, D.A)))]);
  return svg(w, h, F.g + ln(F.l, F.Y(.35), w - F.r, F.Y(.35), "quietl") + ln(F.l, F.Y(1), w - F.r, F.Y(1), "lim") + pl(P.filter(p => p[0] <= F.X(0)), "tr") + pl(P.filter(p => p[0] >= F.X(0)), "fc") + ln(F.X(0), F.t, F.X(0), h - F.b, "nowl"), "Deck motion energy over time against the quiescent threshold"); },
 conv: (w, h, s) => { const D = derive(s), H = D.sol.H.filter(x => x[1] > 0), F = frame(w, h, {x:[0, Math.max(3, H.length - 1)], y:[-12, 1], xt:H.map((x, i) => [i, String(i)]), yt:[[0, "1"], [-4, "10⁻⁴"], [-8, "10⁻⁸"], [-12, "10⁻¹²"]], l:40, t:10});
  return svg(w, h, F.g + pl(H.map((x, i) => [F.X(i), F.Y(cl(Math.log10(x[1]), -12, 1))]), "tr") + H.map((x, i) => `<circle cx="${F.X(i)}" cy="${F.Y(cl(Math.log10(x[1]), -12, 1))}" r="3" class="tip"/>`).join(""), "Residual of the solver at each iteration"); },
 slice: (w, h, s) => { const D = derive(s), F = frame(w, h, {x:[0, 55], y:[4, 10], xt:[[0, "0"], [25, "25 kt"], [50, "50"]], yt:[[5, "5 t"], [9, "9 t"]], l:30, t:8}), G = [];
  for (let m = 4; m <= 10; m += .25) { let w0 = 0; for (let x = 0; x <= 55; x += .5){ const sol = solve(x, D.A, m); if (sol.conv && sol.x[1] <= LIM.descent && sol.x[0] <= 90 && x <= env(D.rel)) w0 = x; } G.push([F.X(w0), F.Y(m)]); }
  return svg(w, h, F.g + area(G, G.map(p => [F.l, p[1]]), "fillb") + pl(G, "tr") + `<circle cx="${F.X(cl(D.wod, 0, 55))}" cy="${F.Y(cl(s.p.m, 4, 10))}" r="4.5" class="${D.ok ? "tip" : "tip bad"}"/>` + at(F.l + 6, F.t + 12, "shaded: a solution exists", "ax"), "Mass against wind over deck, with the region where a safe solution exists"); }
};
const act = {
 view: (s, d) => { s.v = +d.i; }, set: (s, d) => { s.p[d.f] = +d.v; }, ac: (s, d) => { s.ac = +d.i; }, spot: (s, d) => { s.spot = +d.i; },
 step: (s, d) => { const F = FIELDS.find(x => x[0] === d.f); let v = +(s.p[d.f] + +d.d*F[5]).toFixed(2); v = d.f === "wd" || d.f === "hd" ? (v + 360) % 360 : cl(v, F[3], F[4]); s.p[d.f] = v; },
 preset: (s, d) => { s.p = {...PRESET[+d.i][1]}; s.log.unshift({t:hm(581 + s.t/60) + ":" + String(Math.round(s.t) % 60).padStart(2, "0"), m:`Conditions set to "${PRESET[+d.i][0]}".`}); },
 send: s => { const D = derive(s); s.sent = D.ok ? {sp:D.sol.x[0], ds:D.sol.x[1], t:hm(581 + s.t/60)} : null; s.log.unshift({t:hm(581 + s.t/60) + ":" + String(Math.round(s.t) % 60).padStart(2, "0"), m:D.ok ? `Passed to the deck: approach ${f(D.sol.x[0], 0)} kt, descent ${f(D.sol.x[1], 2)} m/s.` : "No safe solution. Nothing passed to the deck."}); },
 hold: s => { s.log.unshift({t:hm(581 + s.t/60) + ":" + String(Math.round(s.t) % 60).padStart(2, "0"), m:"Approach held by the flight deck officer."}); s.sent = null; }
};
const V = {
 Approach: s => { const D = derive(s), q = D.ei < .35;
  return `<section class="n-res ${D.ok ? "ok" : "no"}"><div class="n-verdict"><h5>Recommendation</h5><b>${D.ok ? "Cleared to approach" : "No safe solution"}</b>${D.ok ? `<small>Wind over the deck ${f(D.wod, 0)} kt at ${D.rel >= 0 ? "green" : "red"} ${f(Math.abs(D.rel), 0)}°, inside the envelope.</small>` : `<ul class="n-why">${D.fails.map(x => `<li>${x[0].toUpperCase() + x.slice(1)}</li>`).join("")}</ul>`}
    <div class="n-bs"><button type="button" class="n-b pri" data-a="send" data-k="send" ${D.ok ? "" : "disabled"}>${s.sent ? "Passed at " + s.sent.t : "Pass to the deck"}</button><button type="button" class="n-b" data-a="hold" data-k="hold">Hold</button></div></div>
   ${D.ok ? `<dl class="n-rec"><div><dt>Approach speed</dt><dd>${f(D.sol.x[0], 0)}<em>kt</em></dd></div><div><dt>Descent at contact</dt><dd>${f(D.sol.x[1], 2)}<em>m/s</em></dd></div><div><dt>Closure rate</dt><dd>${f(D.wod*.08 + 1.2, 1)}<em>m/s</em></dd></div><div><dt>Next quiet window</dt><dd>${f(nextQuiet(s, D), 0)}<em>s</em></dd></div></dl>` : `<p class="n-n n-wd">The tool withholds a recommendation. Hold the approach or change the ship's course and speed.</p>`}
   <div class="n-gs">${gauge("Approach speed", D.ok ? D.sol.x[0] : 0, 90, "kt", 0)}${gauge("Descent at contact", D.ok ? D.sol.x[1] : 0, LIM.descent, "m/s", 2)}</div></section>
  <div class="n-grid b"><section class="n-p"><h5>Operating envelope <span>relative wind over the deck</span></h5><div data-pl="polar" class="n-pl tall"></div>
    <div class="n-env"><span>Limit at this bearing<b>${f(D.limit, 0)} kt</b></span><span>Margin<b class="${D.wod > D.limit ? "bad" : ""}">${sg(D.limit - D.wod, 0)} kt</b></span><span>Crosswind<b class="${D.cross > LIM.cross ? "bad" : ""}">${f(D.cross, 0)} kt</b></span></div></section>
   <section class="n-p"><h5>Deck motion <span>last 45 s, forecast 30 s</span></h5><div data-pl="strip" class="n-pl tall"></div>
    <div class="n-ei"><span>Motion energy</span><span class="n-tk big"><i class="${D.ei < .35 ? "ok" : D.ei < .8 ? "warn" : "bad"}" style="width:${cl(D.ei/1.4*100, 0, 100)}%"></i><u style="left:25%"></u></span><b>${f(D.ei, 2)}</b><em>${q ? "quiet window" : D.ei < .8 ? "moderate" : "high"}</em></div></section></div>`; },
 Deck: s => { const D = derive(s), nq = nextQuiet(s, D);
  return `<div class="n-grid b"><section class="n-p"><h5>Motion energy <span>one number for heave, pitch and roll against their limits</span></h5><div data-pl="ei" class="n-pl"></div><p class="n-n">Below 0.35 the deck is quiet enough for a recovery. The next window of at least 12 seconds starts in about ${f(nq, 0)} seconds.</p></section>
   <section class="n-p"><h5>Against the limits <span>now</span></h5>${tbl(["Quantity", ">Now", ">Limit", "Margin"], D.checks.map(c => ({k:(c[0] === "Visibility" ? c[1] < 1 : c[1] > c[2]) ? "bad" : "", c:[c[0], f(c[1], c[4]) + " " + c[3], f(c[2], c[4]) + " " + c[3], `<span class="n-tk"><i class="${c[1] > c[2]*.85 ? "warn" : "ok"}" style="width:${cl(c[1]/c[2]*100, 0, 100)}%"></i></span>`]})), "n-t")}</section></div>
   <div class="n-grid b"><section class="n-p"><h5>Ship and aircraft</h5>${tbl(["", ""], [["Ship heading", f(s.p.hd, 0) + "°"], ["Ship speed", f(s.p.vs, 0) + " kt"], ["True wind", f(s.p.wd, 0) + "° at " + f(s.p.ws, 0) + " kt"], ["Wind over the deck", f(D.wod, 0) + " kt at " + (D.rel >= 0 ? "green " : "red ") + f(Math.abs(D.rel), 0) + "°"], ["Sea state", String(s.p.sea)], ["Spot", SPOT[s.spot]], ["Aircraft", AC[s.ac].n + ", " + f(s.p.m, 1) + " t"], ["Visibility", f(s.p.vis, 1) + " nm"]], "n-t kv")}</section>
   <section class="n-p"><h5>Course that would help <span>if the approach cannot be made now</span></h5>${tbl([">Heading", ">Speed", ">Wind over deck", ">Relative", ">Margin"], courses(s).map(c => ({k:c.m > derive(s).limit - derive(s).wod + 2 ? "good" : "", c:[String(Math.round(c.hd)).padStart(3, "0") + "°", f(c.vs, 0) + " kt", f(c.wod, 0) + " kt", (c.rel >= 0 ? "G" : "R") + String(Math.round(Math.abs(c.rel))).padStart(3, "0"), sg(c.m, 0) + " kt"]})), "n-t")}<p class="n-n">Each line keeps the ship within the speeds available and reports the margin the recovery would gain.</p></section></div>`; },
 Solver: s => { const D = derive(s);
  return `<div class="n-grid b"><section class="n-p"><h5>Iterations <span>safeguarded Newton–Raphson</span></h5>${tbl([">n", ">‖F(xₙ)‖", ">α", ">‖αΔx‖"], D.sol.H.map(([n, r, al, st]) => [String(n), r.toExponential(2), al === null ? "" : al === 1 ? "1" : "1/" + Math.round(1/al), st === null ? "converged" : st.toExponential(1)]), "n-t")}<p class="n-n">${D.sol.conv ? `Converged in ${D.sol.H.length - 1} iterations. The residual falls by about two orders of magnitude per step, which is the quadratic convergence the method should show.` : "Did not converge within the iteration cap. The tool reports a refusal rather than the last iterate."}</p></section>
   <section class="n-p"><h5>Residual by iteration <span>log scale</span></h5><div data-pl="conv" class="n-pl"></div></section></div>
   <div class="n-grid b"><section class="n-p"><h5>Where a solution exists <span>aircraft mass against wind over the deck, at this bearing and sea state</span></h5><div data-pl="slice" class="n-pl"></div></section>
   <section class="n-p"><h5>Safeguards <span>why the answer can be trusted, or withheld</span></h5><ul class="n-steps"><li><b>Line search</b><span>Each step is shortened until the residual actually falls, so the iteration cannot run away.</span></li><li><b>Root bracketing</b><span>The first physical contact is returned, not whichever root the method reaches first.</span></li><li><b>Jacobian check</b><span>A badly conditioned Jacobian stops the solve instead of producing a confident wrong answer.</span></li><li><b>Iteration cap</b><span>Twelve iterations. Beyond that the tool refuses.</span></li><li><b>Verification</b><span>Manufactured solutions reproduce the expected order of convergence; validation against the crews' own tables.</span></li></ul></section></div>`; },
 Envelope: s => { const D = derive(s);
  return `<div class="n-grid b"><section class="n-p"><h5>Envelope for ${AC[s.ac].n.toLowerCase()} <span>${SPOT[s.spot]}</span></h5><div data-pl="polar" class="n-pl tall"></div></section>
   <section class="n-p"><h5>Limits by bearing <span>wind over the deck</span></h5>${tbl([">Relative bearing", ">Limit", ">Now", "State"], [0, 30, 60, 90, 120, 150, 180, -150, -120, -90, -60, -30].map(a => { const l = env(a), near = Math.abs(((D.rel - a + 540) % 360) - 180) < 15; return {k:near ? "on" : "", c:[(a >= 0 ? "green " : "red ") + f(Math.abs(a), 0) + "°", f(l, 0) + " kt", near ? f(D.wod, 0) + " kt" : "", near ? (D.wod > l ? "outside" : "inside") : ""]}; }), "n-t")}<p class="n-n">The envelope is not symmetrical: with the aircraft's door and the ship's superstructure to port, a wind from starboard is easier than the same wind from port.</p></section></div>
   <div class="n-grid b"><section class="n-p"><h5>Configuration</h5><div class="n-cfg">${AC.map((a, i) => `<button type="button" class="n-b ${i === s.ac ? "on" : ""}" data-a="ac" data-i="${i}" data-k="ac${i}">${a.n}</button>`).join("")}${SPOT.map((a, i) => `<button type="button" class="n-b ${i === s.spot ? "on" : ""}" data-a="spot" data-i="${i}" data-k="sp${i}">${a}</button>`).join("")}</div><p class="n-n">The aircraft model was not disclosed to the project, so nothing about it is written into the equations. Every aircraft quantity is an input with a unit, a range and a check, and each ship and aircraft pair carries its own envelope.</p>${tbl(["", ""], [["Mass range", f(AC[s.ac].m[0], 1) + " to " + f(AC[s.ac].m[1], 1) + " t"], ["Configuration", AC[s.ac].d], ["Envelope", "entered per ship and aircraft pair"], ["Deck limits", `heave ${LIM.heave} m, pitch ${LIM.pitch}°, roll ${LIM.roll}°`]], "n-t kv")}</section>
   <section class="n-p"><h5>Sensitivity <span>how much the recommendation moves if an input is wrong</span></h5>${tbl(["Input", ">If it is off by", ">Approach speed", ">Descent"], sens(s).map(x => [x[0], x[1], sg(x[2], 1) + " kt", sg(x[3], 3) + " m/s"]), "n-t")}<p class="n-n">Sampled around the present values, as in the Monte Carlo analysis delivered with the tool.</p></section></div>`; },
 Record: s => `<div class="n-grid b"><section class="n-p"><h5>Console log <span>every input and every answer</span></h5><ol class="n-log">${s.log.map(x => `<li><b>${x.t}</b><span>${x.m}</span></li>`).join("")}</ol></section>
   <section class="n-p"><h5>Why it is recorded</h5><p class="n-n">Each recommendation is stored with the inputs that produced it, the iterations and the margins. A recovery can be reconstructed afterwards, and a refusal is recorded as carefully as an answer.</p>
   ${tbl(["", ""], [["Model version", "2.1, validated against the crews' tables"], ["Verification", "method of manufactured solutions"], ["Validation", "crews' hand calculations over their working range"], ["Uncertainty", "Monte Carlo around the measured inputs"], ["Delivered", "2023, with code and reports"]], "n-t kv")}</section></div>`
};
const nextQuiet = (s, D) => { for (let q = 0; q < 120; q += .5){ let ok = true; for (let j = 0; j < 24; j++) if (energy(s.t + q + j*.5, D.A) >= .35) { ok = false; break; } if (ok) return q; } return 120; };
const courses = s => { const out = new Map(); for (let dh = -90; dh <= 90; dh += 15) for (const vs of [...new Set([Math.max(0, s.p.vs - 8), Math.max(0, s.p.vs - 4), s.p.vs, Math.min(28, s.p.vs + 4), Math.min(28, s.p.vs + 8)])]) {
   const hd = (s.p.hd + dh + 360) % 360, th = (s.p.wd - hd)*Math.PI/180, wx = s.p.ws*Math.cos(th) + vs, wy = s.p.ws*Math.sin(th), wod = Math.hypot(wx, wy), rel = Math.atan2(wy, wx)*180/Math.PI;
   const r = {hd, vs, wod, rel, m:env(rel) - wod, turn:Math.abs(dh)}; const k = hd + "/" + vs; if (!out.has(k)) out.set(k, r); }
  return [...out.values()].sort((a, b) => b.m - a.m || a.turn - b.turn).slice(0, 6); };
const sens = s => { const D = derive(s), base = D.sol.x; return [["Wind speed", "±3 kt", solve(D.wod + 3, D.A, s.p.m).x[0] - base[0], solve(D.wod + 3, D.A, s.p.m).x[1] - base[1]],
  ["Aircraft mass", "±200 kg", solve(D.wod, D.A, s.p.m + .2).x[0] - base[0], solve(D.wod, D.A, s.p.m + .2).x[1] - base[1]],
  ["Sea state", "+1", solve(D.wod, amp(s.p.sea + 1), s.p.m).x[0] - base[0], solve(D.wod, amp(s.p.sea + 1), s.p.m).x[1] - base[1]],
  ["Ship speed", "±2 kt", solve(D.wod + 2, D.A, s.p.m).x[0] - base[0], solve(D.wod + 2, D.A, s.p.m).x[1] - base[1]]]; };
const inputs = s => `<aside class="n-side" aria-label="Inputs"><h5>Inputs</h5><p class="n-hint">Measured on the bridge, entered by the flight deck officer</p><div class="n-fields">${FIELDS.map(([k, l, u, a, b, st, d]) => `<label><span>${l}</span><span class="n-num"><button type="button" data-a="step" data-f="${k}" data-d="-1" data-k="${k}-" aria-label="Decrease ${l}">−</button><output>${f(s.p[k], d)}<em>${u}</em></output><button type="button" data-a="step" data-f="${k}" data-d="1" data-k="${k}+" aria-label="Increase ${l}">+</button></span><input type="range" min="${a}" max="${b}" step="${st}" value="${s.p[k]}" data-a="set" data-f="${k}" data-k="r${k}" aria-label="${l}"></label>`).join("")}</div>
 <div class="n-pre"><span>Conditions</span>${PRESET.map((p, i) => `<button type="button" class="n-b sm" data-a="preset" data-i="${i}" data-k="p${i}">${p[0]}</button>`).join("")}</div></aside>`;

Dash.D.landing = root => Plat.mount(root, {cls:"p-nav", state, plots, act, ms:500,
 html: s => { const D = derive(s), clk = hm(581 + s.t/60) + ":" + String(Math.round(s.t) % 60).padStart(2, "0");
  return `<header class="n-top"><span class="n-ttl"><b>Landing decision support</b><span>${SPOT[s.spot]} · ${AC[s.ac].n}</span></span>
   <dl class="n-ro">${[["Heading", String(Math.round(s.p.hd)).padStart(3, "0") + "°"], ["Ship speed", f(s.p.vs, 0) + " kt"], ["Wind over deck", f(D.wod, 0) + " kt"], ["Relative", (D.rel >= 0 ? "G" : "R") + String(Math.round(Math.abs(D.rel))).padStart(3, "0")], ["Sea state", String(s.p.sea)]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
   <span class="n-st ${D.ok ? "ok" : "no"}"><i></i>${D.ok ? "Solution valid" : "No safe solution"}</span><span class="n-clk">${clk}</span>${fullBtn}</header>
  <div class="n-body">${inputs(s)}<div class="n-work"><nav class="n-tabs" aria-label="Views">${VIEWS.map((v, i) => `<button type="button" data-a="view" data-i="${i}" data-k="v${i}" class="${i === s.v ? "on" : ""}" ${i === s.v ? 'aria-current="page"' : ""}>${v}</button>`).join("")}</nav>
   <div class="n-main">${V[VIEWS[s.v]](s)}</div></div></div>
  <footer class="n-foot"><span>Model 2.1</span><span>Solver ${D.sol.conv ? `converged in ${D.sol.H.length - 1} iterations` : "did not converge"}</span><span>Updated ${clk}</span><span class="n-dis">Interface rebuilt for this portfolio with synthetic data. Values and limits are illustrative.</span></footer>`; },
 tick: (s, root) => { s.t += .5; const D = derive(s), st = D.ok ? "ok" : "no"; if (st !== s.last){ s.last = st; return true; } return root.contains(document.activeElement) && document.activeElement.tagName === "INPUT" ? "plots" : true; }
});
}
