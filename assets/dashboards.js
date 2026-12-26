/* Client-interface previews for the engineering case studies. Synthetic data, live-updating.
   Each interface is designed as its own product, in the visual language of where it is used:
   a plant HMI, a reliability app, a shipboard display, a yard-control screen, a clinical record and a CRM.
   Mounted into <div class="app" data-dash="name">. */
{
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let S = 11; const rnd = () => { S |= 0; S = S + 0x6D2B79F5 | 0; let t = Math.imul(S ^ S >>> 15, 1 | S); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const g = () => { let u = 0, v = 0; while(!u) u = rnd(); while(!v) v = rnd(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); };
const f1 = (v, d = 1) => v.toLocaleString("en-US", {minimumFractionDigits:d, maximumFractionDigits:d});
const prep = c => { const b = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); c.width = Math.max(1, b.width*d); c.height = Math.max(1, b.height*d); const x = c.getContext("2d"); x.setTransform(d,0,0,d,0,0); return [x, b.width, b.height]; };
const now = () => new Date().toTimeString().slice(0,8);
function live(root, step, ms = 1600){
  if (reduce) return; let vis = false;
  new IntersectionObserver(e => vis = e[0].isIntersecting).observe(root);
  setInterval(() => { if (vis && !document.hidden){ step(); root.querySelectorAll("[data-clock]").forEach(k => k.textContent = now()); } }, ms);
}
const edge = (c, w) => (s, x, y) => { const m = c.measureText(s).width/2 + 2; c.textAlign = "center"; c.fillText(s, Math.max(m, Math.min(w - m, x)), y); };
const foot = txt => `<div class="xfoot">${txt} · interface preview with synthetic data</div>`;
const D = {};





/* ============ 5. GRACE: consultation assistant, record Q&A, new-exam intake and coded output ============ */
D.grace = root => {
  root.classList.add("v-ehr");
  const N = [
    {id:"N01", d:2022.6, ds:"09 Aug 2022", s:"Primary care", where:"UBS Jardim Aurélia, Campinas", t:"Hypertension diagnosed. Hydrochlorothiazide 25 mg started."},
    {id:"N03", d:2023.05, ds:"17 Jan 2023", s:"Primary care", where:"UBS Jardim Aurélia, Campinas", t:"Type 2 diabetes diagnosed. Metformin 850 mg twice daily."},
    {id:"N06", d:2023.9, ds:"22 Nov 2023", s:"Laboratory", where:"Lab. Municipal, Sumaré", t:"NT-proBNP 410 pg/mL (reference below 125)."},
    {id:"N08", d:2024.43, ds:"05 Jun 2024", s:"Emergency", where:"UPA Campo Grande, Campinas", t:"Hypertensive urgency, BP 190/110. Hydrochlorothiazide stopped after hyponatraemia."},
    {id:"N11", d:2024.89, ds:"20 Nov 2024", s:"Cardiology", where:"Hospital de Clínicas, Unicamp", t:"Echo: mild LV hypertrophy, ejection fraction 52%. Losartan 50 mg kept; amlodipine 5 mg added."},
    {id:"N13", d:2025.12, ds:"11 Feb 2025", s:"Laboratory", where:"Lab. Municipal, Sumaré", t:"Creatinine 1.4 mg/dL (previous 1.1). Potassium 4.8 mmol/L."},
    {id:"N14", d:2025.17, ds:"02 Mar 2025", s:"Primary care", where:"UBS Jardim Aurélia, Campinas", t:"BP 152/94. Losartan increased to 100 mg daily. Creatinine requested."}];
  const lanes = ["Primary care","Emergency","Cardiology","Laboratory"];
  const NOTE = "61-year-old woman reports shortness of breath climbing stairs for three weeks and swollen ankles in the evening. Denies chest pain. Taking losartan 100 mg and amlodipine 5 mg.";
  const ENT = [["shortness of breath","symptom",["N06","N11"]],["swollen ankles","symptom",["N11","N06"]],["chest pain","negated",[]],["losartan 100 mg","drug",["N14","N13"]],["amlodipine 5 mg","drug",["N11"]]];
  const INS = [["Prior evidence of cardiac strain: NT-proBNP was raised in November 2023 and the echo a year later showed mild left ventricular hypertrophy.",["N06","N11"]],["Ankle swelling is a known effect of amlodipine, started November 2024.",["N11"]],["Creatinine had already risen to 1.4 mg/dL when losartan was increased; the repeat test requested in March 2025 is not in the record.",["N13","N14"]]];
  const Q = [
    {q:"What is the current antihypertensive regimen?", a:[["Losartan 100 mg daily, increased on 2 March 2025.","N14"],["Amlodipine 5 mg, added in November 2024.","N11"],["Hydrochlorothiazide was stopped in June 2024 after hyponatraemia.","N08"]]},
    {q:"How has kidney function changed?", a:[["Creatinine rose from 1.1 to 1.4 mg/dL in February 2025.","N13"],["A repeat creatinine was requested after the losartan increase.","N14"]]},
    {q:"Has a statin ever been prescribed?", a:null}];
  const LAB = [["Creatinine","2160-0",1.6,"mg/dL","0.5–1.1",1.4,"↑"],["Potassium","2823-3",5.3,"mmol/L","3.5–5.1",4.8,"↑"],["Sodium","2951-2",137,"mmol/L","135–145",136,""],["NT-proBNP","33762-6",980,"pg/mL","< 125",410,"↑"],["HbA1c","4548-4",7.1,"%","< 7.0",null,"↑"]];
  let tab = 0, sel = 0, hi = null, typed = NOTE.length;
  const tabs = ["Consultation","Ask the record","New exam","Coded output"];
  root.innerHTML = `<div class="ehr-pt"><span class="ehr-av">P</span><div><b>Synthetic patient 0417</b><span>61 years · female · CNS 7•• •••• •••• 0417 · SUS</span></div><div class="ehr-flags"><span>Hypertension</span><span>Type 2 diabetes</span><span class="al">Records from 4 services, 2 cities</span></div></div>
  <div class="ehr-tabs" id="gt"></div><div id="gb"></div>${foot("GRACE clinical assistant")}`;
  const timeline = src => { const X = d => 90 + (d - 2022.4)/3.0*415, Y = s => 22 + lanes.indexOf(s)*40;
    return `<svg id="et" viewBox="0 0 520 190">` + lanes.map(l => `<text x="0" y="${Y(l) + 4}" class="ln">${l}</text><line x1="90" x2="510" y1="${Y(l)}" y2="${Y(l)}" class="lane"/>`).join("") +
      [2023,2024,2025].map(yv => `<line x1="${X(yv)}" x2="${X(yv)}" y1="8" y2="170" class="yr"/><text x="${X(yv)}" y="186" class="yt">${yv}</text>`).join("") +
      N.map(n => `<g class="dot${src.includes(n.id) ? " cited" : ""}${hi === n.id ? " hi" : ""}" data-id="${n.id}"><circle cx="${X(n.d)}" cy="${Y(n.s)}" r="${src.includes(n.id) ? 7 : 5}"/><text x="${X(n.d)}" y="${Y(n.s) - 11}">${n.id}</text></g>`).join("") + `</svg>`; };
  const cite = id => `<button type="button" class="cite" data-id="${id}">${id}</button>`;
  const bind = () => { const show = id => { const n = N.find(v => v.id === id), el = root.querySelector("#en"); if (!el) return; el.innerHTML = n ? `<b>${n.id} · ${n.ds} · ${n.s} · ${n.where}</b><p>${n.t}</p>` : `<span class="ehr-fine">Select a citation or a point on the timeline to read the source document and where it was recorded.</span>`; };
    show(hi); root.querySelectorAll(".cite, #et .dot").forEach(b => { b.onmouseenter = b.onclick = () => { hi = b.dataset.id; root.querySelectorAll("#et .dot").forEach(d => d.classList.toggle("hi", d.dataset.id === hi)); show(hi); }; }); };
  const draw = () => {
    root.querySelector("#gt").innerHTML = tabs.map((t,i) => `<button type="button" class="${i === tab ? "on" : ""}" data-t="${i}">${t}</button>`).join("");
    root.querySelectorAll("#gt button").forEach(b => b.onclick = () => { tab = +b.dataset.t; hi = null; draw(); });
    const B = root.querySelector("#gb");
    if (tab === 0){
      const txt = NOTE.slice(0, typed), found = ENT.filter(e => txt.toLowerCase().includes(e[0])), src = [...new Set(found.flatMap(e => e[2]))];
      B.innerHTML = `<div class="ehr-grid"><div><div class="ehr-h">Consultation note · the clinician is typing</div><div class="ehr-note2">${txt.replace(/(shortness of breath|swollen ankles|chest pain|losartan 100 mg|amlodipine 5 mg)/gi, m => `<mark class="${m.toLowerCase() === "chest pain" ? "neg" : ""}">${m}</mark>`)}<span class="caret"></span></div>
        <div class="ehr-ents">${found.map(e => `<span class="${e[1]}">${e[0]}<small>${e[1]}</small></span>`).join("")}</div>
        <div class="ehr-h" style="margin-top:.6rem">Insights from this patient's record</div><ul class="ehr-ins">${typed >= NOTE.length ? INS.map(([t,ids]) => `<li>${t} ${ids.map(cite).join(" ")}</li>`).join("") : `<li class="ehr-fine">Listening… insights appear when the note gives enough to search.</li>`}</ul></div>
        <div class="ehr-tl"><div class="ehr-h">Related history retrieved · ${src.length} of 7 documents</div>${timeline(src)}<div class="ehr-note" id="en"></div></div></div>`;
    } else if (tab === 1){
      const x = Q[sel], src = x.a ? x.a.map(a => a[1]) : [];
      B.innerHTML = `<div class="ehr-grid"><div class="ehr-chat"><div class="ehr-q">${x.q}</div>` + (x.a ? `<div class="ehr-a"><div class="ehr-ah">From this patient's record</div><ul>${x.a.map(([t,id]) => `<li>${t} ${cite(id)}</li>`).join("")}</ul><div class="ehr-fine">Every statement is linked to a dated document. Sentences without a source are removed.</div></div>` : `<div class="ehr-a none"><div class="ehr-ah">Not found in the record</div><p>No statin prescription or discussion appears in the 7 documents. GRACE does not answer beyond the record; ask the patient or check other services.</p></div>`) +
        `<div class="ehr-ask">${Q.map((q,i) => `<button type="button" data-i="${i}" class="${i === sel ? "on" : ""}">${q.q}</button>`).join("")}</div></div><div class="ehr-tl"><div class="ehr-h">Record timeline · 7 documents, 2022 to 2025</div>${timeline(src)}<div class="ehr-note" id="en"></div></div></div>`;
      B.querySelectorAll(".ehr-ask button").forEach(b => b.onclick = () => { sel = +b.dataset.i; hi = null; draw(); });
    } else if (tab === 2){
      B.innerHTML = `<div class="ehr-pad"><div class="ehr-h">Uploaded today · laboratory report (PDF) · read, coded to LOINC and compared with previous results</div>
        <table class="ehr-lab"><tr><th>Test</th><th>LOINC</th><th>Today</th><th>Reference</th><th>Previous</th><th>Change</th></tr>${LAB.map(([n,lo,v,u,ref,prev,fl]) => `<tr class="${fl ? "fl" : ""}"><td><b>${n}</b></td><td>${lo}</td><td>${v} ${u} ${fl ? `<span class="flag">${fl}</span>` : ""}</td><td>${ref}</td><td>${prev === null ? "none" : prev + " " + u}</td><td>${prev === null ? "first value" : (v > prev ? "+" : "") + f1((v - prev)/prev*100,0) + "%"}</td></tr>`).join("")}</table>
        <div class="ehr-a" style="margin-top:.7rem"><div class="ehr-ah">What changed, with sources</div><ul><li>Creatinine rose from 1.1 to 1.4 mg/dL in February ${cite("N13")} and is 1.6 today, after the losartan increase ${cite("N14")}.</li><li>Potassium is above range for the first time.</li><li>NT-proBNP more than doubled since November 2023 ${cite("N06")}.</li></ul><div class="ehr-fine">Flags are for the clinician's review; GRACE does not suggest doses.</div></div><div class="ehr-note" id="en"></div></div>`;
    } else {
      const R = [["Condition","I50.9","Heart failure, unspecified","suspected, to confirm","N11, N06"],["Observation","Symptom","Dyspnoea on exertion, 3 weeks","from note",""],["Observation","Finding","Bilateral ankle oedema, evening","from note",""],["Observation","2160-0","Creatinine 1.6 mg/dL","from upload","N13"],["MedicationStatement","Losartan","100 mg daily","confirmed","N14"],["MedicationStatement","Amlodipine","5 mg daily","confirmed","N11"]];
      B.innerHTML = `<div class="ehr-pad"><div class="ehr-h">FHIR resources generated from this consultation · confirmed by the clinician before saving to the record</div>
        <table class="ehr-lab"><tr><th>Resource</th><th>Code</th><th>Content</th><th>Status</th><th>Linked sources</th></tr>${R.map(r => `<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td><td>${r[4] ? r[4].split(", ").map(cite).join(" ") : "this note"}</td></tr>`).join("")}</table>
        <div class="ehr-qual"><div><span>Structured fields completed</span><b>14 of 16</b></div><div><span>Structured without GRACE</span><b>5 of 16</b></div><div><span>Ready for research export</span><b>OMOP, de-identified</b></div></div><div class="ehr-note" id="en"></div></div>`;
    }
    bind();
  };
  live(root, () => { if (tab === 0 && typed < NOTE.length){ typed = Math.min(NOTE.length, typed + 14); draw(); } }, 260);
  const first = () => { typed = 0; draw(); }; root.restart = () => { tab = 0; sel = 0; hi = null; first(); };
  const io = new IntersectionObserver(es => { if (es[0].isIntersecting){ io.disconnect(); if (!matchMedia("(prefers-reduced-motion: reduce)").matches) first(); } }); io.observe(root);
  return draw;
};

/* ============ 6. Prospecting engine: CRM board with an AI draft and the human edit ============ */
D.prospect = root => {
  root.classList.add("v-crm");
  const C = [
    {n:"Mariana Costa", r:"Head of Operations", co:"AgroVale Cooperativa", s:"Agribusiness · 450 staff · Goiás", say:"is hiring two data analysts", src:"Job post on the careers page, 6 days ago", f:91, col:2},
    {n:"Rafael Nunes", r:"CFO", co:"Lumen Logística", s:"Logistics · 220 staff · Campinas", say:"has just opened its third warehouse", src:"Press release, 12 days ago", f:86, col:3},
    {n:"Ana Beatriz Lima", r:"Innovation Manager", co:"Hospital Vila Serena", s:"Health · 1,100 staff · Belo Horizonte", say:"has opened a tender for analytics services", src:"Public tender notice, 4 days ago", f:83, col:2},
    {n:"Thiago Prado", r:"Director of Sales", co:"Ferrara Alimentos", s:"Food · 310 staff · Ribeirão Preto", say:"is launching a new product line", src:"Trade news, 9 days ago", f:78, col:4},
    {n:"Camila Rocha", r:"COO", co:"Verdi Energia Solar", s:"Energy · 140 staff · Uberlândia", say:"has just closed a Series A round", src:"Funding news, 15 days ago", f:74, col:5},
    {n:"Pedro Alves", r:"Plant Manager", co:"Metalúrgica Sertão", s:"Manufacturing · 600 staff · Sorocaba", say:"", src:"Company registry", f:52, col:1},
    {n:"Juliana Prates", r:"Head of Data", co:"Rede Farma Sul", s:"Retail · 900 staff · Curitiba", say:"posted a role for a BI lead", src:"Job post on the careers page, 3 days ago", f:81, col:1},
    {n:"Lucas Andrade", r:"Operations Director", co:"Transportes Ipê", s:"Logistics · 380 staff · Contagem", say:"is expanding its fleet", src:"Trade news, 20 days ago", f:69, col:0},
    {n:"Renata Lopes", r:"Supply Chain Director", co:"Frigorífico Boa Mesa", s:"Food · 820 staff · Londrina", say:"is opening a distribution centre", src:"Press release, 8 days ago", f:77, col:1},
    {n:"Otávio Reis", r:"CFO", co:"Grupo Vale Verde", s:"Agribusiness · 260 staff · Rio Verde", say:"is hiring a planning analyst", src:"Added from the team's own list", f:72, col:0},
    {n:"Bianca Teles", r:"Operations Manager", co:"Laticínios Serra Alta", s:"Food · 180 staff · Patos de Minas", say:"has just automated a packing line", src:"Added from the team's own list", f:66, col:0},
    {n:"Helena Duarte", r:"Innovation Lead", co:"Clínicas Horizonte", s:"Health · 540 staff · Brasília", say:"is hiring a data engineer", src:"Job post on the careers page, 2 days ago", f:80, col:2}];
  const cols = ["Sourced","Scored","Draft ready","Approved","Sent","Replied"], counts = [118, 64, 23, 11, 37, 4];   // open leads by stage
  let sel = 0;
  const NAV = [["Overview",""],["Prospects","1,248"],["Approvals","11"],["Sequences",""],["Replies","4"],["Deliverability",""],["Ideal customer",""]]; let view = 0;
  root.innerHTML = `<div class="crm-top"><b>Prospecting</b><span class="crm-icp">Ideal customer: data and AI projects, 100 to 1,500 staff, Southeast and Centre-West Brazil</span><span class="crm-me">Example enterprise · sales team</span></div>
  <div class="crm-shell"><nav class="crm-nav" id="cn"></nav><div class="crm-main"><div class="crm-wrap" id="cvp" hidden><div class="crm-board" id="cb"></div><aside class="crm-drawer" id="cd"></aside></div><div id="cvx"></div></div></div>${foot("Prospecting engine")}`;
  const draw = () => {
    root.querySelector("#cb").innerHTML = cols.map((cn,ci) => `<div class="crm-col"><div class="crm-ch">${cn}<span>${counts[ci]}</span></div>${C.map((p,i) => p.col !== ci ? "" : `<button type="button" class="crm-card${i === sel ? " on" : ""}" data-i="${i}"><b>${p.n}</b><span>${p.co}</span><span class="fit"><i style="width:${p.f}%"></i><em>${p.f}</em></span></button>`).join("")}</div>`).join("");
    root.querySelectorAll(".crm-card").forEach(b => b.onclick = () => { sel = +b.dataset.i; draw(); });
    const p = C[sel], first = p.n.split(" ")[0];
    const body = p.f < 60 ? `<p class="crm-held">Held: fit ${p.f} is below the threshold of 60 and there is no recent signal. Not contacted.</p>` :
      `<div class="crm-msg"><p>Hi ${first},</p><p>I saw that ${p.co} ${p.say}. We are a student consultancy at Unicamp that builds data and AI projects for companies in ${p.s.split(" · ")[0].toLowerCase()}<del>, and we have recently helped teams like yours</del><ins>. Last semester we built a demand forecast for a company of a similar size</ins>.</p><p><del>Would a 20-minute call next week be useful?</del> <ins>Could I send you a one-page summary of that project?</ins></p><p class="crm-sig">Reply "no" and we will not write again.</p></div>
      <div class="crm-legend"><del>AI draft</del> <ins>edited by the sales team</ins></div>`;
    root.querySelector("#cd").innerHTML = `<div class="crm-pf"><span class="crm-av">${p.n.split(" ").map(x => x[0]).slice(0,2).join("")}</span><div><b>${p.n}</b><span>${p.r} · ${p.co}</span><small>${p.s}</small></div><span class="crm-score">${p.f}<small>fit</small></span></div>
      <div class="crm-facts"><span>Signal</span><b>${p.say ? p.co + " " + p.say : "none in the last 90 days"}</b><span>Source</span><b>${p.src}</b><span>Channel</span><b>Email, address verified</b></div>
      <div class="crm-sub">First message</div>${body}
      <div class="crm-act"><span class="b2">Hold</span><span class="b1">Approve and schedule</span></div>`;
  };

  const APP = C.filter(p => (p.col === 2 || p.col === 1) && p.f >= 60).sort((a,b) => b.f - a.f).slice(0, 4);
  const REP = [["Mariana Costa","AgroVale Cooperativa","interested",.94,"Sounds relevant. Could we talk next Tuesday afternoon about the dashboards for our grain intake?","Book a call; send two time slots"],
    ["Rafael Nunes","Lumen Logística","later",.81,"We are closing the quarter now. Write again in February.","Snooze to 3 Feb; keep in sequence"],
    ["Thiago Prado","Ferrara Alimentos","referral",.77,"Not my area, but our planning manager Bruna might be interested.","Create contact for Bruna; ask Thiago for an intro"],
    ["Paulo Mendes","Construtora Vértice","opt-out",.99,"Please remove me from your list.","Suppressed across all sequences"]];
  let ai = 0, ri = 0; const okd = new Set(), held = new Set();
  root.restart = () => { ai = ri = 0; okd.clear(); held.clear(); NAV[2][1] = "11"; root.querySelector('#cn [data-v="0"]').click(); };
  const drawView = () => {
    root.querySelector("#cn").innerHTML = NAV.map(([n,b2],i) => `<button type="button" class="${i === view ? "on" : ""}" data-v="${i}">${n}${b2 ? `<span>${b2}</span>` : ""}</button>`).join("");
    root.querySelectorAll("#cn button").forEach(bt => bt.onclick = () => { view = +bt.dataset.v; root.querySelector("#cvp").hidden = view !== 1; root.querySelector("#cvx").hidden = view === 1; drawView(); if (view === 1) draw(); });
    const X = root.querySelector("#cvx"); if (view === 1) return;
    if (view === 0){
      const fun = [["Sourced",1248],["Fit ≥ 60",540],["Contacted",260],["Replied",70],["Positive",19],["Meetings",14]];
      X.innerHTML = `<div class="cx-kp">${[["Positive reply rate","7.3%","holdout group 2.9%"],["Meetings, last 90 days","14","target 12"],["Contracts from the engine","3","R$ 41k signed"],["Hours saved per month","31 h","vs manual research"]].map(([k,v,n]) => `<div><span>${k}</span><b>${v}</b><small>${n}</small></div>`).join("")}</div>
        <div class="cx-2"><div class="cx-card"><div class="cx-h">Funnel, last 90 days</div>${fun.map(([n,v]) => `<div class="cx-fn"><span>${n}</span><i style="width:${Math.max(3, v/1248*100)}%"></i><b>${v.toLocaleString("en-US")}</b></div>`).join("")}</div>
        <div class="cx-card"><div class="cx-h">Signals that led to replies</div>${[["Hiring for a data role",38],["New plant or warehouse",24],["Funding round",17],["Public tender",12],["No signal",9]].map(([n,v]) => `<div class="cx-fn"><span>${n}</span><i class="s" style="width:${v*2}%"></i><b>${v}%</b></div>`).join("")}</div></div>`;
    } else if (view === 2){
      const p = APP[ai], first = p.n.split(" ")[0];
      X.innerHTML = `<div class="cx-2 ap"><div class="cx-q">${APP.map((q,i) => `<button type="button" class="${i === ai ? "on" : ""}" data-i="${i}"><b>${q.n}</b><span>${q.co}</span><em class="${okd.has(i) ? "ok" : ""}">${okd.has(i) ? "approved" : held.has(i) ? "on hold" : "fit " + q.f}</em></button>`).join("")}<div class="cx-more">+7 more waiting</div></div>
        <div class="cx-card"><div class="cx-h">Draft for ${p.n} · claim check passed</div><div class="cx-msg"><p>Hi ${first},</p><p>I saw that <mark data-f="1">${p.co} ${p.say || "works in " + p.s.split(" · ")[0].toLowerCase()}</mark>. We are a student consultancy at Unicamp that builds data and AI projects for companies in <mark data-f="2">${p.s.split(" · ")[0].toLowerCase()}</mark>, and we would like to show you a 20-minute example of what we built for a company of <mark data-f="3">a similar size</mark>.</p><p>Would a short call next week work?</p></div>
        <div class="cx-cl"><div><b>1</b> Signal: ${p.src.charAt(0).toLowerCase() + p.src.slice(1)} ✓</div><div><b>2</b> Sector from company registry (CNAE) ✓</div><div><b>3</b> Headcount band from registry: ${p.s.split(" · ")[1]} ✓</div></div>
        <div class="crm-act">${okd.has(ai) ? `<span class="cx-done">Approved. First email goes out tomorrow at 09:10, and the sequence stops on any reply.</span>` : `<button type="button" class="b2" data-act="hold">Hold</button><button type="button" class="b1" data-act="ok">Approve and schedule</button>`}</div></div></div>`;
      X.querySelectorAll(".cx-q button").forEach(bt => bt.onclick = () => { ai = +bt.dataset.i; drawView(); });
      X.querySelectorAll("[data-act]").forEach(bt => bt.onclick = () => { if (bt.dataset.act === "ok"){ okd.add(ai); held.delete(ai); } else held.add(ai); NAV[2][1] = String(11 - okd.size); drawView(); });
    } else if (view === 3){
      const st = [["Day 0","Email","First message, grounded in the signal",260,"41%","13.1%"],["Day 4","Email","Short follow-up with one example project",226,"38%","8.4%"],["Day 9","LinkedIn","Connection note, no pitch",188,"n/a","5.3%"],["Day 14","Email","Close the loop, offer to stop",162,"35%","4.3%"]];
      X.innerHTML = `<div class="cx-card"><div class="cx-h">Sequence: data and AI projects, operations leads · 4 steps · stops on any reply</div><table class="cx-tb"><tr><th>When</th><th>Channel</th><th>Step</th><th>Sent</th><th>Opened</th><th>Replied</th></tr>${st.map(r => `<tr>${r.map((c2,j) => `<td${j === 2 ? ' class="w"' : ""}>${c2}</td>`).join("")}</tr>`).join("")}</table>
        <div class="cx-h" style="margin-top:.7rem">Running test</div><div class="cx-ab"><div><b>A</b> Signal in the first line<span>reply 14.5% · n 131</span></div><div><b>B</b> Example project in the first line<span>reply 11.6% · n 129</span></div><em>No decision yet: difference within noise at this sample size.</em></div></div>`;
    } else if (view === 4){
      const r = REP[ri];
      X.innerHTML = `<div class="cx-2 ap"><div class="cx-q">${REP.map((q,i) => `<button type="button" class="${i === ri ? "on" : ""}" data-i="${i}"><b>${q[0]}</b><span>${q[1]}</span><em class="lb-${q[2]}">${q[2]}</em></button>`).join("")}</div>
        <div class="cx-card"><div class="cx-h">${r[0]} · ${r[1]}</div><div class="cx-msg"><p>${r[4]}</p></div><div class="cx-cl"><div>Classified as <strong class="lb-${r[2]}">${r[2]}</strong>, confidence ${Math.round(r[3]*100)}%</div><div>Suggested action: ${r[5]}</div><div>Logged to CRM with the message and the facts used</div></div><div class="crm-act"><span class="b2">Reassign</span><span class="b1">Confirm action</span></div></div></div>`;
      X.querySelectorAll(".cx-q button").forEach(bt => bt.onclick = () => { ri = +bt.dataset.i; drawView(); });
    } else if (view === 5){
      X.innerHTML = `<div class="cx-kp">${[["SPF","pass","include:_spf.example"],["DKIM","pass","selector s1, 2048-bit"],["DMARC","p=quarantine","aligned"],["Warm-up","day 18 of 30","cap rising to 40/day"]].map(([k,v,n]) => `<div><span>${k}</span><b>${v}</b><small>${n}</small></div>`).join("")}</div>
        <div class="cx-2"><div class="cx-card"><div class="cx-h">Sending, last 14 days, against the daily cap</div><div class="cx-bars">${Array.from({length:14}, (_,i) => { const cap = Math.min(40, 10 + i*2), v = Math.round(cap*(.6 + rnd()*.35)); return `<div><i class="cap" style="height:${cap*2.2}px"></i><i class="v" style="height:${v*2.2}px"></i></div>`; }).join("")}</div></div>
        <div class="cx-card"><div class="cx-h">Reputation</div>${[["Bounce rate","1.2%","stop above 3%"],["Spam complaints","0.04%","provider limit 0.3%"],["Opt-outs this month","6","suppressed network-wide"],["Suppression list","312 addresses","shared across enterprises"]].map(([k,v,n]) => `<div class="ops-kv"><span>${k}<small class="cx-sm">${n}</small></span><b>${v}</b></div>`).join("")}</div></div>`;
    } else {
      X.innerHTML = `<div class="cx-card"><div class="cx-h">Ideal customer profile · written in the intake session, used by sourcing and scoring</div><div class="cx-icp">${[["Sectors (CNAE)","Agribusiness 01–03, Logistics 49–53, Food 10–11, Health 86, Retail 47"],["Headcount","100 to 1,500"],["Regions","SP, MG, GO, PR, DF"],["Buyer roles","Operations, finance, innovation, data leads; director level and above"],["Offer","Dashboards, demand forecasting, process automation"],["Intent signals","Hiring for data roles, new plant or warehouse, funding, public tender"],["Exclusions","Current clients, competitors, companies contacted in the last 6 months"],["Volume","At most 40 new contacts a day, per enterprise"]].map(([k,v]) => `<span>${k}</span><b>${v}</b>`).join("")}</div></div>`;
    }
  };
  drawView();
  return draw;
};

/* ============ 7. Quanta OSM: OKR workbook (Doerr's model: committed vs aspirational, 0–1 grading, cascade, CFRs) ============ */
D.okr = root => {
  root.classList.add("v-okr");
  const AREA = {"Presidency":"#1D4ED8","Strategy (OSM)":"#7A3CF0","People and Management":"#0E7C66","Sales":"#B45309","Projects":"#2B5FB8","Finance":"#1D7A4F"};
  const O = [
    {id:"O1", a:"Presidency", t:"A", o:"Rebuild Quanta's structure around three areas with clear decision rights", p:"", k:[["Areas with charter, roles and decision rights approved",0,3,3,"President"],["Members in a role with a written development plan (%)",20,100,92,"People and Management"],["Board decisions taken in the monthly strategy review (%)",0,80,65,"Strategy (OSM)"]]},
    {id:"O2", a:"Strategy (OSM)", t:"C", o:"Every member knows the strategy and how their work moves it", p:"O1", k:[["Members who can state the three strategic objectives in the pulse survey (%)",12,90,84,"Strategy (OSM)"],["Department OKRs linked to a company objective (%)",30,100,100,"Strategy (OSM)"],["Monthly strategy reviews held with scorecard",0,3,3,"Strategy (OSM)"]]},
    {id:"O3", a:"Sales", t:"A", o:"Become the data partner companies call first", p:"O1", k:[["Revenue signed in the quarter (R$ thousand)",40,110,78,"Sales"],["Proposal conversion rate (%)",18,45,39,"Sales"],["Qualified leads from inbound and referrals",6,30,21,"Sales"]]},
    {id:"O4", a:"Projects", t:"C", o:"Deliver projects clients would buy again", p:"O3", k:[["Client NPS",80,95,96,"Projects"],["Projects delivered on the agreed date (%)",60,100,100,"Projects"],["New members staffed on a project within 30 days (%)",20,90,88,"Projects"]]},
    {id:"O5", a:"People and Management", t:"A", o:"Make Quanta the place students grow fastest", p:"O1", k:[["HCM score (out of 100)",50,80,74,"People and Management"],["Members completing their track's certification (%)",30,90,71,"People and Management"],["Weekly feedback conversations logged per member",0,10,9,"People and Management"]]},
    {id:"O6", a:"Finance", t:"C", o:"Fund growth without depending on one client", p:"O3", k:[["Largest client's share of revenue (%)",55,30,34,"Finance"],["Months of operating cash in reserve",1,4,4,"Finance"]]}];
  const CK = O.map(o => o.k.map(k => { const end = Math.max(1, Math.min(10, Math.round(10*Math.max(0, Math.min(1, (k[3] - k[1])/(k[2] - k[1])))))), a = []; for (let w = 0; w < 12; w++) a.push(w === 11 ? end : Math.max(2, Math.min(10, Math.round(5.5 + (end - 5.5)*w/11 + g()*1.0)))); return a; }));   // confidence closes where the quarter's grade does
  const CFR = [["Week 9","Conversation","Sales lead and president","Conversion stalled at 31%; agreed to pilot a scoping workshop before every proposal."],["Week 9","Feedback","Projects to People and Management","New members ready faster than planned; ask to extend the shadowing step to sales."],["Week 10","Recognition","Strategy (OSM)","All department OKRs linked to a company objective for the first time."],["Week 11","Conversation","Finance and Sales","Largest client renewing; diversification KR at risk if the next two proposals slip."]];
  let tab = 0, sel = [0,0];
  const sc = k => { const v = (k[3] - k[1])/(k[2] - k[1]); return Math.max(0, Math.min(1, v)); };
  const tone = (s, t) => t === "C" ? (s >= .99 ? "g" : s >= .7 ? "a" : "r") : (s >= .7 ? "g" : s >= .4 ? "a" : "r");
  root.innerHTML = `<div class="sh-bar"><span class="sh-doc">Quanta Júnior · OKR workbook · Q3</span><span class="sh-menu">File&nbsp; Edit&nbsp; View&nbsp; Insert&nbsp; Format&nbsp; Data</span></div>
  <div class="sh-fx"><span class="sh-ref" id="kr"></span><span class="sh-f">fx</span><span id="kf"></span></div>
  <div class="sh-grid" id="kg"></div><div class="sh-tabs" id="kt"></div>${foot("OKR workbook")}`;
  const cols = ["","A","B","C","D","E","F","G","H","I"];
  const draw = () => {
    const tabs = ["Company OKRs","Alignment","Weekly check-ins","CFRs","Strategy map","Grading rules"];
    root.querySelector("#kt").innerHTML = tabs.map((t,i) => `<button type="button" class="${i === tab ? "on" : ""}" data-t="${i}">${t}</button>`).join("");
    root.querySelectorAll("#kt button").forEach(b => b.onclick = () => { tab = +b.dataset.t; draw(); });
    const [oi,ki] = sel, K = O[oi].k[ki], s = sc(K);
    let row = 2, selRow = 0, html = `<table><thead><tr>${cols.map(c => `<th>${c}</th>`).join("")}</tr></thead><tbody>`;
    const ar = a => `<i style="background:${AREA[a]}"></i>${a}`;
    if (tab === 0){
      html += `<tr class="hd"><td>1</td><td>Area</td><td>Objective / key result</td><td>Type</td><td>Owner</td><td>Start</td><td>Target</td><td>Current</td><td>Grade</td><td>Confidence</td></tr>`;
      O.forEach((o,a) => { const os = o.k.reduce((m,k) => m + sc(k), 0)/o.k.length;
        html += `<tr class="ob"><td>${row++}</td><td>${ar(o.a)}</td><td>${o.id} · ${o.o}</td><td><span class="ty ${o.t}">${o.t === "C" ? "Committed" : "Aspirational"}</span></td><td></td><td></td><td></td><td></td><td class="s ${tone(os, o.t)}">${f1(os,2)}</td><td></td></tr>`;
        o.k.forEach((k,b) => { const on = a === oi && b === ki; if (on) selRow = row; const cf = CK[a][b][11];
          html += `<tr class="kr${on ? " on" : ""}" data-a="${a}" data-b="${b}"><td>${row++}</td><td></td><td>KR${b+1} · ${k[0]}</td><td></td><td>${k[4]}</td><td>${k[1]}</td><td>${k[2]}</td><td class="cur"><button type="button" data-d="-1" aria-label="Lower">−</button>${k[3]}<button type="button" data-d="1" aria-label="Raise">+</button></td><td class="s ${tone(sc(k), o.t)}">${f1(sc(k),2)}</td><td><span class="cf"><i style="width:${cf*10}%"></i></span>${cf}/10</td></tr>`; }); });
      html += `<tr class="tot"><td>${row++}</td><td></td><td>Quarter grade, mean of objectives (aspirational expected ≈ 0.7; committed expected 1.0)</td><td></td><td></td><td></td><td></td><td></td><td class="s">${f1(O.reduce((m,o) => m + o.k.reduce((x,k) => x + sc(k),0)/o.k.length,0)/O.length,2)}</td><td></td></tr>`;
      root.querySelector("#kr").textContent = "I" + selRow;
      root.querySelector("#kf").textContent = `=MAX(0, MIN(1, (H${selRow} − F${selRow}) / (G${selRow} − F${selRow})))   → ${f1(s,2)}`;
    } else if (tab === 1){
      html += `<tr class="hd"><td>1</td><td>Level</td><td colspan="8">How each objective connects upward: company → area → individual OKRs in the development plans</td></tr>`;
      const kids = id => O.filter(o => o.p === id);
      const walk = (o, d) => { html += `<tr><td>${row++}</td><td>${["Company","Area","Area"][Math.min(d,2)]}</td><td colspan="8" style="padding-left:${.5 + d*1.6}rem">${d ? "↳ " : ""}<i style="background:${AREA[o.a]}"></i><b>${o.id}</b> ${o.o} <span class="muted">· ${o.a}</span></td></tr>`;
        if (o.id === "O5") html += `<tr><td>${row++}</td><td>Individual</td><td colspan="8" style="padding-left:${.5 + (d+1)*1.6}rem">↳ Every member · each development plan carries 2 to 3 personal OKRs linked to O5 or to their area's objective</td></tr>`;
        kids(o.id).forEach(k => walk(k, d + 1)); };
      walk(O[0], 0);
      root.querySelector("#kr").textContent = "B2"; root.querySelector("#kf").textContent = "Alignment, not cascade by decree: areas propose their OKRs and the OSM checks each links to a company objective.";
    } else if (tab === 2){
      html += `<tr class="hd"><td>1</td><td>Key result</td><td colspan="8">Weekly confidence, weeks 1 to 12 (0 = will miss, 10 = certain)</td></tr>`;
      O.forEach((o,a) => o.k.forEach((k,b) => { const on = a === oi && b === ki;
        html += `<tr class="kr${on ? " on" : ""}" data-a="${a}" data-b="${b}"><td>${row++}</td><td>${o.id}·KR${b+1}</td><td colspan="8"><span class="spk">${CK[a][b].map((v,w) => `<i class="${v >= 7 ? "g" : v >= 4 ? "a" : "r"}" style="height:${v*10}%" title="Week ${w+1}: ${v}"></i>`).join("")}</span><span class="spn">${k[0]}</span></td></tr>`; }));
      root.querySelector("#kr").textContent = "C2:N19"; root.querySelector("#kf").textContent = "A fall of 3 or more points in a week puts the key result on the agenda of the next strategy review.";
    } else if (tab === 3){
      html += `<tr class="hd"><td>1</td><td>Week</td><td>Type</td><td colspan="2">Between</td><td colspan="5">Note</td></tr>`;
      CFR.forEach(r => { html += `<tr><td>${row++}</td><td>${r[0]}</td><td><span class="ty ${r[1][0]}">${r[1]}</span></td><td colspan="2">${r[2]}</td><td colspan="5" style="white-space:normal">${r[3]}</td></tr>`; });
      root.querySelector("#kr").textContent = "A2"; root.querySelector("#kf").textContent = "Conversations, feedback and recognition: the continuous part of OKRs, logged so the quarter's grade has context.";
    } else if (tab === 4){
      html += `<tr class="hd"><td>1</td><td>Perspective</td><td colspan="8">Balanced Scorecard strategy map: what each objective is meant to cause</td></tr>`;
      [["Learning and growth","O5 people and O1 structure","Capable members in clear roles make everything else possible.","#7A3CF0"],["Internal processes","O2 strategy and O4 delivery","A shared strategy and reliable delivery are what clients and members notice.","#8A5A00"],["Clients","O3 sales and O4 NPS","Satisfied clients renew and refer.","#2B5FB8"],["Financial","O6 diversification and O3 revenue","Revenue funds the projects that develop members.","#1D7A4F"]].forEach(r => { html += `<tr><td>${row++}</td><td><i style="background:${r[3]}"></i>${r[0]}</td><td colspan="8"><b>${r[1]}</b> · ${r[2]}</td></tr>`; });
      root.querySelector("#kr").textContent = "A2"; root.querySelector("#kf").textContent = "Read from the bottom up: learning and growth → internal processes → clients → financial (Kaplan and Norton).";
    } else {
      html += `<tr class="hd"><td>1</td><td>Rule</td><td colspan="8">How the workbook grades, following Doerr's Measure What Matters and Google's OKR playbook</td></tr>`;
      [["Committed","Must be delivered in full: expected grade 1.0. Anything less is explained in the review."],["Aspirational","Stretch goals: an average around 0.7 is success; consistently 1.0 means they were not ambitious enough."],["Colour bands","0.0 to 0.3 red, 0.4 to 0.6 yellow, 0.7 to 1.0 green for aspirational key results."],["Grading","Linear from start to target, capped at 0 and 1; key results that fall (like client concentration) grade by the distance covered."],["Few, not many","Three to five objectives per level, two to four key results each; a key result is a number, not a task."],["Cadence","Quarterly OKRs, weekly confidence check-ins, monthly strategy review run by the OSM, annual strategy refresh."]].forEach(r => { html += `<tr><td>${row++}</td><td><b>${r[0]}</b></td><td colspan="8" style="white-space:normal">${r[1]}</td></tr>`; });
      root.querySelector("#kr").textContent = "A2"; root.querySelector("#kf").textContent = "OKRs are a tool for focus and alignment, not a strategy by themselves.";
    }
    root.querySelector("#kg").innerHTML = html + "</tbody></table>";
    root.querySelectorAll("#kg tr.kr").forEach(tr => tr.onclick = e => { sel = [+tr.dataset.a, +tr.dataset.b];
      const bt = e.target.closest("button[data-d]"); if (bt){ const k = O[sel[0]].k[sel[1]], st = Math.abs(k[2] - k[1]) >= 20 ? 2 : Math.abs(k[2] - k[1]) >= 5 ? 1 : .1; k[3] = +(k[3] + bt.dataset.d*st).toFixed(1); }
      draw(); });
  };
  return draw;
};

/* ============ 8. JE Global: GCMP tracker, one row per mentorship pair ============ */
D.gcmp = root => {
  root.classList.add("v-gp");
  const T = ["Governance and legal","People and internal organization","Network development","Partnerships and visibility","Strategy and performance","Sustainability and handover"];
  const Dm = ["Legal","Financial","HR","Enlargement","Development","Partnerships","Communication","Strategy"];
  const pairs = [
    {m:"Mentor A · Western Europe", e:"Mentee A · Western Europe", lang:"French", s:[1,1,1,0], ai:[3,3,4,2], done:[3,3,3,1], base:[1,1,1,1,1,1,1,1], now:[2,2,2,1,1,1,1,1]},
    {m:"Mentor B · South America", e:"Mentee B · South America", lang:"Spanish", s:[1,1,1,1], ai:[2,3,3,3], done:[2,3,3,1], base:[2,1,1,1,1,1,1,1], now:[2,2,2,2,1,1,1,1]},
    {m:"Mentor C · Northern Europe", e:"Mentee C · Eastern Europe", lang:"English", s:[1,0,1,0], ai:[3,0,2,0], done:[1,0,1,0], base:[1,1,1,1,1,1,1,1], now:[1,1,1,1,1,1,1,1]},
    {m:"Mentor D · North Africa", e:"Mentee D · West Africa", lang:"French", s:[1,1,1,1], ai:[4,3,3,2], done:[4,3,2,0], base:[1,1,1,1,1,1,1,1], now:[2,1,2,1,2,1,1,1]},
    {m:"Mentor E · South America", e:"Mentee E · Central America", lang:"Spanish", s:[1,1,0,1], ai:[2,2,0,3], done:[2,1,0,1], base:[1,1,1,1,1,1,1,1], now:[2,1,1,1,1,1,1,1]},
    {m:"Mentor F · Western Europe", e:"Mentee F · Southern Africa", lang:"English", s:[1,1,1,1], ai:[3,4,3,3], done:[3,4,3,2], base:[1,2,1,1,1,1,1,1], now:[2,2,2,2,2,1,1,1]}];
  const status = p => { const miss = p.s.filter(x => !x).length, def = p.ai.reduce((a,b) => a+b,0), dn = p.done.slice(0,3).reduce((a,b) => a+b,0), dd = p.ai.slice(0,3).reduce((a,b) => a+b,0);
    return miss >= 2 || dn/dd < .5 ? ["risk","At risk"] : miss === 1 || dn/dd < .8 ? ["watch","Watch"] : ["ok","On track"]; };
  let sel = 2;
  root.innerHTML = `<div class="gp-top"><div><b>Mentorship pairs</b><span>Cycle 1 · September 2026 to February 2027 · now in month 4</span></div><div class="gp-kpi" id="gk"></div></div>
  <div class="gp-main"><div class="gp-tbl" id="gt"></div><aside class="gp-side" id="gs"></aside></div>${foot("Global Confederation Mentorship Programme tracker")}`;
  const draw = () => {
    const sts = pairs.map(status);
    root.querySelector("#gk").innerHTML = [["On track","ok"],["Watch","watch"],["At risk","risk"]].map(([t,c]) => `<span class="${c}"><b>${sts.filter(s => s[0] === c).length}</b>${t}</span>`).join("");
    root.querySelector("#gt").innerHTML = `<div class="gp-row gp-h"><span>Pair</span>${T.map((t,i) => `<span title="${t}">M${i+1}</span>`).join("")}<span>Action items done</span><span>Status</span></div>` +
      pairs.map((p,i) => { const dn = p.done.reduce((a,b) => a+b,0), df = p.ai.reduce((a,b) => a+b,0);
        return `<button type="button" class="gp-row${i === sel ? " on" : ""}" data-i="${i}"><span class="gp-pair"><b>${p.e}</b><small>with ${p.m}</small></span>${T.map((t,k) => `<span class="gp-m ${k < 4 ? (p.s[k] ? "held" : (k === 3 ? "due" : "miss")) : "next"}"></span>`).join("")}<span class="gp-ai"><i style="width:${df ? dn/df*100 : 0}%"></i><em>${dn}/${df}</em></span><span class="gp-st ${sts[i][0]}">${sts[i][1]}</span></button>`; }).join("") +
      `<div class="gp-leg"><span class="gp-m held"></span>session held <span class="gp-m miss"></span>missed <span class="gp-m due"></span>not yet scheduled this month <span class="gp-m next"></span>upcoming</div>`;
    root.querySelectorAll(".gp-row[data-i]").forEach(b => b.onclick = () => { sel = +b.dataset.i; draw(); });
    const p = pairs[sel], st = sts[sel];
    const flag = st[0] === "risk" ? `<p class="gp-flag">Escalate to the Network Development department: ${p.s.filter(x => !x).length} sessions missed and fewer than half of last month's action items completed.</p>` : st[0] === "watch" ? `<p class="gp-flag w">Representative to check in before mid-month.</p>` : "";
    root.querySelector("#gs").innerHTML = `<div class="gp-sh"><b>${p.e}</b><span>Mentor: ${p.m} · working language ${p.lang}</span></div>${flag}
      <div class="gp-sub">Maturity by dimension, baseline → now <small>clusters 1 foundational to 4 advanced</small></div>
      <div class="gp-dims">${Dm.map((d,k) => `<span>${d}</span><span class="gp-cl">${[1,2,3,4].map(c => `<i class="${c <= p.base[k] ? "b" : c <= p.now[k] ? "n" : ""}"></i>`).join("")}</span>`).join("")}</div>
      <div class="gp-sub">This month: ${T[3]}</div>
      <ul class="gp-items">${["Draft a partnerships pipeline with three target institutions","Adapt the mentor's sponsorship deck to the local context","Name one board member responsible for public affairs"].slice(0, Math.max(1,p.ai[3])).map((t,k) => `<li class="${k < p.done[3] ? "d" : ""}">${t}<small>${k ? "Communication" : "Partnerships"}</small></li>`).join("")}</ul>
      <div class="gp-sub">Checkpoints</div><p class="gp-cp">Month 3 check-in done: satisfaction survey and progress against the baseline. Final maturity assessment and best-practice extraction in month 6.</p>`;
  };
  return draw;
};

/* ============ 9. JE Global: Best Practices Library case register ============ */
D.bpl = root => {
  root.classList.add("v-reg");
  const ST = ["Received","Screening","Clarification","Assessment","Selected","Drafting","Validation","Approved","Published"];
  const CR = ["Challenge and relevance","Deliberate response","Results or observable learning","Transferability","Limitations and transparency"];
  const C = [
    {id:"BPL-26-003", t:"Handover kit that survives a full board change", e:"Youth-led organization", c:"Portugal", th:"Governance", st:8, sc:[3,3,2,3,2], ow:"ND member 1", nx:"Quarterly relevance review", dp:"Develop", r:"Public case and attachments", src:"Inbound form"},
    {id:"BPL-26-007", t:"Pricing data projects by outcome, not hours", e:"Youth-led organization", c:"Brazil", th:"Commercial", st:5, sc:[3,2,2,2,1], ow:"ND member 2", nx:"Second draft to contributor", dp:"Develop with clarification", r:"Case only; pricing sheet private", src:"Network diagnostic"},
    {id:"BPL-26-011", t:"Recruiting outside business and engineering faculties", e:"Federation", c:"France", th:"People", st:3, sc:[2,2,1,2,2], ow:"ND member 1", nx:"Second reviewer: reviewer 1 took part in the practice", dp:"Waitlist until results are clearer", r:"Pending", src:"Event presentation"},
    {id:"BPL-26-014", t:"Shared back office across five small enterprises", e:"Confederation", c:"Tunisia", th:"Operations", st:2, sc:null, ow:"ND member 3", nx:"Ask for baseline and time period", r:"Private review only", src:"Mentorship programme"},
    {id:"BPL-26-016", t:"A project-quality check before every delivery", e:"Youth-led organization", c:"Germany", th:"Delivery", st:6, sc:[3,3,3,2,3], ow:"ND member 2", nx:"Contributor validation due in 6 days", dp:"Develop", r:"Case and checklist template", src:"Inbound form"},
    {id:"BPL-26-019", t:"Alumni council as a source of first clients", e:"Youth-led organization", c:"Brazil", th:"Commercial", st:0, sc:null, ow:"Unassigned", nx:"Assign owner and acknowledge", r:"Not recorded", src:"Inbound form"},
    {id:"BPL-26-021", t:"What failed when we tried to open a second office", e:"Youth-led organization", c:"Italy", th:"Growth", st:4, sc:[3,2,2,3,3], ow:"ND member 3", nx:"Develop as a lessons-learned case", dp:"Develop as a lessons-learned case", r:"Case only", src:"Interview"}];
  let f = -1, sel = 4;
  root.innerHTML = `<div class="rg-top"><b>Case register</b><span>${C.length} records · one ID per case from intake to publication</span><input class="rg-q" placeholder="Search cases" aria-label="Search cases"></div>
   <div class="rg-flow" id="rf"></div><div class="rg-main"><div class="rg-list" id="rl"></div><aside class="rg-rec" id="rr"></aside></div>${foot("Best Practices Library case register")}`;
  let q = "";
  root.querySelector(".rg-q").oninput = e => { q = e.target.value.toLowerCase(); draw(); };
  const draw = () => {
    root.querySelector("#rf").innerHTML = ST.map((s,i) => `<button type="button" class="${f === i ? "on" : ""}" data-s="${i}"><b>${C.filter(c => c.st === i).length}</b>${s}</button>`).join("");
    root.querySelectorAll("#rf button").forEach(b => b.onclick = () => { f = f === +b.dataset.s ? -1 : +b.dataset.s; draw(); });
    const vis = C.map((c,i) => [c,i]).filter(([c]) => (f < 0 || c.st === f) && (!q || (c.t + c.c + c.th + c.id).toLowerCase().includes(q)));
    root.querySelector("#rl").innerHTML = `<div class="rg-r rg-h"><span>ID</span><span>Practice</span><span>Theme</span><span>Status</span><span>Next action</span></div>` +
      (vis.length ? vis.map(([c,i]) => `<button type="button" class="rg-r${i === sel ? " on" : ""}" data-i="${i}"><span class="id">${c.id}</span><span><b>${c.t}</b><small>${c.e} · ${c.c}</small></span><span>${c.th}</span><span class="rg-s s${c.st}">${ST[c.st]}</span><span class="${c.ow === "Unassigned" ? "warn" : ""}">${c.nx}</span></button>`).join("") : `<p class="rg-empty">No cases match. Clear the search or the status filter.</p>`);
    root.querySelectorAll(".rg-r[data-i]").forEach(b => b.onclick = () => { sel = +b.dataset.i; draw(); });
    const c = C[sel], tot = c.sc ? c.sc.reduce((a,b) => a+b,0) : null;
    root.querySelector("#rr").innerHTML = `<div class="rg-id">${c.id}</div><h4>${c.t}</h4><p class="rg-meta">${c.e}, ${c.c} · source: ${c.src}</p>
      <div class="rg-sub">Assessment <small>0 not demonstrated · 1 weak · 2 credible · 3 strong</small></div>
      ${c.sc ? `<div class="rg-sc">${CR.map((k,j) => `<span>${k}</span><span class="dots">${[1,2,3].map(v => `<i class="${v <= c.sc[j] ? "on" : ""}"></i>`).join("")}</span>`).join("")}</div><p class="rg-tot"><b>${tot}/15</b> · reviewer's proposal: <b>${c.dp}</b>. The total informs the decision; it does not make it.</p>` : `<p class="rg-tot">Not scored yet: eligibility and permissions come first.</p>`}
      <div class="rg-sub">Rights</div><p class="rg-p">${c.r}</p>
      <div class="rg-sub">Gate record</div><dl class="rg-gate"><dt>Owner</dt><dd>${c.ow}</dd><dt>Status</dt><dd>${ST[c.st]}</dd><dt>Next action</dt><dd>${c.nx}</dd></dl>`;
  };
  return draw;
};

/* ============ 10. Quanta: Cluster calculator 2.0 ============ */
D.cluster = root => {
  root.classList.add("v-clu");
  const AX = [
   ["Projects and business model", [
    [["We don't know how to design a project","Our projects don't appeal to potential clients"],["We can't manage the stages of project delivery","We don't know how to collect NPS and CSAT"]],
    [["We don't know how to test our projects","Projects take too long to deliver"],["Deliveries are often late","We price projects poorly and margins are low"]],
    [["Improvements we have mapped never get implemented","Some clients are still detractors"],["No client relationship management process","Former clients don't refer new ones"]],
    [["We can't sell well and build new projects at the same time","One project brings most of the revenue"],["We can't run internal projects to build new solutions","We don't follow market trends for new projects"]],
    [["New projects earn less than the old ones","The team abandons innovation after failures"],["No metrics for the innovation process","We don't know the client's return on our projects"]]]],
   ["Sales and market", [
    [["No sales process, or prospecting brings no results","Months go by without a signed contract"],["Members don't know how, or don't like, to prospect","No tools to follow the sales process"]],
    [["Many clients are lost after the proposal","Low average ticket"],["The sales funnel is rarely up to date","No record of past clients"]],
    [["Long funnel and low conversion for the effort","Revenue swings widely month to month"],["No sales playbook","No cases to show prospective clients"]],
    [["Heavy dependence on active prospecting","No plan B when a target is missed"],["Former clients are never reactivated","The same sales process for every project"]],
    [["Acquisition is still manual and hard to scale","Revenue feels saturated"],["Acquisition channels are not integrated","No clear upsell or cross-sell strategy"]]]],
   ["Management and operations", [
    [["The enterprise has debts to pay","Much of the daily work brings no revenue"],["We don't know which objectives we want to reach","Past boards' knowledge is not documented"]],
    [["Some members are overloaded while others are idle","We are always restructuring"],["Internal processes are not defined","Not enough money to run the operation"]],
    [["Results swing widely across the year","Deliveries are usually late"],["Results are reviewed only against the annual target","Strategy is not broken into tactical and operational goals"]],
    [["Some areas create no value for the client","Delivery quality depends on who did it"],["No tools to manage the enterprise","Processes are not standardized"]],
    [["Every year feels like starting from zero","Results lag senior firms in the same field"],["Too few resources invested in the future","No structure to manage innovation"]]]],
   ["Team and culture", [
    [["Few applicants in the selection process","Culture changes with each board"],["Low member engagement","No task or time management"]],
    [["Little focus on results","Work is concentrated in the leaders"],["Members stay only a short time","Members don't feel ownership"]],
    [["Few candidates in board elections","Hard to beat the previous board's results"],["Knowledge is lost between boards","No member development journey"]],
    [["We can't innovate","Members have little autonomy"],["Members don't trust the leaders","Members don't share ideas comfortably"]],
    [["Leaders must approve too many deliveries","Members don't give feedback to leaders"],["The structure gives members little leadership experience","No personalized development journeys"]]]]];
  const ST = ["Incubation","Operation","Growth","Consolidation","Traction"];
  const on = AX.map(([,L]) => L.map(([e,p]) => [e.map(() => false), p.map(() => false)]));
  const ex = {rev:420000, csat:4.8, eng:.55, col:.25, marks:[[0,1,0,1],[0,1,1,0],[1,0,1,1],[1,1,1,1],[1,1,1,1]]};
  const preset = [[[0,0,0,0],[1,0,1,1],[1,1,1,0],[1,1,0,1],[1,1,1,1]],[[0,0,0,0],[1,0,1,0],[1,1,1,1],[1,1,1,1],[1,0,1,1]],[[0,1,0,0],[1,1,1,0],[1,0,1,1],[1,1,1,1],[1,1,1,1]],[[0,0,0,1],[1,1,0,1],[1,1,1,1],[1,1,1,1],[1,1,1,1]]];
  let ax = 0, ext = {rev:ex.rev, csat:ex.csat, eng:ex.eng, col:ex.col};
  const load = P => AX.forEach((_,a) => P[a].forEach((m,k) => { on[a][k][0] = [!!m[0], !!m[1]]; on[a][k][1] = [!!m[2], !!m[3]]; }));
  load(preset);
  const pk = (a,k) => { const [e,p] = on[a][k]; return (e.filter(Boolean).length + p.filter(Boolean).length)/(e.length + p.length); };
  const weighted = a => { let s = 0, mx = 0; on[a].forEach(([e,p],k) => { const w = 5 - k; s += w*(e.filter(Boolean).length + p.filter(Boolean).length); mx += w*(e.length + p.length); }); return [s, mx, 5 - 4*s/mx]; };
  const stair = a => { let m = 1, run = 1; for (let k = 0; k < 4; k++){ run *= 1 - pk(a,k); m += run; } return m; };
  const extIdx = () => ext.rev*ext.csat*(1 + ext.eng)*(1 + ext.col)*100;
  const extCl = v => v > 150e6 ? 5 : v > 75e6 ? 4 : v > 40e6 ? 3 : v > 20e6 ? 2 : 1;
  root.innerHTML = `<div class="cl-top"><div class="cl-brand"><i></i><div><b>Cluster calculator 2.0</b><span>Internal maturity of a youth-led organization, from the pains and observable effects it recognizes</span></div></div><div class="cl-act"><button type="button" data-p="ex">Load example</button><button type="button" data-p="clr">Clear all</button></div></div>
  <div class="cl-main"><section class="cl-left"><nav class="cl-tabs" id="ct"></nav><div class="cl-list" id="cl"></div></section>
  <aside class="cl-right"><div class="cl-card"><div class="cl-h">External cluster <small>Brasil Júnior index, from results</small></div>
   <div class="cl-in"><label>Annual revenue (R$)<input id="xr" type="number" min="0" step="10000"></label><label>CSAT (1 to 5)<input id="xc" type="number" min="1" max="5" step="0.1"></label><label>Members engaged with the movement (%)<input id="xe" type="number" min="0" max="100" step="5"></label><label>Collaborative revenue share (%)<input id="xo" type="number" min="0" max="100" step="5"></label></div>
   <div class="cl-ext" id="cx"></div></div>
   <div class="cl-card"><div class="cl-h">Internal maturity by axis <small>1 incubation to 5 traction</small></div><div id="cm"></div></div>
   <div class="cl-gap" id="cg"></div></aside></div>${foot("Cluster calculator 2.0")}`;
  root.querySelector("#xr").value = ext.rev; root.querySelector("#xc").value = ext.csat; root.querySelector("#xe").value = Math.round(ext.eng*100); root.querySelector("#xo").value = Math.round(ext.col*100);
  [["xr","rev",1],["xc","csat",1],["xe","eng",.01],["xo","col",.01]].forEach(([id,k,f]) => root.querySelector("#"+id).addEventListener("input", e => { ext[k] = (+e.target.value || 0)*f; draw(); }));
  root.querySelectorAll(".cl-act button").forEach(b => b.onclick = () => { if (b.dataset.p === "ex") load(preset); else on.forEach(A => A.forEach(L => L.forEach(x => x.fill(false)))); draw(); });
  const draw = () => {
    root.querySelector("#ct").innerHTML = AX.map(([n],a) => `<button type="button" class="${a === ax ? "on" : ""}" data-a="${a}">${n}<em>${f1(stair(a),1)}</em></button>`).join("");
    root.querySelectorAll("#ct button").forEach(b => b.onclick = () => { ax = +b.dataset.a; draw(); });
    root.querySelector("#cl").innerHTML = AX[ax][1].map(([e,p],k) => `<div class="cl-grp"><div class="cl-gh"><b>Cluster ${k+1} · ${ST[k]}</b><span>each item adds ${5-k} point${k === 4 ? "" : "s"}</span><span class="cl-pk">${Math.round(pk(ax,k)*100)}% present</span></div>
      ${[["Observable effect",e,0],["Pain",p,1]].map(([t,L,j]) => L.map((s,i) => `<label class="cl-it${on[ax][k][j][i] ? " on" : ""}"><input type="checkbox" data-k="${k}" data-j="${j}" data-i="${i}" ${on[ax][k][j][i] ? "checked" : ""}><span>${s}</span><em class="${j ? "pn" : "ef"}">${t}</em></label>`).join("")).join("")}</div>`).join("");
    root.querySelectorAll("#cl input").forEach(c => c.onchange = () => { on[ax][+c.dataset.k][+c.dataset.j][+c.dataset.i] = c.checked; draw(); });
    const v = extIdx(), xc = extCl(v);
    root.querySelector("#cx").innerHTML = `<div class="cl-big"><span>Index</span><b>${(v/1e6).toLocaleString("en-US",{maximumFractionDigits:1})} M</b></div><div class="cl-big"><span>Cluster</span><b>${xc}</b><small>${ST[xc-1]}</small></div>`;
    const ms = AX.map((_,a) => stair(a)), ws = AX.map((_,a) => weighted(a));
    const avg = ms.reduce((a,b) => a+b,0)/ms.length;
    root.querySelector("#cm").innerHTML = AX.map(([n],a) => `<div class="cl-row"><span>${n}</span><div class="cl-scale"><i style="width:${(ms[a]-1)/4*100}%"></i><b style="left:${(ws[a][2]-1)/4*100}%" title="2024 weighted score"></b></div><em>${f1(ms[a],1)}</em></div>`).join("") +
      `<div class="cl-row tot"><span>Overall</span><div class="cl-scale"><i style="width:${(avg-1)/4*100}%"></i></div><em>${f1(avg,1)}</em></div><p class="cl-leg"><i></i>staircase score <b></b>2024 weighted score (${ws.map(w => w[0]).reduce((a,b) => a+b,0)} points)</p>`;
    const low = ms.indexOf(Math.min(...ms)), gap = xc - avg;
    const lk = [0,1,2,3,4].find(k => pk(low,k) > 0), firstP = lk === undefined ? null : AX[low][1][lk][1].find((s,i) => on[low][lk][1][i]) || AX[low][1][lk][0].find((s,i) => on[low][lk][0][i]);
    root.querySelector("#cg").className = "cl-gap " + (gap >= 1.5 ? "warn" : gap > 0.5 ? "mid" : "ok");
    root.querySelector("#cg").innerHTML = gap >= 1.5 ? `<b>Results ahead of the organization by ${f1(gap,1)} clusters.</b> The external index places this enterprise in cluster ${xc}, but its internal maturity is ${f1(avg,1)}. Growth is likely to stall until the base is fixed, starting with ${AX[low][0].toLowerCase()}${firstP ? `: "${firstP.toLowerCase()}"` : ""}.`
      : gap > .5 ? `<b>Results slightly ahead of the organization.</b> Internal maturity ${f1(avg,1)} against external cluster ${xc}. Weakest axis: ${AX[low][0].toLowerCase()}.` : `<b>Results and organization are aligned.</b> Internal maturity ${f1(avg,1)}, external cluster ${xc}.`;
  };
  return draw;
};


/* ============ Fitesa: reorder outlook, a full product (accounts, call list, forecast, drivers, model health) ============ */

/* ============ 12. Puente: the example records of the repository, as a reviewer reads them ============ */
/* Records, evidence tiers and checker messages come from arthurpelozo/project_puente: schema/examples/valid and the output of scripts/schema_tools.py. */
D.puente = root => {
  root.classList.add("v-pte");
  const TIER = ["Received","In scope","Documented","Corroborated","Formal action","Resolved by an authority"], LAYER = [["Recorded","signal"],["Calculated","derived_features"],["Concluded","inferred_states"],["Used for","downstream_uses"]];
  const R = [
    {id:"2d4bb38f", tier:2, where:"School, Biobío, Chile", en:"School platform marks students as distracted through the camera", es:"Plataforma escolar marca a estudiantes como distraídos mediante la cámara", sum:"A parent reports that the school's online class platform sends teachers a “distraction” score for each student, worked out from the camera. The family was not told about it.",
     flow:["Eye movements","Where the eyes rest, how often they blink","Attention","A score sent to the school"], told:["no","no","no","no"],
     hist:[["8 Oct 2026","The system stored the report"],["9 Oct 2026","A reviewer confirmed it is in scope"],["23 Oct 2026","A reviewer checked a screenshot of the teacher's panel with the score"]], next:"Independent support, such as a second report, a public source or an expert, and a lawyer's approval"},
    {id:"d3432253", tier:3, where:"Consumer device, Santiago, Chile", en:"EEG headband keeps brain recordings after the account is deleted", es:"Cintillo EEG de consumo conserva registros cerebrales tras eliminar la cuenta", sum:"A person used a meditation headband for several months, closed the account and asked for the recordings to be erased. The company confirmed in writing that it had not erased them, and its policy lets it train models on them.",
     flow:["Brain activity (EEG)","Power in each frequency band","Attention and stress","Training the company's models"], told:["yes","unknown","yes","no"],
     hist:[["14 Sep 2026","The system stored the report"],["16 Sep 2026","A reviewer confirmed it is in scope"],["30 Sep 2026","A reviewer checked screenshots of the app and the company's email"],["20 Oct 2026","A lawyer approved: the public privacy policy supports the account"]], next:"A complaint to an authority, a lawsuit or an official investigation. The company was asked to reply on 21 October"},
    {id:"0306553b", tier:0, where:"Chile", en:"New report, not reviewed yet", es:"", sum:"The record holds only an identifier, the date, the country and the tier. A reviewer writes the public title and summary later.", flow:null, told:null, hist:[["3 Nov 2026","The system stored the report"]], next:"A reviewer confirms that it plausibly involves AI or neurotechnology and a possible harm"}];
  const T = [["As submitted",null,null,""],
    ["Add the reporter's email",'"reporter_email": "ana@example.org"',"/: additionalProperties: 'reporter_email' does not match any of the regexes: '^x-[a-z0-9]+(-[a-z0-9]+)*$'","Contact data has no field in the record. It belongs in the vault, which the web server cannot open."],
    ["Write the country in full",'"country": "Chile"',"/country: pattern: 'Chile' does not match '^[A-Z]{2}$'","Countries are two-letter ISO codes, so records from different organizations can be joined."],
    ["Claim a tier that does not exist",'"evidence_tier": "T6"',"/evidence_tier: enum: 'T6' is not one of ['T0', 'T1', 'T2', 'T3', 'T4', 'T5', 'out_of_scope', 'duplicate', 'withdrawn', 'insufficient_information']","Tiers stop at T5, resolved by an authority."],
    ["Say the person was “maybe” told",'"inferred_states": "maybe"',"/x-puente-neuro/data_flows/0/disclosed_to_person/inferred_states: enum: 'maybe' is not one of ['yes', 'no', 'unknown']","Disclosure is yes, no or unknown. A lawyer cannot argue from “maybe”."]];
  const TABS = ["What happened to the data","Evidence","Check the record"], WORD = {no:"Not told", yes:"Told", unknown:"Not known"}; let sel = 0, tab = 0, edit = 0;
  const J = {country:'"country": "CL"', evidence_tier:'"evidence_tier": "T2"', inferred_states:'"inferred_states": "no"'};
  root.restart = () => { sel = 0; tab = 0; edit = 0; draw(); };
  root.innerHTML = `<div class="pt-top"><svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="12" fill="#fbfaf7"/><path d="M8 40 Q32 12 56 40" fill="none" stroke="#0b5563" stroke-width="5" stroke-linecap="round"/><path d="M6 44 H58" stroke="#0b5563" stroke-width="5" stroke-linecap="round"/><path d="M20 44 V31 M32 44 V26 M44 44 V31" stroke="#0b5563" stroke-width="3" stroke-linecap="round"/></svg><b>Puente</b><span>Incident records, format 0.1</span><em>Fictional cases</em></div>
    <div class="pt-main"><nav class="pt-list" id="pl"></nav><div class="pt-body" id="pb"></div></div><div class="xfoot">Example records and checks from the public repository</div>`;
  const draw = () => {
    root.querySelector("#pl").innerHTML = R.map((r,i) => `<button type="button" data-i="${i}" class="${i === sel ? "on" : ""}"><span class="tr t${r.tier}">T${r.tier}</span><span><b>${r.en}</b><small>${r.where}</small></span></button>`).join("");
    root.querySelectorAll("#pl button").forEach(b => b.onclick = () => { sel = +b.dataset.i; if (!R[sel].flow && tab === 0) tab = 1; if (sel) edit = 0; if (sel && tab === 2) tab = R[sel].flow ? 0 : 1; draw(); });
    const r = R[sel], n = r.told ? r.told.filter(t => t === "yes").length : 0, line = (k, v) => `<div class="${v ? "bad" : ""}">  ${v || k},</div>`, e = T[edit];
    root.querySelector("#pb").innerHTML = `<h4>${r.en}</h4>${r.es ? `<p class="pt-es" lang="es">${r.es}</p>` : ""}<p class="pt-sum">${r.sum}</p>
     <div class="pt-tabs">${TABS.map((t,i) => (i === 0 && !r.flow) || (i === 2 && sel) ? "" : `<button type="button" data-t="${i}" class="${i === tab ? "on" : ""}">${t}</button>`).join("")}</div>` + (tab === 0 ?
      `<ol class="pt-flow">${LAYER.map(([l],i) => `<li class="${r.told[i]}"><small>${l}</small><b>${r.flow[i]}</b><span>${WORD[r.told[i]]}</span></li>`).join("")}</ol><p class="pt-say">${n ? `The person knew about ${n} of the 4 steps.` : "The student was told about none of the 4 steps."}</p>` : tab === 1 ?
      `<ol class="pt-tier">${TIER.map((t,i) => `<li class="${i < r.hist.length ? "done" : ""} ${i === r.tier ? "now" : ""}"><i>T${i}</i><div><b>${t}</b>${r.hist[i] ? `<span>${r.hist[i][0]}. ${r.hist[i][1]}.</span>` : i === r.tier + 1 ? `<span>Needs: ${r.next.charAt(0).toLowerCase() + r.next.slice(1)}.</span>` : ""}</div></li>`).join("")}</ol>` :
      `<div class="pt-check"><div><small>Change something in the record</small>${T.map((t,i) => `<button type="button" data-e="${i}" class="${i === edit ? "on" : ""}">${t[0]}</button>`).join("")}</div><div><pre>{<div>  "id": "2d4bb38f-7fb8-4361-93bc-a8cb74b8fd8e",</div>${edit === 1 ? line("", e[1]) : ""}${line(J.country, edit === 2 && e[1])}<div>  "setting": "school",</div><div>  "technology_type": "cognitive_biometrics",</div>${line(J.evidence_tier, edit === 3 && e[1])}<div>  "disclosed_to_person": {</div><div>    "signal": "no",</div><div class="${edit === 4 ? "bad" : ""}">    ${edit === 4 ? e[1] : J.inferred_states}</div><div>  }</div>}</pre>
       <div class="pt-res ${edit ? "no" : "ok"}"><b>${edit ? "Rejected" : "Valid"}</b>${edit ? `<code>${e[2].replace(/</g, "&lt;")}</code><span>${e[3]}</span>` : "<span>Schema, code lists and references all pass.</span>"}</div></div></div>`);
    root.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { tab = +b.dataset.t; draw(); });
    root.querySelectorAll("[data-e]").forEach(b => b.onclick = () => { edit = +b.dataset.e; draw(); });
  };
  return draw;
};

/* Light and dark versions of a client platform: it opens light, and a switch just above it changes the version for that platform only. */
const SUN = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M3.4 12.6l1.1-1.1M11.5 4.5l1.1-1.1"/></svg>';
const MOON = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13.2 10.1A5.6 5.6 0 0 1 5.9 2.8a5.6 5.6 0 1 0 7.3 7.3z"/></svg>';
const themeSwitch = el => { if (el.previousElementSibling && el.previousElementSibling.classList.contains("tsw")) return;
  const pt = document.documentElement.lang.startsWith("pt");   // the switch belongs to the page, so it follows the page's language
  const w = document.createElement("div"); w.className = "tsw"; w.setAttribute("role", "group"); w.setAttribute("aria-label", pt ? "Cores da interface abaixo" : "Colours of the interface below");
  w.innerHTML = `<button type="button" data-t="light" aria-pressed="true">${SUN}${pt ? "Claro" : "Light"}</button><button type="button" data-t="dark" aria-pressed="false">${MOON}${pt ? "Escuro" : "Dark"}</button>`;
  w.addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; const dark = b.dataset.t === "dark";
    el.classList.toggle("is-dark", dark); w.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", String((x.dataset.t === "dark") === dark))); });
  el.before(w); };
const mountOne = el => { const fn = D[el.dataset.dash]; if (!fn) return; el.classList.remove("is-dark"); const d = fn(el); d(); if (el.classList.contains("plat")) themeSwitch(el);   // only the client platforms have a dark version
  let t; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => el.clientWidth && d(), 120); }).observe(el); };
globalThis.Dash = {mount: mountOne, D};   // the home page mounts them one at a time; plat/*.js adds the client platforms
addEventListener("DOMContentLoaded", () => (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => document.querySelectorAll(".app[data-dash]").forEach(mountOne)));
}
