/* Nonwovens operations, Commercial: which customers are about to reorder, how much, and why;
   the weekly call list; volume forecasts that add up across the hierarchy; and the health of the models. Synthetic data. */
{
const {seed, f, sg, cl, mean, hm, day, at, ln, rc, pl, area, svg, frame} = Plat;
const {btn, seg, sec, figs, kv, bar, grid, sortBy, tree, shell} = Fit;

const REG = ["South America", "North America", "Europe"];
const SEG = ["Baby diapers", "Adult incontinence", "Feminine care", "Wipes", "Medical"];
const CUST = [["Higiene Andina", "Peru", 0, 0], ["Cuidado Total", "Mexico", 1, 1], ["Lumi Care", "Mexico", 0, 1], ["Sanicor", "Ecuador", 1, 0], ["Protecta", "Argentina", 4, 0], ["Pura Seda", "Brazil", 3, 0], ["Suave Med", "Colombia", 4, 0], ["Wipeco", "Chile", 3, 0], ["BebêMax", "Brazil", 0, 0], ["NordHyg", "United States", 2, 1], ["Clara Health", "United States", 4, 1], ["Atlantic Wipes", "Portugal", 3, 2], ["Nordic Baby", "Sweden", 0, 2], ["MedTex", "Germany", 4, 2]];
const DRV = ["Time since the last order, against its rhythm", "Exchange rate, four-week change", "Polypropylene index", "Volume of its last three orders", "Freight on its route"];
const SHORT = ["Overdue against its rhythm", "Exchange rate", "Resin price", "Recent volumes", "Freight"];
const K = 1.7;   // shape of each customer's inter-order distribution (weeks)

function state(){
  const r = seed(515), C = CUST.map(([n, c, sg0, rg], i) => { const iv = [8, 5, 6, 11, 7, 4, 9, 6, 5, 12, 7, 8, 6, 10][i], since = Math.round(iv*r.in(.35, 1.6)), vol = Math.round([172, 169, 91, 58, 54, 44, 39, 32, 31, 11, 48, 36, 62, 27][i]*r.in(.92, 1.08));
    const p = wks => cl(1 - Math.exp(-Math.pow((since + wks)/iv, K) + Math.pow(since/iv, K)), .03, .97);
    return {i, n, c, sg:sg0, rg, iv, since, vol, p30:p(4.3), p60:p(8.6), price:Math.round(2150 + r.in(-260, 320)), pp:r.in(-.05, .07),
      hist:Array.from({length:13}, (_, k) => ({w:-Math.round((13 - k)*iv*.95 + r.in(-1, 1)), v:Math.round(vol*r.in(.6, 1.35))})).filter(x => x.w > -60),
      drv:[(since/iv - 1)*1.9, -r.in(-.5, .9), r.in(-.45, .6), r.in(-.5, .5), r.in(-.35, .3)]}; });
  return {v:"calls", rg:null, sg:null, sel:0, hz:30, sort:{}, find:"", calls:{}, t:8*60 + 40, by:"region", C,
    out:[[2480, 2510], [2610, 2590], [2440, 2470], [2720, 2680], [2530], [2600], [2480], [2550]]};
}
const P = (s, c) => s.hz === 30 ? c.p30 : c.p60;
const shown = s => s.C.filter(c => (s.rg === null || c.rg === s.rg) && (s.sg === null || c.sg === s.sg) && (!s.find || (c.n + " " + c.c).toLowerCase().includes(s.find.toLowerCase())));
const ev = (s, c) => P(s, c)*c.vol;
const reason = c => { const j = c.drv.map((v, k) => [Math.abs(v), k]).sort((a, b) => b[0] - a[0])[0][1]; return SHORT[j] + (c.drv[j] > 0 ? " ↑" : " ↓"); };
const pill = (t, k = "") => `<span class="k-p ${k}">${t}</span>`;
const RES = ["Interested", "Not now", "No answer"];

const plots = {
 hist: (w, h, s) => { const c = s.C[s.sel], mx = Math.max(...c.hist.map(x => x.v))*1.25, F = frame(w, h, {x:[-60, 14], y:[0, mx], xt:[[-52, "52 weeks ago"], [-26, "26"], [0, "now"], [14, "+14"]], yt:[[mx*.8, f(mx*.8) + " t"]], l:40, t:10});
  const pk = Math.max(1, c.iv - c.since), cv = Array.from({length:40}, (_, i) => { const t = i/39*14, z = (t - pk)/Math.max(1.4, c.iv*.35); return [F.X(t), F.Y(mx*.84*Math.exp(-.5*z*z))]; });
  return svg(w, h, F.g + c.hist.map(x => rc(F.X(x.w) - 3, F.Y(x.v), 6, h - F.b - F.Y(x.v), "b1")).join("") + area(cv, cv.map(p => [p[0], F.Y(0)]), "fa") + pl(cv, "ln") + ln(F.X(0), F.t, F.X(0), h - F.b, "now") + at(w - 2, F.t + 10, "next order", "ax e"), "Past orders and when the next one is expected"); },
 drv: (w, h, s) => { const c = s.C[s.sel], rh = h/DRV.length, mx = Math.max(...c.drv.map(Math.abs))*1.1, L0 = Math.min(150, w*.45), X = v => L0 + (w - L0)/2 + v/mx*((w - L0)/2 - 4);
  return svg(w, h, ln(X(0), 0, X(0), h, "mid") + DRV.map((d, i) => rc(Math.min(X(0), X(c.drv[i])), rh*i + 4, Math.abs(X(c.drv[i]) - X(0)), rh - 8, c.drv[i] > 0 ? "b2" : "neg") + at(0, rh*i + rh/2 + 4, SHORT[i], "ax")).join(""), "Contribution of each driver to this customer's probability"); },
 out: (w, h, s) => { const F = frame(w, h, {x:[-.5, 7.5], y:[2000, 3000], xt:s.out.map((o, i) => [i, day(i*7 - 21, {day:"numeric", month:"short"})]), yt:[[2200, "2.2k"], [2600, "2.6k"], [3000, "3.0k t"]], l:40, t:10});
  const fc = s.out.map((o, i) => [F.X(i), F.Y(o[0])]), ac = s.out.filter(o => o[1]).map((o, i) => [F.X(i), F.Y(o[1])]);
  return svg(w, h, F.g + area(s.out.map((o, i) => [F.X(i), F.Y(o[0]*(1.04 + Math.max(0, i - 3)*.01))]), s.out.map((o, i) => [F.X(i), F.Y(o[0]*(.96 - Math.max(0, i - 3)*.01))]), "fa") + pl(fc, "ln") + ac.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.2" class="dot"/>`).join("") + ln(F.X(3.5), F.t, F.X(3.5), h - F.b, "now") + at(F.X(3.6), F.t + 11, "forecast from here", "ax"), "Weekly volume forecast with its 80 percent interval, and what was sold"); },
 cal: (w, h) => { const B = [[.05, .04], [.15, .12], [.25, .22], [.35, .31], [.45, .43], [.55, .57], [.65, .62], [.75, .77], [.85, .83], [.95, .93]], F = frame(w, h, {x:[0, 1], y:[0, 1], xt:[[0, "0"], [.5, "50%"], [1, "100%"]], yt:[[0, "0"], [.5, "50%"], [1, "100%"]], l:34});
  return svg(w, h, F.g + ln(F.X(0), F.Y(0), F.X(1), F.Y(1), "mid") + pl(B.map(b => [F.X(b[0]), F.Y(b[1])]), "ln") + B.map(b => `<circle cx="${F.X(b[0])}" cy="${F.Y(b[1])}" r="3" class="dot"/>`).join("") + at(F.l + 6, F.t + 12, "predicted, against the share that ordered", "ax"), "Calibration of the predicted probabilities"); },
 fva: (w, h) => { const S = [["Seasonal naive", 23.1], ["Model, rhythm only", 17.4], ["Model with drivers", 13.8], ["With the sales team's edits", 12.9]], rh = h/S.length;
  return svg(w, h, S.map((x, i) => at(0, rh*i + rh/2 + 4, x[0], "ax") + rc(170, rh*i + 5, (w - 220)*x[1]/25, rh - 10, i === 3 ? "b2" : "b1") + at(176 + (w - 220)*x[1]/25, rh*i + rh/2 + 4, f(x[1], 1) + "%", "ax")).join(""), "Forecast error after each step of the process"); }
};

const insp = s => { const c = s.C[s.sel];
  return `<section class="k-s k-insp"><div class="k-ih"><div><b>${c.n}</b><span>${c.c} · ${SEG[c.sg]} · ${REG[c.rg]}</span></div>${seg([[30, "30 days"], [60, "60 days"]], s.hz, "hz", "Horizon")}</div>
   ${figs([[`Orders within ${s.hz} days`, f(P(s, c)*100) + "%", "calibrated", P(s, c) > .6 ? "g" : ""], ["If it orders", f(c.vol) + " t", f(c.vol*.82) + " to " + f(c.vol*1.21) + " t", ""], ["Last price", "US$" + f(c.price), sg(c.pp*100, 1) + "% vs index", ""]])}
   <h6>Orders and the next one</h6><div data-pl="hist" class="k-pl sm"></div>
   <h6>Why it is ranked here</h6><div data-pl="drv" class="k-pl dr"></div><p class="k-n">Bars to the right raise the probability, to the left lower it.</p>
   ${kv([["Usual interval", f(c.iv) + " weeks"], ["Since the last order", f(c.since) + " weeks"], ["Revenue, last 12 months", "US$" + f(c.vol*c.price*52/c.iv/1e6, 1) + "M"], ["Share of its purchases", f(38 + c.i*2.5) + "%, estimated from customs data"]])}
   <h6>Record the call</h6><div class="k-bs">${RES.map(x => btn(x, "call", {i:c.i, r:x}, s.calls[c.i] === x ? "on" : "")).join("")}</div>
   <p class="k-n">${s.calls[c.i] ? `Recorded as "${s.calls[c.i]}". It becomes an outcome in Monday's refit.` : "The answer becomes the label the model learns from."}</p></section>`; };

const V = {
 calls: s => { const L = shown(s).sort((a, b) => ev(s, b) - ev(s, a)).slice(0, 10), done = L.filter(c => s.calls[c.i]).length;
  return `${figs([["Likely to order in 30 days", String(shown(s).filter(c => c.p30 > .6).length), "of " + shown(s).length + " customers in view", ""], ["Expected volume, 30 days", f(shown(s).reduce((t, c) => t + c.p30*c.vol, 0)) + " t", "±7% at the 80% interval", ""], ["Calls recorded this week", done + " of " + L.length, "refitted Monday 06:00", done === L.length ? "g" : ""], ["Orders won after a call", "31%", "last 12 weeks", "g"], ["Forecast error", "13.8%", "seasonal naive: 23.1%", "g"]])}
  <div class="k-two">${sec("This week's calls", "ten customers, by probability times expected volume", grid(s, "calls", [["n", "Customer"], ["p", "P(order)", 1], ["e", "Expected", 1], ["why", "Main reason"], ["r", "Result"]], L.map(c => ({k:(c.i === s.sel ? "on " : "") + (s.calls[c.i] ? "dim" : ""), a:`data-a="sel" data-i="${c.i}" tabindex="0"`, v:{n:c.n, p:P(s, c), e:ev(s, c), why:reason(c), r:s.calls[c.i] || ""},
    c:{n:`<b>${c.n}</b><small>${c.c}</small>`, p:`<b class="${P(s, c) > .6 ? "good" : ""}">${f(P(s, c)*100)}%</b>`, e:f(ev(s, c)) + " t", why:reason(c), r:s.calls[c.i] ? pill(s.calls[c.i], s.calls[c.i] === "Interested" ? "g" : "") : pill("To call", "w")}})), "Customers to call this week"))}
   ${insp(s)}</div>`; },
 accounts: s => { const L = shown(s);
  return `<div class="k-two">${sec("Customers", `${L.length} in view`, grid(s, "acc", [["n", "Customer"], ["sg", "Segment"], ["since", "Since", 1], ["iv", "Usual", 1], ["p", "P(order)", 1], ["vol", "Order size", 1], ["rev", "Revenue, 12 months", 1]], L.map(c => ({k:c.i === s.sel ? "on" : "", a:`data-a="sel" data-i="${c.i}" tabindex="0"`, v:{n:c.n, sg:SEG[c.sg], since:c.since, iv:c.iv, p:P(s, c), vol:c.vol, rev:c.vol*c.price*52/c.iv},
    c:{n:`<b>${c.n}</b><small>${c.c}</small>`, sg:SEG[c.sg], since:c.since + " w", iv:c.iv + " w", p:f(P(s, c)*100) + "%", vol:f(c.vol) + " t", rev:"US$" + f(c.vol*c.price*52/c.iv/1e6, 1) + "M"}})), "All customers"))}
   ${insp(s)}</div>`; },
 forecast: s => { const rows = s.by === "region" ? REG.map((n, i) => [n, [1180, 640, 520][i], [2420, 1290, 1050][i], [4.2, -1.8, 7.1][i]]) : s.by === "segment" ? SEG.map((n, i) => [n, [980, 420, 310, 390, 240][i], [1980, 860, 640, 790, 490][i], [6.1, 2.2, -3.4, 9, 4.4][i]]) : shown(s).slice(0, 8).map(c => [c.n, Math.round(c.vol*.6), c.vol, (c.i % 5 - 2)*3.1]);
  return `<div class="k-bar2">${seg([["region", "By region"], ["segment", "By segment"], ["customer", "By customer"]], s.by, "by", "Level")}<span class="k-dim">the parts add up to the total at every level</span></div>
  <div class="k-two">${sec("Next eight weeks", "all customers, tonnes per week", `<div data-pl="out" class="k-pl"></div>`)}${sec("Breakdown", "", grid(s, "fc", [["n", s.by[0].toUpperCase() + s.by.slice(1)], ["a", "4 weeks, t", 1], ["b", "8 weeks, t", 1], ["c", "Against a year ago", 1]], rows.map(x => ({v:{n:x[0], a:x[1], b:x[2], c:x[3]}, c:{n:x[0], a:f(x[1]), b:f(x[2]), c:sg(x[3], 1) + "%"}})), "Forecast breakdown"))}</div>
  <div class="k-two b">${sec("How the levels agree", "", `<p class="k-n">Each level is forecast on its own and then reconciled, so customers add up to segments, segments to regions and regions to the total. Sales, production and procurement plan from the same numbers.</p>${kv([["Regular buyers", "regression on lagged exchange rates, resin and freight"], ["Irregular buyers", "Croston-type methods, which do not assume an order every week"], ["Intervals", "quantile forecasts"], ["Reconciliation", "minimum-trace, across the hierarchy"]])}`)}
   ${sec("Error by level", "weighted absolute percentage error, rolling origin", grid(s, "lvl", [["l", "Level"], ["m", "Model", 1], ["n", "Seasonal naive", 1]], [["Total", 7.2, 11.4], ["Region", 9.8, 15.2], ["Segment", 11.6, 18], ["Customer", 19.4, 29.7]].map(x => ({v:{l:x[0], m:x[1], n:x[2]}, c:{l:x[0], m:f(x[1], 1) + "%", n:f(x[2], 1) + "%"}})), "Error by level"))}</div>`; },
 drivers: s => `<div class="k-two">${sec("Drivers in the model", "what moves these customers, and with how much delay", grid(s, "drv", [["d", "Driver"], ["src", "Source"], ["lag", "Delay"], ["w", "Weight", 1], ["eff", "Effect"]], [["Real against the dollar", "Central Bank of Brazil", "2 to 6 weeks", .31, "a weaker real brings purchases forward"], ["Polypropylene index", "Price service", "1 to 4 weeks", .27, "rising resin prices bring purchases forward"], ["Container freight", "Route indices", "3 to 8 weeks", .14, "expensive freight delays orders"], ["Hygiene production", "National statistics", "4 to 12 weeks", .11, "follows the customer's own demand"], ["Customer's own rhythm", "Order history", "none", .17, "the strongest single signal"]].map(x => ({v:{d:x[0], src:x[1], lag:x[2], w:x[3], eff:x[4]}, c:{d:`<b>${x[0]}</b>`, src:x[1], lag:x[2], w:f(x[3], 2), eff:x[4]}})), "External drivers"))}
  ${sec("Only what was known at the time", "", `<p class="k-n">Several indices are published late or revised afterwards. The model uses each value as it stood on the forecast date, so a test on past weeks is not helped by numbers nobody had yet.</p>${figs([["Series used", "11", "", ""], ["Longest delay", "12 weeks", "", ""], ["Revised after publication", "4 of 11", "", "w"]])}`)}</div>`,
 health: s => `<div class="k-two b">${sec("Are the probabilities honest?", "ten groups of predictions", `<div data-pl="cal" class="k-pl"></div>`)}${sec("Does each step add something?", "forecast error after each step", `<div data-pl="fva" class="k-pl md"></div>`)}</div>
  <div class="k-two b">${sec("Measures", "rolling-origin evaluation, 12 origins", kv([["Brier score", "0.148"], ["Lift in the top ten", "2.9× against calling at random"], ["Volume error", "13.8% (WAPE)"], ["Against seasonal naive", "MASE 0.71, below 1 is better"]]))}
   ${sec("What would make it fail", "", `<ul class="k-list"><li>A renegotiated contract: the old rhythm stops describing the customer</li><li>A new product line, with no history to learn from</li><li>A driver revised long after publication</li><li>The list changing behaviour, which is why every call is recorded as an outcome</li></ul>`)}</div>`
};
const act = {
 view: (s, d) => { s.v = d.v; }, find: (s, d) => { s.find = d.v; }, sort: (s, d) => sortBy(s, d), sel: (s, d) => { s.sel = +d.i; }, hz: (s, d) => { s.hz = +d.v; }, by: (s, d) => { s.by = d.v; },
 rg: (s, d) => { s.rg = d.i === "" ? null : +d.i; s.sg = null; const L = shown(s); if (L.length && !L.some(c => c.i === s.sel)) s.sel = L[0].i; },
 sg: (s, d) => { s.sg = +d.s; s.rg = d.i === "" ? null : +d.i; const L = shown(s); if (L.length && !L.some(c => c.i === s.sel)) s.sel = L[0].i; },
 call: (s, d) => { s.calls[+d.i] = s.calls[+d.i] === d.r ? undefined : d.r; if (!s.calls[+d.i]) delete s.calls[+d.i]; }
};
Dash.D.sales = root => Plat.mount(root, {cls:"p-fit", state, plots, act,
 html: s => { const n = rg => s.C.filter(c => (rg === null || c.rg === rg) && c.p30 > .6).length;
  const T = [{t:"All regions", sub:s.C.length + " customers", lv:0, on:s.rg === null && s.sg === null, open:true, n:n(null), a:"rg", d:{i:""}}, ...REG.flatMap((r, i) => [{t:r, sub:s.C.filter(c => c.rg === i).length + " customers", lv:1, on:s.rg === i && s.sg === null, open:s.rg === i, n:n(i), a:"rg", d:{i}},
   ...(s.rg === i ? SEG.map((g, j) => ({g, j, c:s.C.filter(c => c.rg === i && c.sg === j).length})).filter(x => x.c).map(x => ({t:x.g, sub:x.c + (x.c > 1 ? " customers" : " customer"), lv:2, on:s.sg === x.j, a:"sg", d:{i, s:x.j}})) : [])])];
  return shell(s, {mod:"Commercial", find:"Find a customer or country", when:`Week of ${day(0)}`, who:"Sales and planning", treeName:"Regions and segments", tree:tree(T),
   views:[["calls", "Call list", String(10 - Object.keys(s.calls).length)], ["accounts", "Customers"], ["forecast", "Volume forecast"], ["drivers", "Drivers"], ["health", "Model health"]],
   main:V[s.v](s), foot:"Refitted every Monday at 06:00 · probabilities calibrated on 12 weeks of outcomes"}); }});
}
