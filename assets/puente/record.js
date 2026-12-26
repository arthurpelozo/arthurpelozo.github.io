/* Puente: the rules of the record, without any interface.
   Validation of a record, moves between evidence tiers, what each role may do, what may leave the system, and counts that can be published.
   The validator covers the JSON Schema keywords that the two Puente schemas use and is checked against Python's jsonschema (check.py). */
(() => {
const D = globalThis.PUENTE_DATA, TIERS = ["T0", "T1", "T2", "T3", "T4", "T5"], CLOSED = ["out_of_scope", "duplicate", "withdrawn", "insufficient_information"];
const rank = t => TIERS.indexOf(t);

/* ---------- validation ---------- */
const kind = v => v === null ? "null" : Array.isArray(v) ? "array" : typeof v, same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const FORMAT = {
  "date-time": v => /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d(\.\d+)?)?(Z|[+-]\d\d:\d\d)$/.test(v) && !Number.isNaN(Date.parse(v)),
  date: v => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(v); if (!m) return false; const d = new Date(Date.UTC(+m[1], m[2] - 1, +m[3])); return d.getUTCMonth() === m[2] - 1 && d.getUTCDate() === +m[3]; },
  uuid: v => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(v), uri: v => /^[A-Za-z]+:\/\/[^ ]+$/.test(v)};
