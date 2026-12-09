/* Reading comprehension: grouped templates (one passage, six questions).
   Passages are built from structured fact models (see js/gen/reading_*.js: frames) by a World builder:
   rows (entity, predicate, value), numeric rows, cause links, terms, topics, text-type flags, tone cues.
   Questions are generated from the facts; check() re-derives the answer by EVALUATING every option's
   proposition against the fact list (evalProp) and classifies every distractor by the same evaluation. */
(function (BP) {
  'use strict';
  const { T, S, fmt } = BP;
  const R = (BP.reading = BP.reading || {});
  R.frames = R.frames || [];
  R.domains = ['business', 'science', 'urban', 'economy', 'history', 'tech', 'environment'];
  const K = 6;

  // ---------------------------------------------------------------- helpers
  const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const fill = (t, m) => t.replace(/\{(\w+)\}/g, (a, k) => (k in m ? m[k] : a));
  const poss = (n) => n + '’s';
  const fx = (w, tpl, sid, m) => { const pl = !!w.pl[sid]; return fill(tpl, Object.assign({ s: w.ents[sid], be: pl ? 'are' : 'is', s3: pl ? '' : 's', has: pl ? 'have' : 'has', do: pl ? 'do' : 'does' }, m || {})); };
  const NDW = 'It is not dealt with in the passage';
  const NDW_RU = 'В тексте об этом не говорится';
  const tagName = (c, n) => 'rc_' + c + (n > 1 ? '_' + n : '');

  const MK = {
    entity: ['picked a detail that the passage gives about a different entity or case', 'выбрали деталь, которую текст относит к другому объекту или случаю'],
    other: ['picked a fact that is in the passage but answers a different question', 'выбрали факт, который есть в тексте, но отвечает на другой вопрос'],
    outside: ['picked something plausible or true in real life that the passage never says', 'выбрали то, что правдоподобно или верно в жизни, но в тексте не сказано'],
    overgen: ['accepted a version made absolute (“always”) where the passage only says “usually” or “often”', 'приняли утверждение в абсолютной форме («всегда»), хотя в тексте только «обычно» или «часто»'],
    reversed: ['swapped cause and effect', 'перепутали причину и следствие'],
    opposite: ['read the direction of the change the wrong way round', 'прочли направление изменения наоборот'],
    number: ['used a figure from the passage that belongs to a different quantity or date', 'взяли число из текста, которое относится к другой величине или дате'],
    sum: ['added the two figures instead of finding the difference', 'сложили два числа вместо того, чтобы найти разность'],
    avg: ['averaged the two figures instead of finding the difference', 'усреднили два числа вместо того, чтобы найти разность'],
    base: ['gave the difference of the figures as if it were the percentage', 'выдали разность чисел за процент'],
    wrongbase: ['divided the change by the new value instead of the old one', 'разделили изменение на новое значение вместо старого'],
    complement: ['gave what remains (100% minus the change) instead of the change itself', 'назвали остаток (100% минус изменение) вместо самого изменения'],
    ndw: ['chose “not dealt with” although the passage does answer the question', 'выбрали «в тексте не говорится», хотя текст на вопрос отвечает'],
    literal: ['took the phrase literally instead of the way the author uses it', 'поняли выражение буквально, а не так, как его использует автор'],
    narrow: ['chose a statement that covers only part of the passage', 'выбрали формулировку, охватывающую лишь часть текста'],
    broad: ['chose a statement far wider than the subject the passage treats', 'выбрали формулировку намного шире, чем тема текста'],
    stance: ['gave the passage a claim that is the opposite of what it argues', 'приписали тексту утверждение, противоположное его мысли'],
    other_pair: ['gave the feature that separates the subject from a different entity', 'назвали признак, который отличает предмет от другого объекта'],
    uncompared: ['chose a feature the passage mentions but does not compare', 'выбрали признак, который в тексте упомянут, но не сопоставляется'],
    shared: ['chose a feature that both entities have in common', 'выбрали признак, общий для обоих объектов'],
    stated: ['chose something the passage does state, although the question asks for what it does not', 'выбрали то, что в тексте как раз сказано, а вопрос — про то, чего в тексте нет'],
    type_expository: ['took a passage that sets out facts for a text of the “expository” kind', 'приняли текст за «экспозиционный» (описательный), хотя автор делает другое'],
    type_prescriptive: ['took the passage for a piece that tells readers what to do', 'приняли текст за предписывающий — автор не даёт указаний читателю'],
    type_argumentative: ['took the passage for a piece that defends a thesis against objections', 'приняли текст за аргументативный — автор не спорит с оппонентами'],
    type_narrative: ['took the passage for a story told in time order', 'приняли текст за повествование, хотя события не рассказаны по порядку'],
    type_scientific: ['took the passage for a report of a study with method and results', 'приняли текст за научный отчёт, хотя в нём нет метода и результатов'],
    type_promotional: ['took the passage for advertising, although the author is not selling anything', 'приняли текст за рекламу, хотя автор ничего не продаёт'],
    tone_cautious: ['read the tone as cautious although the author is not holding back', 'сочли тон осторожным, хотя автор не осторожничает'],
    tone_enthusiastic: ['read the tone as enthusiastic although the author is not praising', 'сочли тон восторженным, хотя автор не хвалит'],
    tone_critical: ['read the tone as critical although the author does not attack the subject', 'сочли тон критическим, хотя автор не нападает на предмет'],
    tone_neutral: ['read the tone as neutral although the author takes a side', 'сочли тон нейтральным, хотя автор занимает позицию'],
    tone_alarmist: ['read the tone as alarmist although nothing in the text raises an alarm', 'сочли тон паническим, хотя в тексте нет тревоги'],
    tone_dismissive: ['read the tone as dismissive although the author takes the subject seriously', 'сочли тон пренебрежительным, хотя автор относится к предмету серьёзно'],
  };
  Object.keys(MK).forEach((k) => [1, 2, 3, 4].forEach((n) => BP.mistake(tagName(k, n), MK[k][0], MK[k][1])));

  const WHY = {
    entity: (o) => T('This is what the passage says about ' + o.n2 + ': “' + o.p + '” It is not said about ' + o.n1 + '.', 'Так в тексте сказано про ' + o.n2 + ': «' + o.p + '» Про ' + o.n1 + ' этого не сказано.'),
    other: (o) => T('The passage does mention this, but as the answer to a different question: “' + o.p + '”', 'Это в тексте есть, но как ответ на другой вопрос: «' + o.p + '»'),
    outside: () => T('Nothing in the passage says this. It may be true in real life or sound plausible, but the test only rewards what the text supports.', 'В тексте об этом ничего нет. В жизни это может быть правдой или звучать правдоподобно, но тест засчитывает только то, что подтверждено текстом.'),
    ndw: (o) => T('The passage does deal with this point: “' + o.p + '”', 'Текст как раз отвечает на этот вопрос: «' + o.p + '»'),
    stated: (o) => T('The passage does say this: “' + o.p + '” The question, however, asks for the one point it does not make.', 'Это в тексте сказано: «' + o.p + '» А вопрос просит найти то, чего в тексте нет.'),
    overgen: (o) => T('The passage hedges (“' + o.q + '”): “' + o.p + '” “Always” goes further than the text.', 'В тексте стоит оговорка («' + o.q + '»): «' + o.p + '» Слово «always» («всегда») сильнее, чем говорит текст.'),
    reversed: (o) => T('Cause and effect are swapped. The passage says: “' + o.p + '”', 'Причина и следствие перепутаны. В тексте: «' + o.p + '»'),
    opposite: (o) => T('The figures go the other way: ' + o.f + '.', 'Числа говорят об обратном: ' + o.f + '.'),
    number: (o) => T('This figure is in the passage but belongs to something else: “' + o.p + '”', 'Это число в тексте есть, но относится к другому: «' + o.p + '»'),
    literal: (o) => T('These are the everyday words, but the author uses them differently here: “' + o.p + '”', 'Так звучат слова в обычном значении, но автор использует их иначе: «' + o.p + '»'),
  };

  // ---------------------------------------------------------------- world builder
  class World {
    constructor() {
      this.ents = {}; this.vals = {}; this.preds = {}; this.evs = {};
      this.rows = []; this.links = []; this.terms = [];
      this.sents = []; this.paras = [[]]; this.cur = -1;
      this.topics = {}; this.flags = {}; this.flagSents = {}; this.cues = []; this.cueSents = {};
      this.outside = {}; this.absent = []; this.outEv = []; this.dimOut = {};
      this.domain = ''; this.frame = ''; this.pl = {};
    }
    E(o, pl) { Object.assign(this.ents, o); (pl || []).forEach((i) => { this.pl[i] = 1; }); return this; }
    tops(t1, t2, m1, m2, x1) { return this.topic('t1', 'main', t1).topic('t2', 'main', t2).topic('m1', 'minor', m1).topic('m2', 'minor', m2).topic('x1', 'wrong', x1); }
    tail(r, t) {
      const k = r.weighted([['exp', 3], ['cau', 2], ['pre', 2], ['arg', 2]].filter((x) => t[x[0]]));
      if (k === 'exp') this.say(t.exp);
      else if (k === 'cau') this.say(t.cau).cue('cautious');
      else if (k === 'pre') this.say(t.pre).flag('rec').cue(t.preCue || 'cautious');
      else { this.say(t.arg[0]).flag('counter'); this.say(t.arg[1]).flag('thesis').cue(t.argCue || 'critical'); }
      return k;
    }
    V(o) { Object.assign(this.vals, o); return this; }
    EV(o) { Object.assign(this.evs, o); return this; }
    pred(id, o) { this.preds[id] = Object.assign({ grp: id }, o); return this; }
    say(text) { this.sents.push(text); this.cur = this.sents.length - 1; this.paras[this.paras.length - 1].push(this.cur); return this; }
    para() { if (this.paras[this.paras.length - 1].length) this.paras.push([]); return this; }
    row(s, p, v, q) { const x = { s, p, v, sent: this.cur }; if (q) x.q = q; this.rows.push(x); return this; }
    num(s, p, v, t) { this.rows.push({ s, p, v, t: t || '', sent: this.cur }); return this; }
    link(c, e) { this.links.push({ c, e, sent: this.cur }); return this; }
    term(o) { this.terms.push(Object.assign({ other: [], outs: [], sent: this.cur }, o)); return this; }
    topic(id, role, ph) { this.topics[id] = { role, ph }; return this; }
    flag(name) { this.flags[name] = (this.flags[name] || 0) + 1; (this.flagSents[name] = this.flagSents[name] || []).push(this.cur); return this; }
    cue(name) { this.cues.push(name); (this.cueSents[name] = this.cueSents[name] || []).push(this.cur); return this; }
    out(p, vids) { this.outside[p] = vids; return this; }
    abs(p, s, vids) { this.absent.push({ p, s, vids }); return this; }
    passageHtml() { return this.paras.filter((p) => p.length).map((p) => '<p>' + p.map((i) => esc(this.sents[i])).join(' ') + '</p>').join(''); }
    words() { return this.sents.join(' ').split(/\s+/).length; }
  }
  R.World = World;

  // generic wide / off-topic phrases per domain, used by main-idea questions
  const GEN = {
    business: { broad: ['how online shopping is reshaping consumer habits', 'why competition between companies has become tougher'], off: ['how a company chooses its advertising budget', 'why some shops pay higher rents than others', 'how staff are trained and promoted'] },
    science: { broad: ['how modern research is changing our view of nature', 'why scientific discoveries so often provoke controversy'], off: ['how researchers are trained at universities', 'why laboratory equipment has become more expensive', 'how scientific journals choose articles'] },
    urban: { broad: ['how cities are adapting to a changing climate', 'why urban life has become more expensive'], off: ['how city councils are elected', 'why some districts have more parks than others', 'how architects design public buildings'] },
    economy: { broad: ['how modern economies respond to global shocks', 'why governments struggle to control prices'], off: ['how stock exchanges set their opening hours', 'why some banknotes carry portraits', 'how economists are trained'] },
    history: { broad: ['how trade shaped the growth of early cities', 'why institutions rise and fall over the centuries'], off: ['how medieval buildings were constructed', 'why some languages replaced others', 'how historians date old documents'] },
    tech: { broad: ['how digital technology is changing working life', 'why new technologies divide public opinion'], off: ['how computer chips are manufactured', 'why software firms relocate their offices', 'how programmers learn new languages'] },
    environment: { broad: ['how human activity is changing the global climate', 'why environmental policy is so hard to agree on'], off: ['how environmental charities raise money', 'why some animal species are more popular than others', 'how weather forecasts are produced'] },
  };

  // ---------------------------------------------------------------- numbers, rendering
  function fnum(pd, v) {
    const u = pd.unit || ['', ''];
    const unit = Math.abs(v) === 1 && u[2] !== undefined ? u[2] : u[1];
    return u[0] + fmt.num(v, 2) + unit;
  }
  const vtext = (w, p, v) => (typeof v === 'number' ? fnum(w.preds[p], v) : w.vals[v]);
  const nsubOf = (w, s, p) => fill(w.preds[p].nsub, { s: w.ents[s] });
  const relWord = (w, p, rel) => { const rs = w.preds[p].rels || ['higher', 'lower']; return rel === 'gt' ? rs[0] : rs[1]; };
  const TYPE_TXT = { expository: 'An expository piece', prescriptive: 'A prescriptive piece', argumentative: 'An argumentative piece', narrative: 'A narrative piece', scientific: 'A scientific report', promotional: 'A promotional piece' };
  const TONE_TXT = { cautious: 'Cautiously optimistic', enthusiastic: 'Openly enthusiastic', critical: 'Sharply critical', neutral: 'Detached and neutral', alarmist: 'Openly alarmist', dismissive: 'Politely dismissive' };

  function render(w, pr) {
    switch (pr.k) {
      case 'ndw': return NDW;
      case 'attr': {
        const vt = vtext(w, pr.p, pr.v);
        if (pr.as !== 'stmt') return cap(vt);
        return cap(fx(w, w.preds[pr.p].st, pr.s, { q: pr.q ? pr.q + ' ' : '', v: vt }));
      }
      case 'num': {
        const vt = fnum(w.preds[pr.p], pr.v);
        if (pr.as !== 'stmt') return vt;
        return cap(nsubOf(w, pr.s, pr.p) + ' was ' + vt + (pr.t ? ' ' + pr.t : ''));
      }
      case 'cmpt': return cap(nsubOf(w, pr.s, pr.p) + ' was ' + relWord(w, pr.p, pr.rel) + ' ' + pr.t2 + ' than ' + pr.t1);
      case 'cmpe': return cap((pr.t ? cap(pr.t) + ', ' : '') + nsubOf(w, pr.a, pr.p) + ' was ' + relWord(w, pr.p, pr.rel) + ' than ' + poss(w.ents[pr.b]));
      case 'cause': return pr.as === 'stmt' ? cap(w.evs[pr.e] + ' because ' + w.evs[pr.c]) : cap(w.evs[pr.side === 'c' ? pr.c : pr.e]);
      case 'term': return cap(w.vals[pr.ref]);
      case 'main': return cap(pr.ids.map((i) => w.topics[i].ph).join(' and '));
      case 'type': return TYPE_TXT[pr.t];
      case 'tone': return TONE_TXT[pr.t];
      case 'diff': return cap(w.preds[pr.d] ? w.preds[pr.d].dim : w.dimOut[pr.d]);
      case 'chg': return fnum(w.preds[pr.p], pr.val);
      case 'pct': return fmt.num(pr.val, 1) + '%';
      default: throw new Error('render ' + pr.k);
    }
  }

  function key(pr) {
    return [pr.k, pr.s, pr.p, pr.v, pr.t, pr.q, pr.c, pr.e, pr.id, pr.ref, pr.a, pr.b, pr.d, pr.t1, pr.t2, pr.rel, pr.val, pr.ids ? pr.ids.join('+') : '', pr.tt, pr.side].filter((x) => x !== undefined).join('|');
  }

  // ---------------------------------------------------------------- derivations used by the checker
  function deriveType(w) {
    const f = w.flags;
    if (f.results && f.method) return 'scientific';
    if (f.thesis && f.counter) return 'argumentative';
    if ((f.chron || 0) >= 3) return 'narrative';
    if (f.rec) return 'prescriptive';
    return 'expository';
  }
  function deriveTone(w) {
    if (!w.cues.length) return 'neutral';
    const c = {};
    w.cues.forEach((x) => { c[x] = (c[x] || 0) + 1; });
    return Object.keys(c).sort((a, b) => c[b] - c[a])[0];
  }
  function reach(links, a, b, seen) {
    seen = seen || {};
    if (seen[a]) return false;
    seen[a] = 1;
    for (const l of links) if (l.c === a && (l.e === b || reach(links, l.e, b, seen))) return true;
    return false;
  }
  const unitOf = (w, p) => { const u = w.preds[p].unit || ['', '']; return JSON.stringify([u[0], u[1]]); };
  const numRow = (w, s, p, t) => w.rows.find((x) => x.t !== undefined && x.s === s && x.p === p && x.t === t);

  /** Evaluate one option proposition against the fact list. Returns {ok} or {ok:false, cls}. */
  function evalProp(w, pr) {
    const rows = w.rows;
    const bad = (m) => { throw new Error('invalid option (' + pr.k + '): ' + m); };
    switch (pr.k) {
      case 'ndw': return { ok: false, cls: 'ndw' };
      case 'attr': {
        const own = rows.find((x) => x.t === undefined && x.s === pr.s && x.p === pr.p && x.v === pr.v);
        if (own) {
          if (pr.q === 'always' && own.q !== 'always') { if (!own.q) bad('overgeneralisation of an unhedged statement'); return { ok: false, cls: 'overgen' }; }
          if (pr.as === 'stmt' && (pr.q || '') !== (own.q || '')) bad('quantifier mismatch');
          return { ok: true };
        }
        if (rows.some((x) => x.t === undefined && x.s !== pr.s && x.p === pr.p && x.v === pr.v)) {
          if (w.preds[pr.p].set && !w.preds[pr.p].excl) bad('non-exclusive set');
          return { ok: false, cls: 'entity' };
        }
        if (rows.some((x) => x.t === undefined && x.p !== pr.p && x.v === pr.v)) return { ok: false, cls: 'other' };
        if (typeof pr.v === 'number') bad('number');
        return { ok: false, cls: 'outside' };
      }
      case 'num': {
        const row = numRow(w, pr.s, pr.p, pr.t);
        if (!row) bad('no numeric row');
        if (Math.abs(row.v - pr.v) < 1e-9) return { ok: true };
        if (rows.some((x) => x.t !== undefined && unitOf(w, x.p) === unitOf(w, pr.p) && Math.abs(x.v - pr.v) < 1e-9)) return { ok: false, cls: 'number' };
        return bad('figure not in the passage');
      }
      case 'cause': {
        if (w.links.some((l) => l.c === pr.c && l.e === pr.e)) return { ok: true };
        if (reach(w.links, pr.c, pr.e)) bad('indirect cause');
        if (reach(w.links, pr.e, pr.c)) return { ok: false, cls: 'reversed' };
        if (w.outEv.includes(pr.c) || w.outEv.includes(pr.e)) return { ok: false, cls: 'outside' };
        return { ok: false, cls: 'entity' };
      }
      case 'cmpt': {
        const a = numRow(w, pr.s, pr.p, pr.t1), b = numRow(w, pr.s, pr.p, pr.t2);
        if (!a || !b || a.v === b.v) bad('series');
        return (b.v > a.v) === (pr.rel === 'gt') ? { ok: true } : { ok: false, cls: 'opposite' };
      }
      case 'cmpe': {
        const a = numRow(w, pr.a, pr.p, pr.t), b = numRow(w, pr.b, pr.p, pr.t);
        if (!a || !b || a.v === b.v) bad('pair');
        return (a.v > b.v) === (pr.rel === 'gt') ? { ok: true } : { ok: false, cls: 'opposite' };
      }
      case 'term': {
        const t = w.terms.find((x) => x.id === pr.id);
        if (pr.ref === t.mean) return { ok: true };
        if (pr.ref === t.lit) return { ok: false, cls: 'literal' };
        if (pr.ref === t.broad) return { ok: false, cls: 'broad' };
        if (pr.ref === t.narrow) return { ok: false, cls: 'narrow' };
        if (t.other.includes(pr.ref)) return { ok: false, cls: 'other' };
        if (t.outs.includes(pr.ref)) return { ok: false, cls: 'outside' };
        return bad('term referent');
      }
      case 'main': {
        const roles = pr.ids.map((i) => w.topics[i].role);
        const mains = Object.keys(w.topics).filter((i) => w.topics[i].role === 'main');
        if (roles.includes('wrong')) return { ok: false, cls: 'stance' };
        if (roles.includes('off')) return { ok: false, cls: 'outside' };
        if (roles.includes('broad')) return { ok: false, cls: 'broad' };
        if (mains.every((i) => pr.ids.includes(i)) && roles.every((x) => x === 'main')) return { ok: true };
        return { ok: false, cls: 'narrow' };
      }
      case 'type': return pr.t === deriveType(w) ? { ok: true } : { ok: false, cls: 'type_' + pr.t };
      case 'tone': return pr.t === deriveTone(w) ? { ok: true } : { ok: false, cls: 'tone_' + pr.t };
      case 'diff': {
        const ra = rows.find((x) => x.s === pr.a && x.p === pr.d), rb = rows.find((x) => x.s === pr.b && x.p === pr.d);
        if (ra && rb) return ra.v !== rb.v ? { ok: true } : { ok: false, cls: 'shared' };
        if (!w.preds[pr.d]) return { ok: false, cls: 'outside' };
        if (!ra) bad('subject has no row on this dimension');
        if (rows.some((x) => x.p === pr.d && x.s !== pr.a && x.s !== pr.b && x.v !== ra.v)) return { ok: false, cls: 'other_pair' };
        return { ok: false, cls: 'uncompared' };
      }
      case 'chg': case 'pct': {
        const a = numRow(w, pr.s, pr.p, pr.t1), b = numRow(w, pr.s, pr.p, pr.t2);
        const d = Math.abs(b.v - a.v);
        const eq = (x, y) => Math.abs(x - y) < 1e-9;
        if (pr.k === 'chg') {
          if (eq(pr.val, d)) return { ok: true };
          if (eq(pr.val, a.v) || eq(pr.val, b.v)) return { ok: false, cls: 'number' };
          if (eq(pr.val, a.v + b.v)) return { ok: false, cls: 'sum' };
          if (eq(pr.val, (a.v + b.v) / 2)) return { ok: false, cls: 'avg' };
          return bad('derived figure');
        }
        const good = (100 * d) / a.v;
        if (eq(pr.val, good)) return { ok: true };
        if (eq(pr.val, (100 * d) / b.v)) return { ok: false, cls: 'wrongbase' };
        if (eq(pr.val, 100 - good)) return { ok: false, cls: 'complement' };
        if (eq(pr.val, d)) return { ok: false, cls: 'base' };
        if (eq(pr.val, a.v) || eq(pr.val, b.v)) return { ok: false, cls: 'number' };
        return bad('derived percentage');
      }
      default: return bad('kind');
    }
  }

  // ---------------------------------------------------------------- option selection with length balance
  function balanced(r, corr, pools, n, fixedTexts) {
    const keys = Object.keys(pools).filter((k) => pools[k].length);
    let best = null, bestS = Infinity;
    for (let a = 0; a < 40; a++) {
      const order = r.shuffle(keys);
      const picks = [], used = new Set([corr.text, ...fixedTexts]);
      let guard = 0;
      while (picks.length < n && guard++ < 40) {
        let progressed = false;
        for (const k of order) {
          if (picks.length >= n) break;
          const cand = pools[k].filter((c) => !used.has(c.text));
          if (!cand.length) continue;
          const c = r.pick(cand);
          used.add(c.text); picks.push(Object.assign({ cls: k }, c)); progressed = true;
        }
        if (!progressed) break;
      }
      if (picks.length < n) continue;
      const lens = [corr.text, ...picks.map((p) => p.text), ...fixedTexts].map((t) => t.length);
      const L = corr.text.length, mx = Math.max(...lens), mn = Math.min(...lens);
      const uniq = (L === mx && lens.filter((x) => x === mx).length === 1) || (L === mn && lens.filter((x) => x === mn).length === 1);
      const dup = picks.length - new Set(picks.map((p) => p.cls)).size;
      const sc = (uniq ? 8 : 0) + dup * 3 + lens.reduce((q, x) => q + Math.abs(x - L), 0) / 20 + r.next();
      if (sc < bestS) { bestS = sc; best = picks; }
    }
    if (!best) throw new Error('not enough distractors');
    return best;
  }
  const P = (w, i) => w.sents[i];

  // ---------------------------------------------------------------- question kinds
  const KINDS = {};

  KINDS.detail = {
    specs(w) {
      const out = [];
      w.rows.forEach((x) => { const pd = w.preds[x.p]; if (x.t === undefined && pd.stem && !pd.set) out.push({ kind: 'detail', s: x.s, p: x.p }); });
      return out;
    },
    build(w, r, diff, sp) {
      const pd = w.preds[sp.p];
      const row = w.rows.find((x) => x.t === undefined && x.s === sp.s && x.p === sp.p);
      const mk = (v) => ({ k: 'attr', s: sp.s, p: sp.p, v, as: 'val' });
      const n1 = w.ents[sp.s];
      const pools = { entity: [], other: [], outside: [] };
      w.rows.forEach((x) => {
        if (x.t !== undefined || x.v === row.v) return;
        const xp = w.preds[x.p];
        if (x.p === sp.p && x.s !== sp.s) pools.entity.push({ prop: mk(x.v), text: cap(w.vals[x.v]), why: WHY.entity({ n1, n2: w.ents[x.s], p: P(w, x.sent) }) });
        else if (x.p !== sp.p && xp.grp === pd.grp && !xp.set) pools.other.push({ prop: mk(x.v), text: cap(w.vals[x.v]), why: WHY.other({ p: P(w, x.sent) }) });
      });
      (w.outside[sp.p] || []).forEach((v) => pools.outside.push({ prop: mk(v), text: cap(w.vals[v]), why: WHY.outside() }));
      const corr = { prop: mk(row.v), text: cap(w.vals[row.v]) };
      const useNdw = r.chance(0.5);
      const picks = balanced(r, corr, pools, useNdw ? 3 : 4, useNdw ? [NDW] : []);
      const ndw = { prop: { k: 'ndw' }, text: NDW, cls: 'ndw', why: WHY.ndw({ p: P(w, row.sent) }) };
      return { stem: fx(w, pd.stem, sp.s), mode: 'true', opts: [corr, ...picks, ...(useNdw ? [ndw] : [])], proof: [row.sent], kind: 'detail' };
    },
  };

  KINDS.absent = {
    specs(w) { return w.absent.map((a, i) => ({ kind: 'absent', i })); },
    build(w, r, diff, sp) {
      const a = w.absent[sp.i], pd = w.preds[a.p];
      const mk = (v) => ({ k: 'attr', s: a.s, p: a.p, v, as: 'val' });
      const pools = { outside: a.vids.map((v) => ({ prop: mk(v), text: cap(w.vals[v]), why: WHY.outside() })) };
      const corr = { prop: { k: 'ndw' }, text: NDW };
      const picks = balanced(r, { text: NDW }, pools, 4, []);
      return { stem: fx(w, pd.stem, a.s), mode: 'true', opts: [corr, ...picks], proof: [], kind: 'absent' };
    },
  };

  function seriesOf(w) {
    const m = {};
    w.rows.forEach((x) => { if (x.t !== undefined && x.t !== '') { const k = x.s + '|' + x.p; (m[k] = m[k] || []).push(x); } });
    return Object.keys(m).filter((k) => m[k].length >= 2).map((k) => ({ s: m[k][0].s, p: m[k][0].p, rows: m[k] }));
  }

  KINDS.statement = {
    specs() { return [{ kind: 'statement' }]; },
    build(w, r, diff) {
      const rows = w.rows;
      const Tc = [];
      rows.forEach((x) => {
        const pd = w.preds[x.p];
        if (x.t === undefined && pd.st && !pd.set) Tc.push({ kind: 'attr', prop: { k: 'attr', s: x.s, p: x.p, v: x.v, q: x.q, as: 'stmt' }, proof: [x.sent], wt: 1 });
        if (x.t !== undefined && pd.nsub) Tc.push({ kind: 'num', prop: { k: 'num', s: x.s, p: x.p, t: x.t, v: x.v, as: 'stmt' }, proof: [x.sent], wt: 0.8 });
      });
      w.links.forEach((l) => Tc.push({ kind: 'cause', prop: { k: 'cause', c: l.c, e: l.e, as: 'stmt' }, proof: [l.sent], wt: diff === 1 ? 1 : 1.5 }));
      seriesOf(w).forEach((se) => {
        const a = se.rows[0], b = se.rows[se.rows.length - 1];
        if (a.v !== b.v && w.preds[se.p].nsub) Tc.push({ kind: 'cmpt', prop: { k: 'cmpt', s: se.s, p: se.p, t1: a.t, t2: b.t, rel: b.v > a.v ? 'gt' : 'lt' }, proof: [a.sent, b.sent], wt: diff === 1 ? 0.3 : 2 });
      });
      rows.forEach((x) => rows.forEach((y) => {
        if (x.t !== undefined && x.t !== '' && y.t === x.t && y.p === x.p && y.s !== x.s && x.s < y.s && x.v !== y.v && w.preds[x.p].nsub) Tc.push({ kind: 'cmpe', prop: { k: 'cmpe', p: x.p, t: x.t, a: x.s, b: y.s, rel: x.v > y.v ? 'gt' : 'lt' }, proof: [x.sent, y.sent], wt: diff === 1 ? 0.3 : 2 });
      }));
      const t0 = r.weighted(Tc.map((c) => [c, c.wt]));
      const corr = { prop: t0.prop, text: render(w, t0.prop) };
      const pools = { entity: [], overgen: [], outside: [], reversed: [], opposite: [], number: [] };
      const add = (cls, prop, why) => { const text = render(w, prop); pools[cls].push({ prop, text, why }); };
      rows.forEach((x) => {
        const pd = w.preds[x.p];
        if (x.t === undefined && pd.st && !pd.set) {
          rows.forEach((y) => {
            if (y.t === undefined && y.p === x.p && y.s !== x.s && y.v !== x.v && !rows.some((z) => z.t === undefined && z.s === y.s && z.p === x.p && z.v === x.v)) add('entity', { k: 'attr', s: y.s, p: x.p, v: x.v, q: x.q, as: 'stmt' }, WHY.entity({ n1: w.ents[y.s], n2: w.ents[x.s], p: P(w, x.sent) }));
          });
          if (x.q) add('overgen', { k: 'attr', s: x.s, p: x.p, v: x.v, q: 'always', as: 'stmt' }, WHY.overgen({ q: x.q, p: P(w, x.sent) }));
          (w.outside[x.p] || []).forEach((v) => add('outside', { k: 'attr', s: x.s, p: x.p, v, as: 'stmt' }, WHY.outside()));
        }
        if (x.t !== undefined && w.preds[x.p].nsub) {
          rows.forEach((y) => { if (y !== x && y.t !== undefined && y.t !== '' && unitOf(w, y.p) === unitOf(w, x.p) && Math.abs(y.v - x.v) > 1e-9 && !(y.s === x.s && y.p === x.p && y.t === x.t)) add('number', { k: 'num', s: x.s, p: x.p, t: x.t, v: y.v, as: 'stmt' }, WHY.number({ p: P(w, y.sent) })); });
        }
      });
      w.links.forEach((l) => {
        add('reversed', { k: 'cause', c: l.e, e: l.c, as: 'stmt' }, WHY.reversed({ p: P(w, l.sent) }));
        w.links.forEach((m) => { if (m !== l && !reach(w.links, m.c, l.e) && !reach(w.links, l.e, m.c) && m.c !== l.e && m.c !== l.c) add('entity', { k: 'cause', c: m.c, e: l.e, as: 'stmt' }, WHY.entity({ n1: 'this event', n2: 'a different event', p: P(w, m.sent) })); });
      });
      seriesOf(w).forEach((se) => {
        const a = se.rows[0], b = se.rows[se.rows.length - 1];
        if (a.v !== b.v && w.preds[se.p].nsub) add('opposite', { k: 'cmpt', s: se.s, p: se.p, t1: a.t, t2: b.t, rel: b.v > a.v ? 'lt' : 'gt' }, WHY.opposite({ f: a.t + ': ' + fnum(w.preds[se.p], a.v) + '; ' + b.t + ': ' + fnum(w.preds[se.p], b.v) }));
      });
      Object.keys(pools).forEach((k) => { pools[k] = pools[k].filter((c) => key(c.prop) !== key(t0.prop)); });
      const picks = balanced(r, corr, pools, 4, []);
      return { stem: r.pick(['Which of the following statements can be inferred from the passage?', 'Which of the following statements is consistent with the passage?', 'According to the passage, which of the following is true?']), mode: 'true', opts: [corr, ...picks], proof: t0.proof, kind: 'statement' };
    },
  };

  KINDS.notstated = {
    specs(w) {
      const out = [], seen = {};
      w.rows.forEach((x) => {
        const pd = w.preds[x.p], kk = x.s + '|' + x.p;
        if (!pd.set || !pd.list || seen[kk]) return;
        seen[kk] = 1;
        const mem = w.rows.filter((z) => z.s === x.s && z.p === x.p);
        const outn = (w.outside[x.p] || []).length;
        const ent = pd.excl ? w.rows.filter((z) => z.p === x.p && z.s !== x.s).length : 0;
        if (mem.length >= 4 && outn >= 1) out.push({ kind: 'notstated', s: x.s, p: x.p, mode: 'not' });
        if (outn + ent >= 4) out.push({ kind: 'notstated', s: x.s, p: x.p, mode: 'mention' });
      });
      return out;
    },
    build(w, r, diff, sp) {
      const pd = w.preds[sp.p], n1 = w.ents[sp.s];
      const mk = (v) => ({ k: 'attr', s: sp.s, p: sp.p, v, as: 'val' });
      const mem = w.rows.filter((z) => z.s === sp.s && z.p === sp.p);
      const list = fx(w, pd.list, sp.s);
      if (sp.mode === 'not') {
        const ov = r.pick(w.outside[sp.p]);
        const corr = { prop: mk(ov), text: cap(w.vals[ov]) };
        const pools = { stated: mem.map((z) => ({ prop: mk(z.v), text: cap(w.vals[z.v]), why: WHY.stated({ p: P(w, z.sent) }) })) };
        const picks = balanced(r, corr, pools, 4, []);
        return { stem: 'Which of the following is NOT mentioned in the passage as ' + list + '?', mode: 'not', opts: [corr, ...picks], proof: mem.map((z) => z.sent).filter((x, i, a) => a.indexOf(x) === i), kind: 'notstated:not' };
      }
      const m0 = r.pick(mem);
      const corr = { prop: mk(m0.v), text: cap(w.vals[m0.v]) };
      const pools = { outside: (w.outside[sp.p] || []).map((v) => ({ prop: mk(v), text: cap(w.vals[v]), why: WHY.outside() })), entity: pd.excl ? w.rows.filter((z) => z.p === sp.p && z.s !== sp.s).map((z) => ({ prop: mk(z.v), text: cap(w.vals[z.v]), why: WHY.entity({ n1, n2: w.ents[z.s], p: P(w, z.sent) }) })) : [] };
      const picks = balanced(r, corr, pools, 4, []);
      return { stem: 'Which of the following is mentioned in the passage as ' + list + '?', mode: 'true', opts: [corr, ...picks], proof: [m0.sent], kind: 'notstated:mention' };
    },
  };

  KINDS.reference = {
    specs(w) { return w.terms.map((t) => ({ kind: 'reference', id: t.id })); },
    build(w, r, diff, sp) {
      const t = w.terms.find((x) => x.id === sp.id);
      const mk = (ref) => ({ k: 'term', id: t.id, ref });
      const tx = (v) => cap(w.vals[v]);
      const pools = { literal: [], narrow: [], broad: [], other: [], outside: [] };
      if (t.lit) pools.literal.push({ prop: mk(t.lit), text: tx(t.lit), why: WHY.literal({ p: P(w, t.sent) }) });
      if (t.narrow) pools.narrow.push({ prop: mk(t.narrow), text: tx(t.narrow) });
      if (t.broad) pools.broad.push({ prop: mk(t.broad), text: tx(t.broad) });
      t.other.forEach((v) => pools.other.push({ prop: mk(v), text: tx(v) }));
      t.outs.forEach((v) => pools.outside.push({ prop: mk(v), text: tx(v), why: WHY.outside() }));
      const corr = { prop: mk(t.mean), text: tx(t.mean) };
      const picks = balanced(r, corr, pools, 4, []);
      const q = t.quote;
      const stem = r.pick(['According to the passage, what does the author refer to when writing “' + q + '”?', 'In the passage, the expression “' + q + '” is used to mean:', 'What does the phrase “' + q + '” refer to in the passage?']);
      return { stem, mode: 'true', opts: [corr, ...picks], proof: [t.sent], kind: 'reference' };
    },
  };

  KINDS.main = {
    specs(w) { return Object.keys(w.topics).filter((i) => w.topics[i].role === 'main').length === 2 ? [{ kind: 'main' }] : []; },
    build(w, r, diff) {
      const by = (role) => Object.keys(w.topics).filter((i) => w.topics[i].role === role);
      const mains = by('main'), minor = by('minor'), broad = by('broad'), off = by('off'), wrong = by('wrong');
      const pairs = (a, b) => { const o = []; a.forEach((x) => b.forEach((y) => { if (x !== y) { o.push([x, y]); o.push([y, x]); } })); return o; };
      const pools = {
        narrow: pairs(mains, minor).map((ids) => ({ prop: { k: 'main', ids }, text: '' })),
        broad: pairs(broad, broad).slice(0, 2).map((ids) => ({ prop: { k: 'main', ids }, text: '' })),
        outside: pairs(off, off).map((ids) => ({ prop: { k: 'main', ids }, text: '' })).concat(pairs(off, minor).map((ids) => ({ prop: { k: 'main', ids }, text: '' }))),
        stance: pairs(wrong, [mains[1]].concat(minor)).map((ids) => ({ prop: { k: 'main', ids }, text: '' })),
      };
      Object.keys(pools).forEach((k) => pools[k].forEach((c) => { c.text = render(w, c.prop); }));
      const ids0 = r.chance(0.5) ? mains : mains.slice().reverse();
      const corr = { prop: { k: 'main', ids: ids0 }, text: render(w, { k: 'main', ids: ids0 }) };
      const picks = balanced(r, corr, pools, 4, []);
      return { stem: r.pick(['What is the passage mainly about?', 'The main point of the passage is to explain:', 'The passage is mainly concerned with:']), mode: 'true', opts: [corr, ...picks], proof: [0, w.sents.length - 1], kind: 'main' };
    },
  };

  KINDS.type = {
    specs() { return [{ kind: 'type' }]; },
    build(w, r) {
      const t = deriveType(w);
      const others = r.sample(Object.keys(TYPE_TXT).filter((x) => x !== t), 4);
      const mk = (x) => ({ prop: { k: 'type', t: x }, text: TYPE_TXT[x], cls: 'type_' + x });
      const proofKey = { prescriptive: 'rec', argumentative: 'thesis', narrative: 'chron', scientific: 'results' }[t];
      const proof = proofKey ? w.flagSents[proofKey].slice(0, 2) : [0];
      return { stem: r.pick(['According to the passage, it is correct to state that this passage is:', 'Which of the following best describes the passage?', 'The passage can best be characterised as:']), mode: 'true', opts: [mk(t), ...others.map(mk)], proof, kind: 'type', ftype: t };
    },
  };

  KINDS.stance = {
    specs(w) { return w.cues.length ? [{ kind: 'stance' }] : []; },
    build(w, r) {
      const t = deriveTone(w);
      const others = r.sample(Object.keys(TONE_TXT).filter((x) => x !== t), 4);
      const mk = (x) => ({ prop: { k: 'tone', t: x }, text: TONE_TXT[x], cls: 'tone_' + x });
      return { stem: r.pick(['What is the author’s attitude towards the subject of the passage?', 'Which of the following best describes the tone of the passage?', 'The author’s tone can best be described as:']), mode: 'true', opts: [mk(t), ...others.map(mk)], proof: (w.cueSents[t] || [0]).slice(0, 2), kind: 'stance', ftone: t };
    },
  };

  const diffDims = (w, a, b) => {
    const da = w.rows.filter((x) => x.s === a && x.t === undefined && w.preds[x.p].dim);
    return da.map((x) => ({ x, y: w.rows.find((z) => z.s === b && z.p === x.p) }));
  };
  KINDS.diff = {
    specs(w) {
      const out = [], ents = Object.keys(w.ents);
      ents.forEach((a) => ents.forEach((b) => {
        if (a === b) return;
        const d = diffDims(w, a, b);
        if (d.filter((q) => q.y && q.y.v !== q.x.v).length === 1) out.push({ kind: 'diff', a, b });
      }));
      return out;
    },
    build(w, r, diff, sp) {
      const mk = (d) => ({ k: 'diff', a: sp.a, b: sp.b, d });
      const dd = diffDims(w, sp.a, sp.b);
      const tD = dd.find((q) => q.y && q.y.v !== q.x.v);
      const pools = { other_pair: [], uncompared: [], shared: [], outside: [] };
      dd.forEach((q) => {
        const p = q.x.p, prop = mk(p), text = render(w, prop);
        if (q.y) { if (q.y.v === q.x.v) pools.shared.push({ prop, text, why: T('Both entities have this in common (“' + P(w, q.x.sent) + '”), so it cannot differentiate them.', 'Это у них общее («' + P(w, q.x.sent) + '»), значит оно не может их различать.') }); return; }
        const oth = w.rows.find((z) => z.p === p && z.s !== sp.a && z.s !== sp.b && z.v !== q.x.v);
        if (oth) pools.other_pair.push({ prop, text, why: T('The passage sets ' + w.ents[sp.a] + ' against ' + w.ents[oth.s] + ' on this point, not against ' + w.ents[sp.b] + ': “' + P(w, oth.sent) + '”', 'Текст противопоставляет ' + w.ents[sp.a] + ' и ' + w.ents[oth.s] + ' по этому признаку, а не ' + w.ents[sp.a] + ' и ' + w.ents[sp.b] + ': «' + P(w, oth.sent) + '»') });
        else pools.uncompared.push({ prop, text, why: T('The passage mentions this feature of ' + w.ents[sp.a] + ' (“' + P(w, q.x.sent) + '”) but never compares it with ' + w.ents[sp.b] + '.', 'Текст упоминает эту черту ' + w.ents[sp.a] + ' («' + P(w, q.x.sent) + '»), но не сравнивает её с ' + w.ents[sp.b] + '.') });
      });
      Object.keys(w.dimOut).forEach((d) => pools.outside.push({ prop: mk(d), text: render(w, mk(d)), why: WHY.outside() }));
      const corr = { prop: mk(tD.x.p), text: render(w, mk(tD.x.p)) };
      const picks = balanced(r, corr, pools, 4, []);
      const A = w.ents[sp.a], B = w.ents[sp.b];
      return { stem: r.pick(['According to the passage, what differentiates ' + A + ' from ' + B + '?', 'What distinguishes ' + A + ' from ' + B + ', according to the passage?', 'In which respect does ' + A + ' differ from ' + B + ', according to the passage?']), mode: 'true', opts: [corr, ...picks], proof: [tD.x.sent, tD.y.sent], kind: 'diff' };
    },
  };

  KINDS.number = {
    specs(w) {
      const out = [];
      seriesOf(w).forEach((se) => {
        const a = se.rows[0], b = se.rows[se.rows.length - 1];
        if (a.v === b.v) return;
        out.push({ kind: 'number', mode: 'chg', s: se.s, p: se.p, t1: a.t, t2: b.t });
        const d = Math.abs(b.v - a.v);
        if (Number.isInteger((100 * d) / a.v) && Number.isInteger((100 * d) / b.v)) out.push({ kind: 'number', mode: 'pct', s: se.s, p: se.p, t1: a.t, t2: b.t });
      });
      w.rows.forEach((x) => { if (x.t !== undefined && w.preds[x.p].nsub) out.push({ kind: 'number', mode: 'read', s: x.s, p: x.p, t: x.t }); });
      return out;
    },
    build(w, r, diff, sp) {
      const pd = w.preds[sp.p];
      if (sp.mode === 'read') {
        const row = numRow(w, sp.s, sp.p, sp.t);
        const mk = (v) => ({ k: 'num', s: sp.s, p: sp.p, t: sp.t, v, as: 'val' });
        const vals = [];
        w.rows.forEach((x) => { if (x.t !== undefined && unitOf(w, x.p) === unitOf(w, sp.p) && x.v !== row.v && !vals.some((q) => q.v === x.v)) vals.push(x); });
        const pools = { number: vals.map((x) => ({ prop: mk(x.v), text: fnum(pd, x.v), why: WHY.number({ p: P(w, x.sent) }) })) };
        const corr = { prop: mk(row.v), text: fnum(pd, row.v) };
        const picks = balanced(r, corr, pools, 4, []);
        return { stem: 'According to the passage, what was ' + nsubOf(w, sp.s, sp.p) + (sp.t ? ' ' + sp.t : '') + '?', mode: 'true', opts: [corr, ...picks], proof: [row.sent], kind: 'number:read' };
      }
      const a = numRow(w, sp.s, sp.p, sp.t1), b = numRow(w, sp.s, sp.p, sp.t2);
      const d = Math.abs(b.v - a.v);
      const rel = b.v > a.v ? 'gt' : 'lt';
      const rw = relWord(w, sp.p, rel);
      if (sp.mode === 'chg') {
        const mk = (val) => ({ k: 'chg', s: sp.s, p: sp.p, t1: sp.t1, t2: sp.t2, val });
        const c = (val, cls) => ({ prop: mk(val), text: fnum(pd, val), cls });
        const cands = [c(a.v, 'number'), c(b.v, 'number'), c(a.v + b.v, 'sum'), c((a.v + b.v) / 2, 'avg')];
        const corr = c(d);
        const seen = new Set([corr.text]);
        const picks = cands.filter((x) => !seen.has(x.text) && seen.add(x.text));
        if (picks.length < 4) throw new Error('number collision');
        picks.forEach((x) => { if (x.cls === 'number') x.why = WHY.number({ p: P(w, x.prop.val === a.v ? a.sent : b.sent) }); });
        return { stem: 'By how much was ' + nsubOf(w, sp.s, sp.p) + ' ' + rw + ' ' + sp.t2 + ' than ' + sp.t1 + '?', mode: 'true', opts: [corr, ...picks], proof: [a.sent, b.sent], kind: 'number:chg' };
      }
      const good = (100 * d) / a.v;
      const mk = (val) => ({ k: 'pct', s: sp.s, p: sp.p, t1: sp.t1, t2: sp.t2, val });
      const c = (val, cls) => ({ prop: mk(val), text: fmt.num(val, 1) + '%', cls });
      const cands = [c((100 * d) / b.v, 'wrongbase'), c(100 - good, 'complement'), c(d, 'base'), c(r.chance(0.5) ? a.v : b.v, 'number')];
      const corr = c(good);
      const seen = new Set([corr.text]);
      const picks = cands.filter((x) => x.prop.val > 0 && !seen.has(x.text) && seen.add(x.text));
      if (picks.length < 4) throw new Error('pct collision');
      return { stem: 'By what percentage was ' + nsubOf(w, sp.s, sp.p) + ' ' + rw + ' ' + sp.t2 + ' than ' + sp.t1 + '?', mode: 'true', opts: [corr, ...picks], proof: [a.sent, b.sent], kind: 'number:pct' };
    },
  };

  KINDS.cause = {
    specs(w) {
      const out = [];
      w.links.forEach((l) => {
        out.push({ kind: 'cause', c: l.c, e: l.e, dir: 'cause' });
        out.push({ kind: 'cause', c: l.c, e: l.e, dir: 'effect' });
      });
      return out;
    },
    build(w, r, diff, sp) {
      const dirC = sp.dir === 'cause';
      const fixed = dirC ? sp.e : sp.c;
      const mk = (cand) => (dirC ? { k: 'cause', c: cand, e: sp.e, as: 'val', side: 'c' } : { k: 'cause', c: sp.c, e: cand, as: 'val', side: 'e' });
      const link = w.links.find((l) => l.c === sp.c && l.e === sp.e);
      const pools = { reversed: [], entity: [], outside: [] };
      const evIds = Object.keys(w.evs);
      evIds.forEach((x) => {
        if (x === sp.c || x === sp.e) return;
        const direct = dirC ? w.links.some((l) => l.c === x && l.e === sp.e) : w.links.some((l) => l.c === sp.c && l.e === x);
        if (direct) return;
        const connected = dirC ? (reach(w.links, x, sp.e) || reach(w.links, sp.e, x)) : (reach(w.links, sp.c, x) || reach(w.links, x, sp.c));
        const rev = dirC ? reach(w.links, sp.e, x) : reach(w.links, x, sp.c);
        const outsideEv = w.outEv.includes(x);
        const prop = mk(x), text = cap(w.evs[x]);
        if (outsideEv) pools.outside.push({ prop, text, why: WHY.outside() });
        else if (rev) pools.reversed.push({ prop, text, why: WHY.reversed({ p: P(w, link.sent) }) });
        else if (!connected) pools.entity.push({ prop, text, why: WHY.entity({ n1: 'this event', n2: 'a different event', p: P(w, (w.links.find((l) => l.c === x || l.e === x) || link).sent) }) });
      });
      const corr = { prop: mk(dirC ? sp.c : sp.e), text: cap(w.evs[dirC ? sp.c : sp.e]) };
      const picks = balanced(r, corr, pools, 4, []);
      const stem = dirC
        ? r.pick(['According to the passage, what was the reason that ' + w.evs[fixed] + '?', 'According to the passage, what brought about the fact that ' + w.evs[fixed] + '?', 'The passage presents which of the following as the cause of the fact that ' + w.evs[fixed] + '?'])
        : r.pick(['According to the passage, what was a direct result of the fact that ' + w.evs[fixed] + '?', 'According to the passage, what followed directly from the fact that ' + w.evs[fixed] + '?', 'According to the passage, what did the fact that ' + w.evs[fixed] + ' lead to?']);
      return { stem, mode: 'true', opts: [corr, ...picks], proof: [link.sent], kind: 'cause' };
    },
  };

  // ---------------------------------------------------------------- solution texts
  const HINT = {
    detail: ['Find the sentence that deals with exactly this entity and this point; answer from the text, not from general knowledge.', 'Найдите предложение именно про этот объект и этот вопрос; отвечайте по тексту, а не по общим знаниям.'],
    absent: ['Look for a sentence that deals with this exact point. If there is none, the answer is the “not dealt with” option, however sensible the other options sound.', 'Поищите предложение именно об этом. Если его нет, ответ — «в тексте об этом не говорится», как бы разумно ни звучали остальные варианты.'],
    statement: ['Check every option against one sentence of the passage. Be suspicious of “always”, of swapped names and of cause and effect the wrong way round.', 'Проверьте каждый вариант по конкретному предложению текста. Остерегайтесь «always», подменённых имён и перепутанных причины и следствия.'],
    'notstated:not': ['Four options are in the passage and one is not. Tick off the four you can place in a sentence.', 'Четыре варианта есть в тексте, один нет. Отметьте те четыре, которые находите в предложениях.'],
    'notstated:mention': ['Only one option can be placed in a sentence of the passage. Search the text for each in turn.', 'Лишь один вариант можно найти в предложении текста. Проверяйте варианты по очереди.'],
    reference: ['Go back to the sentence with the phrase and ask what the author is pointing at, not what the words mean on their own.', 'Вернитесь к предложению с этим выражением и спросите, на что указывает автор, а не что слова значат сами по себе.'],
    main: ['The main idea has to cover the whole passage: not one paragraph only and not a wider subject than the author treats.', 'Главная мысль должна охватывать весь текст: не один абзац и не тему шире той, что разбирает автор.'],
    type: ['Ask what the author is doing: explaining facts, telling readers what to do, defending a view against critics, telling a story in time order, or reporting a study.', 'Спросите, что делает автор: объясняет факты, говорит читателю, что делать, отстаивает мнение против критиков, рассказывает историю по порядку или сообщает об исследовании.'],
    stance: ['Look for evaluative words and hedges (“too early to say”, “impressive”, “flawed”). They show the attitude.', 'Ищите оценочные слова и оговорки («too early to say», «impressive», «flawed»): они показывают отношение автора.'],
    diff: ['Find both entities in the passage and see on which point the text sets them against each other.', 'Найдите в тексте оба объекта и посмотрите, по какому признаку текст их противопоставляет.'],
    'number:read': ['Find the figure, then check what it measures and when. Other figures in the text are traps.', 'Найдите число и проверьте, что оно измеряет и когда. Остальные числа в тексте — ловушки.'],
    'number:chg': ['Find both figures and check what each measures and when; then subtract.', 'Найдите оба числа, проверьте, что каждое измеряет и когда, затем вычтите.'],
    'number:pct': ['Percentage change = change ÷ starting value × 100. Find which value is the start.', 'Процентное изменение = изменение ÷ исходное значение × 100. Определите, какое значение исходное.'],
    cause: ['Find the sentence that links the two events and check which one is the cause and which the consequence.', 'Найдите предложение, связывающее два события, и проверьте, какое из них причина, а какое следствие.'],
  };
  const LESSON = {
    detail: [
      ['A detail question is answered by one sentence, sometimes two. The wrong options are built from the same passage: the right detail attached to a different entity, another detail about the same entity, something plausible that the text never says, or the official option “It is not dealt with in the passage” when the text does answer.', 'На вопрос о детали отвечает одно предложение, иногда два. Неверные варианты собраны из того же текста: верная деталь, но про другой объект; другая деталь про тот же объект; правдоподобное, но не сказанное; или официальный вариант «It is not dealt with in the passage», когда ответ в тексте как раз есть.'],
      ['Choose “not dealt with” only after you have searched for the entity and the point and found nothing. If you can quote a sentence, the point is dealt with.', 'Вариант «not dealt with» выбирайте, только если вы искали и объект, и сам пункт и ничего не нашли. Если можете процитировать предложение, значит, текст об этом говорит.'],
    ],
    absent: [
      ['Every content option here sounds sensible, and that is the trap: the test asks what the passage says, not what is reasonable. Scan the passage for the point; the only sentences nearby deal with something else.', 'Все содержательные варианты звучат разумно, и в этом ловушка: тест спрашивает, что сказано в тексте, а не что разумно. Просмотрите текст: ближайшие предложения говорят о другом.'],
      ['When you cannot place the answer in any sentence, the right choice is “It is not dealt with in the passage”. Never fill the gap with common sense.', 'Если ответ нельзя найти ни в одном предложении, верный выбор — «It is not dealt with in the passage». Не заполняйте пробел здравым смыслом.'],
    ],
    statement: [
      ['An inference question asks for the one statement that the passage supports. The four wrong statements are each broken in a different way: names swapped between entities, “always” put in place of “usually”, cause and effect reversed, a change read in the wrong direction, a wrong figure, or something plausible that the text never says.', 'Вопрос на вывод требует единственного утверждения, которое подтверждает текст. Каждое из четырёх неверных сломано по-своему: имена переставлены между объектами, «always» вместо «usually», причина и следствие перепутаны, изменение прочитано в обратную сторону, неверное число или правдоподобное, но не сказанное.'],
      ['Test each option by finding the sentence that would prove it. If you cannot, or if the sentence says something slightly different, the option is out.', 'Проверяйте каждый вариант: найдите предложение, которое его доказывает. Если не находите или в предложении сказано чуть иное, вариант отпадает.'],
    ],
    'notstated:not': [
      ['In a “NOT mentioned” question the four wrong options are all in the passage and the right one is the exception. The mistake is to hunt for what is true; the job is to find the one item you cannot place.', 'В вопросе «НЕ упомянуто» четыре неверных варианта как раз есть в тексте, а верный — исключение. Ошибка — искать то, что верно; нужно найти единственный пункт, которого нет.'],
      ['Go through the options one by one and mark where each appears. The one with no sentence behind it is the answer, even if it sounds like a natural item for such a list.', 'Пройдите по вариантам и отметьте, где каждый встречается. Тот, за которым нет предложения, и есть ответ, даже если он естественно смотрится в таком списке.'],
    ],
    'notstated:mention': [
      ['Here exactly one option appears in the passage; the others are plausible items that the text never lists, or items that belong to another entity. Searching for each option is faster than trying to recall the list.', 'Здесь в тексте есть ровно один вариант; остальные — правдоподобные пункты, которых текст не называет, или пункты другого объекта. Искать каждый вариант быстрее, чем вспоминать список.'],
    ],
    reference: [
      ['A “what does the author refer to” question tests reading in context. The wrong options are the everyday meaning of the words, a wider or narrower thing than the author means, another idea from the passage, and something plausible from outside it.', 'Вопрос «на что ссылается автор» проверяет чтение в контексте. Неверные варианты — обычное значение слов, более широкое или узкое понятие, другая идея из текста и правдоподобное из внешнего мира.'],
      ['Read the sentence before and after the phrase: authors usually explain such an expression right where they use it.', 'Прочитайте предложение до и после выражения: автор обычно объясняет его там же, где использует.'],
    ],
    main: [
      ['A main-idea answer must pass two tests: it covers every major part of the passage, and it does not go beyond it. Options that cover only one part are too narrow; options about the wider world are too broad; options with a claim the author does not make are simply wrong.', 'Ответ о главной мысли должен пройти два теста: охватывать все основные части текста и не выходить за его рамки. Варианты про одну часть слишком узкие; про весь мир — слишком широкие; с утверждением, которого автор не делает, — просто неверные.'],
      ['Summarise each paragraph in a few words first, then pick the option that contains all of those summaries and nothing else.', 'Сначала сформулируйте каждый абзац в нескольких словах, затем выберите вариант, который содержит все эти пункты и ничего лишнего.'],
    ],
    type: [
      ['The kinds of text are separated by what the author does. Expository: explains and reports, takes no side. Prescriptive: tells readers or institutions what they should do. Argumentative: defends a thesis against objections. Narrative: tells events in time order. Scientific report: states a method and results.', 'Типы текстов различаются тем, что делает автор. Экспозиционный: объясняет и сообщает, не занимает сторону. Предписывающий: говорит читателям или институтам, что делать. Аргументативный: защищает тезис от возражений. Повествовательный: рассказывает события по порядку. Научный отчёт: излагает метод и результаты.'],
      ['Look for the signal words: “should”, “must” (prescriptive); “critics claim … but” (argumentative); dates and “then” (narrative); “participants” and “results” (scientific report).', 'Ищите сигнальные слова: «should», «must» (предписание); «critics claim … but» (аргументация); даты и «then» (повествование); «participants» и «results» (научный отчёт).'],
    ],
    stance: [
      ['Tone is carried by evaluative words and hedges. A cautious author praises and warns in the same breath; an enthusiastic one has no “but”; a critical one calls the claim flawed; a neutral one only reports.', 'Тон задают оценочные слова и оговорки. Осторожный автор в одном дыхании и хвалит, и предупреждает; восторженный не говорит «но»; критичный называет утверждение ошибочным; нейтральный лишь сообщает.'],
    ],
    diff: [
      ['A “differentiates” question has one answer: the point on which the passage itself sets the two entities against each other. The wrong options are a point where the subject differs from a third entity, a feature mentioned for the subject only, a feature both share, and something the text never discusses.', 'У вопроса «что отличает» один ответ: признак, по которому сам текст противопоставляет два объекта. Неверные варианты: признак, отличающий предмет от третьего объекта; черта, упомянутая только у предмета; общая черта; и то, что текст не обсуждает.'],
      ['Write the two entities side by side with the facts the text gives for each; the row where the facts differ is the answer.', 'Запишите два объекта рядом с фактами из текста; строка, где факты различаются, и есть ответ.'],
    ],
    'number:read': [
      ['Several figures in the passage look alike. Each belongs to one quantity and one date: check both before you pick.', 'В тексте несколько похожих чисел. Каждое относится к одной величине и одной дате: проверьте обе, прежде чем выбирать.'],
    ],
    'number:chg': [
      ['The passage gives the two figures; the question wants their difference. Typical wrong answers are one of the figures itself, their sum, or their average.', 'Текст даёт два числа, а вопрос просит разность. Типичные ошибки: одно из самих чисел, их сумма или среднее.'],
    ],
    'number:pct': [
      ['A percentage change is measured against the starting value, the one after “than”. Dividing by the new value gives a different percentage, and 100% minus the change gives what remains, not the change.', 'Процентное изменение считается от исходного значения — того, что стоит после «than». Деление на новое значение даёт другой процент, а 100% минус изменение — это остаток, а не изменение.'],
    ],
    cause: [
      ['In a cause-and-effect question, the passage joins two events with words such as “because”, “led to” or “as a result”. The traps are the reversed order, a cause of a different event, and a plausible cause the text never mentions.', 'В вопросе о причине и следствии текст соединяет два события словами «because», «led to», «as a result». Ловушки: обратный порядок, причина другого события и правдоподобная причина, о которой текст не говорит.'],
    ],
  };

  function buildSol(w, Q) {
    const proofs = (Q.proof || []).filter((x, i, a) => a.indexOf(x) === i).map((i) => w.sents[i]);
    const quote = proofs.length ? proofs.map((p) => '“' + p + '”').join(' ') : '';
    const quoteRu = proofs.length ? proofs.map((p) => '«' + p + '»').join(' ') : '';
    const ans = Q.opts[0].text;
    let short;
    if (Q.kind === 'absent') short = T('No sentence of the passage deals with this point, so the answer is “' + NDW + '”.', 'Ни одно предложение текста не говорит об этом, значит, ответ — «' + NDW + '».');
    else if (Q.kind === 'main') short = T('Paragraph by paragraph the passage covers: ' + ans.toLowerCase() + '.', 'Абзац за абзацем текст охватывает: ' + ans.toLowerCase() + '.');
    else if (Q.kind === 'type') short = T('The author’s moves in the passage (' + quote + ') make it: ' + ans.toLowerCase() + '.', 'Действия автора в тексте (' + quoteRu + ') показывают: ' + ans.toLowerCase() + '.');
    else if (Q.kind === 'stance') short = T('Evaluative wording in the passage (' + quote + ') shows the tone: ' + ans.toLowerCase() + '.', 'Оценочные слова в тексте (' + quoteRu + ') задают тон: ' + ans.toLowerCase() + '.');
    else if (Q.kind.indexOf('number') === 0) short = T('Passage: ' + quote + ' Calculation gives ' + ans + '.', 'В тексте: ' + quoteRu + ' Расчёт даёт ' + ans + '.');
    else if (Q.mode === 'not') short = T('Four options are stated (e.g. ' + quote + '); “' + ans + '” is not.', 'Четыре варианта в тексте есть (например, ' + quoteRu + '); «' + ans + '» — нет.');
    else short = T('Passage: ' + quote + ' So the answer is “' + ans + '”.', 'В тексте: ' + quoteRu + ' Значит, ответ — «' + ans + '».');
    const steps = [
      T('Read the question and decide exactly what is asked: “' + Q.stem + '”', 'Прочитайте вопрос и поймите, что именно спрашивают: «' + Q.stem + '»'),
    ];
    if (Q.kind === 'absent') {
      steps.push(T('Scan the passage for any sentence on this point (names, figures, keywords). None deals with it.', 'Просмотрите текст в поисках предложения об этом (имена, числа, ключевые слова). Ни одно не говорит об этом.'));
      steps.push(T('Do not choose a content option just because it sounds reasonable.', 'Не выбирайте содержательный вариант только потому, что он звучит разумно.'));
      steps.push(T('Choose “' + NDW + '”.', 'Выберите «' + NDW + '».'));
    } else if (Q.kind === 'main') {
      steps.push(T('Summarise each paragraph in a few words.', 'Сформулируйте каждый абзац в нескольких словах.'));
      steps.push(T('Cross out options that cover only one part, options about a wider subject, and options with a claim the author does not make.', 'Вычеркните варианты, которые охватывают только одну часть, варианты про более широкую тему и варианты с утверждением, которого автор не делает.'));
      steps.push(T('What is left is “' + ans + '”.', 'Остаётся «' + ans + '».'));
    } else if (Q.kind === 'type') {
      steps.push(T('Identify what the author does: ' + quote, 'Определите, что делает автор: ' + quoteRu));
      steps.push(T('Match it with the definitions of the text types (see below).', 'Сопоставьте с определениями типов текста (см. ниже).'));
      steps.push(T('The answer is “' + ans + '”.', 'Ответ: «' + ans + '».'));
    } else if (Q.kind === 'stance') {
      steps.push(T('Underline the evaluative words and the hedges: ' + quote, 'Подчеркните оценочные слова и оговорки: ' + quoteRu));
      steps.push(T('Decide whether the author praises, warns, attacks, or only reports.', 'Решите, хвалит ли автор, предупреждает, нападает или только сообщает.'));
      steps.push(T('The tone is “' + ans + '”.', 'Тон: «' + ans + '».'));
    } else if (Q.kind.indexOf('number') === 0) {
      steps.push(T('Find the figures in the passage: ' + quote, 'Найдите числа в тексте: ' + quoteRu));
      steps.push(T('Check what each figure measures and when.', 'Проверьте, что каждое число измеряет и когда.'));
      steps.push(T('Compute and pick the matching option: ' + ans + '.', 'Посчитайте и выберите подходящий вариант: ' + ans + '.'));
    } else if (Q.mode === 'not') {
      steps.push(T('For each option, find the sentence that states it. Sentences: ' + quote, 'Для каждого варианта найдите предложение, где он назван. Предложения: ' + quoteRu));
      steps.push(T('Four options are found; the remaining one is “' + ans + '”.', 'Четыре варианта найдены; оставшийся — «' + ans + '».'));
    } else {
      steps.push(T('Find the sentence of the passage that deals with it: ' + quote, 'Найдите предложение текста, которое об этом говорит: ' + quoteRu));
      steps.push(T('Compare the options with that sentence only, not with what you know about the world.', 'Сравнивайте варианты только с этим предложением, а не с тем, что вы знаете о мире.'));
      steps.push(T('The matching option is “' + ans + '”.', 'Подходящий вариант: «' + ans + '».'));
    }
    const detail = (LESSON[Q.kind] || []).map((x) => T(x[0], x[1]));
    if (Q.kind === 'type' || Q.kind === 'stance') {
      const ev = Q.kind === 'type' ? 'The passage quotes (sentences that decide it): ' + quote : 'Sentences that decide it: ' + quote;
      detail.push(T(ev, (Q.kind === 'type' ? 'Предложения, которые решают дело: ' : 'Предложения, определяющие тон: ') + quoteRu));
    }
    return S(short, steps, detail);
  }

  // ---------------------------------------------------------------- plan and make/check
  const WEIGHTS = {
    1: { detail: 3, absent: 1.2, 'notstated': 1.3, reference: 1.3, cause: 1.6, number: 1.4, statement: 0.8, main: 1.1, type: 0.7, stance: 0.5, diff: 0.9 },
    2: { detail: 2, absent: 1.2, notstated: 1.2, reference: 1.3, cause: 1.3, number: 1.3, statement: 1.5, main: 1.1, type: 0.9, stance: 0.8, diff: 1.3 },
    3: { detail: 1.2, absent: 1.1, notstated: 1, reference: 1.2, cause: 1.1, number: 1.5, statement: 2.4, main: 1, type: 1.1, stance: 1, diff: 1.8 },
  };

  function dry(w, r, diff, sp) {
    for (let i = 0; i < 4; i++) {
      try { KINDS[sp.kind].build(w, r.fork('dry' + i + JSON.stringify(sp)), diff, sp); } catch (e) { return false; }
    }
    return true;
  }

  function makePlan(w, r, diff) {
    const pool = {};
    Object.keys(KINDS).forEach((k) => { const sp = KINDS[k].specs(w, r.fork('sp' + k)); if (sp.length) pool[k] = r.shuffle(sp); });
    const plan = [];
    const wts = WEIGHTS[diff] || WEIGHTS[2];
    let guard = 0;
    while (plan.length < K && guard++ < 200) {
      const ks = Object.keys(pool).filter((k) => pool[k].length && (k === 'detail' ? plan.filter((p) => p.kind === 'detail').length < 2 : !plan.some((p) => p.kind === k)));
      if (!ks.length) break;
      const k = plan.length === 0 && pool.detail && pool.detail.length ? 'detail' : r.weighted(ks.map((x) => [x, wts[x] || 1]));
      const sp = pool[k].shift();
      if (sp.kind === 'detail' && plan.some((q) => q.kind === 'detail' && q.p === sp.p)) continue;
      if (dry(w, r, diff, sp)) plan.push(sp);
    }
    if (plan.length < K) throw new Error('plan too small: ' + plan.map((p) => p.kind).join(','));
    return r.shuffle(plan);
  }

  R.context = function (r, diff, dom) {
    const frames = R.frames.filter((f) => f.domain === dom);
    if (!frames.length) throw new Error('no frames for ' + dom);
    const fr = r.pick(frames);
    const w = new World();
    w.domain = dom; w.frame = fr.id;
    fr.build(r.fork('build'), w, diff);
    const g = GEN[dom];
    g.broad.forEach((ph, i) => w.topic('gb' + i, 'broad', ph));
    g.off.forEach((ph, i) => w.topic('go' + i, 'off', ph));
    const plan = makePlan(w, r.fork('plan'), diff);
    return { world: w, plan, passage: { title: 'Passage', html: w.passageHtml() }, groupTitle: 'Read the passage below and use the information to answer the following questions' };
  };

  R.words = (r, diff, dom) => { const c = R.context(r, diff, dom); return c.world.words(); };

  function lessonKey(k) { return k; }

  function makeQ(r, diff, ctx, q) {
    const w = ctx.world, spec = ctx.plan[q];
    const Q = KINDS[spec.kind].build(w, r, diff, spec);
    const used = {};
    const choices = Q.opts.map((o, i) => {
      const c = { v: key(o.prop), text: o.text };
      if (i > 0) { used[o.cls] = (used[o.cls] || 0) + 1; c.tag = tagName(o.cls, used[o.cls]); if (o.why) c.why = o.why; }
      return c;
    });
    const h = HINT[Q.kind] || HINT.detail;
    return {
      params: { w, mode: Q.mode, props: Q.opts.map((o) => o.prop) },
      stem: T(Q.stem),
      choices,
      hint: T(h[0], h[1]),
      sol: buildSol(w, Q),
    };
  }

  function checkQ(p) {
    const w = p.w;
    const ev = p.props.map((pr) => evalProp(w, pr));
    let ans = -1;
    if (p.mode === 'not') {
      const idx = ev.map((e, i) => (e.ok ? -1 : i)).filter((i) => i >= 0);
      if (idx.length !== 1) throw new Error('"not" question needs exactly one unsupported option');
      ans = idx[0];
    } else {
      const ok = ev.map((e, i) => (e.ok ? i : -1)).filter((i) => i >= 0);
      const ndw = ev.findIndex((e) => e.cls === 'ndw');
      if (ok.length === 1) ans = ok[0];
      else if (ok.length === 0 && ndw >= 0) ans = ndw;
      else throw new Error('ambiguous: ' + ok.length + ' supported options');
    }
    const mistakes = {}, used = {};
    ev.forEach((e, i) => {
      if (i === ans) return;
      const cls = p.mode === 'not' ? 'stated' : e.cls;
      used[cls] = (used[cls] || 0) + 1;
      mistakes[tagName(cls, used[cls])] = key(p.props[i]);
    });
    return { answer: key(p.props[ans]), mistakes };
  }

  const DOM_NAME = {
    business: ['Reading: business and companies', 'Текст: бизнес и компании'],
    science: ['Reading: science and discovery', 'Текст: наука и открытия'],
    urban: ['Reading: cities and public policy', 'Текст: города и городская политика'],
    economy: ['Reading: economic phenomena', 'Текст: экономические явления'],
    history: ['Reading: history and institutions', 'Текст: история и институты'],
    tech: ['Reading: technology and society', 'Текст: технологии и общество'],
    environment: ['Reading: environment and sustainability', 'Текст: экология и устойчивое развитие'],
  };
  R.domains.forEach((dom) => {
    BP.register({
      id: 'rc.' + dom,
      topic: 'reading',
      type: T(DOM_NAME[dom][0], DOM_NAME[dom][1]),
      diffs: [1, 2, 3],
      questions: K,
      context(r, diff) { return R.context(r, diff, dom); },
      make: makeQ,
      check: checkQ,
    });
  });
  R._test = { KINDS, evalProp, deriveType, deriveTone, render };
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
