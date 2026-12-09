/* Pure HTML builders for questions, figures, passages, solutions (no DOM access; also runs in node). */
(function (BP) {
  'use strict';
  const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const tx = (x, lang) => (x == null ? '' : typeof x === 'string' ? x : x[lang] || x.en || '');
  const LET = BP.LETTERS;
  const RU = (lang) => lang === 'ru';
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
    return (RU(lang) ? 'Ответ ' : 'Answer ') + LET[a] + (RU(lang) ? ': ' : ': ') + ex.line + '.';
  }

  /** open: falsy = all closed, true / 1 = Short open, 2 = Short + Step by step, 3 = all three (teacher review of a wrong answer) */
  function solution(it, lang, open) {
    const s = it.sol || {}, ru = RU(lang);
    const steps = (s.steps || []).map((t) => '<li>' + esc(tx(t, lang)) + '</li>').join('');
    const detail = (s.detail || []).map((t) => '<p>' + esc(tx(t, lang)) + '</p>').join('');
    const why = BP.explainOptions(it, lang).map((o) => '<li class="' + (o.ok ? 'ok' : 'no') + '"><b>' + o.L + '</b> ' + esc(o.text) + ' — ' + esc(o.line) + '</li>').join('');
    return '<div class="sols">' +
      '<details' + (open ? ' open' : '') + '><summary>' + (ru ? 'Кратко' : 'Short') + '</summary><p>' + esc(tx(s.short, lang)) + '</p></details>' +
      '<details' + (open >= 2 ? ' open' : '') + '><summary>' + (ru ? 'По шагам' : 'Step by step') + '</summary><ol>' + steps + '</ol></details>' +
      '<details' + (open >= 3 ? ' open' : '') + '><summary>' + (ru ? 'Подробно' : 'Detailed') + '</summary>' + detail + '<h5>' + (ru ? 'Каждый вариант ответа' : 'Every option') + '</h5><ul class="why">' + why + '</ul></details></div>';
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
      h += '<div class="verdict ' + (ok ? 'ok' : 'bad') + '"><b>' + (ok ? (ru ? 'Верно' : 'Correct') : (ru ? 'Неверно' : 'Incorrect')) + '.</b> ' + (ok ? '' : esc(diagnosis(it, st.sel, lang)) + ' ' + (ru ? 'Правильный ответ' : 'Correct answer') + ': ' + LET[it.key] + '.') + '</div>' + solution(it, lang, true);
    }
    if (st.review) {
      const a = st.sel, kind = a == null ? 'blank' : a === it.key ? 'ok' : 'bad';
      h += '<div class="verdict ' + kind + '"><b>' + (kind === 'ok' ? T('q.correct', lang) : kind === 'bad' ? T('q.wrong', lang) : T('q.blank', lang)) + '</b>' +
        (st.time ? ' · ' + Math.round(st.time) + ' ' + T('u.s', lang) + (st.secAvg ? ' (' + T('rv.secAvg', lang, { n: Math.round(st.secAvg) }) + ')' : '') : '') + (st.hint ? ' · ' + T('rv.hintUsed', lang) : '') + '<br>' + esc(diagnosis(it, a, lang)) + (kind !== 'ok' ? ' ' + (ru ? 'Правильный ответ' : 'Correct answer') + ': ' + LET[it.key] + '.' : '') + '</div>';
      if (st.note) h += '<p class="note"><b>' + (st.byTeacher ? (ru ? 'Заметка ученика' : 'Student note') : (ru ? 'Ваша заметка' : 'Your note')) + '.</b> ' + esc(st.note) + '</p>';
      h += solution(it, lang, st.openSol || false);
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

  BP.ui = { esc, tx, figure, passage, options, diagnosis, solution, question, screen };
})(typeof window !== 'undefined' ? (window.BP = window.BP || {}) : (globalThis.BP = globalThis.BP || {}));
