/* Nonwovens operations, Reliability: the risk of every installed component before the next planned stop,
   the plan for that stop, the work orders and spares it creates, and the models behind it. Synthetic data. */
{
const {seed, f, sg, cl, mean, hm, day, at, ln, rc, pl, area, svg, frame} = Plat;
const {btn, seg, sec, figs, kv, bar, grid, sortBy, tree, shell} = Fit;

const PLANTS = ["Gravataí, Brazil", "Simpsonville, United States", "Cosmópolis, Brazil"];
const LINES = [["Line 2", "Spunbond, 3.2 m"], ["Line 4", "Spunbond, 4.2 m"], ["Line 6", "SMS, 3.2 m"], ["Line 7", "Bicomponent, 2.4 m"]];
const AREA = {EX:"Extrusion", SP:"Spinning", QN:"Quench", CA:"Calender", WI:"Winder", AU:"Drives"};
/* One Weibull model per component class: shape b, characteristic life e (operating hours), planned and unplanned cost (US$), lead time (days). */
const CLASS = [
 {n:"Spinneret pack", a:"SP", b:2.6, e:9100, cost:[9100, 61000], lead:35, hrs:3},
 {n:"Calender bearing", a:"CA", b:2.9, e:7400, cost:[2400, 54000], lead:21, hrs:2},
 {n:"Melt filter screen", a:"EX", b:3.4, e:1410, cost:[780, 23000], lead:7, hrs:1},
 {n:"Quench fan bearing", a:"QN", b:2.2, e:11800, cost:[1600, 31000], lead:28, hrs:2},
 {n:"Winder gearbox", a:"WI", b:1.9, e:16200, cost:[14000, 88000], lead:62, hrs:4},
 {n:"Extruder screw", a:"EX", b:2.4, e:21000, cost:[46000, 120000], lead:90, hrs:6},
 {n:"Drive coupling", a:"AU", b:1.05, e:12200, cost:[520, 28000], lead:14, hrs:1},
 {n:"Hydraulic pump", a:"AU", b:1.15, e:9800, cost:[3800, 26000], lead:24, hrs:2}];
const STOPS = [[14, 1], [26, 0], [40, 2], [54, 3]];   // days from today, line index
const WINDOW = 8;                                       // hours of work a planned stop allows
const R = (t, c) => Math.exp(-Math.pow(t/c.e, c.b));
const risk = (c, age, hours) => 1 - R(age + hours, c)/R(age, c);
/* Age-replacement policy: the age T that minimizes the long-run cost per operating hour. */
const best = c => { let o = null; for (let T = c.e*.06; T < c.e*2.4; T += c.e*.01){ let I = 0; const n = 160; for (let k = 0; k < n; k++) I += R((k + .5)*T/n, c)*T/n; const v = (c.cost[0]*R(T, c) + c.cost[1]*(1 - R(T, c)))/I; if (!o || v < o.v) o = {T, v}; } return o; };
const BEST = CLASS.map(best);
const hours = T => T >= 1000 ? f(T/1000, 1) + "k h" : f(Math.round(T/10)*10) + " h";

function state(){
  const r = seed(4242), A = [];
  LINES.forEach(([ln], li) => CLASS.forEach((c, ci) => { const n = ci === 1 || ci === 3 ? 2 : 1;
    for (let p = 0; p < n; p++){ const age = Math.round(c.e*r.in(.06, 1.2)), duty = +(1 + r.in(-.1, .14)).toFixed(2);
      A.push({id:A.length, c:ci, li, pos:`L${ln.slice(5)}-${c.a}-${String(p + 1 + ci % 2).padStart(2, "0")}`, age, duty, stock:ci % 3 ? 1 + ci % 3 : 0,
        hist:Array.from({length:r.int(3, 6)}, () => ({h:Math.round(c.e*r.in(.25, 1.35)), end:r() < .45 ? "Failure" : "Planned", mode:r.pick(["Bearing wear", "Fatigue crack", "Blockage", "Seal leak", "Thermal damage", "Misalignment"])}))}); } }));
  return {v:"risk", plant:0, line:null, sel:null, all:false, plan:{}, stop:0, cls:2, sort:{}, find:"", issued:0, note:"", t:9*60 + 12, A,
    wo:[{id:"WO-48213", d:"Replace calender bearing, L4-CA-02", li:1, st:"Planned", when:"14 Jan stop", h:2.5, cr:"Mechanical 2"},
        {id:"WO-48207", d:"Change melt filter screen, L2-EX-01", li:0, st:"In progress", when:"Today", h:.8, cr:"Mechanical 1"},
        {id:"WO-48190", d:"Inspect winder gearbox, L6-WI-01", li:2, st:"Planned", when:"14 Jan stop", h:4, cr:"Mechanical 3"},
        {id:"WO-48155", d:"Replace drive coupling, L7-AU-02", li:3, st:"Waiting for parts", when:"26 Jan stop", h:1.2, cr:"Mechanical 2"},
        {id:"WO-48101", d:"Replace quench fan bearing, L2-QN-03", li:0, st:"Done", when:"18 Dec", h:3.1, cr:"Mechanical 1"}]};
}
const scored = (s, days = STOPS[0][0]) => s.A.map(a => ({...a, k:CLASS[a.c], p:risk(CLASS[a.c], a.age, days*24*a.duty)}));
const inPlan = (s, a) => s.plan[a.id] ?? a.p > .18;
const shown = (s, L) => L.filter(a => (s.line === null || a.li === s.line) && (!s.find || (a.pos + " " + a.k.n + " " + LINES[a.li][0]).toLowerCase().includes(s.find.toLowerCase())));
const state3 = p => p > .18 ? ["Replace", "w"] : p > .08 ? ["Watch", ""] : ["Leave", "g"];
const pill = (t, c = "") => `<span class="k-p ${c}">${t}</span>`;

const plots = {
 rel: (w, h, s) => { const a = s.A[s.sel], c = CLASS[a.c], hz = STOPS[0][0]*24*a.duty, T = Math.max(c.e*2, a.age*1.25), F = frame(w, h, {x:[0, T], y:[0, 1], xt:[[0, "new"], [c.e, hours(c.e)], [T, hours(T)]], yt:[[0, "0"], [.5, "50%"], [1, "100%"]], l:34});
  const P = Array.from({length:121}, (_, i) => i*T/120);
  return svg(w, h, F.g + area(P.map(t => [F.X(t), F.Y(1 - R(t, c))]), P.map(t => [F.X(t), F.Y(0)]), "fa") + pl(P.map(t => [F.X(t), F.Y(1 - R(t, c))]), "ln") +
   rc(F.X(a.age), F.t, F.X(Math.min(T, a.age + hz)) - F.X(a.age), h - F.b - F.t, "win") + ln(F.X(a.age), F.t, F.X(a.age), h - F.b, "now") + ln(F.X(BEST[a.c].T), F.t, F.X(BEST[a.c].T), h - F.b, "opt") +
   at(F.X(a.age) + 4, F.t + 11, "now", "ax") + at(F.X(BEST[a.c].T) + 4, h - F.b - 6, "cheapest age", "ax"), "Probability of failure against age for this class, with the present age and the window to the next stop"); },
 trend: (w, h) => { const r = seed(9), D = Array.from({length:12}, (_, i) => ({w:i - 11, n:i < 6 ? r.int(2, 5) : r.int(0, 2)})), F = frame(w, h, {x:[-11.6, .6], y:[0, 6], xt:[[-11, "12 weeks ago"], [0, "this week"]], yt:[[2, "2"], [4, "4"]], l:20, t:8});
  return svg(w, h, F.g + D.map(d => rc(F.X(d.w) - 5, F.Y(d.n), 10, h - F.b - F.Y(d.n), d.w < -5 ? "b0" : "b1")).join("") + ln(F.X(-5.5), F.t, F.X(-5.5), h - F.b, "now") + at(F.X(-5.4), F.t + 10, "planner in use", "ax"), "Unplanned stops per week"); },
 pareto: (w, h, s) => { const G = CLASS.map((c, i) => ({n:c.n, v:s.A.filter(a => a.c === i).reduce((t, a) => t + a.hist.filter(x => x.end === "Failure").length, 0)})).sort((a, b) => b.v - a.v), mx = Math.max(...G.map(g => g.v)), tot = G.reduce((t, g) => t + g.v, 0), rh = (h - 4)/G.length; let cum = 0;
  return svg(w, h, G.map((g, i) => { cum += g.v; return at(0, rh*i + rh/2 + 4, g.n, "ax") + rc(132, rh*i + 3, (w - 200)*g.v/mx, rh - 6, "b1") + at(140 + (w - 200)*g.v/mx, rh*i + rh/2 + 4, `${g.v}`, "ax") + at(w, rh*i + rh/2 + 4, f(cum/tot*100) + "%", "ax e"); }).join(""), "Failures by component class with the cumulative share"); },
 load: (w, h, s) => { const H = STOPS.map(([d, li]) => ({d, li, hrs:shown({...s, line:li}, scored(s, d)).filter(a => inPlan(s, a)).reduce((t, a) => t + a.k.hrs, 0)})), F = frame(w, h, {x:[0, 60], y:[0, 16], xt:STOPS.map(([d, li]) => [d, day(d)]), yt:[[WINDOW, WINDOW + " h"], [16, "16 h"]], l:30, t:14});
  return svg(w, h, F.g + ln(F.l, F.Y(WINDOW), w - F.r, F.Y(WINDOW), "lim") + H.map(x => rc(F.X(x.d) - 13, F.Y(x.hrs), 26, h - F.b - F.Y(x.hrs), x.hrs > WINDOW ? "bad" : x.d === STOPS[s.stop][0] ? "b2" : "b1") + at(F.X(x.d), F.Y(x.hrs) - 5, LINES[x.li][0].replace("Line ", "L"), "ax m")).join(""), "Hours of work planned at each stop against the window of the stop"); },
 haz: (w, h, s) => { const c = CLASS[s.cls], T = c.e*2, P = Array.from({length:80}, (_, i) => (i + .5)*T/80), H = P.map(t => c.b/c.e*Math.pow(t/c.e, c.b - 1)), mx = Math.max(...H), F = frame(w, h, {x:[0, T], y:[0, 1], xt:[[0, "0"], [c.e, hours(c.e)], [T, hours(T)]], yt:[], l:8, t:16});
  return svg(w, h, F.g + pl(P.map((t, i) => [F.X(t), F.Y(H[i]/mx*.9)]), "ln") + at(F.l, 11, c.b > 1.3 ? "risk rises with age, so replacing early pays" : c.b < 1.2 ? "risk does not rise with age, so replacing early does not pay" : "risk rises slowly with age", "ax"), "Hazard rate against age"); },
 cost: (w, h, s) => { const c = CLASS[s.cls], o = BEST[s.cls], T = c.e*2, P = Array.from({length:60}, (_, i) => { const t = c.e*.08 + i*(T - c.e*.08)/59; let I = 0; for (let k = 0; k < 120; k++) I += R((k + .5)*t/120, c)*t/120; return [t, (c.cost[0]*R(t, c) + c.cost[1]*(1 - R(t, c)))/I]; }), lo = Math.min(...P.map(p => p[1])), hi = Math.max(...P.map(p => p[1]));
  const F = frame(w, h, {x:[0, T], y:[lo*.9, hi*1.03], xt:[[c.e, hours(c.e)], [T, hours(T)]], yt:[[lo, "US$" + f(lo, 2)], [hi, "US$" + f(hi, 2)]], l:56});
  return svg(w, h, F.g + pl(P.map(p => [F.X(p[0]), F.Y(p[1])]), "ln") + (c.b > 1.2 ? ln(F.X(o.T), F.t, F.X(o.T), h - F.b, "opt") + at(F.X(o.T) + 5, F.t + 11, "lowest cost at " + hours(o.T), "ax") : at(F.l + 8, F.t + 11, "no minimum: run to failure and keep spares", "ax")), "Expected cost per operating hour against the replacement age"); }
};

const insp = s => { if (s.sel === null) return sec("Component", "", `<p class="k-n">Select a row to see its failure curve, its history and what the model recommends.</p>`, "k-insp");
  const a = scored(s).find(x => x.id === s.sel), c = a.k, o = BEST[a.c], p30 = risk(c, a.age, 30*24*a.duty), [rec] = state3(a.p);
  return `<section class="k-s k-insp"><div class="k-ih"><div><b>${a.pos}</b><span>${c.n} · ${LINES[a.li][0]} · ${AREA[c.a]}</span></div>${btn(inPlan(s, a) ? "In the plan" : "Add to the plan", "plan", {i:a.id}, inPlan(s, a) ? "on" : "pri")}</div>
   ${figs([["Fails before the next stop", f(a.p*100) + "%", "in " + STOPS[0][0] + " days of running", a.p > .18 ? "bad" : ""], ["Within 30 days", f(p30*100) + "%", "", ""], ["Cheapest replacement age", c.b > 1.2 ? hours(o.T) : "none", c.b > 1.2 ? "this part: " + f(a.age/o.T*100) + "% of it" : "risk flat with age", ""]])}
   <div data-pl="rel" class="k-pl"></div>
   ${kv([["Age", f(a.age) + " operating hours"], ["Weibull shape β", f(c.b, 2) + (c.b > 1.3 ? ", wears out" : c.b < 1.2 ? ", fails at random" : ", wears slowly")], ["Duty against the class", f(a.duty, 2) + "×"], ["Cost if it fails", "US$" + f(c.cost[1]/1000) + "k, planned US$" + f(c.cost[0]/1000, 1) + "k"], ["Spares", a.stock ? a.stock + " in stock" : "none, lead time " + c.lead + " days"]])}
   <p class="k-n">${rec === "Replace" ? `Replace at the stop on ${day(STOPS[0][0])}. An unplanned failure costs about ${f(c.cost[1]/c.cost[0], 0)} times a planned change.` : c.b < 1.2 ? `Leave it. This class fails at random with age, so an early change does not lower the risk. Keep a spare instead.` : `Leave it for now. It reaches the threshold in about ${f(Math.max(1, (o.T - a.age)/24/a.duty))} days of running.`}</p>
   <h6>History of this position</h6>${grid(s, "hist", [["n", "#", 1], ["h", "Hours in service", 1], ["end", "Ended in"], ["mode", "Mode"]], a.hist.map((x, i) => ({v:{n:a.hist.length - i, h:x.h, end:x.end, mode:x.mode}, c:{n:a.hist.length - i, h:f(x.h), end:x.end === "Failure" ? pill("Failure", "w") : "Planned", mode:x.mode}})), "Previous intervals at this position")}</section>`; };

const V = {
 risk: s => { const L = shown(s, scored(s)), hi = L.filter(a => a.p > .18);
  return `${figs([["Unplanned stops, 90 days", "4", "15 in the 90 days before", "g"], ["Availability", "96.8%", "+2.1 points on a year earlier", "g"], ["Mean time between failures", "523 h", "line 4, all causes", ""], ["Above the threshold", String(hi.length), "next stop " + day(STOPS[0][0]), hi.length ? "w" : ""], ["Maintenance cost per tonne", "US$4.10", "−18% since the models went in", "g"]])}
  <div class="k-two">${sec("Risk before the next stop", `${L.length} components · within ${STOPS[0][0]} days of running`, grid(s, "risk", [["pos", "Position"], ["n", "Component"], ["age", "Age, h", 1], ["p", "Risk", 1], ["life", "Life used"], ["st", "Action"]],
    L.slice().sort((x, y) => y.p - x.p).slice(0, s.all ? L.length : 12).map(a => { const [t, k] = state3(a.p), o = BEST[a.c]; return {k:a.id === s.sel ? "on" : "", a:`data-a="sel" data-i="${a.id}" tabindex="0"`, v:{pos:a.pos, n:a.k.n, age:a.age, p:a.p, life:a.age/a.k.e, st:a.p},
      c:{pos:`<b>${a.pos}</b>`, n:a.k.n, age:f(a.age), p:`<b class="${a.p > .18 ? "bad" : a.p > .08 ? "warn" : ""}">${f(a.p*100)}%</b>`, life:bar(a.age/a.k.e/1.4, a.p > .18 ? "w" : "") + `<span class="k-dim"> ${f(a.age/a.k.e*100)}%</span>`, st:pill(t, k)}}; }), "Installed components by risk") + (L.length > 12 ? `<div class="k-bs">${btn(s.all ? "Show the 12 highest" : "Show all " + L.length, "all")}</div>` : ""))}
   ${insp(s)}</div>
  <div class="k-two b">${sec("Unplanned stops per week", "the planner went into use six weeks ago", `<div data-pl="trend" class="k-pl sm"></div>`)}${sec("Where failures come from", "failures in the records, by class, with the cumulative share", `<div data-pl="pareto" class="k-pl md"></div>`)}</div>`; },
 plan: s => { const [d, li] = STOPS[s.stop], L = scored(s, d).filter(a => a.li === li).sort((x, y) => y.p - x.p), P = L.filter(a => inPlan(s, a)), hrs = P.reduce((t, a) => t + a.k.hrs, 0), parts = P.reduce((t, a) => t + a.k.cost[0], 0), avoid = P.reduce((t, a) => t + a.p*(a.k.cost[1] - a.k.cost[0]), 0), order = [...new Set(P.map(a => a.c))].filter(ci => P.filter(a => a.c === ci).length > (ci % 3 ? 1 + ci % 3 : 0));
  return `<div class="k-bar2">${seg(STOPS.map(([dd, l], i) => [i, `${day(dd)}, ${LINES[l][0]}`]), s.stop, "stop", "Planned stop")}<span class="k-dim">${LINES[li][1]} · window of ${WINDOW} hours</span></div>
  ${figs([["Parts in the plan", String(P.length), "of " + L.length + " on " + LINES[li][0], ""], ["Work", f(hrs, 1) + " h", hrs > WINDOW ? f(hrs - WINDOW, 1) + " h over the window" : "fits the window", hrs > WINDOW ? "bad" : "g"], ["Parts", "US$" + f(parts/1000, 1) + "k", "planned prices", ""], ["Unplanned cost avoided", "US$" + f(avoid/1000, 1) + "k", "expected, from the risks", "g"], ["Parts to order", String(order.length), order.length ? "before " + day(Math.max(0, d - 7)) : "all in stock", order.length ? "w" : "g"]])}
  <div class="k-two">${sec("Choose what to change", `${LINES[li][0]} · risk at the stop on ${day(d)}`, grid(s, "plan", [["in", ""], ["pos", "Position"], ["n", "Component"], ["p", "Risk", 1], ["h", "Hours", 1], ["cost", "Part", 1], ["stock", "Stock"]],
    L.map(a => ({k:inPlan(s, a) ? "on" : "", v:{pos:a.pos, n:a.k.n, p:a.p, h:a.k.hrs, cost:a.k.cost[0], stock:a.stock}, c:{in:`<input type="checkbox" ${inPlan(s, a) ? "checked" : ""} data-a="plan" data-i="${a.id}" data-k="c${a.id}" aria-label="Include ${a.pos}">`, pos:`<b>${a.pos}</b>`, n:a.k.n, p:`<b class="${a.p > .18 ? "bad" : a.p > .08 ? "warn" : ""}">${f(a.p*100)}%</b>`, h:f(a.k.hrs, 1), cost:"US$" + f(a.k.cost[0]/1000, 1) + "k", stock:a.stock ? pill(a.stock + " in stock", "g") : pill("order, " + a.k.lead + " d", "w")}})), "Components of this line"))}
   <div class="k-col">${sec("Hours at each stop", "against the window", `<div data-pl="load" class="k-pl sm"></div>`)}
    ${sec("Issue the work", "", `<p class="k-n">${hrs > WINDOW ? `The plan is ${f(hrs - WINDOW, 1)} hours over the window. Move the lowest risks to the following stop or add a crew.` : `Issuing creates ${P.length} work orders and reserves the parts in stock.`}</p><textarea class="k-ta" rows="3" data-a="note" data-k="note" aria-label="Note for the maintenance planner" placeholder="Note for the maintenance planner">${s.note.replace(/</g, "&lt;")}</textarea><div class="k-bs">${btn(s.issued ? s.issued + " work orders issued" : "Issue " + P.length + " work orders", "issue", {}, s.issued ? "on" : "pri", !P.length || s.issued > 0)}</div>`)}</div></div>`; },
 orders: s => { const W = s.wo.filter(w => s.line === null || w.li === s.line);
  return `${figs([["Open", String(W.filter(w => w.st !== "Done").length), "", ""], ["Waiting for parts", String(W.filter(w => w.st === "Waiting for parts").length), "", W.some(w => w.st === "Waiting for parts") ? "w" : ""], ["Planned hours", f(W.filter(w => w.st === "Planned").reduce((t, w) => t + w.h, 0), 1) + " h", "", ""], ["Closed this month", "31", "every one returns to the models", "g"]])}
  <div class="k-two">${sec("Work orders", s.line === null ? "all lines" : LINES[s.line][0], grid(s, "wo", [["id", "Order"], ["d", "What"], ["st", "State"], ["when", "When"], ["h", "Hours", 1], ["cr", "Crew"]], W.map(w => ({v:{id:w.id, d:w.d, st:w.st, when:w.when, h:w.h, cr:w.cr}, c:{id:`<b>${w.id}</b>`, d:w.d, st:pill(w.st, w.st === "Waiting for parts" ? "w" : w.st === "Done" ? "g" : ""), when:w.when, h:f(w.h, 1), cr:w.cr}})), "Work orders"))}
   ${sec("Crew load at the next stop", "", `<div class="k-load">${[["Mechanical 1", 5.4], ["Mechanical 2", 7.1], ["Mechanical 3", 3.2], ["Electrical 1", 2]].map(([n, v]) => `<div><span>${n}</span>${bar(v/WINDOW, v/WINDOW > .85 ? "w" : "")}<b>${f(v, 1)} h</b></div>`).join("")}</div><p class="k-n">Each closed order goes back into the event histories as a new life, ended by a failure or by a planned change.</p>`)}</div>`; },
 spares: s => { const L = scored(s, 90), need = CLASS.map((c, i) => { const n = L.filter(a => a.c === i && (s.line === null || a.li === s.line) && a.p > .3).length, st = i % 3 ? 1 + i % 3 : 0; return {c, i, n, st, order:Math.max(0, n - st)}; });
  return `${figs([["To order now", "US$" + f(need.reduce((t, x) => t + x.order*x.c.cost[0], 0)/1000, 1) + "k", need.filter(x => x.order).length + " part numbers", "w"], ["Stock held", "US$412k", "", ""], ["Without movement for 12 months", "US$96k", "candidates to reduce", "w"], ["Orders met from stock", "97%", "", "g"]])}
  <div class="k-two">${sec("Expected replacements in the next 90 days", "from the same models that plan the stops", grid(s, "sp", [["n", "Part"], ["need", "Expected", 1], ["st", "In stock", 1], ["lead", "Lead time", 1], ["by", "Order by"], ["act", "Action"]], need.map(x => ({k:x.order ? "w" : "", v:{n:x.c.n, need:x.n, st:x.st, lead:x.c.lead, by:x.order ? 90 - x.c.lead : 999, act:x.order}, c:{n:x.c.n, need:String(x.n), st:String(x.st), lead:x.c.lead + " d", by:x.order ? day(Math.max(0, 90 - x.c.lead)) : "—", act:x.order ? pill("Order " + x.order, "w") : pill("Covered", "g")}})), "Spare parts"))}
   ${sec("Why this forecast is different", "", `<p class="k-n">A minimum stock level orders when the shelf empties. These quantities come from specific positions that are likely to need the part, so the order is placed in time for its lead time and not for the average.</p>`)}</div>`; },
 models: s => { const c = CLASS[s.cls];
  return `<div class="k-two">${sec("One model per component class", "fitted on years of work orders and hour meters, refitted on 18 December", grid(s, "cls", [["n", "Class"], ["b", "β", 1], ["e", "η, h", 1], ["fl", "Failures", 1], ["wo", "Wears out"]], CLASS.map((x, i) => ({k:i === s.cls ? "on" : "", a:`data-a="cls" data-i="${i}" tabindex="0"`, v:{n:x.n, b:x.b, e:x.e, fl:s.A.filter(a => a.c === i).reduce((t, a) => t + a.hist.filter(h => h.end === "Failure").length, 0), wo:x.b}, c:{n:x.n, b:f(x.b, 2), e:f(x.e), fl:String(s.A.filter(a => a.c === i).reduce((t, a) => t + a.hist.filter(h => h.end === "Failure").length, 0)), wo:x.b > 1.3 ? pill("Yes", "g") : x.b < 1.2 ? pill("No", "w") : pill("Slowly")}})), "Component classes"))}
   <div class="k-col">${sec("Hazard rate", c.n, `<div data-pl="haz" class="k-pl sm"></div>`)}${sec("Cost per operating hour", `planned US$${f(c.cost[0])}, unplanned US$${f(c.cost[1])}`, `<div data-pl="cost" class="k-pl sm"></div>`)}</div></div>
  ${sec("How the models are judged", "on the most recent period, never used to fit them", kv([["Concordance index", "0.78, which part fails first"], ["Integrated Brier score", "0.112, how honest the probabilities are over time"], ["Failures expected against observed", "19 against 21"], ["Censored lives used", "64%: planned changes kept as information, not discarded"]]))}`; }
};
const act = {
 view: (s, d) => { s.v = d.v; }, find: (s, d) => { s.find = d.v; }, all: s => { s.all = !s.all; }, sort: (s, d) => sortBy(s, d), sel: (s, d) => { s.sel = +d.i; },
 plant: (s, d) => { s.plant = +d.i; s.line = null; }, line: (s, d) => { s.line = d.i === "" ? null : +d.i; s.sel = null; },
 plan: (s, d) => { const a = scored(s, STOPS[s.v === "plan" ? s.stop : 0][0]).find(x => x.id === +d.i); s.plan[a.id] = !inPlan(s, a); s.issued = 0; },
 stop: (s, d) => { s.stop = +d.v; s.issued = 0; }, cls: (s, d) => { s.cls = +d.i; }, note: (s, d) => { s.note = d.v; return false; },
 issue: s => { const [dd, li] = STOPS[s.stop], P = scored(s, dd).filter(a => a.li === li && inPlan(s, a)); P.forEach((a, i) => s.wo.unshift({id:"WO-48" + (320 + i), d:`Replace ${a.k.n.toLowerCase()}, ${a.pos}`, li, st:"Planned", when:day(dd) + " stop", h:a.k.hrs, cr:"Mechanical " + (1 + i % 3)})); s.issued = P.length; }
};
Dash.D.maintenance = root => Plat.mount(root, {cls:"p-fit", state, plots, act,
 html: s => { const L = scored(s), n = li => L.filter(a => a.li === li && a.p > .18).length;
  const T = [{t:PLANTS[s.plant], sub:"4 lines, " + s.A.length + " components", lv:0, on:s.line === null, open:true, n:L.filter(a => a.p > .18).length, a:"line", d:{i:""}}, ...LINES.map(([l, sub], i) => ({t:l, sub, lv:1, on:s.line === i, n:n(i), a:"line", d:{i}})), ...PLANTS.map((p, i) => i === s.plant ? null : {t:p, sub:"other plant", lv:0, open:false, a:"plant", d:{i}}).filter(Boolean)];
  return shell(s, {mod:"Reliability", find:"Find a position or component", when:`${day(0, {weekday:"short", day:"numeric", month:"short"})} ${hm(s.t)}`, who:"Maintenance planning", treeName:"Plants and lines", tree:tree(T),
   views:[["risk", "Risk"], ["plan", "Next stop", String(scored(s, STOPS[s.stop][0]).filter(a => a.li === STOPS[s.stop][1] && inPlan(s, a)).length)], ["orders", "Work orders", String(s.wo.filter(w => w.st !== "Done").length)], ["spares", "Spare parts"], ["models", "Models"]],
   main:V[s.v](s), foot:"Models refitted on 18 December · threshold 18% before the next stop"}); }});
}
