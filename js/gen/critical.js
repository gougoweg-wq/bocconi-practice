/* Critical thinking templates: deductive logic (logic), arguments (argument), puzzles (puzzles).
   Every correct answer is DERIVED by code (enumeration of possible worlds / permutations / assignments / tables)
   and check() re-derives it from the stored structured facts with a separate code path. */
(function (BP) {
  'use strict';
  const { T, fmt, S } = BP;

  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const aN = (w) => (/^([aeiou]|IT\b)/i.test(w) ? 'an ' : 'a ') + w;
  const andList = (arr, w = 'and') => (arr.length < 2 ? arr.join('') : arr.length === 2 ? arr[0] + ' ' + w + ' ' + arr[1] : arr.slice(0, -1).join(', ') + ' ' + w + ' ' + arr[arr.length - 1]);
  const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const LET = 'ABCDE';
  const popcount = (x) => { let c = 0; while (x) { c += x & 1; x >>= 1; } return c; };
  const uniqBy = (arr, f) => { const s = new Set(); return arr.filter((x) => { const k = f(x); if (s.has(k)) return false; s.add(k); return true; }); };
  const NAMES = ['Anna', 'Bruno', 'Carla', 'Dario', 'Elena', 'Fabio', 'Giulia', 'Hugo', 'Irene', 'Luca', 'Marta', 'Nico', 'Olga', 'Paolo', 'Rita', 'Sara', 'Tommaso', 'Vera'];
  /** pick the combination of per-item text variants that minimises the spread of option lengths (random tie-break) */
  function balanceLengths(r, variants) {
    // variants: array (per option) of arrays of alternative texts
    let best = null, bestSpread = 1e9;
    const n = variants.length;
    const tot = variants.reduce((a, v) => a * v.length, 1);
    for (let m = 0; m < tot; m++) {
      let x = m; const pick = [];
      for (let i = 0; i < n; i++) { pick.push(variants[i][x % variants[i].length]); x = Math.floor(x / variants[i].length); }
      const lens = pick.map((s) => s.length);
      const spread = Math.max(...lens) - Math.min(...lens) + r.next() * 0.5;
      if (spread < bestSpread) { bestSpread = spread; best = pick; }
    }
    return best;
  }

  // =====================================================================================
  // Venn-region engine for DATA / STATEMENTS (three binary attributes, regions 0..7)
  // A world = set of occupied regions (bit mask) + regions of the named individuals.
  // =====================================================================================
  const lm1 = (l) => { let m = 0; for (let g = 0; g < 8; g++) if (((g >> l.a) & 1) === l.v) m |= 1 << g; return m; };
  const litMask = (lits) => { let m = 255; for (const l of lits) m &= lm1(l); return m; };
  const disjMask = (lits) => { let m = 0; for (const l of lits) m |= lm1(l); return m; };
  /** fast predicate (bit masks) */
  function prep(c) {
    switch (c.t) {
      case 'all': { const bad = litMask(c.ant) & ~disjMask(c.cons) & 255; return (w) => (w.occ & bad) === 0; }
      case 'no': { const m = litMask(c.lits); return (w) => (w.occ & m) === 0; }
      case 'some': { const m = litMask(c.lits); return (w) => (w.occ & m) !== 0; }
      default: { const m = c.any ? disjMask(c.lits) : litMask(c.lits); return (w) => ((m >> w.prof[c.n]) & 1) === 1; }
    }
  }
  /** slow, independent evaluation by looping over regions (used by check()) */
  function evalSlow(c, w) {
    const has = (g) => ((w.occ >> g) & 1) === 1;
    const sat = (g, lits) => lits.every((l) => ((g >> l.a) & 1) === l.v);
    const satAny = (g, lits) => lits.some((l) => ((g >> l.a) & 1) === l.v);
    if (c.t === 'all') { for (let g = 0; g < 8; g++) if (has(g) && sat(g, c.ant) && !satAny(g, c.cons)) return false; return true; }
    if (c.t === 'no') { for (let g = 0; g < 8; g++) if (has(g) && sat(g, c.lits)) return false; return true; }
    if (c.t === 'some') { for (let g = 0; g < 8; g++) if (has(g) && sat(g, c.lits)) return true; return false; }
    const g = w.prof[c.n];
    return c.any ? satAny(g, c.lits) : sat(g, c.lits);
  }
  const wCache = new Map();
  function worldsFor(nm) {
    const key = nm.map((x) => (x.member ? 'M' : 'N') + litMask(x.facts)).join('|');
    if (wCache.has(key)) return wCache.get(key);
    const lists = nm.map((x) => { const m = litMask(x.facts), a = []; for (let g = 0; g < 8; g++) if ((m >> g) & 1) a.push(g); return a; });
    const out = [];
    const rec = (i, prof, mem) => {
      if (i === nm.length) { for (let occ = 0; occ < 256; occ++) if ((occ & mem) === mem) out.push({ occ, prof: prof.slice() }); return; }
      for (const g of lists[i]) { prof.push(g); rec(i + 1, prof, mem | (nm[i].member ? 1 << g : 0)); prof.pop(); }
    };
    rec(0, [], 0);
    wCache.set(key, out);
    return out;
  }
  const cKey = (c) => JSON.stringify([c.t, (c.ant || []).map((l) => l.a * 2 + l.v).sort(), (c.cons || []).map((l) => l.a * 2 + l.v).sort(), (c.lits || []).map((l) => l.a * 2 + l.v).sort(), c.n === undefined ? -1 : c.n, !!c.any]);

  // ---------- domains ----------
  const P = (sg, pl) => ({ t: 'noun', sg, pl });
  const A_ = (s) => ({ t: 'adj', s });
  const DOMS = [
    { key: 'shelf', noun: ['object', 'objects'], suf: ' on the shelf', pron: 'it', persons: false,
      exist: (x) => 'There is ' + x + ' on the shelf.', none: (p) => 'There are no ' + p + ' on the shelf.', setup: 'Each object on the shelf',
      attrs: [
        { pairs: [[A_('wooden'), A_('plastic')], [A_('metal'), A_('glass')]] },
        { pairs: [[A_('red'), A_('white')], [A_('blue'), A_('yellow')], [A_('green'), A_('black')]] },
        { pairs: [[P('candle', 'candles'), P('figurine', 'figurines')], [P('vase', 'vases'), P('clock', 'clocks')]] },
        { pairs: [[A_('large'), A_('small')]] },
        { pairs: [[A_('glossy'), A_('matt')]] }] },
    { key: 'mural', noun: ['shape', 'shapes'], suf: ' in the mural', pron: 'it', persons: false,
      exist: (x) => 'There is ' + x + ' in the mural.', none: (p) => 'There are no ' + p + ' in the mural.', setup: 'Each shape in the mural',
      attrs: [
        { pairs: [[P('circle', 'circles'), P('triangle', 'triangles')], [P('square', 'squares'), P('star', 'stars')]] },
        { pairs: [[A_('red'), A_('blue')], [A_('green'), A_('yellow')]] },
        { pairs: [[A_('large'), A_('small')]] },
        { pairs: [[A_('striped'), A_('plain')]] }] },
    { key: 'library', noun: ['book', 'books'], suf: ' in the library', pron: 'it', persons: false,
      exist: (x) => 'The library has ' + x + '.', none: (p) => 'The library has no ' + p + '.', setup: 'Each book in the library',
      attrs: [
        { pairs: [[A_('English'), A_('Italian')], [A_('French'), A_('German')]] },
        { pairs: [[A_('hardback'), A_('paperback')]] },
        { pairs: [[A_('fiction'), A_('non-fiction')]] },
        { pairs: [[A_('new'), A_('second-hand')]] }] },
    { key: 'friends', noun: ['friend', 'friends'], suf: ' of {host}', pron: 'he or she', persons: true,
      exist: (x, h) => h + ' has ' + x + '.', none: (p, h) => h + ' has no ' + p + '.', setup: 'Each friend of {host}',
      member: (n, h) => n + ' is a friend of ' + h, outsiders: (n, h) => [n + ' is ' + h + '’s cousin', n + ' is ' + h + '’s neighbour', n + ' is ' + h + '’s colleague'],
      attrs: [
        { pairs: [[A_('blond'), A_('dark-haired')], [A_('red-haired'), A_('grey-haired')]] },
        { pairs: [[A_('blue-eyed'), A_('green-eyed')], [A_('brown-eyed'), A_('green-eyed')]] },
        { pairs: [[A_('tall'), A_('short')]] },
        { pairs: [[A_('slim'), A_('stocky')]] }] },
    { key: 'staff', noun: ['employee', 'employees'], suf: '', pron: 'he or she', persons: true,
      exist: (x) => 'The company has ' + x + '.', none: (p) => 'The company has no ' + p + '.', setup: 'Each employee of the company',
      member: (n) => n + ' works at the company', outsiders: (n) => [n + ' is an external consultant', n + ' is a former employee', n + ' is a job applicant'],
      attrs: [
        { pairs: [[A_('sales'), A_('IT')], [A_('legal'), A_('finance')]] },
        { pairs: [[A_('permanent'), A_('temporary')]] },
        { pairs: [[A_('remote'), A_('on-site')]] },
        { pairs: [[A_('senior'), A_('junior')]] }] },
  ];
  const HOSTS = ['Andrew', 'Beatrice', 'Cesare', 'Diana', 'Edoardo'];

  /** build the attribute model M from stored picks: {d: domIdx, at: [[attrIdx, pairIdx] x3], host} */
  function buildM(pk) {
    const dm = DOMS[pk.d];
    const attrs = pk.at.map(([i, p]) => ({ vals: dm.attrs[i].pairs[p] }));
    const sub = (s) => s.replace('{host}', pk.host);
    return { dm, attrs, host: pk.host, sub };
  }
  const vText = (v, pl) => (v.t === 'noun' ? (pl ? v.pl : v.sg) : v.s);
  function npCore(M, lits, pl) {
    const ls = lits.slice().sort((x, y) => x.a - y.a);
    const adjs = []; let noun = null;
    for (const l of ls) { const v = M.attrs[l.a].vals[l.v]; if (v.t === 'noun') noun = pl ? v.pl : v.sg; else adjs.push(v.s); }
    return adjs.concat([noun || M.dm.noun[pl ? 1 : 0]]).join(' ');
  }
  const np = (M, lits, pl, suf) => npCore(M, lits, pl) + (suf ? M.sub(M.dm.suf) : '');
  /** predicate phrase for a conjunction of literals ("wooden and red", "a red candle", "candles") */
  function pred(M, lits, pl) {
    const ls = lits.slice().sort((x, y) => x.a - y.a);
    const adjs = ls.filter((l) => M.attrs[l.a].vals[l.v].t === 'adj').map((l) => M.attrs[l.a].vals[l.v].s);
    const nl = ls.find((l) => M.attrs[l.a].vals[l.v].t === 'noun');
    if (nl) { const n = vText(M.attrs[nl.a].vals[nl.v], pl); return pl ? adjs.concat([n]).join(' ') : aN(adjs.concat([n]).join(' ')); }
    return adjs.join(' and ');
  }
  const predOr = (M, lits, pl) => (lits.length === 1 ? pred(M, lits, pl) : 'either ' + lits.map((l) => pred(M, [l], pl)).join(' or '));
  const nmDescr = (M, c) => {
    const adjs = c.lits.slice().sort((x, y) => x.a - y.a).map((l) => M.attrs[l.a].vals[l.v].s);
    return c.any ? 'either ' + adjs.join(' or ') : adjs.join(' and ');
  };
  function sentence(M, c, names) {
    const dm = M.dm, f = c.f || 0;
    switch (c.t) {
      case 'all': {
        if (f === 2 && c.ant.length) return 'If ' + aN(np(M, [], false, true)) + ' is ' + pred(M, c.ant, false) + ', ' + dm.pron + ' is ' + predOr(M, c.cons, false) + '.';
        if (f === 1 || (f === 2 && !c.ant.length)) return 'Every ' + np(M, c.ant, false, true) + ' is ' + predOr(M, c.cons, false) + '.';
        return 'All ' + np(M, c.ant, true, true) + ' are ' + predOr(M, c.cons, true) + '.';
      }
      case 'no': {
        if (f === 1 && c.lits.length >= 2) { const last = c.lits[c.lits.length - 1]; return 'No ' + np(M, c.lits.slice(0, -1), false, true) + ' is ' + pred(M, [last], false) + '.'; }
        return cap(dm.none(npCore(M, c.lits, true), M.host)).replace(/^(.*)$/, (s) => s);
      }
      case 'some': {
        if (f === 1 && c.lits.length >= 2) { const last = c.lits[c.lits.length - 1]; return 'Some ' + np(M, c.lits.slice(0, -1), true, true) + ' are ' + pred(M, [last], true) + '.'; }
        return dm.exist(aN(npCore(M, c.lits, false)), M.host);
      }
      default: return names[c.n] + ' is ' + nmDescr(M, c) + '.';
    }
  }
  function namedLine(M, x) {
    const dm = M.dm;
    const base = x.member ? dm.member(x.name, M.host) : x.out;
    return base + ' and is ' + nmDescr(M, { lits: x.facts, any: false }) + '.';
  }
  const regionLits = (g) => [0, 1, 2].map((a) => ({ a, v: (g >> a) & 1 }));
  function describeWorld(M, w, nm) {
    const regs = []; for (let g = 0; g < 8; g++) if ((w.occ >> g) & 1) regs.push(aN(npCore(M, regionLits(g), false)));
    let s = regs.length ? andList(regs) : 'no ' + M.dm.noun[1] + ' at all';
    if (nm.length) s += '; ' + nm.map((x, i) => x.name + ' is ' + regionLits(w.prof[i]).map((l) => M.attrs[l.a].vals[l.v].s).join(', ')).join('; ');
    return s;
  }

  // ---------- random constraints ----------
  function randLits(r, k, avoid) {
    const attrs = r.sample([0, 1, 2].filter((a) => !(avoid || []).includes(a)), k);
    return attrs.map((a) => ({ a, v: r.int(0, 1) }));
  }
  function randCons(r, diff) {
    const kind = r.weighted([['all', 0.52], ['no', 0.2], ['some', 0.2], ['all0', diff > 1 ? 0.08 : 0.0001]]);
    if (kind === 'all') {
      const na = diff === 1 ? 1 : r.chance(0.5) ? 1 : 2;
      const ant = randLits(r, na, []);
      const used = ant.map((l) => l.a);
      const nc = na === 1 && diff > 1 && r.chance(0.25) ? 2 : 1;
      return { t: 'all', ant, cons: randLits(r, nc, used), f: r.int(0, 2) };
    }
    if (kind === 'all0') return { t: 'all', ant: [], cons: randLits(r, 2, []), f: r.int(0, 1) };
    if (kind === 'no') return { t: 'no', lits: randLits(r, diff === 3 && r.chance(0.4) ? 3 : 2, []), f: r.int(0, 1) };
    return { t: 'some', lits: randLits(r, diff === 1 ? r.int(1, 2) : r.int(1, 3), []), f: r.int(0, 1) };
  }
  /** family of candidate statements (all small combinations) */
  function family(nNamed) {
    const out = [];
    const lits = []; for (let a = 0; a < 3; a++) for (let v = 0; v < 2; v++) lits.push({ a, v });
    for (const x of lits) for (const y of lits) {
      if (x.a === y.a) continue;
      out.push({ t: 'all', ant: [x], cons: [y], f: 0 });
    }
    for (const x of lits) for (let a1 = 0; a1 < 3; a1++) for (let a2 = a1 + 1; a2 < 3; a2++) {
      if (x.a === a1 || x.a === a2) continue;
      for (const u of [0, 1]) for (const v of [0, 1]) out.push({ t: 'all', ant: [x], cons: [{ a: a1, v: u }, { a: a2, v }], f: 0 });
    }
    for (let a1 = 0; a1 < 3; a1++) for (let a2 = a1 + 1; a2 < 3; a2++) for (const u of [0, 1]) for (const v of [0, 1]) {
      const a3 = 3 - a1 - a2;
      for (const w of [0, 1]) { out.push({ t: 'all', ant: [{ a: a1, v: u }, { a: a2, v }], cons: [{ a: a3, v: w }], f: 0 }); }
      out.push({ t: 'no', lits: [{ a: a1, v: u }, { a: a2, v }], f: 0 });
      out.push({ t: 'some', lits: [{ a: a1, v: u }, { a: a2, v }], f: 0 });
      for (const w of [0, 1]) { out.push({ t: 'no', lits: [{ a: a1, v: u }, { a: a2, v }, { a: a3, v: w }], f: 0 }); out.push({ t: 'some', lits: [{ a: a1, v: u }, { a: a2, v }, { a: a3, v: w }], f: 0 }); }
    }
    for (const x of lits) out.push({ t: 'some', lits: [x], f: 0 });
    for (let n = 0; n < nNamed; n++) {
      for (const x of lits) out.push({ t: 'nm', n, lits: [x], any: false });
      for (let a1 = 0; a1 < 3; a1++) for (let a2 = a1 + 1; a2 < 3; a2++) for (const u of [0, 1]) for (const v of [0, 1]) {
        out.push({ t: 'nm', n, lits: [{ a: a1, v: u }, { a: a2, v }], any: false });
        out.push({ t: 'nm', n, lits: [{ a: a1, v: u }, { a: a2, v }], any: true });
      }
    }
    return out;
  }
  const statusOf = (models, p) => { let t = 0, f = 0; for (const w of models) { if (p(w)) t++; else f++; if (t && f) return 'U'; } return t ? 'T' : 'F'; };

  BP.mistake('ct_ds_other', 'gave the set of statements of the opposite kind (the necessarily false ones when asked for true ones, or the reverse)', 'назвали утверждения противоположного вида (необходимо ложные вместо необходимо истинных или наоборот)');
  BP.mistake('ct_ds_poss', 'included every statement that the data do not contradict, although some of them are only possible', 'включили все утверждения, которым данные не противоречат, хотя часть из них лишь возможна');
  BP.mistake('ct_ds_drop', 'found the qualifying statements but missed the last one', 'нашли подходящие утверждения, но пропустили последнее');
  BP.mistake('ct_ds_undet', 'chose the statements that the data leave open', 'выбрали утверждения, которые данные оставляют открытыми');
  BP.mistake('ct_ds_extra', 'added a statement that the data leave open to the right ones', 'добавили к верным утверждениям одно, которое данные оставляют открытым');
  BP.mistake('ct_ds_swap', 'replaced one correct statement by one that the data leave open', 'заменили одно верное утверждение на то, которое данные оставляют открытым');

  const setText = (v) => (v === '-' ? 'None of them' : v.length === 4 ? 'All of them' : v.length === 1 ? 'Only ' + v : v.length === 2 ? 'Both ' + v[0] + ' and ' + v[1] : v.split('').slice(0, -1).join(', ') + ' and ' + v[v.length - 1]);
  const setV = (arr) => (arr.length ? arr.slice().sort().join('') : '-');
  const dsSets = (st, ask) => {
    const L = (s) => st.map((x, i) => (x === s ? LET[i] : null)).filter(Boolean);
    const X = L(ask), O = L(ask === 'T' ? 'F' : 'T'), U = L('U');
    return { X, O, U };
  };
  const dsDistractors = ({ X, O, U }) => ({
    ct_ds_other: setV(O), ct_ds_poss: setV(X.concat(U)), ct_ds_drop: X.length ? setV(X.slice(0, -1)) : null,
    ct_ds_undet: setV(U), ct_ds_extra: U.length ? setV(X.concat([U[0]])) : null, ct_ds_swap: X.length && U.length ? setV(X.slice(1).concat([U[0]])) : null,
  });
  const pickWorld = (models, p, want) => { let best = null; for (const w of models) if (p(w) === want && (!best || popcount(w.occ) < popcount(best.occ))) best = w; return best; };

  function dsFig(M, intro, dataLines, stmts) {
    const n = Math.max(dataLines.length, stmts.length);
    let h = '<p class="ct-intro">' + esc(intro) + '</p><table class="dt ct-ds"><thead><tr><th>DATA</th><th>STATEMENTS</th></tr></thead><tbody>';
    for (let i = 0; i < n; i++) h += '<tr><td>' + (dataLines[i] ? esc(dataLines[i]) : '') + '</td><td>' + (stmts[i] ? '<b>' + LET[i] + '.</b> ' + esc(stmts[i]) : '') + '</td></tr>';
    return h + '</tbody></table>';
  }
  function setupIntro(M) {
    const parts = M.attrs.map((a) => 'either ' + vText(a.vals[0], false).replace(/^/, a.vals[0].t === 'noun' ? 'a ' : '') + ' or ' + (a.vals[1].t === 'noun' ? 'a ' : '') + vText(a.vals[1], false));
    return M.sub(M.dm.setup) + ' is ' + parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1] + '.';
  }
  /** draw a scenario: returns {pk, nm, data, dataLines...} common to data_statements and tfc */
  function drawScene(r, diff, forceNoNamed) {
    const di = r.pick(diff === 1 || forceNoNamed ? [0, 1, 2, 3, 4] : [0, 1, 2, 3, 3, 4, 4]);
    const dm = DOMS[di];
    let idx = r.sample([0, 1, 2, 3].slice(0, dm.attrs.length), 3).sort((a, b) => a - b);
    if (di === 0) { idx = r.sample([0, 1, 2, 3, 4], 3).sort((a, b) => a - b); if (!idx.includes(2) && r.chance(0.7)) idx = [idx[0], idx[1], 2].sort((a, b) => a - b); }
    if (di === 1 && !idx.includes(0) && r.chance(0.7)) idx = [0, idx[0], idx[1]].sort((a, b) => a - b);
    const pk = { d: di, at: idx.map((i) => [i, r.int(0, dm.attrs[i].pairs.length - 1)]), host: r.pick(HOSTS) };
    const M = buildM(pk);
    const nNamed = dm.persons && !forceNoNamed ? (diff === 1 ? 0 : diff === 2 ? 1 : 2) : 0;
    const names = r.sample(NAMES, nNamed);
    const nm = names.map((name) => ({ name, member: r.chance(0.65), facts: randLits(r, r.chance(0.5) ? 1 : 2, []), out: r.pick(dm.persons ? dm.outsiders(name, pk.host) : ['']) }));
    return { pk, M, nm, nNamed };
  }

  const statusWord = { T: ['necessarily true', 'необходимо истинно'], F: ['necessarily false', 'необходимо ложно'] };
  const isTrivialStmt = (nm, cons, c, st) => {
    const W = worldsFor(nm), sp = prep(c);
    if (statusOf(W, sp) !== 'U') return true; // settled by the named facts alone
    for (const d of cons) { const dp = prep(d); let ok = false; for (const w of W) { if (dp(w) && (st === 'T' ? !sp(w) : sp(w))) { ok = true; break; } } if (!ok) return true; }
    return false;
  };

  BP.register({
    id: 'ct.data_statements',
    topic: 'logic',
    type: T('Data and statements: which are necessarily true / false', 'Данные и утверждения: что необходимо истинно / ложно'),
    diffs: [1, 2, 3],
    make(r, diff) {
      for (let attempt = 0; attempt < 120; attempt++) {
        const { pk, M, nm, nNamed } = drawScene(r, diff);
        const nC = [3, 4, 5][diff - 1] - nNamed;
        const cons = uniqBy(Array.from({ length: nC + 3 }, () => randCons(r, diff)), cKey).slice(0, nC);
        if (cons.length < nC) continue;
        const W = worldsFor(nm), preds = cons.map(prep);
        const models = W.filter((w) => preds.every((p) => p(w)));
        if (models.length < 3) continue;
        if (cons.some((_, j) => W.filter((w) => preds.every((p, i) => i === j || p(w))).length === models.length)) continue; // a redundant line
        const ask = r.chance(0.5) ? 'T' : 'F', other = ask === 'T' ? 'F' : 'T';
        const nX = r.weighted([[0, 0.12], [1, 0.45], [2, 0.35], [3, 0.08]]);
        const rem = 4 - nX, nU = rem ? r.int(1, rem) : 0, nO = rem - nU;
        const bk = { T: [], F: [], U: [] };
        for (const c of r.sample(family(nNamed), 90)) bk[statusOf(models, prep(c))].push(c);
        const names = nm.map((x) => x.name);
        const seen = new Set(cons.map(cKey)), texts = new Set();
        const take = (list, k, st) => {
          const out = [];
          for (const c of r.shuffle(list)) {
            if (out.length >= k) break;
            const key = cKey(c), tx = sentence(M, c, names);
            if (seen.has(key) || texts.has(tx)) continue;
            if (st !== 'U' && isTrivialStmt(nm, cons, c, st)) continue;
            seen.add(key); texts.add(tx); out.push(c);
          }
          return out.length === k ? out : null;
        };
        const cx = take(bk[ask], nX, ask); if (!cx) continue;
        const cu = take(bk.U, nU, 'U'); if (!cu) continue;
        const co = take(bk[other], nO, other); if (!co) continue;
        const stmts = r.shuffle(cx.concat(cu, co));
        const st = stmts.map((c) => statusOf(models, prep(c)));
        const sets = dsSets(st, ask);
        const correct = { v: setV(sets.X), text: setText(setV(sets.X)) };
        const dd = dsDistractors(sets);
        const cands = r.shuffle(Object.keys(dd)).filter((k) => dd[k] !== null).map((k) => ({ v: dd[k], text: setText(dd[k]), tag: k }));
        const filler = (rr) => { const k = rr.int(0, 4); const a = rr.sample(['A', 'B', 'C', 'D'], k); const v = setV(a); return { v, text: setText(v) }; };
        const ds = BP.pickDistractors(r, correct, cands, 4, filler);
        const dataLines = r.shuffle(nm.map((x) => namedLine(M, x)).concat(cons.map((c) => sentence(M, c, names))));
        const stTexts = stmts.map((c) => sentence(M, c, names));
        const askTxt = ask === 'T' ? r.pick(['Based on the above data, which statement(s) is/are necessarily true?', 'Which of the statements A–D must be true, given only the data above?']) : r.pick(['Based on the above data, which statement(s) is/are necessarily false?', 'Which of the statements A–D cannot possibly be true, given the data above?']);
        // solution
        const lines = stmts.map((c, i) => {
          const p = prep(c), tx = stTexts[i], L = LET[i];
          if (st[i] === 'U') {
            const wt = describeWorld(M, pickWorld(models, p, true), nm), wf = describeWorld(M, pickWorld(models, p, false), nm);
            return T(L + '. “' + tx + '” is left open: it is true in one possible situation (' + wt + ') and false in another (' + wf + '), and both obey all the data.',
              L + '. «' + tx + '» данные оставляют открытым: в одной допустимой ситуации оно истинно (' + wt + '), в другой ложно (' + wf + '), и обе ситуации не противоречат данным.');
          }
          return T(L + '. “' + tx + '” is ' + statusWord[st[i]][0] + ': ' + (st[i] === 'T' ? 'it holds in every situation that obeys the data.' : 'no situation that obeys the data can make it true.'),
            L + '. «' + tx + '» ' + statusWord[st[i]][1] + ': ' + (st[i] === 'T' ? 'оно выполняется в любой ситуации, не противоречащей данным.' : 'ни одна ситуация, не противоречащая данным, не делает его истинным.'));
        });
        const ansEn = setText(correct.v), kind = ask === 'T' ? 'true' : 'false', kindRu = ask === 'T' ? 'истинными' : 'ложными';
        return {
          params: { pk, nm, cons, stmts, ask },
          stem: T(askTxt),
          fig: { title: 'Data and statements', html: dsFig(M, setupIntro(M), dataLines, stTexts) },
          choices: [correct, ...ds],
          hint: T('Test each statement separately: is there a situation that obeys all the data in which it fails (or holds)? Undetermined statements are neither necessarily true nor necessarily false.', 'Проверяйте каждое утверждение отдельно: есть ли ситуация, не противоречащая данным, где оно нарушается (или выполняется)? Неопределённое утверждение не считается ни необходимо истинным, ни необходимо ложным.'),
          sol: BP.S(
            T('Necessarily ' + kind + ': ' + (sets.X.length ? sets.X.join(', ') : 'none') + '. Answer: ' + ansEn + '.', 'Необходимо ' + (ask === 'T' ? 'истинны' : 'ложны') + ': ' + (sets.X.length ? sets.X.join(', ') : 'нет таких') + '. Ответ: ' + ansEn + '.'),
            [T('Read every data line as a restriction on which kinds of things can exist; think of all situations that obey all of them.', 'Прочитайте каждую строку данных как ограничение на то, какие объекты могут существовать; представьте все ситуации, которые соблюдают все ограничения.')]
              .concat(lines, [T('Statements that are ' + statusWord[ask][0] + ': ' + (sets.X.length ? sets.X.join(', ') : 'none') + '. This is option “' + ansEn + '”.', 'Утверждения, которые ' + (ask === 'T' ? 'необходимо истинны' : 'необходимо ложны') + ': ' + (sets.X.length ? sets.X.join(', ') : 'таких нет') + '. Это вариант «' + ansEn + '».')]),
            [
              T('“Necessarily true” means true in EVERY situation that obeys the data; “necessarily false” means false in every such situation. A statement that is true in some and false in others is undetermined and counts as neither.', '«Необходимо истинно» значит истинно в КАЖДОЙ ситуации, не противоречащей данным; «необходимо ложно» — ложно в каждой такой ситуации. Если в одних ситуациях утверждение истинно, а в других ложно, оно не определено и не относится ни к тому, ни к другому.'),
              T('A rule such as “all X are Y” only forbids X-things that are not Y; it does NOT say that any X exists. That is why a statement like “there is an X” is usually undetermined unless a data line forces such a thing to exist.', 'Правило вида «все X являются Y» лишь запрещает X, которые не Y; оно НЕ утверждает, что X вообще существуют. Поэтому утверждение «есть X» обычно не определено, если только какая-то строка данных не заставляет такой объект существовать.'),
              T('Fast method: for each statement, try to build a counter-situation (a world that obeys the data but breaks the statement). If you cannot, it is necessarily true; if you can also build a world where it holds, it is undetermined.', 'Быстрый способ: для каждого утверждения попробуйте построить контрпример (ситуацию, согласную с данными, но нарушающую утверждение). Не получилось — оно необходимо истинно; получилось и ещё удалось построить ситуацию, где оно верно, — оно не определено.'),
            ]),
        };
      }
      throw new Error('ct.data_statements: could not build');
    },
    check(p) {
      const M = buildM(p.pk), W = worldsFor(p.nm);
      const models = W.filter((w) => p.cons.every((c) => evalSlow(c, w)));
      const st = p.stmts.map((c) => { let t = 0, f = 0; for (const w of models) { if (evalSlow(c, w)) t++; else f++; } return t && f ? 'U' : t ? 'T' : 'F'; });
      if (!models.length) throw new Error('no models');
      const sets = dsSets(st, p.ask);
      const dd = dsDistractors(sets);
      return { answer: setV(sets.X), mistakes: dd };
    },
  });

  // =====================================================================================
  // ct.syllogism: All / No / Some / Some-not over three categories, models = occupied Venn regions
  // =====================================================================================
  const SYL_SETS = [['doctors', 'runners', 'vegetarians'], ['painters', 'teachers', 'cyclists'], ['lawyers', 'chess players', 'swimmers'], ['students', 'musicians', 'volunteers'], ['pilots', 'engineers', 'bakers'], ['journalists', 'photographers', 'linguists'], ['nurses', 'poets', 'gardeners'], ['accountants', 'climbers', 'singers'], ['architects', 'cooks', 'skiers']];
  const synText = (nm, s) => (s.q === 'all' ? 'All ' + nm[s.x] + ' are ' + nm[s.y] : s.q === 'no' ? 'No ' + nm[s.x] + ' are ' + nm[s.y] : s.q === 'some' ? 'Some ' + nm[s.x] + ' are ' + nm[s.y] : 'Some ' + nm[s.x] + ' are not ' + nm[s.y]);
  function synTrue(s, occ) {
    let ex = false;
    for (let g = 0; g < 8; g++) {
      if (!((occ >> g) & 1)) continue;
      const inX = (g >> s.x) & 1, inY = (g >> s.y) & 1;
      if (s.q === 'all' && inX && !inY) return false;
      if (s.q === 'no' && inX && inY) return false;
      if (s.q === 'some' && inX && inY) ex = true;
      if (s.q === 'somenot' && inX && !inY) ex = true;
    }
    return s.q === 'all' || s.q === 'no' ? true : ex;
  }
  const synNonEmpty = (occ) => [0, 1, 2].every((i) => { for (let g = 0; g < 8; g++) if (((occ >> g) & 1) && ((g >> i) & 1)) return true; return false; });
  const synAll = (() => { const a = []; for (const q of ['all', 'no', 'some', 'somenot']) for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) if (x !== y) a.push({ q, x, y }); return a; })();
  const synStatus = (models, s) => { let t = 0, f = 0; for (const o of models) { if (synTrue(s, o)) t++; else f++; } return t && f ? 'U' : t ? 'T' : 'F'; };
  const synVec = (s) => { let v = ''; for (let o = 0; o < 256; o++) v += synTrue(s, o) ? '1' : '0'; return v; };
  const sKey = (s) => s.q + s.x + s.y;
  const synFromKey = (k) => ({ q: k.slice(0, -2), x: +k[k.length - 2], y: +k[k.length - 1] });
  /** premise-aware pattern of a wrong statement */
  function synPattern(s, st, ask, prem) {
    if (st === 'T') return 'ct_syl_guaranteed';
    if (st === 'F') return 'ct_syl_contra';
    for (const p of prem) if (((p.q === 'all' || p.q === 'somenot') && s.q === p.q && s.x === p.y && s.y === p.x)) return 'ct_syl_converse';
    for (const p of prem) if (p.q === 'some' && s.q === 'all' && ((s.x === p.x && s.y === p.y) || (s.x === p.y && s.y === p.x))) return 'ct_syl_some_all';
    const pairs = new Set(prem.map((p) => Math.min(p.x, p.y) + '' + Math.max(p.x, p.y)));
    if (!pairs.has(Math.min(s.x, s.y) + '' + Math.max(s.x, s.y))) return 'ct_syl_middle';
    return 'ct_syl_possible';
  }
  BP.mistake('ct_syl_converse', 'reversed a statement (from “All X are Y” you cannot conclude “All Y are X”)', 'обратили утверждение (из «все X являются Y» нельзя вывести «все Y являются X»)');
  BP.mistake('ct_syl_some_all', 'turned “some” into “all”', 'превратили «некоторые» во «все»');
  BP.mistake('ct_syl_contra', 'picked a statement that the premises rule out', 'выбрали утверждение, которое посылки исключают');
  BP.mistake('ct_syl_middle', 'linked two groups only because both are connected to a third one', 'связали две группы лишь потому, что обе связаны с третьей');
  BP.mistake('ct_syl_possible', 'picked a statement that is possible but not forced by the premises', 'выбрали утверждение, которое возможно, но не следует из посылок');
  BP.mistake('ct_syl_guaranteed', 'picked a statement that is in fact guaranteed (the question asks for one that is impossible)', 'выбрали утверждение, которое на самом деле обязательно истинно (а спрашивали о невозможном)');
  BP.mistake('ct_syl_none', 'decided that none of the statements qualifies, although one does', 'решили, что ни одно утверждение не подходит, хотя одно подходит');

  const regPhrase = (nm, g) => { const inc = [], exc = []; for (let i = 0; i < 3; i++) (((g >> i) & 1) ? inc : exc).push(nm[i]); return (inc.length ? inc.join(' + ') : 'none of the three groups') + (exc.length && inc.length ? ' (not ' + exc.join(', ') + ')' : ''); };
  const worldPhrase = (nm, occ) => { const a = []; for (let g = 0; g < 8; g++) if ((occ >> g) & 1) a.push(regPhrase(nm, g)); return a.join('; '); };

  BP.register({
    id: 'ct.syllogism',
    topic: 'logic',
    type: T('Syllogisms: what must be true (All / No / Some)', 'Силлогизмы: что обязательно верно (Все / Никакие / Некоторые)'),
    diffs: [1, 2, 3],
    make(r, diff) {
      for (let attempt = 0; attempt < 300; attempt++) {
        const nm = r.pick(SYL_SETS), perm = r.shuffle([0, 1, 2]);
        const nP = diff === 1 ? 2 : diff === 2 ? r.pick([2, 3]) : 3;
        const pairs = nP === 2 ? [[perm[0], perm[1]], [perm[1], perm[2]]] : [[perm[0], perm[1]], [perm[1], perm[2]], [perm[0], perm[2]]];
        const prem = pairs.map(([a, b]) => { const sw = r.chance(0.5); return { q: r.weighted([['all', 0.36], ['no', 0.14], ['some', 0.3], ['somenot', 0.2]]), x: sw ? b : a, y: sw ? a : b }; });
        const m1 = [], m2 = [];
        for (let o = 0; o < 256; o++) if (prem.every((p) => synTrue(p, o))) { m1.push(o); if (synNonEmpty(o)) m2.push(o); }
        if (!m2.length || m1.length < 2) continue;
        const pv = new Set(prem.map(synVec));
        const info = synAll.map((s) => ({ s, k: sKey(s), t: synStatus(m1, s), t2: synStatus(m2, s), v: synVec(s) })).filter((x) => x.t === x.t2 && !pv.has(x.v));
        const ask = r.chance(0.62) ? 'T' : 'F';
        const mode = r.weighted([['plain', 0.58], ['none_distr', 0.3], ['none_correct', 0.12]]);
        // statuses must agree for ALL 24 statements when the answer is "none"
        const hasAsk = info.filter((x) => x.t === ask);
        let correct = null;
        if (mode === 'none_correct') { if (hasAsk.length || synAll.some((s) => synStatus(m1, s) !== synStatus(m2, s) && synStatus(m1, s) === ask)) continue; } else { if (!hasAsk.length) continue; correct = r.pick(hasAsk); }
        const pool = info.filter((x) => x.t !== ask && (!correct || x.v !== correct.v));
        const byPat = {};
        for (const x of r.shuffle(pool)) { const pt = synPattern(x.s, x.t, ask, prem); (byPat[pt] = byPat[pt] || []).push(x); }
        const pats = r.shuffle(Object.keys(byPat));
        const nD = mode === 'plain' ? 4 : mode === 'none_distr' ? 3 : 4;
        const chosen = []; const vecs = new Set();
        for (const pt of pats) { const x = byPat[pt].find((y) => !vecs.has(y.v)); if (x && chosen.length < nD) { chosen.push({ x, pt }); vecs.add(x.v); } }
        if (chosen.length < nD) continue;
        const noneText = 'None of the other statements must be ' + (ask === 'T' ? 'true' : 'false');
        const mk = (x) => ({ v: synText(nm, x.s), text: synText(nm, x.s) });
        let cor, ds;
        if (mode === 'none_correct') { cor = { v: 'none', text: noneText }; ds = chosen.map((c) => Object.assign(mk(c.x), { tag: c.pt })); }
        else { cor = mk(correct); ds = chosen.map((c) => Object.assign(mk(c.x), { tag: c.pt })); if (mode === 'none_distr') ds.push({ v: 'none', text: noneText, tag: 'ct_syl_none' }); }
        const optTexts = [cor].concat(ds).filter((o) => o.v !== 'none').map((o) => o.v);
        const dist = {}; chosen.forEach((c) => { dist[c.pt] = synText(nm, c.x.s); });
        const premTexts = prem.map((p) => synText(nm, p));
        const askEn = ask === 'T' ? r.pick(['Which of the following statements must be true?', 'Which of the following conclusions follows necessarily from the premises?']) : r.pick(['Which of the following statements must be false?', 'Which of the following statements cannot be true if the premises are true?']);
        // solution
        const first = chosen[0].x;
        const cm = (x) => { const o = m2.find((q) => synTrue(x.s, q) !== (ask === 'T' ? true : false)) ; return o; };
        const wrongLine = chosen.slice(0, 2).map((c) => {
          if (c.x.t === 'U') { const o = m2.find((q) => !synTrue(c.x.s, q)), o2 = m2.find((q) => synTrue(c.x.s, q)); return T('“' + synText(nm, c.x.s) + '” is not forced: with ' + worldPhrase(nm, ask === 'T' ? o : o2) + ' all premises hold ' + (ask === 'T' ? 'but it fails' : 'and it holds') + '.', '«' + synText(nm, c.x.s) + '» не обязательно: при заполненных областях ' + worldPhrase(nm, ask === 'T' ? o : o2) + ' все посылки выполнены, ' + (ask === 'T' ? 'а оно нарушено' : 'и оно верно') + '.'); }
          return T('“' + synText(nm, c.x.s) + '” is ' + (c.x.t === 'F' ? 'impossible' : 'guaranteed') + ' under the premises, so it is not what the question asks for.', '«' + synText(nm, c.x.s) + '» ' + (c.x.t === 'F' ? 'невозможно' : 'обязательно верно') + ' при данных посылках, поэтому оно не подходит под вопрос.');
        });
        const ansText = cor.text;
        return {
          params: { nm, prem, ask, mode, opts: optTexts, dist },
          stem: T('Take the premises above as true. ' + askEn),
          fig: { title: 'Premises', html: '<ul class="ct-prem">' + premTexts.map((t) => '<li>' + esc(t) + '.</li>').join('') + '</ul>' },
          choices: [cor, ...ds],
          hint: T('Draw three overlapping circles. A statement is certain only if it holds in EVERY diagram that obeys the premises.', 'Нарисуйте три пересекающихся круга. Утверждение обязательно, только если оно верно в КАЖДОЙ диаграмме, согласной с посылками.'),
          sol: BP.S(
            T('Answer: ' + ansText + '.', 'Ответ: ' + ansText + '.'),
            [T('Premises: ' + premTexts.join('; ') + '. Think of every way to fill the regions of a three-circle Venn diagram that obeys them.', 'Посылки: ' + premTexts.join('; ') + '. Представьте все способы заполнить области диаграммы Венна из трёх кругов, которые не нарушают посылок.'),
              mode === 'none_correct' ? T('Test each statement: for each one there is a permitted diagram in which it fails (or holds), so none of them is forced.', 'Проверьте каждое утверждение: для каждого найдётся допустимая диаграмма, где оно нарушается (или выполняется), значит ни одно не обязательно.')
                : T('The statement “' + synText(nm, correct.s) + '” is ' + (ask === 'T' ? 'true' : 'false') + ' in every permitted diagram, so it is the answer.', 'Утверждение «' + synText(nm, correct.s) + '» ' + (ask === 'T' ? 'истинно' : 'ложно') + ' в каждой допустимой диаграмме, значит оно и есть ответ.')]
              .concat(wrongLine, [T('Answer: ' + ansText + '.', 'Ответ: ' + ansText + '.')]),
            [T('The standard traps are: reversing “All X are Y”, reading “some” as “all”, and linking two groups only because both touch a third. Each of these is easy to refute with a single diagram.', 'Типичные ловушки: обращение «все X являются Y», чтение «некоторые» как «все» и связывание двух групп только потому, что обе касаются третьей. Каждую из них опровергает одна диаграмма.'),
              T('In this test “all X are Y” does not by itself say that X-things exist, so conclusions of the form “some X are Y” need a “some” among the premises. All statements in this item have the same status whether or not the groups are allowed to be empty.', 'В этом тесте «все X являются Y» само по себе не говорит, что X существуют, поэтому выводы вида «некоторые X являются Y» требуют слова «некоторые» среди посылок. Во всех утверждениях этого задания результат один и тот же, разрешаем ли мы пустые группы или нет.')]),
        };
      }
      throw new Error('ct.syllogism: could not build');
    },
    check(p) {
      const m1 = []; for (let o = 0; o < 256; o++) { let ok = true; for (const q of p.prem) { let good = true, ex = false; for (let g = 0; g < 8; g++) { if (!((o >> g) & 1)) continue; const a = (g >> q.x) & 1, b = (g >> q.y) & 1; if (q.q === 'all' && a && !b) good = false; if (q.q === 'no' && a && b) good = false; if (q.q === 'some' && a && b) ex = true; if (q.q === 'somenot' && a && !b) ex = true; } if (!good || ((q.q === 'some' || q.q === 'somenot') && !ex)) ok = false; } if (ok) m1.push(o); }
      const m2 = m1.filter(synNonEmpty);
      const keyOf = (txt) => { for (const s of synAll) if (synText(p.nm, s) === txt) return s; throw new Error('unknown statement ' + txt); };
      const stat = (s, ms) => { const set = new Set(ms.map((o) => synTrue(s, o))); return set.size === 2 ? 'U' : set.has(true) ? 'T' : 'F'; };
      const items = p.opts.map((t) => { const s = keyOf(t); const a = stat(s, m1), b = stat(s, m2); if (a !== b) throw new Error('ambiguous semantics'); return { t, s, st: a }; });
      const win = items.filter((x) => x.st === p.ask);
      if (win.length > 1) throw new Error('two correct options');
      const mist = {};
      for (const tag of Object.keys(p.dist)) { const s = keyOf(p.dist[tag]); const pt = synPattern(s, stat(s, m1), p.ask, p.prem); mist[tag] = pt === tag ? p.dist[tag] : 'MISMATCH ' + pt; }
      mist.ct_syl_none = 'none';
      return { answer: win.length ? win[0].t : 'none', mistakes: mist };
    },
  });

  // =====================================================================================
  // ct.conditional: if-then reasoning, truth-table enumeration
  // =====================================================================================
  const CV = (p, n) => ({ p, n });
  const COND_FRAMES = [
    [CV('the museum is open', 'the museum is closed'), CV('the gift shop is open', 'the gift shop is closed'), CV('the café serves lunch', 'the café does not serve lunch')],
    [CV('it rains', 'it does not rain'), CV('the match is postponed', 'the match is played'), CV('the club refunds the tickets', 'the club keeps the ticket money')],
    [CV('the budget is approved', 'the budget is rejected'), CV('the project starts', 'the project does not start'), CV('the team hires an intern', 'the team hires no intern')],
    [CV('Lucia studies tonight', 'Lucia does not study tonight'), CV('Lucia passes the exam', 'Lucia fails the exam'), CV('Lucia celebrates on Friday', 'Lucia does not celebrate on Friday')],
    [CV('the server is overloaded', 'the server is not overloaded'), CV('the website goes down', 'the website stays up'), CV('the engineers are alerted', 'the engineers are not alerted')],
    [CV('the train is late', 'the train is on time'), CV('Marco misses the meeting', 'Marco attends the meeting'), CV('the client signs elsewhere', 'the client stays with the firm')],
    [CV('the shop offers a discount', 'the shop offers no discount'), CV('sales rise', 'sales do not rise'), CV('the owner hires more staff', 'the owner hires no more staff')],
    [CV('the concert is held outdoors', 'the concert is held indoors'), CV('the tickets sell out', 'the tickets do not sell out'), CV('the organisers add a second night', 'the organisers add no second night')],
    [CV('the factory runs a night shift', 'the factory runs no night shift'), CV('output exceeds the target', 'output stays below the target'), CV('workers receive a bonus', 'workers receive no bonus')],
  ];
  const litT = (fr, l) => fr[l.v][l.pol ? 'p' : 'n'];
  const holds = (w, l) => ((w >> l.v) & 1) === (l.pol ? 1 : 0);
  function ruleText(fr, rule, form) {
    const a = litT(fr, rule.A), c = litT(fr, rule.C);
    switch (form) {
      case 'whenever': return 'Whenever ' + a + ', ' + c + '.';
      case 'only_if': return cap(a) + ' only if ' + c + '.';
      case 'if_rev': return cap(c) + ' if ' + a + '.';
      case 'unless': return 'Unless ' + litT(fr, { v: rule.A.v, pol: true }) + ', ' + c + '.';
      case 'unless_rev': return cap(c) + ' unless ' + litT(fr, { v: rule.A.v, pol: true }) + '.';
      default: return 'If ' + a + ', then ' + c + '.';
    }
  }
  const formExplain = { if: ['“If A, then C”', '«Если A, то C»'], whenever: ['“Whenever A, C” means “if A, then C”', '«Всякий раз, когда A, C» означает «если A, то C»'], only_if: ['“A only if C” means “if A, then C” (A cannot happen without C; it does NOT say that C leads to A)', '«A только если C» означает «если A, то C» (A не бывает без C; это НЕ значит, что из C следует A)'], if_rev: ['“C if A” is just “if A, then C” written backwards', '«C, если A» — это то же самое, что «если A, то C», записанное в обратном порядке'], unless: ['“Unless P, C” means “if P does not happen, then C”', '«Если не P, то C» — так читается «Unless P, C»: когда P не происходит, происходит C'], unless_rev: ['“C unless P” means “if P does not happen, then C”', '«C, если только не P» означает «если P не происходит, то C»'] };
  const lt = (l) => 'A';

  BP.mistake('ct_cond_opp', 'concluded the opposite of what the rule forces', 'сделали вывод, противоположный тому, что требует правило');
  BP.mistake('ct_cond_overcautious', 'decided that nothing can be concluded although the rule settles the question', 'решили, что ничего вывести нельзя, хотя правило даёт ответ');
  BP.mistake('ct_cond_aff_cons', 'affirmed the consequent (read “if A then C” as “if C then A”)', 'утверждали следствие (прочитали «если A, то C» как «если C, то A»)');
  BP.mistake('ct_cond_deny_ant', 'denied the antecedent (read “if A then C” as “if not A then not C”)', 'отрицали посылку (прочитали «если A, то C» как «если не A, то не C»)');
  BP.mistake('ct_cond_guess', 'asserted a value that the information does not settle', 'утверждали значение, которое информация не определяет');
  BP.mistake('ct_cond_guess_b', 'asserted the other value that the information does not settle either', 'утверждали и другое значение, которое информация тоже не определяет');
  BP.mistake('ct_cond_with_fact', 'repeated the given fact and attached to it a claim the rule does not support', 'повторили известный факт и добавили к нему утверждение, которое правило не поддерживает');
  BP.mistake('ct_cond_with_fact_b', 'repeated the given fact and attached to it the opposite claim, which the rule does not support either', 'повторили известный факт и добавили к нему противоположное утверждение, которое правило тоже не поддерживает');
  BP.mistake('ct_cond_contra_fact', 'gave an answer that contradicts the given fact', 'дали ответ, противоречащий известному факту');
  BP.mistake('ct_cond_converse_rule', 'treated the converse of the rule as equivalent to it', 'приняли обратное утверждение за равносильное правилу');
  BP.mistake('ct_cond_inverse_rule', 'treated the inverse (“if not A then not C”) as equivalent to the rule', 'приняли отрицание обеих частей («если не A, то не C») за равносильное правилу');
  BP.mistake('ct_cond_neg_rule', 'chose the statement that denies the rule', 'выбрали утверждение, которое отрицает правило');
  BP.mistake('ct_cond_contrary', 'chose “if A then not C”, which contradicts the rule whenever A happens', 'выбрали «если A, то не C», что противоречит правилу всякий раз, когда A происходит');

  /** M1 candidate formulas as predicates over world w; ids: tpos,tneg,undet,k_tpos,k_tneg,nk_tpos,nk_tneg */
  function condM1(p) {
    const n = p.n, W = [];
    for (let w = 0; w < (1 << n); w++) if (p.rules.every((q) => !holds(w, q.A) || holds(w, q.C)) && holds(w, p.fact)) W.push(w);
    const tv = new Set(W.map((w) => (w >> p.target) & 1));
    const K = p.fact;
    const f = {
      tpos: (w) => ((w >> p.target) & 1) === 1, tneg: (w) => ((w >> p.target) & 1) === 0,
      k_tpos: (w) => holds(w, K) && ((w >> p.target) & 1) === 1, k_tneg: (w) => holds(w, K) && ((w >> p.target) & 1) === 0,
      nk_tpos: (w) => !holds(w, K) && ((w >> p.target) & 1) === 1, nk_tneg: (w) => !holds(w, K) && ((w >> p.target) & 1) === 0,
    };
    const nec = {}; for (const k of Object.keys(f)) nec[k] = W.every(f[k]);
    nec.undet = tv.size === 2;
    const det = tv.size === 1;
    const correct = nec.tpos ? 'tpos' : nec.tneg ? 'tneg' : 'undet';
    let mist;
    if (det) {
      const opp = correct === 'tpos' ? 'tneg' : 'tpos';
      mist = { ct_cond_opp: opp, ct_cond_overcautious: 'undet', ct_cond_with_fact: 'k_' + opp, ct_cond_contra_fact: 'nk_' + correct };
    } else {
      let tpTag = 'ct_cond_guess', tnTag = 'ct_cond_guess_b';
      if (n === 2) {
        const R = p.rules[0], K2 = p.fact;
        // fallacy literal: deny antecedent => not C ; affirm consequent => A
        const fal = K2.v === R.A.v ? { v: R.C.v, pol: !R.C.pol, tag: 'ct_cond_deny_ant' } : { v: R.A.v, pol: R.A.pol, tag: 'ct_cond_aff_cons' };
        const other = 'ct_cond_guess';
        if (fal.pol) { tpTag = fal.tag; tnTag = other; } else { tnTag = fal.tag; tpTag = other; }
      }
      mist = { [tpTag]: 'tpos', [tnTag]: 'tneg', ct_cond_with_fact: 'k_tpos', ct_cond_with_fact_b: 'k_tneg' };
    }
    return { answer: correct, mistakes: mist, nec };
  }
  function condM2(p) {
    const A = p.rules[0].A, C = p.rules[0].C, W = [];
    for (let w = 0; w < 4; w++) if (!holds(w, A) || holds(w, C)) W.push(w);
    const nl = (l) => ({ v: l.v, pol: !l.pol });
    const imp = (x, y) => (w) => !holds(w, x) || holds(w, y);
    const f = { contra: imp(nl(C), nl(A)), conv: imp(C, A), inv: imp(nl(A), nl(C)), neg: (w) => holds(w, A) && !holds(w, C), contrary: imp(A, nl(C)) };
    const nec = Object.keys(f).filter((k) => W.every(f[k]));
    if (nec.length !== 1) throw new Error('M2 not unique');
    return { answer: nec[0], mistakes: { ct_cond_converse_rule: 'conv', ct_cond_inverse_rule: 'inv', ct_cond_neg_rule: 'neg', ct_cond_contrary: 'contrary' } };
  }

  BP.register({
    id: 'ct.conditional',
    topic: 'logic',
    type: T('Conditional reasoning (if / only if / unless)', 'Условные рассуждения (если / только если / если не)'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const mode = diff === 1 ? 'M1' : r.chance(diff === 2 ? 0.28 : 0.38) ? 'M2' : 'M1';
      const nv = mode === 'M2' ? 2 : diff === 3 ? 3 : 2;
      const fidx = r.pick(COND_FRAMES.map((_, i) => i)), fvs = r.sample([0, 1, 2], nv);
      const fr = fvs.map((i) => COND_FRAMES[fidx][i]), perm = r.shuffle(fvs.map((_, i) => i));
      const forms = diff === 1 ? ['if', 'whenever'] : diff === 2 ? ['if', 'whenever', 'only_if', 'if_rev', 'unless', 'unless_rev'] : ['if', 'only_if', 'if_rev', 'unless', 'unless_rev', 'whenever'];
      const n = nv;
      const rules = [], used = [];
      const A0 = { v: perm[0], pol: r.chance(0.65) }, C0 = { v: perm[1], pol: r.chance(0.65) };
      rules.push({ A: A0, C: C0 });
      if (n === 3) rules.push({ A: { v: C0.v, pol: C0.pol }, C: { v: perm[2], pol: r.chance(0.65) } });
      const pickForm = (rule) => { let f = r.pick(forms); if ((f === 'unless' || f === 'unless_rev') && rule.A.pol) f = r.pick(['if', 'only_if', 'if_rev']); return f; };
      const fm = rules.map(pickForm);
      const rtx = rules.map((q, i) => ruleText(fr, q, fm[i]));
      let p, res, opts;
      if (mode === 'M2') {
        p = { fr: fidx, fv: fvs, n: 2, rules: [rules[0]], forms: [fm[0]], mode };
        res = condM2(p);
        const A = rules[0].A, C = rules[0].C;
        const nl = (l) => ({ v: l.v, pol: !l.pol });
        const ift = (x, y) => 'If ' + litT(fr, x) + ', then ' + litT(fr, y) + '.';
        const txt = { contra: ift(nl(C), nl(A)), conv: ift(C, A), inv: ift(nl(A), nl(C)), neg: cap(litT(fr, A)) + ', but ' + litT(fr, nl(C)) + '.', contrary: ift(A, nl(C)) };
        const keys = ['contra', 'conv', 'inv', 'neg', 'contrary'];
        const tags = { conv: 'ct_cond_converse_rule', inv: 'ct_cond_inverse_rule', neg: 'ct_cond_neg_rule', contrary: 'ct_cond_contrary' };
        const stem = 'Suppose the following statement is true: “' + rtx[0].replace(/\.$/, '') + '.” Which of the following must then also be true?';
        return {
          params: p,
          stem: T(stem),
          choices: keys.map((k, i) => ({ v: k, text: txt[k], tag: tags[k] })),
          hint: T('Only the contrapositive (swap the two parts and negate both) is always equivalent to “if A, then C”.', 'Всегда равносильно «если A, то C» только противоположное утверждение (поменять части местами и отрицать обе).'),
          sol: BP.S(
            T('Contrapositive: if not C, then not A.', 'Контрапозиция: если не C, то не A.'),
            [T('Rewrite the rule as “if A, then C”: A = “' + litT(fr, rules[0].A) + '”, C = “' + litT(fr, rules[0].C) + '”. ' + formExplain[fm[0] === 'unless_rev' ? 'unless_rev' : fm[0]][0] + '.', 'Перепишите правило как «если A, то C»: A = «' + litT(fr, rules[0].A) + '», C = «' + litT(fr, rules[0].C) + '». ' + formExplain[fm[0]][1] + '.'),
              T('The rule only excludes one case: A happens and C does not. Every statement that excludes exactly that case is equivalent to the rule.', 'Правило исключает лишь один случай: A происходит, а C нет. Любое утверждение, исключающее ровно этот случай, равносильно правилу.'),
              T('“' + txt.contra + '” excludes exactly that case, so it must be true.', '«' + txt.contra + '» исключает именно этот случай, поэтому оно обязательно верно.'),
              T('The converse and the inverse also forbid a case the rule allows (C without A), so they do not follow.', 'Обратное утверждение и отрицание обеих частей запрещают случай, который правило разрешает (C без A), поэтому они не следуют.')],
            [T('Four cases are possible: A and C; A without C; C without A; neither. The rule removes only “A without C”. The converse “if C then A” removes “C without A”, the inverse “if not A then not C” removes the same case — both remove too much.', 'Возможны четыре случая: A и C; A без C; C без A; ни то ни другое. Правило убирает только «A без C». Обратное «если C, то A» убирает «C без A», а «если не A, то не C» убирает тот же случай — оба убирают лишнее.'),
              T('Handy check: build the four-row truth table and cross out the rows the rule forbids; the correct answer must be true in every remaining row.', 'Удобная проверка: составьте таблицу из четырёх строк, вычеркните строки, запрещённые правилом; верный ответ должен быть истинным во всех оставшихся строках.')]),
        };
      }
      // ---- M1: rule(s) + fact ----
      let fact;
      if (n === 2) { const k = r.int(0, 3); fact = k === 0 ? { v: rules[0].A.v, pol: rules[0].A.pol } : k === 1 ? { v: rules[0].A.v, pol: !rules[0].A.pol } : k === 2 ? { v: rules[0].C.v, pol: rules[0].C.pol } : { v: rules[0].C.v, pol: !rules[0].C.pol }; }
      else { fact = { v: r.int(0, 2), pol: r.chance(0.5) }; }
      const others = [0, 1, 2].slice(0, n).filter((v) => v !== fact.v);
      const target = n === 2 ? others[0] : r.pick(others);
      p = { fr: fidx, fv: fvs, n, rules, forms: fm, fact, target, mode };
      res = condM1(p);
      const tl = (pol) => litT(fr, { v: target, pol });
      const kt = (pol) => litT(fr, { v: fact.v, pol });
      const undetV = [(x) => 'It cannot be determined whether ' + x + '.', (x) => 'It is not certain whether ' + x + '.', (x) => 'Nothing certain follows about whether ' + x + '.'];
      const textOf = (id) => id === 'tpos' ? [cap(tl(true)) + '.'] : id === 'tneg' ? [cap(tl(false)) + '.']
        : id === 'undet' ? undetV.map((f) => f(tl(true))) : id === 'k_tpos' ? [cap(kt(fact.pol)) + ' and ' + tl(true) + '.'] : id === 'k_tneg' ? [cap(kt(fact.pol)) + ' and ' + tl(false) + '.']
          : id === 'nk_tpos' ? [cap(kt(!fact.pol)) + ' and ' + tl(true) + '.'] : [cap(kt(!fact.pol)) + ' and ' + tl(false) + '.'];
      const ids = [res.answer].concat(Object.values(res.mistakes));
      const tagOf = {}; Object.keys(res.mistakes).forEach((t) => { tagOf[res.mistakes[t]] = t; });
      const chosen = balanceLengths(r, ids.map(textOf));
      const factSent = r.pick(['Today, ', 'It is known that ', 'You are told that ', 'Suppose that ']) + litT(fr, fact) + '.';
      const stem = (n === 3 ? 'Consider these two rules. (1) ' + rtx[0] + ' (2) ' + rtx[1] : 'Consider the rule: ' + rtx[0]) + ' ' + factSent + ' ' + r.pick(['Which of the following conclusions is certain?', 'What can be concluded for certain?', 'Which statement must be true?']);
      const A = rules[0].A, C = rules[0].C;
      const infer = n === 3 ? ['chaining the rules', 'цепочкой из двух правил'] : fact.v === A.v ? (fact.pol === A.pol ? ['modus ponens (A is true, so C is true)', 'правилом modus ponens (A верно, значит верно C)'] : ['denying the antecedent, which is NOT a valid step: with A false, C may be true or false', 'отрицанием посылки, а это НЕ допустимый вывод: если A неверно, C может быть как верным, так и неверным']) : (fact.pol === C.pol ? ['affirming the consequent, which is NOT a valid step: C can also happen without A', 'утверждением следствия, а это НЕ допустимый вывод: C может произойти и без A'] : ['modus tollens (C is false, so A must be false)', 'правилом modus tollens (C неверно, значит A неверно)']);
      const det = res.answer !== 'undet';
      const ansTxt = chosen[0];
      const trans = rules.map((q, i) => T('Rule ' + (n === 3 ? (i + 1) + ' ' : '') + 'in standard form: if “' + litT(fr, q.A) + '” then “' + litT(fr, q.C) + '”. ' + formExplain[fm[i]][0] + '.', 'Правило ' + (n === 3 ? (i + 1) + ' ' : '') + 'в стандартной форме: если «' + litT(fr, q.A) + '», то «' + litT(fr, q.C) + '». ' + formExplain[fm[i]][1] + '.'));
      return {
        params: p,
        stem: T(stem),
        choices: ids.map((id, i) => ({ v: id, text: chosen[i], tag: tagOf[id] })),
        hint: T('Rewrite every rule as “if A, then C”. Only two moves are valid: A true so C true, and C false so A false.', 'Перепишите каждое правило как «если A, то C». Допустимы только два хода: A верно, значит C верно; C неверно, значит A неверно.'),
        sol: BP.S(
          T(det ? 'The rules force: ' + ansTxt : 'The rules do not settle it: ' + ansTxt, det ? 'Правила обязывают: ' + ansTxt : 'Правила этого не определяют: ' + ansTxt),
          trans.concat([
            T('The fact “' + litT(fr, fact) + '” is handled by ' + infer[0] + '.', 'Факт «' + litT(fr, fact) + '» обрабатывается ' + infer[1] + '.'),
            T(det ? 'So the certain conclusion is: ' + ansTxt : 'So the only certain statement is that the question cannot be settled: ' + ansTxt, det ? 'Значит, достоверный вывод: ' + ansTxt : 'Значит, достоверно лишь то, что вопрос не определён: ' + ansTxt)]),
          [T('Only two inferences from “if A, then C” are valid: if A holds then C holds, and if C fails then A fails. The two tempting ones (C holds, so A holds; A fails, so C fails) are fallacies: the rule says nothing about C without A.', 'Из «если A, то C» допустимы только два вывода: если A верно, то верно C; если C неверно, то неверно A. Два заманчивых вывода (C верно, значит A верно; A неверно, значит C неверно) — ошибки: правило ничего не говорит о C без A.'),
            T('Options that repeat the given fact and add another claim are only certain if the added claim is itself forced, so check the added claim first.', 'Варианты, повторяющие известный факт и добавляющие ещё одно утверждение, достоверны, только если добавленное утверждение само вытекает из правил, поэтому проверяйте сначала его.')]),
      };
    },
    check(p) {
      return p.mode === 'M2' ? condM2(p) : condM1(p);
    },
  });
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
