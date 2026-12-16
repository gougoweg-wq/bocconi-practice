/* Student analytics: pure functions over item results (no DOM, no storage; also runs in node).
   Item result: {idx, templateId, topic, section, diff, chosen, correct, mistakeTag, timeSec, createdAt?}
   (snake_case names are accepted too; `at` / `createdAt` / `created_at` / `ts`: ms or ISO time; chosen null = blank). */
(function (BP) {
  'use strict';
  const DAY = 86400000;
  const DIFF_W = { 1: 0.7, 2: 1, 3: 1.3 }; // difficulty weights
  const HALF_LIFE = 14;                     // days
  const K = 3;                              // shrinkage: pseudo-weight of the 50% prior
  const THRESHOLD = 17;
  const PRIOR = { c: 0.5, w: 0.4, b: 0.1 }; // prior answer mix used for the predicted score
  const SECTION_ORDER = (BP.ASSEMBLE && BP.ASSEMBLE.SECTION_ORDER) || ['math', 'reading', 'numerical', 'critical'];
  const QUOTAS = (BP.ASSEMBLE && BP.ASSEMBLE.QUOTAS) || { math: 24, reading: 11, numerical: 6, critical: 9 };
  const PEN5 = (BP.ASSEMBLE && BP.ASSEMBLE.PENALTY_5) || 0.2, PEN3 = (BP.ASSEMBLE && BP.ASSEMBLE.PENALTY_3) || 0.33;

  const tsOf = (r, fb) => {
    const v = r.at != null ? r.at : r.createdAt != null ? r.createdAt : r.created_at != null ? r.created_at : r.ts;
    if (v == null) return fb;
    const t = typeof v === 'number' ? v : Date.parse(v);
    return isNaN(t) ? fb : t;
  };
  const tagOf = (r) => (r.mistakeTag !== undefined ? r.mistakeTag : r.mistake_tag);
  const secOf = (r) => (r.timeSec !== undefined ? +r.timeSec : +r.time_sec);
  const isBlank = (r) => r.chosen === null || r.chosen === undefined;
  const isRight = (r) => !isBlank(r) && !!r.correct;
  const isWrong = (r) => !isBlank(r) && !r.correct;
  const ageDays = (r, now) => Math.max(0, (now - tsOf(r, now)) / DAY);
  const recency = (r, now) => Math.pow(0.5, ageDays(r, now) / HALF_LIFE);
  const dw = (r) => DIFF_W[r.diff] || 1;
  const sectionOf = (r) => r.section || (BP.TOPICS && BP.TOPICS[r.topic] && BP.TOPICS[r.topic].section) || null;
  const groupBy = (arr, f) => { const m = {}; arr.forEach((x) => { const k = f(x); if (k != null) (m[k] || (m[k] = [])).push(x); }); return m; };

  /** Mastery 0..100 per topic: (sum w*c + 0.5*k) / (sum w + k) * 100, w = difficulty weight * 0.5^(age/14 days), k = 3. */
  function mastery(results, o) {
    o = o || {}; const now = o.now || Date.now(), k = o.k === undefined ? K : o.k, out = {};
    const g = groupBy(results, o.key || ((r) => r.topic)); // o.key: group by something else (e.g. question type)
    Object.keys(g).forEach((t) => {
      let sw = 0, swc = 0, c = 0, w = 0, b = 0;
      g[t].forEach((r) => { const x = dw(r) * recency(r, now); sw += x; if (isRight(r)) { swc += x; c++; } else if (isBlank(r)) b++; else w++; });
      const den = sw + k;
      out[t] = { topic: t, section: sectionOf(g[t][0]), n: g[t].length, correct: c, wrong: w, blank: b, sumW: sw, sumWC: swc, k, value: den ? (100 * (swc + 0.5 * k)) / den : 50 };
    });
    return out;
  }

  /** Last 30 days against everything before (difficulty-weighted, same shrinkage, no recency). dir: up / down / flat / null. */
  function trend(results, o) {
    o = o || {}; const now = o.now || Date.now(), cut = now - (o.days || 30) * DAY, minN = o.minN || 3, out = {};
    const val = (a) => { let sw = 0, swc = 0; a.forEach((r) => { sw += dw(r); if (isRight(r)) swc += dw(r); }); return (100 * (swc + 0.5 * K)) / (sw + K); };
    const g = groupBy(results, o.key || ((r) => r.topic));
    Object.keys(g).forEach((t) => {
      const rec = g[t].filter((r) => tsOf(r, now) >= cut), old = g[t].filter((r) => tsOf(r, now) < cut);
      if (rec.length < minN || old.length < minN) { out[t] = { recent: null, before: null, delta: null, dir: null, nRecent: rec.length, nBefore: old.length }; return; }
      const a = val(rec), b = val(old), d = a - b;
      out[t] = { recent: a, before: b, delta: d, dir: d >= 5 ? 'up' : d <= -5 ? 'down' : 'flat', nRecent: rec.length, nBefore: old.length };
    });
    return out;
  }

  /** Average seconds per question by section and topic. slowCorrect: topics slower than their section average with accuracy >= 70%. */
  function timing(results, o) {
    o = o || {}; const minN = o.minN || 3, timed = results.filter((r) => secOf(r) > 0), sec = {}, top = {};
    const avg = (a) => a.reduce((s, r) => s + secOf(r), 0) / a.length;
    Object.entries(groupBy(timed, sectionOf)).forEach(([s, a]) => { sec[s] = { n: a.length, avg: avg(a) }; });
    Object.entries(groupBy(timed, (r) => r.topic)).forEach(([t, a]) => {
      const s = sectionOf(a[0]), acc = a.filter(isRight).length / a.length, sa = sec[s] ? sec[s].avg : null;
      top[t] = { topic: t, section: s, n: a.length, avg: avg(a), acc, secAvg: sa, slow: !!(sa && a.length >= minN && avg(a) > sa && acc >= 0.7) };
    });
    const slowCorrect = Object.values(top).filter((x) => x.slow).sort((a, b) => b.avg / b.secAvg - a.avg / a.secAvg);
    return { bySection: sec, byTopic: top, slowCorrect };
  }

  /** Wrong answers by mistake tag, most frequent first: [{tag, count, share, topics:{topic:count}, last (ms of the latest, if known)}] */
  function mistakes(results, limit) {
    const m = {}; let tot = 0;
    results.filter((r) => isWrong(r) && tagOf(r)).forEach((r) => {
      const x = m[tagOf(r)] || (m[tagOf(r)] = { tag: tagOf(r), count: 0, topics: {} });
      x.count++; tot++; x.topics[r.topic] = (x.topics[r.topic] || 0) + 1;
      const at = tsOf(r, null); if (at !== null && at > (x.last || 0)) x.last = at;
    });
    const arr = Object.values(m).sort((a, b) => b.count - a.count || (a.tag < b.tag ? -1 : 1));
    arr.forEach((x) => { x.share = tot ? x.count / tot : 0; });
    return limit ? arr.slice(0, limit) : arr;
  }

  /** Predicted score out of 50. Per section: expected points per question = P(correct) - E[penalty of a wrong answer],
      from recency-weighted answer shares shrunk towards a prior mix (c .5, w .4, b .1) with pseudo-weight k = 3;
      then sum of quota(24/11/6/9) * expected points. Practice-only topics are ignored. */
  function predict(results, o) {
    o = o || {}; const now = o.now || Date.now(), k = o.k === undefined ? K : o.k;
    const excl = o.exclude || ((r) => r.topic === 'puzzles');
    const penOf = o.penOf || ((r) => (r.n_options === 3 ? PEN3 : PEN5));
    const use = results.filter((r) => !excl(r));
    const g = groupBy(use, sectionOf); let score = 0, nAll = 0;
    const bySection = SECTION_ORDER.map((s) => {
      const a = g[s] || []; let W = 0, Wc = 0, Ww = 0, Wb = 0, Wp = 0;
      a.forEach((r) => { const x = recency(r, now); W += x; if (isRight(r)) Wc += x; else if (isBlank(r)) Wb += x; else { Ww += x; Wp += x * penOf(r); } });
      const den = W + k;
      const pc = den ? (Wc + k * PRIOR.c) / den : PRIOR.c, pw = den ? (Ww + k * PRIOR.w) / den : PRIOR.w, pb = den ? (Wb + k * PRIOR.b) / den : PRIOR.b;
      const ev = den ? (Wc + k * PRIOR.c - Wp - k * PRIOR.w * PEN5) / den : PRIOR.c - PRIOR.w * PEN5;
      const quota = QUOTAS[s] || 0; score += quota * ev; nAll += a.length;
      return { section: s, n: a.length, pc, pw, pb, ev, quota, points: quota * ev };
    });
    return { score, threshold: THRESHOLD, delta: score - THRESHOLD, n: nAll, provisional: nAll < 30, bySection };
  }

  /** Template type name (English) of a result; the template id when the template is unknown. */
  const typeOf = (r) => {
    const id = r.templateId || r.template_id, tp = BP.templates && BP.templates[id];
    return tp && tp.type ? (typeof tp.type === 'string' ? tp.type : tp.type.en) : id || null;
  };
  const tplOf = (r) => r.templateId || r.template_id;
  const avgOf = (a) => { const t = a.filter((r) => secOf(r) > 0); return t.length ? t.reduce((s, r) => s + secOf(r), 0) / t.length : null; };
  const count = (a) => { const c = a.filter(isRight).length, w = a.filter(isWrong).length; return { n: a.length, correct: c, wrong: w, blank: a.length - c - w, acc: a.length ? c / a.length : 0 }; };

  /** Weakest topics and weakest question types (template `type`), lowest mastery first. Rows with no wrong / blank answer and groups
      smaller than minN (2) are left out. Row: {kind, key, topic, tpl, section, n, correct, wrong, blank, acc, mastery, avgSec, trend, tags:[top mistakes]} */
  function weakAreas(results, o) {
    o = o || {}; const now = o.now || Date.now(), minN = o.minN || 2, limit = o.limit || 5;
    const build = (kind, key) => {
      const M = mastery(results, { now, key }), T = trend(results, { now, key }), g = groupBy(results, key);
      return Object.keys(M).filter((k) => M[k].n >= minN && M[k].correct < M[k].n).map((k) => {
        const a = g[k], c = count(a);
        return Object.assign(c, { kind, key: k, topic: a[0].topic, tpl: tplOf(a[0]), section: M[k].section, mastery: M[k].value, avgSec: avgOf(a), trend: T[k], tags: mistakes(a) });
      }).sort((x, y) => x.mastery - y.mastery || y.n - x.n).slice(0, limit);
    };
    return { topics: build('topic', (r) => r.topic), types: build('type', typeOf) };
  }

  /** Per section: counts, accuracy, blank rate, avg seconds, points per question, points lost to wrong answers (penOf(r) each),
      and guessHurts: more wrong than blank answers while an answered question earns under 0.1 points on average (guessing at chance level). */
  function sectionStats(results, o) {
    o = o || {}; const penOf = o.penOf || ((r) => (r.n_options === 3 ? PEN3 : PEN5)), g = groupBy(results, sectionOf);
    return SECTION_ORDER.filter((s) => g[s]).map((s) => {
      const a = g[s], c = count(a), pen = a.filter(isWrong).reduce((x, r) => x + penOf(r), 0), points = c.correct - pen, answered = c.correct + c.wrong;
      return Object.assign(c, { section: s, blankRate: c.blank / c.n, avgSec: avgOf(a), points, ppq: points / c.n, penLost: pen, guessHurts: c.wrong > c.blank && answered >= 5 && points / answered < 0.1 });
    });
  }

  /** Accuracy by difficulty 1..3 per section: [{section, d:{1:{n,acc}|null, 2, 3}}] */
  function diffStats(results) {
    const g = groupBy(results, sectionOf);
    return SECTION_ORDER.filter((s) => g[s]).map((s) => {
      const d = {}; [1, 2, 3].forEach((x) => { const a = g[s].filter((r) => r.diff === x); d[x] = a.length ? { n: a.length, acc: count(a).acc } : null; });
      return { section: s, d };
    });
  }

  /** Every wrong or skipped answer, newest first: [{attemptId, idx, templateId, topic, section, diff, chosen, kind:'wrong'|'blank', tag, timeSec, at}] */
  function errorList(results, attempts) {
    const at = {}; (attempts || []).forEach((a) => { at[a.id] = a.finishedAt || a.startedAt; });
    return results.filter((r) => !isRight(r)).map((r) => {
      const id = r.attemptId || r.attempt_id;
      return { attemptId: id, idx: r.idx, templateId: tplOf(r), topic: r.topic, section: sectionOf(r), diff: r.diff, chosen: isBlank(r) ? null : r.chosen, kind: isBlank(r) ? 'blank' : 'wrong', tag: tagOf(r) || null, timeSec: secOf(r) || 0, at: tsOf(r, at[id] || 0) };
    }).sort((a, b) => b.at - a.at || (a.attemptId < b.attemptId ? -1 : a.attemptId > b.attemptId ? 1 : a.idx - b.idx));
  }
  /** f: {topic, section, attemptId, kind, tag}; empty / missing = any */
  const filterErrors = (list, f) => list.filter((e) => (!f.topic || e.topic === f.topic) && (!f.section || e.section === f.section) && (!f.attemptId || e.attemptId === f.attemptId) && (!f.kind || e.kind === f.kind) && (!f.tag || f.tag.split('|').indexOf(e.tag) >= 0));

  /** Questions that took more than `factor` (2) times the average of their section: [{...result, secAvg, ratio}] slowest first */
  function slowQuestions(results, o) {
    o = o || {}; const f = o.factor || 2, tm = timing(results);
    return results.filter((r) => secOf(r) > 0 && tm.bySection[sectionOf(r)] && secOf(r) > f * tm.bySection[sectionOf(r)].avg)
      .map((r) => { const sa = tm.bySection[sectionOf(r)].avg; return { attemptId: r.attemptId || r.attempt_id, idx: r.idx, topic: r.topic, section: sectionOf(r), correct: isRight(r), blank: isBlank(r), timeSec: secOf(r), secAvg: sa, ratio: secOf(r) / sa }; })
      .sort((a, b) => b.ratio - a.ratio);
  }

  /** Seconds per screen of an attempt with several questions per screen and no way back (the official format); null otherwise. */
  function screenTimes(a) {
    const per = a && a.meta && !a.meta.backNav ? a.meta.perScreen || 1 : 1, n = a && a.refs ? a.refs.length : 0;
    if (per < 2 || !n || !a.times || !Object.keys(a.times).length) return null;
    const out = [];
    for (let p = 0; p < n; p += per) { let s = 0; for (let i = p; i < Math.min(n, p + per); i++) s += a.times[i] || 0; out.push({ screen: out.length + 1, from: p + 1, to: Math.min(n, p + per), sec: s }); }
    return out;
  }

  /** Notebook state per topic: [{topic, open, overdue, nextDue, resolved}] + totals. entries: all entries including resolved ones. */
  function notebookStats(entries, now) {
    now = now || Date.now(); const g = groupBy(entries, (e) => e.topic);
    const rows = Object.keys(g).map((t) => {
      const open = g[t].filter((e) => !e.resolved), dues = open.map((e) => e.due).filter((x) => x != null);
      return { topic: t, open: open.length, overdue: open.filter((e) => e.due != null && e.due <= now).length, nextDue: dues.length ? Math.min.apply(null, dues) : null, resolved: g[t].length - open.length };
    }).sort((a, b) => b.open - a.open || b.overdue - a.overdue);
    return { rows, open: rows.reduce((s, r) => s + r.open, 0), overdue: rows.reduce((s, r) => s + r.overdue, 0), resolved: rows.reduce((s, r) => s + r.resolved, 0) };
  }

  /** Headline numbers: finished tests, questions, time, last activity; score per 50 of the first vs the last k = min(3, n/2) finished tests. */
  function summary(attempts, o) {
    o = o || {}; const fin = attempts.filter((a) => a.status === 'finished' && a.score && a.score.total).sort((a, b) => a.startedAt - b.startedAt);
    const per50 = (a) => (50 * a.score.raw) / a.score.total, mean = (a) => a.reduce((s, x) => s + per50(x), 0) / a.length, k = Math.min(3, Math.floor(fin.length / 2));
    const first = k ? mean(fin.slice(0, k)) : null, last = k ? mean(fin.slice(-k)) : null, delta = k ? last - first : null;
    return {
      tests: fin.length, questions: fin.reduce((s, a) => s + a.score.total, 0), totalSec: fin.reduce((s, a) => s + Math.max(0, ((a.finishedAt || a.startedAt) - a.startedAt) / 1000), 0),
      lastAt: attempts.reduce((m, a) => Math.max(m, a.updatedAt || a.finishedAt || a.startedAt || 0), 0) || null, k, first, last, delta, dir: delta === null ? null : delta >= 1 ? 'up' : delta <= -1 ? 'down' : 'flat',
    };
  }

  /** Side-by-side comparison of two finished attempts (attempt.score objects). */
  function compare(a, b) {
    const cell = (x) => { if (!x) return null; const n = x.correct + x.wrong + x.blank; return { raw: x.raw, correct: x.correct, wrong: x.wrong, blank: x.blank, n, acc: n ? x.correct / n : 0 }; };
    const rows = (A, B, order) => {
      const keys = [...new Set(Object.keys(A || {}).concat(Object.keys(B || {})))];
      if (order) keys.sort(order);
      return keys.map((key) => { const x = cell((A || {})[key]), y = cell((B || {})[key]); return { key, a: x, b: y, dRaw: x && y ? y.raw - x.raw : null, dAcc: x && y ? y.acc - x.acc : null }; });
    };
    const secIdx = (s) => SECTION_ORDER.indexOf(s);
    const top = (t) => (BP.TOPICS && BP.TOPICS[t] ? secIdx(BP.TOPICS[t].section) : 9);
    return {
      total: { a: cell(a), b: cell(b) },
      sections: rows(a && a.bySection, b && b.bySection, (x, y) => secIdx(x) - secIdx(y)),
      topics: rows(a && a.byTopic, b && b.byTopic, (x, y) => top(x) - top(y) || (x < y ? -1 : 1)),
    };
  }

  /** Comparable-attempt key: the same mode and size (official, short25, short15; topic practice also by topics and question count). */
  function modeKey(a) {
    const sp = (a && a.spec) || {}, n = (a && a.refs && a.refs.length) || sp.n || (a && a.score && a.score.total) || 0;
    if (sp.mode === 'topic') return 'topic|' + (sp.topics && sp.topics.length ? sp.topics.slice().sort().join(',') : sp.topic || '') + '|' + n;
    if (sp.mode === 'adaptive') return 'adaptive|' + n;
    return sp.mode || '?';
  }
  /** Trend per comparable group of finished attempts (only attempts of one mode and size are ever compared), biggest group first:
      [{key, mode, spec, count, first, last (raw score of the first / latest attempt), delta (null with one attempt), total}] */
  function modeTrend(attempts) {
    const fin = (attempts || []).filter((a) => a.status === 'finished' && a.score && a.score.total).sort((a, b) => a.startedAt - b.startedAt), g = groupBy(fin, modeKey);
    return Object.keys(g).map((k) => {
      const a = g[k], f = a[0], l = a[a.length - 1];
      return { key: k, mode: f.spec && f.spec.mode, spec: l.spec, count: a.length, first: f.score.raw, last: l.score.raw, delta: a.length > 1 ? l.score.raw - f.score.raw : null, total: l.score.total };
    }).sort((x, y) => y.count - x.count);
  }

  /** Live-panel numbers for an attempt in progress. */
  function live(a, now) {
    now = now || Date.now();
    const total = a.refs ? a.refs.length : (a.spec && a.spec.n) || 0, timed = a.meta && a.meta.timeMin;
    return {
      answered: Object.keys(a.answers || {}).length, total,
      left: timed ? Math.max(0, (a.startedAt + a.meta.timeMin * 60000 - now) / 1000) : null,
      elapsed: Math.max(0, (now - a.startedAt) / 1000), violations: (a.violations || []).length, seen: a.updatedAt || null,
    };
  }

  /** CSV with RFC 4180 quoting; cells that would open as spreadsheet formulas get a leading apostrophe. */
  function csvCell(v) {
    if (v === null || v === undefined) return '';
    if (typeof v === 'object') v = JSON.stringify(v);
    let s = String(v);
    if (/^[=+@\t\r]/.test(s) || /^-(?![\d.]+$)/.test(s)) s = "'" + s;
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function csv(rows, cols) {
    cols = cols || [...new Set([].concat(...rows.map((r) => Object.keys(r))))];
    return [cols.map(csvCell).join(',')].concat(rows.map((r) => cols.map((c) => csvCell(r[c])).join(','))).join('\r\n') + '\r\n';
  }

  BP.stats = { weakAreas, sectionStats, diffStats, errorList, filterErrors, slowQuestions, screenTimes, notebookStats, summary, modeKey, modeTrend, typeOf, DIFF_W, HALF_LIFE, K, THRESHOLD, PRIOR, tsOf, tagOf, secOf, isBlank, isRight, isWrong, mastery, trend, timing, mistakes, predict, compare, live, csv, csvCell };
})(typeof window !== 'undefined' ? (window.BP = window.BP || {}) : (globalThis.BP = globalThis.BP || {}));