const KNOWN = new Set(["$defs", "$id", "$ref", "$schema", "additionalProperties", "allOf", "const", "description", "enum", "format", "if", "then", "items", "maxLength", "minItems", "minLength", "oneOf", "pattern", "patternProperties", "properties", "required", "title", "type", "uniqueItems", "x-puente-taxonomy", "x-puente-visibility"]);
function walk(node, v, at, root, out){
  for (const k of Object.keys(node)) if (!KNOWN.has(k)) throw new Error("keyword not supported: " + k);
  const bad = (keyword, message) => out.push({at, keyword, message}), ok = (n, x) => { const o = []; walk(n, x, at, root, o); return !o.length; }, k = kind(v);
  if (node.$ref){ if (node.$ref[0] === "#") walk(node.$ref.slice(2).split("/").reduce((o, p) => o[p], root), v, at, root, out); else walk(D.neuro, v, at, D.neuro, out); }
  if (node.type && node.type !== k) return bad("type", `expected ${node.type}`);
  if ("const" in node && !same(node.const, v)) bad("const", `must be ${JSON.stringify(node.const)}`);
  if (node.enum && !node.enum.some(e => same(e, v))) bad("enum", `${JSON.stringify(v)} is not in the list`);
  if (node.oneOf && node.oneOf.filter(n => ok(n, v)).length !== 1) bad("oneOf", "must match exactly one option");
  (node.allOf || []).forEach(n => walk(n, v, at, root, out));
  if (node.if && ok(node.if, v)) walk(node.then || {}, v, at, root, out);
  if (k === "string"){ const n = [...v].length; if (node.minLength != null && n < node.minLength) bad("minLength", "is too short"); if (node.maxLength != null && n > node.maxLength) bad("maxLength", "is too long"); if (node.pattern && !new RegExp(node.pattern, "u").test(v)) bad("pattern", "has the wrong form"); if (node.format && !FORMAT[node.format](v)) bad("format", `is not a valid ${node.format}`); }
  if (k === "array"){ if (node.minItems != null && v.length < node.minItems) bad("minItems", "has too few items"); if (node.uniqueItems && new Set(v.map(x => JSON.stringify(x))).size !== v.length) bad("uniqueItems", "has repeated items"); if (node.items) v.forEach((x, i) => walk(node.items, x, `${at}/${i}`, root, out)); }
  if (k === "object"){
    (node.required || []).forEach(r => { if (!(r in v)) bad("required", `${r} is missing`); });
    const props = node.properties || {}, pats = Object.entries(node.patternProperties || {}); let extra = false;
    for (const [key, x] of Object.entries(v)){ let hit = false; if (Object.hasOwn(props, key)){ hit = true; walk(props[key], x, `${at}/${key}`, root, out); } for (const [p, n] of pats) if (new RegExp(p, "u").test(key)){ hit = true; walk(n, x, `${at}/${key}`, root, out); } if (!hit && node.additionalProperties === false) extra = true; }
    if (extra) bad("additionalProperties", "has a field that the format does not allow");
  }
}
/* second pass: draft code lists and references between parts of one record */
function meaning(r){
  const out = [], bad = (at, keyword, message) => out.push({at, keyword, message}), L = D.lists;
  const codes = (list, base, ...allowed) => (list || []).forEach((c, i) => { if (!allowed.some(a => Object.hasOwn(L[a], c))) bad(`${base}/${i}`, "taxonomy", `${c} is not a known code`); });
  codes(r.harm_types, "/harm_types", "harm_types"); codes(r.rights, "/rights", "rights_cl", "rights_iachr");
  const products = (r.products || []).map(x => x.ref), orgs = (r.organizations || []).map(x => x.ref);
  [["products", products], ["organizations", orgs]].forEach(([f, refs]) => refs.forEach((x, i) => { if (refs.indexOf(x) !== i) bad(`/${f}/${i}/ref`, "reference", "duplicate ref"); }));
  (r.organizations || []).forEach((o, i) => (o.products || []).forEach((x, j) => { if (!products.includes(x)) bad(`/organizations/${i}/products/${j}`, "reference", `no product ${x}`); }));
  (r.internal_only?.right_of_reply || []).forEach((x, i) => { if (!orgs.includes(x.organization_ref)) bad(`/internal_only/right_of_reply/${i}/organization_ref`, "reference", `no organization ${x.organization_ref}`); });
  (r["x-puente-neuro"]?.data_flows || []).forEach((f, i) => { const b = `/x-puente-neuro/data_flows/${i}`; codes(f.derived_features, b + "/derived_features", "L2"); if ("product_ref" in f && !products.includes(f.product_ref)) bad(b + "/product_ref", "reference", `no product ${f.product_ref}`); (f.third_party_recipients || []).forEach((x, j) => { if (x.organization_ref != null && !orgs.includes(x.organization_ref)) bad(`${b}/third_party_recipients/${j}/organization_ref`, "reference", `no organization ${x.organization_ref}`); }); });
  const h = r.tier_history || []; if (h.length && h.at(-1).to !== r.evidence_tier) bad("/tier_history", "reference", "the last change does not match evidence_tier");
  return out;
}
const validate = r => { const out = []; walk(D.core, r, "", D.core, out); return out.length || kind(r) !== "object" ? out : meaning(r); };

/* ---------- evidence tiers ---------- */
/* Conditions of design section 5.3. `c` carries what the record alone does not hold: the evidence items and any formal action. */
const NEEDS = {
  T1: c => [[!!c.record.technology_type, "technology"], [(c.record.harm_types || []).length > 0, "harm"]],
  T2: c => [[c.evidence.some(e => e.reviewed), "reviewed"], [!!c.record.title_public && !!c.record.summary_public, "summary"]],
  T3: c => [[c.evidence.some(e => e.reviewed && e.independent), "independent"]],
  T4: c => [[c.evidence.some(e => e.reviewed && e.formal), "formal"]],
  T5: c => [[c.evidence.some(e => e.reviewed && e.decision), "decision"]]};
/* what is still missing for a move; an empty list means the move can be made */
function missing(c, to, role, why){
  const from = c.record.evidence_tier, out = [];
  if (from === to) return ["same"];
  if (rank(from) < 0 && !["T0", "T1"].includes(to)) out.push("reopen");
  if (rank(to) >= 0){ for (let i = 1; i <= rank(to); i++) NEEDS["T" + i](c).forEach(([ok, key]) => { if (!ok && !out.includes(key)) out.push(key); }); if (rank(from) >= 0 && rank(to) > rank(from) + 1) out.push("step"); }
  if (to === "duplicate" && !c.record.duplicate_of) out.push("target");
  if ((why || "").trim().length < 20) out.push("why");
  if (!["reviewer", "lawyer"].includes(role)) out.push("role");
  return out;
}
const needsLawyer = (from, to) => rank(to) >= 3 || rank(from) >= 3;

