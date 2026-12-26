/* Nonwovens operations: the shell and the parts shared by the maintenance and the sales modules.
   Both read the same way: a hierarchy on the left that filters every screen, the work in the middle, the selected item on the right. */
globalThis.Fit = (() => {
const {cl, fullBtn} = Plat;
const esc = t => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const attrs = d => Object.entries(d).map(([k, v]) => ` data-${k}="${esc(v)}"`).join("");
const btn = (t, a, d = {}, c = "", off = false) => `<button type="button" class="k-b ${c}" data-a="${a}"${attrs(d)} data-k="${a}${Object.values(d).join("-")}"${off ? " disabled" : ""}>${t}</button>`;
const seg = (L, cur, a, label) => `<div class="k-seg" role="group" aria-label="${label}">${L.map(([v, t]) => `<button type="button" data-a="${a}" data-v="${v}" data-k="${a}${v}" class="${String(v) === String(cur) ? "on" : ""}" aria-pressed="${String(v) === String(cur)}">${t}</button>`).join("")}</div>`;
const sec = (t, sub, body, c = "") => `<section class="k-s ${c}"><h5>${t}${sub ? ` <span>${sub}</span>` : ""}</h5>${body}</section>`;
const figs = L => `<dl class="k-fig">${L.map(([t, v, n, c]) => `<div class="${c || ""}"><dt>${t}</dt><dd>${v}</dd><dd class="nt">${n}</dd></div>`).join("")}</dl>`;
const kv = L => `<dl class="k-kv">${L.map(([t, v]) => `<div><dt>${t}</dt><dd>${v}</dd></div>`).join("")}</dl>`;
const bar = (v, c = "") => `<span class="k-bar ${c}"><i style="width:${cl(v*100, 0, 100).toFixed(1)}%"></i></span>`;
/* Table with sortable columns. cols: [key, label, number?]; rows: {v:{key:value to sort}, c:{key:html}, k:class, a:attributes} */
const grid = (s, id, cols, rows, cap = "") => { const [key, dir] = s.sort[id] || [], R = key ? [...rows].sort((a, b) => { const x = a.v[key], y = b.v[key]; return (typeof x === "string" ? x.localeCompare(y) : x - y)*dir; }) : rows;
  return `<div class="tw"><table class="k-t" data-g="${id}">${cap ? `<caption class="hid">${cap}</caption>` : ""}<thead><tr>${cols.map(([k, t, n]) => `<th scope="col" class="${n ? "n" : ""}"${key === k ? ` aria-sort="${dir > 0 ? "ascending" : "descending"}"` : ""}>${rows[0] && k in rows[0].v ? `<button type="button" data-a="sort" data-g="${id}" data-c="${k}" data-k="sort${id}${k}">${t}${key === k ? (dir > 0 ? " ▴" : " ▾") : ""}</button>` : t}</th>`).join("")}</tr></thead><tbody>${R.map(r => `<tr class="${r.k || ""}" ${r.a || ""}>${cols.map(([k, , n]) => `<td class="${n ? "n" : ""}">${r.c[k] ?? ""}</td>`).join("")}</tr>`).join("")}</tbody></table>${R.length ? "" : `<p class="k-none">Nothing matches this filter.</p>`}</div>`; };
const sortBy = (s, d) => { const [k, dir] = s.sort[d.g] || []; s.sort[d.g] = k === d.c ? [d.c, -dir] : [d.c, -1]; };
/* Hierarchy: L = [{t:label, sub, lv:level, on, open, n:number to flag, a:action, d:data}] */
const tree = L => `<ul>${L.map(x => `<li class="l${x.lv}"><button type="button" class="${x.on ? "on" : ""}" data-a="${x.a}"${attrs(x.d)} data-k="tr${Object.values(x.d).join("-")}" ${x.on ? 'aria-current="true"' : ""}>${x.open === undefined ? "" : `<i class="${x.open ? "op" : ""}"></i>`}<span>${x.t}${x.sub ? `<small>${x.sub}</small>` : ""}</span>${x.n ? `<em>${x.n}</em>` : ""}</button></li>`).join("")}</ul>`;
const MARK = `<svg class="k-mk" width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M1 4Q8 9 21 5M1 9Q12 3 21 12M1 14Q9 19 21 15M1 18Q10 10 21 9M4 1Q6 12 3 21M10 1Q8 11 13 21M17 1Q18 10 15 21"/></svg>`;
const shell = (s, o) => `<header class="k-top">${MARK}<b>Nonwovens operations</b><span class="k-mod">${o.mod}</span><label class="k-find"><span class="hid">${o.find}</span><input type="text" data-a="find" data-k="find" value="${esc(s.find)}" placeholder="${o.find}"></label><span class="k-when">${o.when}</span><span class="k-who">${o.who}</span>${fullBtn}</header>
 <nav class="k-tabs" data-keep="tabs" aria-label="Screens">${o.views.map(([v, t, n]) => `<button type="button" data-a="view" data-v="${v}" data-k="v${v}" class="${s.v === v ? "on" : ""}" ${s.v === v ? 'aria-current="page"' : ""}>${t}${n ? ` <em>${n}</em>` : ""}</button>`).join("")}</nav>
 <div class="k-body"><aside class="k-tree" data-keep="tree" aria-label="${o.treeName}"><p>${o.treeName}</p>${o.tree}</aside><div class="k-main" data-view="${s.v}">${o.main}</div></div>
 <footer class="k-foot"><span>${o.foot}</span><span>Demonstration built for this portfolio, with synthetic data</span></footer>`;
return {esc, btn, seg, sec, figs, kv, bar, grid, sortBy, tree, shell};
})();
