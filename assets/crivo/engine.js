/* Reads a draft in the browser with the package's own rules (rules.js). portal/check_engine.py compares the two on thousands of essays. */
(() => {
  const D = globalThis.CRIVO_RULES, W = /[\p{L}\p{N}_]+(?:-[\p{L}\p{N}_]+)*/gu, L = D.limits;
  const rules = D.rules.map(r => ({...r, re: new RegExp(r.pattern, "gimu")}));
  const proposal = Object.entries(D.proposal).map(([k, p]) => [k, new RegExp(p, "u")]);
  const quoted = /“[^”\n]{1,400}”|"[^"\n]{1,400}"|«[^»\n]{1,400}»/gu;
  const words = s => (s.match(W) || []).length;

  function fix(rule, m){
    if (rule.fix === null) return null;
    const g = [m[0], ...m.slice(1).map(x => x || "").map(x => rule.map[x.toLowerCase()] ?? x)];
    const out = rule.fix.replace(/\{(\d+)\}/g, (_, i) => g[+i]), c = m[0][0];
    return c !== c.toLowerCase() && c === c.toUpperCase() ? out[0].toUpperCase() + out.slice(1) : out;
  }
  function find(text){
    const spans = [...text.matchAll(quoted)].map(m => [m.index, m.index + m[0].length]), out = [];
    for (const r of rules) for (const m of text.matchAll(r.re)){
      const start = m.index, end = start + m[0].length;
      if (!spans.some(([a, b]) => a <= start && end <= b)) out.push({rule: r.id, criterion: r.criterion, start, end, passage: m[0], fix: fix(r, m), en: r.en, pt: r.pt});
    }
    return out.sort((a, b) => a.start - b.start || b.end - a.end);
  }
  function describe(text){
    const paragraphs = text.split("\n").filter(p => p.trim());
    if (!paragraphs.length) throw new Error("empty text");
    let longest = [0, 0, 0], sentences = 0;
    for (const m of text.matchAll(/[^.!?\n]+[.!?]*/gu)){ const n = words(m[0]); if (!n) continue; sentences++; if (n > longest[2]) longest = [m.index, m.index + m[0].length, n]; }
    const fold = s => s.toLowerCase().replace(/ﬁ/g, "fi").replace(/ﬂ/g, "fl").replace(/ß/g, "ss");      // as Python's casefold
    const low = fold(text), ending = fold(paragraphs.slice(-2).join("\n")), used = {};
    for (const c of D.connectives){ const n = [...low.matchAll(new RegExp(`(?<![\\p{L}\\p{N}_])${c}(?![\\p{L}\\p{N}_])`, "gu"))].length; if (n) used[c] = n; }
    return {words: words(text), paragraphs: paragraphs.length, sentences, longest, connectives: used, proposal: Object.fromEntries(proposal.map(([k, p]) => [k, p.test(ending)]))};
  }

  const MISSING = {
    agent: {pt: ["quem vai agir", "Quem, exatamente, vai fazer isso? Um ministério, a escola, a prefeitura?"], en: ["who will act", "Who, exactly, will do this? A ministry, the school, the city?"]},
    action: {pt: ["o que será feito", "O que essa pessoa ou órgão vai fazer, na prática?"], en: ["what will be done", "What will this person or body actually do?"]},
    means: {pt: ["por que meio", "Como isso vai acontecer? Complete: por meio de..."], en: ["by what means", "How will it happen? Finish the sentence: by means of..."]},
    effect: {pt: ["com que efeito", "Para quê? Complete: a fim de..."], en: ["to what effect", "What for? Finish the sentence: in order to..."]}};
  const note = (about, pt, en, more = {}) => ({about, pt, en, returning: 0, source: "structure", passages: [], ...more});   // [title, why, ask]
  function structure(text, s){
    if (s.words < L.short) return [note("c2", ["Continue escrevendo", `O rascunho tem ${s.words} palavras. Ainda é cedo para avaliar a estrutura.`, "Qual é a sua tese? Escreva em uma frase o que você quer que o leitor aceite."],
      ["Keep writing", `The draft has ${s.words} words. It is too early to look at its structure.`, "What is your thesis? Write, in one sentence, what you want the reader to accept."])];
    const out = [];
    if (s.paragraphs < 3) out.push(note("c2", ["Separe o texto em parágrafos", "Introdução, desenvolvimento e conclusão fazem trabalhos diferentes, e o parágrafo mostra ao leitor onde cada um começa.", "Onde você passa de uma ideia para outra?"],
      ["Break the text into paragraphs", "Introduction, development and conclusion do different jobs, and the paragraph shows the reader where each one starts.", "Where do you move from one idea to the next?"]));
    const gone = Object.keys(s.proposal).filter(k => !s.proposal[k]);
    if (gone.length === 4) out.push(note("c5", ["Falta a proposta de intervenção", "Não encontrei, nos dois últimos parágrafos, quem age, o que faz, por que meio e com que efeito.", "Quem poderia mudar esse problema amanhã, e fazendo o quê?"],
      ["The proposal is missing", "The last two paragraphs do not say who acts, what they do, by what means or to what effect.", "Who could change this problem tomorrow, and by doing what?"], {gone}));
    else if (gone.length) out.push(note("c5", ["Complete a proposta: " + gone.map(k => MISSING[k].pt[0]).join(", "), "A proposta fica completa quando o leitor sabe quem age, o que faz, por que meio, com que efeito e com algum detalhe.", gone.map(k => MISSING[k].pt[1]).join(" ")],
      ["Complete the proposal: " + gone.map(k => MISSING[k].en[0]).join(", "), "A proposal is complete when the reader knows who acts, what they do, by what means, to what effect, and some detail.", gone.map(k => MISSING[k].en[1]).join(" ")], {gone}));
    if (s.longest[2] > L.long) out.push(note("c1", [`Uma frase com ${s.longest[2]} palavras`, "Em frase muito longa, o leitor perde o sujeito no caminho, e a pontuação fica mais difícil de acertar.", "Quantas ideias há nessa frase? Daria um ponto final entre elas?"],
      [`A sentence with ${s.longest[2]} words`, "In a very long sentence the reader loses the subject on the way, and punctuation is harder to get right.", "How many ideas are in this sentence? Could a full stop go between them?"], {passages: [s.longest.slice(0, 2)]}));
    for (const [w, n] of Object.entries(s.connectives)) if (n >= L.same && !["mas", "como", "porque", "pois"].includes(w)){ const c = w[0].toUpperCase() + w.slice(1);
      out.push(note("c4", [`“${c}” aparece ${n} vezes`, "Repetir o mesmo conectivo sugere que as ideias se ligam sempre do mesmo jeito.", "Em cada caso, a relação é de soma, de contraste, de causa ou de conclusão?"],
        [`“${c}” appears ${n} times`, "Repeating one connective suggests that ideas always connect in the same way.", "In each case, is the relation one of addition, contrast, cause or conclusion?"])); }
    return out;
  }
  const flat = s => s.split(/\s+/u).filter(Boolean).join(" "), cap = s => s[0].toUpperCase() + s.slice(1);
  function fromRules(found, returning){
    const by = new Map(); found.forEach(m => by.has(m.rule) ? by.get(m.rule).push(m) : by.set(m.rule, [m]));
    const title = (g, kind, more) => `${kind}: “${flat(g[0].passage).replace(/^[ ,]+|[ ,]+$/g, "")}”` + (g.length > 1 ? more : "");
    return [...by.values()].map(g => ({about: g[0].criterion, returning: returning[g[0].rule] || 0, source: "rule", rule: g[0].rule, passages: g.map(m => [m.start, m.end]), count: g.length,
      pt: [title(g, cap(g[0].pt[0]), ` e mais ${g.length - 1}`), g[0].pt[1], g[0].pt[2]], en: [title(g, g[0].en[0], ` and ${g.length - 1} more`), g[0].en[1], g[0].en[2]]}))
      .sort((a, b) => b.returning - a.returning || b.count - a.count || a.passages[0][0] - b.passages[0][0]);
  }
  /* The order of the advice is the tutor's: what the whole text lacks, then mistakes from other essays, then the rest. */
  function review(text, returning = {}){
    const mistakes = find(text), shape = describe(text), st = structure(text, shape), ru = fromRules(mistakes, returning), whole = st.filter(a => ["c2", "c5"].includes(a.about));
    return {mistakes, shape, advice: [...whole.slice(0, 1), ...ru.filter(a => a.returning), ...whole.slice(1), ...ru.filter(a => !a.returning), ...st.filter(a => !whole.includes(a))]};
  }
  const plain = p => flat(p).replace(/^[ ,;.]+|[ ,;.]+$/g, "").toLowerCase();
  function changes(before, after){
    const n = new Map(); before.forEach(m => { const k = m.rule + "|" + plain(m.passage); n.set(k, (n.get(k) || 0) + 1); });
    let still = 0; after.forEach(m => { const k = m.rule + "|" + plain(m.passage); if (n.get(k)){ still++; n.set(k, n.get(k) - 1); } });
    return {solved: before.length - still, still, fresh: after.length - still};
  }
  function sentence(text, start, end){
    const left = Math.max(...[".", "!", "?", "\n"].map(c => start ? text.lastIndexOf(c, start - 1) : -1)) + 1, e = [".", "!", "?", "\n"].map(c => text.indexOf(c, end)).filter(i => i >= 0);
    return flat(text.slice(left, e.length ? Math.min(...e) + 1 : text.length));
  }
  /* Is the mistake gone, and is it still the same sentence? */
  function rewrite(rule, before, after){
    const set = s => new Set(s.split(/\s+/u).map(w => w.replace(/^[.,;:!?"“”]+|[.,;:!?"“”]+$/g, "").toLowerCase()).filter(Boolean)), a = set(before), b = set(after);
    if ([...a].filter(w => b.has(w)).length < a.size/3) return "other";
    return find(after).some(m => m.rule === rule) ? "still" : "solved";
  }
  globalThis.CrivoEngine = {find, describe, review, changes, sentence, rewrite, words};
})();