/* ---------- roles: design section 4 ---------- */
const MAY = {
  read_case: ["reviewer", "lawyer"], classify: ["reviewer", "lawyer"], propose: ["reviewer", "lawyer"], approve: ["lawyer"], open_vault: ["lawyer"], message: ["reviewer", "lawyer"], reply_right: ["reviewer", "lawyer"],
  aggregate: ["reviewer", "lawyer", "analyst"], export_case: ["lawyer"], manage: ["admin"], log: ["lawyer", "admin"]};
const may = (role, action) => MAY[action].includes(role);

/* ---------- what may leave ---------- */
const consent = (r, purpose) => (r.internal_only?.consents || []).some(c => c.purpose === purpose && !c.revoked_at);
const replied = r => { const orgs = r.organizations || [], asked = r.internal_only?.right_of_reply || []; return orgs.length > 0 && orgs.every(o => asked.some(a => a.organization_ref === o.ref && a.status !== "pending")); };
const nameable = r => rank(r.evidence_tier) >= 3 && replied(r);
/* keeps the fields whose annotation allows them to leave: public always, restricted only when rule H4 is met, internal never */
function release(r){
  const open = nameable(r), keep = node => { const v = node["x-puente-visibility"]; return v === "public" || (v === "restricted" && open); };
  const cut = (node, v, root) => { while (node.$ref){ const ref = node.$ref; if (ref[0] === "#") node = {...ref.slice(2).split("/").reduce((o, p) => o[p], root), ...node, $ref: undefined}; else { root = D.neuro; node = {...D.neuro, ...node, $ref: undefined}; } if (!node.$ref) break; }
    if (Array.isArray(v)) return node.items ? v.map(x => cut(node.items, x, root)) : v; if (v && typeof v === "object" && node.properties){ const o = {}; for (const [k, x] of Object.entries(v)){ const n = node.properties[k]; if (n && keep(n)) o[k] = cut(n, x, root); } return o; } return v; };
  return cut(D.core, r, D.core);
}
const gates = (r, purpose) => [["tier", rank(r.evidence_tier) >= 3], ["reply", replied(r)], ["consent", consent(r, purpose)], ["valid", validate(r).length === 0]];
/* the record as the OECD common reporting framework asks for it; every criterion comes back, filled or with the reason it is not */
function oecd(r){
  const open = release(r), L = D.lists, en = (list, c) => L[list][c]?.en ?? c, join = a => a?.length ? a : null;
  const get = {1: () => open.title_public, 2: () => open.summary_public, 3: v => join(open.ai_involvement?.map(x => v[x][0])), 5: () => open.occurred_on && `${open.occurred_on} (${{4: "year", 7: "month", 10: "day"}[open.occurred_on.length]} known)`, 6: () => open.country, 7: () => join(open.public_sources?.map(x => x.title || x.url)), 8: () => join(open.products?.map(x => [x.name, x.version].filter(Boolean).join(", version "))), 9: () => join(open.organizations?.filter(o => o.roles.some(x => x !== "seller")).map(o => `${o.name} (${o.roles.filter(x => x !== "seller").join(", ")})`)),
    11: v => join([...new Set((open.harm_types || []).flatMap(x => v[x]))]), 13: () => open.ai_involvement ? (open.ai_involvement.includes("overreliance_or_intentional_misuse") ? "yes, see criterion 2" : "no") : null, 14: v => join(open.affected_groups?.map(x => v[x][0] === "other (specify)" ? `other: ${en("affected_groups", x)}` : v[x][0])), 15: () => join(open.rights?.map(x => L.rights_cl[x]?.en ?? L.rights_iachr[x]?.en)), 25: v => open.technology_type && (v[open.technology_type][0] === "other (specify)" ? `other: ${en("technology_types", open.technology_type)}` : v[open.technology_type][0]),
    29: () => join(open["x-puente-neuro"]?.data_flows.map(f => { const told = f.disclosed_to_person || {}; return [["L1", [f.signal_modality], "signal"], ["L2", f.derived_features, "derived_features"], ["L3", f.inferred_states, "inferred_states"], ["L4", f.downstream_uses, "downstream_uses"]].filter(x => x[1]?.length).map(([l, c, k]) => `${l} ${c.map(x => en(l, x)).join(" and ")} (person told: ${told[k] || "unknown"})`).join("; "); }))};
  return D.oecd.map(c => ({number: c.number, name: c.name, status: c.status, note: c.note, value: ["mapped", "partial"].includes(c.status) ? get[c.number](c.values) ?? null : null}));
}

