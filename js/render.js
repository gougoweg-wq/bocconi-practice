/* Pure HTML builders for questions, figures, passages, solutions (no DOM access; also runs in node). */
(function (BP) {
  'use strict';
  const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const tx = (x, lang) => (x == null ? '' : typeof x === 'string' ? x : x[lang] || x.en || '');
  const LET = BP.LETTERS;
  const RU = (lang) => lang === 'ru';
  /** "9 a.m.." -> "9 a.m.": an abbreviation dot followed by the sentence dot (a real ellipsis "..." stays) */
  const dd = (x) => String(x).replace(/([^.])\.\.(?!\.)/g, '$1.');
  const T = (k, lang, v) => BP.t(k, v, lang);

  const figure = (f) => '<figure class="fig">' + (f.title ? '<figcaption>' + esc(f.title) + '</figcaption>' : '') + '<div class="figbody">' + (f.html || '') + '</div></figure>';
  const passage = (it) => {
    const p = it.passage;
    return '<div class="passage">' + (it.groupTitle ? '<p class="grouptitle">' + esc(it.groupTitle) + '</p>' : '') +
      (p.title ? '<h4>' + esc(p.title) + '</h4>' : '') + (typeof p === 'string' ? p : p.html || '') + '</div>';
  };

  /** st: {sel, reveal, review} */
  function options(it, i, st) {
    return '<div class="opts" role="radiogroup" aria-label="' + T('q.options', st.lang) + '">' + it.options.map((t, k) => {
      const sel = st.sel === k;
      let cls = 'opt' + (sel ? ' on' : '') + (st.reveal ? ' lock' : '');
      let mark = '';
      if (st.reveal) {
        if (k === it.key) { cls += ' ok'; mark = st.review ? T('q.correct', st.lang) : ''; }
        if (sel && k !== it.key) { cls += ' bad'; }
        if (st.review && sel) mark = (mark ? T('q.yourOk', st.lang) : T('q.your', st.lang));
      }
      return '<button type="button" class="' + cls + '" data-act="pick" data-i="' + i + '" data-k="' + k + '" role="radio" aria-checked="' + sel +
        '"' + (st.reveal ? ' aria-disabled="true"' : '') + '><span class="l">' + LET[k] + '</span><span class="t">' + esc(t) + '</span>' +
        (mark ? '<span class="mk">' + mark + '</span>' : '') + '</button>';
    }).join('') + '</div>';
  }

  /** Diagnosis of the student's choice from the distractor's mistake tag. */
  function diagnosis(it, a, lang) {
    if (a === null || a === undefined) return RU(lang) ? 'Вопрос оставлен без ответа.' : 'This question was left blank.';
    if (a === it.key) return RU(lang) ? 'Верно.' : 'Correct.';
    const ex = BP.explainOptions(it, lang)[a];
    return (RU(lang) ? 'Ответ ' : 'Answer ') + LET[a] + ': ' + ex.line.replace(/[.\s]+$/, '') + '.';
  }


  // ---- behaviour analytics (teacher): input is the per-question event log [[t, code, value], ...], t = s since test start.
  //      codes: o open, l leave, p first pick, c changed pick, x clear, f flag, u unflag, h hint, n note, b tab left, v tab back ----
  const mmss = (s) => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  /** visits, away time and the answer path (each pick with the active seconds spent on the question before it); end = seconds since start "now" */
  function behaviour(ev, end) {
    const r = { visits: 0, away: 0, picks: [] }; let acc = 0, since = null, awayAt = null;
    (ev || []).forEach((e) => {
      const t = e[0], c = e[1];
      if (c === 'o') { r.visits++; since = t; awayAt = null; }
      else if (c === 'l') { if (since !== null) acc += t - since; since = null; if (awayAt !== null) r.away += t - awayAt; awayAt = null; }
      else if (c === 'b') { if (since !== null) { acc += t - since; since = null; awayAt = t; } }
      else if (c === 'v') { if (awayAt !== null) { r.away += t - awayAt; awayAt = null; since = t; } }
      else if (c === 'p' || c === 'c' || c === 'x') r.picks.push({ k: c === 'x' ? null : e[2], act: acc + (since !== null ? t - since : 0) });
    });
    if (awayAt !== null && end > awayAt) r.away += end - awayAt;
    return r;
  }
  /** one-line reading of the behaviour. Fast / slow are relative to the mean of the attempt's average and the expected time per question. */
  function verdictKey(it, d, b) {
    const a = d.a, chosen = b.picks.filter((p) => p.k !== null).map((p) => p.k);
    if (a === undefined || a === null) return d.cur ? 'an.v.working' : (b.visits || d.T > 0 ? 'an.v.skipped' : 'an.v.unseen');
    const first = chosen.length ? chosen[0] : a, ok = a === it.key; let ch = 0;
    for (let k = 1; k < chosen.length; k++) if (chosen[k] !== chosen[k - 1]) ch++;
    if (ch) { if (first === it.key && !ok) return 'an.v.rightToWrong'; if (first !== it.key && ok) return 'an.v.wrongToRight'; if (ch >= 2) return 'an.v.wavered'; }
    const ref = d.avg > 0 ? (d.avg + d.exp) / 2 : d.exp, spd = d.T < 0.4 * ref ? 'fast' : d.T > 1.5 * ref ? 'slow' : 'norm';
    return 'an.v.' + (ok ? 'ok' : 'bad') + spd;
  }
  /** expected seconds per question: the mode's time limit / questions, else 90 (75 min / 50 q) */
  const expectedSec = (A, n) => (A.meta && A.meta.timeMin && n ? A.meta.timeMin * 60 / n : 90);
  /** Behaviour block for one question. d: {a, T, log, hint, flag, avg, exp, end, cur}; o: {verdict (teacher reading), diag}. */
  function analytics(it, d, lang, o) {
    o = o || {}; const b = behaviour(d.log, d.end), has = !!(d.log && d.log.length), L = (k, v) => T(k, lang, v);
    const cell = (k, v) => '<span class="anc"><i>' + L(k) + '</i> ' + v + '</span>';
    const first = b.picks.length ? mmss(b.picks[0].act) : '–', yn = (x) => L(x ? 'an.yes' : 'an.no');
    const path = has && b.picks.length ? b.picks.map((p) => (p.k === null ? L('an.cleared') : LET[p.k]) + ' (' + mmss(p.act) + ')').join(' → ') : (d.a === undefined || d.a === null ? '–' : LET[d.a]);
    let h = '<div class="an"><p class="anh">' + L('an.title') + '</p><div class="angrid">' + cell('an.total', mmss(d.T || 0)) +
      (has ? cell('an.first', first) + cell('an.visits', b.visits) + cell('an.away', mmss(b.away)) : '') + cell('an.hint', yn(d.hint)) + cell('an.flag', yn(d.flag)) + '</div>' +
      '<p class="anpath"><i>' + L('an.path') + '</i> ' + esc(path) + '</p>';
    if (!has) h += '<p class="anno">' + L('an.nolog') + '</p>';
    if (o.diag && d.a !== undefined && d.a !== null && d.a !== it.key) h += '<p class="andiag"><i>' + L('an.diag') + '</i> ' + esc(diagnosis(it, d.a, lang)) + '</p>';
    if (o.verdict) h += '<p class="anv">' + L(verdictKey(it, d, b)) + '</p>';
    return h + '</div>';
  }

  /** open: falsy = all closed, true / 1 = Short open, 2 = Short + Step by step, 3 = all three (teacher review of a wrong answer).
      tabs: one block with three tabs (student view) instead of three accordions; the active tab is «step by step» (open 1 = short). */
  function solution(it, lang, open, tabs) {
    const s = it.sol || {}, ru = RU(lang), L = (a, b) => (ru ? a : b);
    const steps = (s.steps || []).map((t) => '<li>' + esc(dd(tx(t, lang))) + '</li>').join('');
    const detail = (s.detail || []).map((t) => '<p>' + esc(dd(tx(t, lang))) + '</p>').join('');
    const why = BP.explainOptions(it, lang).map((o) => '<li class="' + (o.ok ? 'ok' : 'no') + '"><b>' + o.L + '</b> ' + esc(o.text) + ' — ' + esc(dd(o.line)) + '</li>').join('');
    const short = '<p>' + esc(dd(tx(s.short, lang))) + '</p>', long = detail + '<h5>' + L('Каждый вариант ответа', 'Every option') + '</h5><ul class="why">' + why + '</ul>';
    if (tabs) {
      const on = open === 1 ? 0 : 1, names = [L('Кратко', 'Short'), L('По шагам', 'Step by step'), L('Подробно', 'Detailed')], body = [short, '<ol>' + steps + '</ol>', long];
      return '<div class="sols solt"><div class="soltabs" role="tablist">' + names.map((n, k) => '<button type="button" role="tab" class="soltab' + (k === on ? ' on' : '') + '" data-soltab="' + k + '" aria-selected="' + (k === on) + '">' + n + '</button>').join('') + '</div>' +
        body.map((b, k) => '<div class="solpane" role="tabpanel" data-solpane="' + k + '"' + (k === on ? '' : ' hidden') + '>' + b + '</div>').join('') + '</div>';
    }
    return '<div class="sols">' +
      '<details' + (open ? ' open' : '') + '><summary>' + L('Кратко', 'Short') + '</summary>' + short + '</details>' +
      '<details' + (open >= 2 ? ' open' : '') + '><summary>' + L('По шагам', 'Step by step') + '</summary><ol>' + steps + '</ol></details>' +
      '<details' + (open >= 3 ? ' open' : '') + '><summary>' + L('Подробно', 'Detailed') + '</summary>' + long + '</details></div>';
  }

  /** One question. st: {sel, reveal, flagged, hint, review, note, time, secAvg, openSol, focus}; o: {n, lang, showFig, showPassage, meta, flagBtn, hintBtn} */
  function question(it, i, st, o) {
    const lang = o.lang || 'en', ru = RU(lang);
    let h = '<article class="q' + (st.focus ? ' focus' : '') + '" id="q' + i + '" data-i="' + i + '"><header class="qh"><span class="qn">' + T('q.n', lang, { n: o.n }) + '</span>';
    if (o.meta) h += '<span class="qmeta">' + esc(tx(BP.SECTIONS[it.section], lang)) + ' · ' + esc(tx(BP.TOPICS[it.topic].name, lang)) + ' · ' + T('q.level', lang, { n: it.diff }) + '</span>';
    if (o.flagBtn) h += '<button type="button" class="link' + (st.flagged ? ' on' : '') + '" data-act="flag" data-i="' + i + '">' + (st.flagged ? T('q.flagged', lang) : T('q.flag', lang)) + '</button>';
    else if (st.flagged) h += '<span class="qmeta">' + T('q.flagged', lang) + '</span>';
    h += '</header>';
    if (o.showPassage && it.passage) h += '<details class="passdet"><summary>' + T('q.passage', lang) + '</summary>' + passage(it) + '</details>';
    h += '<p class="stem">' + esc(tx(it.stem, 'en')) + '</p>';
    if (o.showFig && it.fig) h += figure(it.fig);
    h += options(it, i, Object.assign({ lang }, st));
    if (o.hintBtn && !st.reveal) {
      h += st.hint && it.hint ? '<p class="hint"><b>' + (ru ? 'Подсказка' : 'Hint') + '.</b> ' + esc(tx(it.hint, lang)) + '</p>'
        : (it.hint ? '<button type="button" class="link" data-act="hint" data-i="' + i + '">' + (ru ? 'Показать подсказку' : 'Show hint') + '</button>' : '');
    }
    if (st.reveal && !st.review) {
      const ok = st.sel === it.key;
      h += '<div class="verdict ' + (ok ? 'ok' : 'bad') + '"><b>' + (ok ? (ru ? 'Верно' : 'Correct') : (ru ? 'Неверно' : 'Incorrect')) + '.</b> ' + (ok ? '' : esc(diagnosis(it, st.sel, lang)) + ' ' + (ru ? 'Правильный ответ' : 'Correct answer') + ': ' + LET[it.key] + '.') + '</div>' + solution(it, lang, 2, true);
    }
    if (st.review) {
      const a = st.sel, kind = a == null ? 'blank' : a === it.key ? 'ok' : 'bad';
      h += '<div class="verdict ' + kind + '"><b>' + (kind === 'ok' ? T('q.correct', lang) : kind === 'bad' ? T('q.wrong', lang) : T('q.blank', lang)) + '</b>' +
        (st.time ? ' · ' + Math.round(st.time) + ' ' + T('u.s', lang) + (st.secAvg ? ' (' + T('rv.secAvg', lang, { n: Math.round(st.secAvg) }) + ')' : '') : '') + (st.hint ? ' · ' + T('rv.hintUsed', lang) : '') + '<br>' + esc(diagnosis(it, a, lang)) + (kind !== 'ok' ? ' ' + (ru ? 'Правильный ответ' : 'Correct answer') + ': ' + LET[it.key] + '.' : '') + '</div>';
      if (st.note) h += '<p class="note"><b>' + (st.byTeacher ? (ru ? 'Заметка ученика' : 'Student note') : (ru ? 'Ваша заметка' : 'Your note')) + '.</b> ' + esc(st.note) + '</p>';
      if (st.analytics) h += st.analytics;
      h += st.byTeacher ? solution(it, lang, st.openSol || false) : solution(it, lang, 2, true);
    }
    return h + '</article>';
  }

  /** Questions idxs of items, grouped into runs that share a passage / figure (shown once).
      getSt(i) -> state; o as in question(), plus o.review (standalone cards with a collapsible passage). */
  function screen(items, idxs, getSt, o) {
    let out = '', p = 0;
    while (p < idxs.length) {
      const it = items[idxs[p]];
      if (o.review || !it.ctxSeed) {
        out += '<section class="run">' + question(it, idxs[p], getSt(idxs[p]), Object.assign({}, o, { n: idxs[p] + 1, showFig: true, showPassage: !!o.review })) + '</section>';
        p++; continue;
      }
      let e = p; while (e + 1 < idxs.length && items[idxs[e + 1]].ctxSeed === it.ctxSeed) e++;
      const grp = idxs.slice(p, e + 1);
      out += '<section class="run' + (it.passage ? ' withpass' : '') + '">' + (it.passage ? '<div class="runctx">' + passage(it) + '</div>' : '') + '<div class="runqs">';
      let lastFig = null;
      grp.forEach((i) => {
        const f = items[i].fig, same = f && lastFig === f.html; lastFig = f ? f.html : lastFig;
        out += question(items[i], i, getSt(i), Object.assign({}, o, { n: i + 1, showFig: !!f && !same, showPassage: false }));
      });
      out += '</div></section>'; p = e + 1;
    }
    return out;
  }

  BP.ui = { esc, tx, figure, passage, options, diagnosis, solution, question, screen, behaviour, verdictKey, analytics, expectedSec };
})(typeof window !== 'undefined' ? (window.BP = window.BP || {}) : (globalThis.BP = globalThis.BP || {}));
