/* Test assembly: builds full tests (official / short / topic / adaptive / notebook) from the registered
   templates, encodes specs for URLs and scores answers. Plain JSON in/out. Works in the browser and in node (vm). */
(function (BP) {
  'use strict';

  // ---------- constants ----------
  const SECTION_ORDER = ['math', 'reading', 'numerical', 'critical'];
  const QUOTAS = { math: 24, reading: 11, numerical: 6, critical: 9 }; // official, 50 in total
  const PENALTY_5 = 0.2;   // wrong answer, five options
  const PENALTY_3 = 0.33;  // wrong answer, three options (critical thinking true/false/cannot say)
  const DIFF_MIX = [[1, 0.30], [2, 0.45], [3, 0.25]];
  const MODES = {
    official: { total: 50, timeMin: 75, perScreen: 3, backNav: false },
    short25: { total: 25, timeMin: 37, perScreen: 3, backNav: true },
    short15: { total: 15, timeMin: 22, perScreen: 3, backNav: true },
  };
  const DEFAULT_N = { topic: 10, adaptive: 25 };

  /** Section sizes for a test of `total` questions (largest remainder, keeps the total). */
  function quotas(total) {
    const sum = SECTION_ORDER.reduce((s, k) => s + QUOTAS[k], 0);
    const raw = SECTION_ORDER.map((k) => (QUOTAS[k] * total) / sum);
    const out = raw.map(Math.floor);
    let left = total - out.reduce((s, x) => s + x, 0);
    raw.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).forEach(([, i]) => { if (left-- > 0) out[i]++; });
    const q = {}; SECTION_ORDER.forEach((k, i) => { q[k] = out[i]; });
    return q;
  }

  // ---------- helpers ----------
  const poolOf = (pred) => Object.values(BP.templates).filter(pred).sort((a, b) => (a.id < b.id ? -1 : 1));
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

  /** n difficulties with the 30/45/25 mix, shuffled */
  function diffDeck(r, n) {
    const c1 = Math.round(DIFF_MIX[0][1] * n), c3 = Math.round(DIFF_MIX[2][1] * n);
    const deck = [];
    for (let i = 0; i < n; i++) deck.push(i < c1 ? 1 : i < c1 + (n - c1 - c3) ? 2 : 3);
    return r.shuffle(deck);
  }

  // ---------- assemble ----------
  function assemble(spec) {
    spec = Object.assign({}, spec);
    if (!spec.mode) throw new Error('spec.mode is required');
    spec.seed = spec.seed === undefined ? BP.newSeed() : String(spec.seed);
    const r = BP.rng(spec.seed + '/assemble/' + spec.mode);
    let ctr = 0;

    /** `take` items of one template (a whole or partial group for templates with context()) */
    function makeBlock(tpl, diff, take, id) {
      id = id || spec.seed + ':' + ctr++;
      const add = (it) => Object.assign(it, { templateId: it.tpl });
      if (!tpl.context) return [add(BP.makeItem(tpl.id, id, diff))];
      const qs = r.sample(Array.from({ length: tpl.questions || 1 }, (_, i) => i), take).sort((a, b) => a - b);
      return qs.map((q) => add(BP.makeItem(tpl.id, id + '.' + q, diff, id + '/ctx', q)));
    }

    /** Fill n questions from pool. chooseTopic(topics, counts), nextDiff(take, topic); groups are capped at `cap`.
        A template repeats only after every template of the pool has been used. Returns blocks (contiguous runs). */
    function fill(n, pool, chooseTopic, nextDiff, cap) {
      if (!pool.length) throw new Error('no templates available');
      const used = new Set(), counts = {}, blocks = [];
      let got = 0;
      while (got < n) {
        let cands = pool.filter((t) => !used.has(t.id));
        if (!cands.length) { const prev = [...used].pop(); used.clear(); cands = pool.length > 1 ? pool.filter((t) => t.id !== prev) : pool; } // a new round never opens with the template just used
        const topic = chooseTopic([...new Set(cands.map((t) => t.topic))], counts);
        const tpl = r.pick(cands.filter((t) => t.topic === topic));
        used.add(tpl.id);
        const take = tpl.context ? Math.min(tpl.questions || 1, n - got, cap) : 1;
        blocks.push(makeBlock(tpl, nextDiff(take, topic), take));
        counts[topic] = (counts[topic] || 0) + take; got += take;
      }
      return blocks;
    }
    const flat = (blocks) => [].concat(...blocks);
    const evenTopics = (topics, counts) => { // least used topic first
      const m = Math.min(...topics.map((t) => counts[t] || 0));
      return r.pick(topics.filter((t) => (counts[t] || 0) === m));
    };
    const deckDiff = (n) => { const deck = diffDeck(r, n); return (take) => deck.splice(0, take)[0]; };

    let items = [], meta;
    const fixed = MODES[spec.mode];
    if (fixed) {
      meta = { timeMin: fixed.timeMin, perScreen: fixed.perScreen, backNav: fixed.backNav };
      const q = quotas(fixed.total);
      for (const sec of SECTION_ORDER) {
        const pool = poolOf((t) => t.section === sec && !t.practiceOnly);
        items = items.concat(flat(r.shuffle(fill(q[sec], pool, evenTopics, deckDiff(q[sec]), Infinity))));
      }
    } else if (spec.mode === 'topic') {
      spec.n = spec.n || DEFAULT_N.topic;
      meta = { timeMin: null, perScreen: 1, backNav: true, instant: true };
      const pool = poolOf((t) => t.topic === spec.topic);
      const nextDiff = spec.diff ? () => spec.diff : deckDiff(spec.n);
      items = flat(r.shuffle(fill(spec.n, pool, () => spec.topic, nextDiff, Infinity)));
    } else if (spec.mode === 'adaptive') {
      spec.n = spec.n || DEFAULT_N.adaptive;
      meta = { timeMin: null, perScreen: 1, backNav: true, instant: false };
      const mastery = spec.mastery || {};
      const m = (t) => clamp(mastery[t] === undefined ? 50 : mastery[t], 0, 100);
      const pool = poolOf((t) => !t.practiceOnly);
      const chooseTopic = (topics) => r.weighted(topics.map((t) => [t, 100 - m(t) + 15]));
      const nextDiff = (take, topic) => r.weighted(m(topic) < 35 ? [[1, 0.5], [2, 0.4], [3, 0.1]] : m(topic) < 65 ? [[1, 0.2], [2, 0.5], [3, 0.3]] : [[1, 0.05], [2, 0.35], [3, 0.6]]);
      items = flat(fill(spec.n, pool, chooseTopic, nextDiff, 3));
    } else if (spec.mode === 'notebook') {
      meta = { timeMin: null, perScreen: 1, backNav: true, instant: true };
      const entries = (spec.entries || []).slice(0, spec.n || undefined);
      entries.forEach((e, i) => {
        const tpl = BP.templates[e.templateId];
        if (!tpl) throw new Error('no template ' + e.templateId);
        let seed = spec.seed + ':nb' + i; if (e.seed === seed) seed += '+';
        items = items.concat(makeBlock(tpl, e.diff || 2, 1, seed));
      });
    } else throw new Error('unknown mode ' + spec.mode);

    return { spec, meta, items };
  }

  // ---------- spec <-> string ----------
  const enc = encodeURIComponent, dec = decodeURIComponent;
  const SCALARS = [['mode', 'm'], ['seed', 's'], ['topic', 't'], ['n', 'n'], ['diff', 'd']];
  /** {mode, seed, topic, n, diff, mastery, entries:[{templateId,diff}]} -> 'm=official&s=12345' (other keys are dropped) */
  function encodeSpec(spec) {
    const p = SCALARS.filter(([k]) => spec[k] !== undefined).map(([k, a]) => a + '=' + enc(spec[k]));
    if (spec.mastery) p.push('a=' + Object.keys(spec.mastery).map((t) => enc(t) + ':' + spec.mastery[t]).join(','));
    if (spec.entries) p.push('e=' + spec.entries.map((e) => enc(e.templateId) + ':' + e.diff).join(','));
    return p.join('&');
  }
  /** inverse of encodeSpec; seed stays a string, n/diff/mastery values are numbers */
  function decodeSpec(str) {
    const kv = {};
    String(str).replace(/^[#?]/, '').split('&').forEach((part) => { const i = part.indexOf('='); if (i > 0) kv[part.slice(0, i)] = part.slice(i + 1); });
    const spec = {};
    for (const [k, a] of SCALARS) if (kv[a] !== undefined) spec[k] = k === 'n' || k === 'diff' ? Number(kv[a]) : dec(kv[a]);
    const pairs = (s) => (s === '' ? [] : s.split(',').map((x) => x.split(':')));
    if (kv.a !== undefined) { spec.mastery = {}; pairs(kv.a).forEach(([t, v]) => { spec.mastery[dec(t)] = Number(v); }); }
    if (kv.e !== undefined) spec.entries = pairs(kv.e).map(([t, d]) => ({ templateId: dec(t), diff: Number(d) }));
    return spec;
  }

  // ---------- scoring ----------
  /** answers: {itemIndex: chosenOptionIndex|null} or an array. +1 correct, 0 blank, −PENALTY_5 / −PENALTY_3 wrong. */
  function score(items, answers) {
    const bucket = () => ({ raw: 0, correct: 0, wrong: 0, blank: 0 });
    const total = Object.assign(bucket(), { bySection: {}, byTopic: {} });
    items.forEach((it, i) => {
      const a = answers ? answers[i] : null;
      let kind = 'blank', d = 0;
      if (a !== null && a !== undefined) { if (a === it.key) { kind = 'correct'; d = 1; } else { kind = 'wrong'; d = -(it.options.length === 3 ? PENALTY_3 : PENALTY_5); } }
      const sec = total.bySection[it.section] || (total.bySection[it.section] = bucket());
      const top = total.byTopic[it.topic] || (total.byTopic[it.topic] = bucket());
      for (const b of [total, sec, top]) { b[kind]++; b.raw += d; }
    });
    const r2 = (b) => { b.raw = Math.round(b.raw * 100) / 100; };
    r2(total); Object.values(total.bySection).forEach(r2); Object.values(total.byTopic).forEach(r2);
    return total;
  }

  BP.assemble = assemble;
  BP.encodeSpec = encodeSpec;
  BP.decodeSpec = decodeSpec;
  BP.score = score;
  BP.ASSEMBLE = { SECTION_ORDER, QUOTAS, PENALTY_5, PENALTY_3, DIFF_MIX, MODES, quotas };
})(typeof window !== 'undefined' ? (window.BP = window.BP || {}) : (globalThis.BP = globalThis.BP || {}));