/* ---------- counts that can be published ---------- */
/* Takes a table of counts and returns it with its totals, and for each number: 0 shown, 1 below k, 2 hidden to protect another one.
   Totals below k are hidden too. A hidden number is safe when every row and column that holds one holds at least two, adding up to k or more,
   and when no hidden number is the only link between two groups of rows and columns. */
function suppress(rows, k = 5){
  const T = rows.map(r => [...r, r.reduce((a, b) => a + b, 0)]); T.push(T[0].map((_, j) => T.reduce((a, r) => a + r[j], 0)));
  const R = T.length, C = T[0].length, hide = T.map(r => r.map(v => v > 0 && v < k ? 1 : 0)), cost = (i, j) => (T[i][j] || 1e6) + (i === R - 1 || j === C - 1 ? 1e7 : 0);
  const lines = [...T.map((r, i) => r.map((_, j) => [i, j])), ...T[0].map((_, j) => T.map((_, i) => [i, j]))], cheapest = l => l.filter(([i, j]) => !hide[i][j]).sort((a, b) => cost(...a) - cost(...b))[0];
  for (let again = true; again;){
    again = false;
    for (const l of lines){ const h = l.filter(([i, j]) => hide[i][j]); if (!h.length || (h.length > 1 && h.reduce((a, [i, j]) => a + T[i][j], 0) >= k)) continue; const c = cheapest(l); if (c){ hide[c[0]][c[1]] = 2; again = true; } }
    if (!again) for (let i = 0; i < R && !again; i++) for (let j = 0; j < C && !again; j++) if (hide[i][j]){
      const seen = new Set(["r" + i]), todo = ["r" + i];
      while (todo.length){ const x = todo.pop(), n = +x.slice(1), row = x[0] === "r"; for (let q = 0; q < (row ? C : R); q++){ const [a, b] = row ? [n, q] : [q, n], y = (row ? "c" : "r") + q; if (hide[a][b] && !(a === i && b === j) && !seen.has(y)){ seen.add(y); todo.push(y); } } }
      if (seen.has("c" + j)) continue;
      const c = cheapest(T.flatMap((r, a) => r.map((_, b) => [a, b])).filter(([a, b]) => seen.has("r" + a) !== seen.has("c" + b))); if (c){ hide[c[0]][c[1]] = 2; again = true; }
    }
  }
  return {table: T, hide};
}
const wilson = (x, n, z = 1.959964) => { if (!n) return [0, 1]; const p = x/n, d = 1 + z*z/n, m = (p + z*z/(2*n))/d, w = z*Math.sqrt(p*(1 - p)/n + z*z/(4*n*n))/d; return [Math.max(0, m - w), Math.min(1, m + w)]; };

globalThis.PuenteRecord = {TIERS, CLOSED, rank, validate, NEEDS, missing, needsLawyer, may, MAY, consent, replied, nameable, release, gates, oecd, suppress, wilson};
})();
