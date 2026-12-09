/* Bocconi Prep core: seeded RNG, number formatting, fractions, template registry,
   mistake catalogue and item builder. Works in the browser (script tag) and in node (vm). */
(function (BP) {
  'use strict';

  // ---------- seeded RNG ----------
  function hashStr(s) {
    let h = 1779033703 ^ s.length;
    for (let i = 0; i < s.length; i++) {
      h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  }
  function rng(seed) {
    let a = hashStr(String(seed));
    const next = () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const r = {
      seed: String(seed),
      next,
      /** integer in [a, b] inclusive */
      int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
      /** integer in [lo, hi] excluding values in the list */
      intNot: (lo, hi, not) => { let x, k = 0; do { x = lo + Math.floor(next() * (hi - lo + 1)); } while (not.includes(x) && ++k < 200); return x; },
      pick: (arr) => arr[Math.floor(next() * arr.length)],
      chance: (p) => next() < p,
      sign: () => (next() < 0.5 ? -1 : 1),
      shuffle: (arr) => { const b = arr.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; },
      sample: (arr, k) => r.shuffle(arr).slice(0, k),
      /** weighted pick: items [[value, weight], ...] */
      weighted: (items) => { const tot = items.reduce((s, x) => s + x[1], 0); let u = next() * tot; for (const [v, w] of items) { if ((u -= w) < 0) return v; } return items[items.length - 1][0]; },
      fork: (label) => rng(String(seed) + '/' + label),
    };
    return r;
  }
  BP.rng = rng;
  BP.hashStr = hashStr;
  BP.newSeed = () => Math.random().toString(36).slice(2, 10);

  // ---------- math helpers ----------
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
  const fact = (n) => { let p = 1; for (let i = 2; i <= n; i++) p *= i; return p; };
  const nCr = (n, k) => { if (k < 0 || k > n) return 0; let p = 1; for (let i = 1; i <= k; i++) p = (p * (n - k + i)) / i; return Math.round(p); };
  const nPr = (n, k) => { if (k < 0 || k > n) return 0; let p = 1; for (let i = 0; i < k; i++) p *= n - i; return p; };
  const round = (x, dp = 0) => { const m = Math.pow(10, dp); return Math.round((x + Number.EPSILON * Math.sign(x)) * m) / m; };
  const isInt = (x) => Math.abs(x - Math.round(x)) < 1e-9;
  BP.m = { gcd, lcm, fact, nCr, nPr, round, isInt };

  // ---------- fractions ----------
  class Frac {
    constructor(n, d = 1) {
      if (d === 0) throw new Error('zero denominator');
      if (d < 0) { n = -n; d = -d; }
      const g = gcd(n, d) || 1;
      this.n = n / g; this.d = d / g;
    }
    add(o) { o = F(o); return new Frac(this.n * o.d + o.n * this.d, this.d * o.d); }
    sub(o) { o = F(o); return new Frac(this.n * o.d - o.n * this.d, this.d * o.d); }
    mul(o) { o = F(o); return new Frac(this.n * o.n, this.d * o.d); }
    div(o) { o = F(o); return new Frac(this.n * o.d, this.d * o.n); }
    neg() { return new Frac(-this.n, this.d); }
    eq(o) { o = F(o); return this.n === o.n && this.d === o.d; }
    val() { return this.n / this.d; }
    isInt() { return this.d === 1; }
    toString() { return this.d === 1 ? BP.fmt.int(this.n) : (this.n < 0 ? '−' : '') + Math.abs(this.n) + '/' + this.d; }
  }
  const F = (n, d) => (n instanceof Frac ? n : new Frac(n, d === undefined ? 1 : d));
  BP.Frac = Frac;
  BP.F = F;

  // ---------- formatting (English exam conventions, true minus sign) ----------
  const MINUS = '−';
  const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻', '−': '⁻', '=': '⁼', '(': '⁽', ')': '⁾', 'n': 'ⁿ', 'x': 'ˣ', 'y': 'ʸ', 'k': 'ᵏ', 'a': 'ᵃ', 'b': 'ᵇ', 't': 'ᵗ', 'm': 'ᵐ', ' ': '' };
  const SUB = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', 'n': 'ₙ', 'k': 'ₖ', 'a': 'ₐ', 'x': 'ₓ', '+': '₊', '-': '₋', '−': '₋' };
  const fmt = {
    MINUS,
    /** integer with thousands separator and true minus: 12345 -> "12,345" */
    int: (x) => (x < 0 ? MINUS : '') + Math.abs(Math.round(x)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','),
    /** number with up to dp decimals, trailing zeros removed */
    num: (x, dp = 2) => {
      const v = round(x, dp);
      const s = Math.abs(v).toFixed(dp).replace(/\.0*$|(\.\d*?)0+$/, '$1');
      const [i, f] = s.split('.');
      return (v < 0 ? MINUS : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (f ? '.' + f : '');
    },
    /** fixed decimals (keeps zeros) so that all options share a format */
    fixed: (x, dp) => { const v = round(x, dp); return (v < 0 ? MINUS : '') + Math.abs(v).toFixed(dp).replace(/^(\d+)/, (m) => m.replace(/\B(?=(\d{3})+(?!\d))/g, ',')); },
    pct: (x, dp = 1) => fmt.num(x, dp) + '%',
    eur: (x, dp = 2) => (x < 0 ? MINUS : '') + '€' + fmt.num(Math.abs(x), dp),
    sup: (s) => String(s).split('').map((c) => (SUP[c] !== undefined ? SUP[c] : c)).join(''),
    sub: (s) => String(s).split('').map((c) => (SUB[c] !== undefined ? SUB[c] : c)).join(''),
    /** signed term for polynomials: (3,'x',false) -> "+ 3x" ; first=true -> "3x" */
    term: (c, v = '', first = false) => {
      if (c === 0) return '';
      const a = Math.abs(c);
      const body = (a === 1 && v ? '' : String(a)) + v;
      if (first) return (c < 0 ? MINUS : '') + body;
      return (c < 0 ? ' ' + MINUS + ' ' : ' + ') + body;
    },
    /** polynomial from coefficient list [a_n ... a_0] in variable v, e.g. [1,-5,6] -> x² − 5x + 6 */
    poly: (coefs, v = 'x') => {
      const n = coefs.length - 1; let out = ''; let first = true;
      coefs.forEach((c, i) => {
        const p = n - i; if (c === 0) return;
        const vv = p === 0 ? '' : p === 1 ? v : v + fmt.sup(p);
        out += fmt.term(c, vv, first); first = false;
      });
      return out || '0';
    },
    /** "(x − 3)" style factor */
    lin: (a, b, v = 'x') => fmt.poly([a, b], v),
    signed: (x) => (x < 0 ? MINUS + Math.abs(x) : '+' + x),
    neg: (x) => (x < 0 ? MINUS + Math.abs(x) : String(x)),
    frac: (n, d) => F(n, d).toString(),
    list: (arr) => arr.join(', '),
  };
  BP.fmt = fmt;

  // ---------- bilingual text ----------
  /** T('english', 'русский') */
  BP.T = (en, ru) => ({ en, ru: ru === undefined ? en : ru });

  // ---------- mistake catalogue ----------
  // tag -> { en, ru }: a short description of the reasoning error (completes "You get this if you ...").
  BP.MISTAKES = {
    slip: BP.T('made an arithmetic slip (this value is close to the answer but comes from no valid method)', 'ошиблись в счёте (значение похоже на ответ, но не получается ни одним верным способом)'),
  };
  BP.mistake = (tag, en, ru) => { BP.MISTAKES[tag] = BP.T(en, ru); return tag; };

  // ---------- topics ----------
  BP.SECTIONS = {
    math: BP.T('Mathematics', 'Математика'),
    reading: BP.T('Reading comprehension', 'Понимание текста'),
    numerical: BP.T('Numerical reasoning', 'Числовое мышление (таблицы и графики)'),
    critical: BP.T('Critical thinking', 'Критическое мышление'),
  };
  BP.TOPICS = {
    numbers: { section: 'math', name: BP.T('Numbers & percentages', 'Числа и проценты') },
    algebra: { section: 'math', name: BP.T('Algebra', 'Алгебра') },
    equations: { section: 'math', name: BP.T('Equations & inequalities', 'Уравнения и неравенства') },
    explog: { section: 'math', name: BP.T('Exponentials & logarithms', 'Показательные и логарифмы') },
    functions: { section: 'math', name: BP.T('Functions & graphs', 'Функции и графики') },
    sequences: { section: 'math', name: BP.T('Sequences', 'Последовательности') },
    analytic: { section: 'math', name: BP.T('Analytic geometry', 'Аналитическая геометрия') },
    geometry: { section: 'math', name: BP.T('Plane geometry', 'Планиметрия') },
    trig: { section: 'math', name: BP.T('Trigonometry', 'Тригонометрия') },
    sets: { section: 'math', name: BP.T('Sets', 'Множества') },
    counting: { section: 'math', name: BP.T('Combinatorics', 'Комбинаторика') },
    probability: { section: 'math', name: BP.T('Probability', 'Вероятность') },
    statistics: { section: 'math', name: BP.T('Statistics', 'Статистика') },
    problem: { section: 'math', name: BP.T('Problem solving', 'Текстовые задачи') },
    reading: { section: 'reading', name: BP.T('Reading comprehension', 'Понимание текста') },
    data: { section: 'numerical', name: BP.T('Charts & tables', 'Таблицы и графики') },
    logic: { section: 'critical', name: BP.T('Deductive logic', 'Дедуктивная логика') },
    argument: { section: 'critical', name: BP.T('Arguments', 'Аргументация') },
    puzzles: { section: 'critical', name: BP.T('Logic puzzles & series', 'Логические задачи и ряды') },
  };

  // ---------- template registry ----------
  // A template: { id, topic, type: T(en,ru), diffs:[1,2,3], make(r, diff, ctx, q) -> raw, check(params) -> {answer, mistakes},
  //               optional context(r, diff) for grouped items (shared passage/chart), optional questions: number of sub-questions }
  BP.templates = {};
  BP.register = (tpl) => {
    if (BP.templates[tpl.id]) throw new Error('duplicate template ' + tpl.id);
    if (!BP.TOPICS[tpl.topic]) throw new Error('unknown topic ' + tpl.topic + ' in ' + tpl.id);
    tpl.section = BP.TOPICS[tpl.topic].section;
    tpl.diffs = tpl.diffs || [1, 2, 3];
    BP.templates[tpl.id] = tpl;
    return tpl;
  };

  const same = (a, b) => {
    if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
    return String(a) === String(b);
  };
  BP.same = same;

  /**
   * Choose `n` distractors from mistake candidates.
   * cands: [{v, text, tag}] in priority order. Drops ones equal to the answer (by v or text) or to each other.
   * If fewer than n remain, fills with near values from `filler()` -> {v, text} tagged 'slip'.
   */
  BP.pickDistractors = (r, correct, cands, n, filler) => {
    const out = [];
    const clash = (c) => same(c.v, correct.v) || c.text === correct.text || out.some((o) => same(o.v, c.v) || o.text === c.text);
    for (const c of cands) { if (out.length >= n) break; if (c && c.text !== undefined && !clash(c)) out.push(c); }
    let guard = 0;
    while (out.length < n && filler && guard++ < 200) { const f = filler(r, guard); if (f && !clash(f)) out.push(Object.assign({ tag: 'slip' }, f)); }
    if (out.length < n) throw new Error('not enough distractors');
    return out;
  };

  /** numeric filler around x: returns {v, text} with same formatter */
  BP.nearFiller = (x, format, opts = {}) => (r, k) => {
    const step = opts.step || Math.max(1, Math.round(Math.abs(x) * 0.1));
    const d = r.intNot(-3, 3, [0]) * step * (1 + Math.floor(k / 20));
    let v = x + d; if (opts.min !== undefined && v < opts.min) v = x + Math.abs(d);
    if (opts.integer) v = Math.round(v);
    return { v, text: format(v) };
  };

  /**
   * Build a ready item from a template.
   * seed: string; diff: 1..3; for grouped templates pass ctxSeed and q (sub-question index).
   */
  BP.makeItem = (tplId, seed, diff, ctxSeed, q) => {
    const tpl = BP.templates[tplId];
    if (!tpl) throw new Error('no template ' + tplId);
    if (!tpl.diffs.includes(diff)) diff = tpl.diffs[Math.min(tpl.diffs.length - 1, Math.max(0, diff - 1))] || tpl.diffs[0];
    let ctx = null;
    if (tpl.context) ctx = tpl.context(rng(ctxSeed || seed), diff);
    let raw, lastErr;
    for (let attempt = 0; attempt < 30; attempt++) {
      const r = rng(seed + (attempt ? '~' + attempt : ''));
      try { raw = tpl.make(r, diff, ctx, q || 0); if (raw) break; } catch (e) { lastErr = e; raw = null; }
    }
    if (!raw) throw lastErr || new Error('template failed ' + tplId);
    const r2 = rng(seed + '/order');
    // raw.choices: first one is the correct answer (tag 'correct'), the rest distractors
    const choices = raw.choices.map((c, i) => Object.assign({}, c, { tag: (tpl.fixedOrder ? c.correct : i === 0) ? 'correct' : c.tag }));
    const order = raw.keepOrder || tpl.fixedOrder ? choices.map((_, i) => i) : r2.shuffle(choices.map((_, i) => i));
    const opts = order.map((i) => choices[i]);
    return {
      id: tplId + '|' + seed + (ctxSeed ? '|' + ctxSeed + '|' + (q || 0) : ''),
      tpl: tplId, seed, ctxSeed: ctxSeed || null, q: q || 0,
      section: tpl.section, topic: tpl.topic, type: tpl.type, diff,
      stem: raw.stem, fig: raw.fig || (ctx && ctx.fig) || null, passage: raw.passage || (ctx && ctx.passage) || null,
      options: opts.map((c) => c.text), values: opts.map((c) => c.v), tags: opts.map((c) => c.tag),
      why: opts.map((c) => c.why || null),
      key: opts.findIndex((c) => c.tag === 'correct'),
      sol: raw.sol, hint: raw.hint || null, params: raw.params,
      groupTitle: raw.groupTitle || (ctx && ctx.groupTitle) || null,
    };
  };

  /** Penalty for a wrong answer: official rule −0.2 for five options, −0.33 for three-option critical thinking items. */
  BP.penalty = (nOptions) => (nOptions === 3 ? 1 / 3 : 0.2);

  BP.LETTERS = 'ABCDE';
})(typeof window !== 'undefined' ? (window.BP = window.BP || {}) : (globalThis.BP = globalThis.BP || {}));

/* Solution helper: S(shortT, [stepT...], [detailT...]) -> {short, steps, detail}.
   Each T is {en, ru}. The "very detailed" level = detail paragraphs + automatic
   explanation of every wrong option built from its mistake tag (see BP.explainOptions). */
(function (BP) {
  BP.S = (short, steps, detail) => ({ short, steps: steps || [], detail: detail || [] });
  BP.explainOptions = (item, lang) => item.options.map((text, i) => {
    const L = BP.LETTERS[i];
    if (i === item.key) return { L, text, ok: true, line: lang === 'ru' ? 'верный ответ' : 'correct answer' };
    const custom = item.why && item.why[i];
    const m = BP.MISTAKES[item.tags[i]] || BP.MISTAKES.slip;
    const line = custom ? custom[lang] : (lang === 'ru' ? 'так получается, если вы ' : 'you get this if you ') + m[lang];
    return { L, text, ok: false, tag: item.tags[i], line };
  });
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
