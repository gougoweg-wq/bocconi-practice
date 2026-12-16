/* Teacher: watch a test in progress (#/teacher/live/<attemptId>). Questions are rebuilt from attempt.refs exactly as in the review; only changed cards are redrawn. ctx comes from app.js. */
(function (BP) {
  'use strict';
  const pref = { follow: false, key: true, compact: false, sols: false, sol: new Set(), panel: null }; // kept while the teacher stays in the app (a language switch re-renders the page)

  async function live(ctx, id) {
    const esc = ctx.esc, t = ctx.t, lang = ctx.lang(), tx = ctx.tx, LET = BP.LETTERS || 'ABCDE', $ = (s) => document.querySelector(s);
    let A = await ctx.call('getAttempt', id);
    if (!A) { ctx.msgPage(t('rv.notFound'), '', '#/teacher'); return; }
    const items = ctx.itemsOf(A), n = items.length, back = '#/teacher/student/' + encodeURIComponent(A.userId);
    const per = A.meta && A.meta.backNav ? 1 : (A.meta && A.meta.perScreen) || 1;
    const sec = (s) => Math.max(0, Math.round(s)), mmss = ctx.mmss;
    const kindOf = (i) => (A.answers[i] === undefined ? 'blank' : A.answers[i] === items[i].key ? 'ok' : 'bad');
    const curSet = () => { const s = new Set(); if (A.status === 'active') { const p = Math.min(Math.max(A.pos || 0, 0), n - 1), f = p - (p % per); for (let i = f; i < Math.min(n, f + per); i++) s.add(i); } return s; };
    const topicOf = (it) => esc(tx(BP.SECTIONS[it.section], lang)) + ' · ' + esc(tx(BP.TOPICS[it.topic].name, lang));
    const KIND = { ok: t('lv.correct'), bad: t('lv.wrong'), blank: t('lv.blank') };
    const avgT = () => { const v = Object.values(A.times || {}).filter((x) => x > 0); return v.length ? v.reduce((x, y) => x + y, 0) / v.length : 0; };
    const anData = (i, cur) => ({ a: A.answers[i], T: (A.times || {})[i] || 0, log: (A.log || {})[i], hint: !!(A.hints || {})[i], flag: !!A.flags[i], avg: avgT(), exp: BP.ui.expectedSec(A, n), end: ((A.status === 'active' ? Date.now() : (A.finishedAt || A.updatedAt || Date.now())) - A.startedAt) / 1000, cur });
    const anHtml = (i, cur) => BP.ui.analytics(items[i], anData(i, cur), lang, { verdict: true, diag: true });
    const solOpen = (i) => (kindOf(i) === 'ok' ? 2 : 3);

    // ---- one card ----
    const options = (it, i) => it.options.map((o, k) => {
      const sel = A.answers[i] === k, isKey = k === it.key;
      let cls = 'opt lock' + (sel ? ' on' : ''), mk = '';
      if (sel) { cls += isKey ? ' ok' : ' bad'; mk = t('lv.pick') + ' · ' + (isKey ? t('lv.correct') : t('lv.wrong')); }
      else if (pref.key && isKey) { cls += ' ok'; mk = t('lv.keyMark'); }
      return '<div class="' + cls + '"><span class="l">' + LET[k] + '</span><span class="t">' + esc(o) + '</span>' + (mk ? '<span class="mk">' + mk + '</span>' : '') + '</div>';
    }).join('');
    const card = (i, cur, showFig) => {
      const it = items[i], kd = kindOf(i), tm = (A.times || {})[i];
      return '<article class="q lvq' + (cur ? ' lvnow' : '') + '" id="lv-q' + i + '" data-i="' + i + '"><header class="qh"><span class="qn">' + t('q.n', { n: i + 1 }) + '</span><span class="qmeta">' + topicOf(it) + ' · ' + t('q.level', { n: it.diff }) + '</span>' +
        (cur ? '<span class="lvtag">' + t('lv.now') + '</span>' : '') + (A.flags[i] ? '<span class="qmeta">' + t('q.flagged') + '</span>' : '') + '</header>' +
        '<p class="stem">' + esc(tx(it.stem, 'en')) + '</p>' + (showFig && it.fig ? BP.ui.figure(it.fig) : '') +
        '<div class="opts">' + options(it, i) + '</div>' +
        '<div class="verdict ' + kd + '"><b>' + KIND[kd] + '</b> · ' + t('lv.spent') + ': ' + (tm ? sec(tm) + ' ' + t('u.s') : '0 ' + t('u.s')) + ((A.hints || {})[i] ? ' · ' + t('lv.hint') : '') + '</div>' +
        (A.notes[i] ? '<p class="note"><b>' + t('lv.note') + '.</b> ' + esc(A.notes[i]) + '</p>' : '') + anHtml(i, cur) +
        '<details class="lvsolwrap" data-i="' + i + '"' + (pref.sol.has(i) ? ' open' : '') + '><summary>' + t('lv.sol') + '</summary>' + BP.ui.solution(it, lang, solOpen(i)) + '</details></article>';
    };
    const cardSig = (i, cur) => [A.answers[i], A.flags[i] ? 1 : 0, A.notes[i] || '', (A.hints || {})[i] ? 1 : 0, sec((A.times || {})[i] || 0), cur ? 1 : 0, pref.key ? 1 : 0, ((A.log || {})[i] || []).length, Math.round(avgT() / 10)].join('|');
    const row = (i, cur) => {
      const it = items[i], kd = kindOf(i), a = A.answers[i], tm = (A.times || {})[i];
      return '<tr id="lv-r' + i + '" data-i="' + i + '" class="lvrow ' + kd + (cur ? ' lvnow' : '') + '"><td class="n">' + (i + 1) + '</td><td>' + topicOf(it) + '</td><td>' + (a === undefined ? '–' : LET[a]) + (pref.key ? ' <span class="mute">(' + LET[it.key] + ')</span>' : '') + '</td><td class="k">' + KIND[kd] + '</td><td class="n">' + sec(tm || 0) + ' ' + t('u.s') + '</td><td>' + (cur ? '<span class="lvtag">' + t('lv.now') + '</span>' : '') + (A.flags[i] ? t('q.flagged') : '') + '</td></tr>';
    };

    // ---- static skeleton: runs share a passage that is shown once ----
    let body = '', p = 0, lastFig = null;
    while (p < n) {
      const it = items[p]; let e = p;
      if (it.ctxSeed) while (e + 1 < n && items[e + 1].ctxSeed === it.ctxSeed) e++;
      body += '<section class="run' + (it.ctxSeed && it.passage ? ' withpass' : '') + '">' + (it.ctxSeed && it.passage ? '<div class="runctx">' + BP.ui.passage(it) + '</div>' : '') + '<div class="runqs">';
      for (let i = p; i <= e; i++) { const f = items[i].fig, same = f && lastFig === f.html; lastFig = f ? f.html : lastFig; body += '<div class="lvslot" data-i="' + i + '" data-fig="' + (f && !same ? 1 : 0) + '"></div>'; }
      body += '</div></section>'; p = e + 1;
    }

    ctx.setPage('<main class="page wide lvpage"><p class="crumb"><a href="#/teacher">← ' + t('nav.students') + '</a> · <a href="' + back + '">' + esc(A.userName) + '</a></p>' +
      '<div class="phead"><div><h1>' + esc(A.userName) + '</h1><p class="lead">' + esc(ctx.specName(A.spec)) + ' · ' + ctx.fmtDate(A.startedAt) + '</p></div><div class="pact"><span id="lv-status" class="lvstat"></span></div></div>' + ctx.warnings() +
      '<div id="lv-banner" role="status" hidden></div><div id="lv-head" class="lvhead"></div>' +
      '<div class="lvctl"><label><input type="checkbox" id="lv-follow"> ' + t('lv.follow') + '</label><label><input type="checkbox" id="lv-key"> ' + t('lv.showKey') + '</label><label><input type="checkbox" id="lv-compact"> ' + t('lv.compact') + '</label><label><input type="checkbox" id="lv-sols"> ' + t('lv.solAll') + '</label></div>' +
      '<div id="lv-bar" class="lvbar" role="status"></div><aside id="lv-panel" class="lvpanel" hidden><div class="lvph"><b id="lv-ptitle"></b><button type="button" class="link" data-act="lvPanelClose">' + t('c.close') + '</button></div><div id="lv-moved" hidden></div><div id="lv-pbody"></div></aside>' +
      '<div id="lv-grid" class="lvgrid"></div><div id="lv-viol"></div>' +
      '<div id="lv-body" class="lvbody"><div id="lv-cards">' + body + '</div><table class="t lvlist" id="lv-list"><tr><th class="n">' + t('lv.cNo') + '</th><th>' + t('rv.topic') + '</th><th>' + t('lv.cAns') + '</th><th>' + t('lv.cRes') + '</th><th class="n">' + t('lv.cTime') + '</th><th></th></tr><tbody id="lv-rows"></tbody></table></div></main>');

    const sig = {}, rowSig = {};
    $('#lv-follow').checked = pref.follow; $('#lv-key').checked = pref.key; $('#lv-compact').checked = pref.compact; $('#lv-sols').checked = pref.sols;
    const applyMode = () => { $('#lv-body').classList.toggle('compact', pref.compact); };
    let prevCur = '';

    function head() {
      const now = Date.now(), act = A.status === 'active', timed = A.meta && A.meta.timeMin, left = timed ? Math.max(0, (A.startedAt + A.meta.timeMin * 60000 - now) / 1000) : null;
      const end = act ? now : (A.finishedAt || A.updatedAt || now), el = Math.max(0, (end - A.startedAt) / 1000), ans = Object.keys(A.answers || {}).length, cur = [...curSet()];
      const where = !act ? '–' : per > 1 ? t('lv.screen', { s: Math.floor(cur[0] / per) + 1, m: Math.ceil(n / per), a: cur[0] + 1, b: cur[cur.length - 1] + 1 }) : t('x.question', { n: cur[0] + 1, m: n });
      const age = A.updatedAt ? Math.max(0, Math.round((now - A.updatedAt) / 1000)) : null;
      const cell = (l, v, cls) => '<div class="lvc"><span class="mute">' + l + '</span><b' + (cls ? ' class="' + cls + '"' : '') + '>' + v + '</b></div>';
      $('#lv-status').textContent = act ? t('lv.active') : t('lv.done'); $('#lv-status').className = 'lvstat ' + (act ? 'on' : 'off');
      $('#lv-head').innerHTML = cell(t('lv.test'), esc(ctx.specName(A.spec))) + (act && timed ? cell(t('t.timeLeft'), left <= 0 ? '<span class="badtxt">' + t('t.timeUp') + '</span>' : mmss(left)) : cell(act ? t('t.elapsed') : t('lv.spentAll'), mmss(el))) +
        cell(t('lv.answered'), ans + ' / ' + n) + cell(t('lv.where'), where) + cell(t('cab.winEvents'), (A.violations || []).length, (A.violations || []).length ? 'badtxt' : '') +
        cell(t('lv.updatedL'), age === null ? '–' : age < 60 ? t('lv.updatedS', { n: age }) : t('lv.updatedAgo', { a: ctx.ago(A.updatedAt) }));
    }

    function banner() {
      const b = $('#lv-banner'); b.hidden = A.status === 'active';
      if (!b.hidden) b.innerHTML = '<b>' + t('lv.done') + '.</b> <a href="#/review/' + esc(A.id) + '">' + t('lv.openReview') + '</a>';
    }

    function grid(cur) {
      $('#lv-grid').innerHTML = items.map((_, i) => '<button type="button" data-act="lvJump" data-i="' + i + '" class="' + kindOf(i) + (cur.has(i) ? ' cur' : '') + '" title="' + esc(KIND[kindOf(i)]) + '">' + (i + 1) + '</button>').join('') +
        '<span class="lvleg"><i class="ok"></i>' + t('lv.correct') + ' <i class="bad"></i>' + t('lv.wrong') + ' <i class="blank"></i>' + t('lv.blank') + ' <i class="cur"></i>' + t('lv.now') + '</span>';
    }

    function violations() {
      const v = A.violations || [];
      $('#lv-viol').innerHTML = '<details class="more small"' + (v.length ? ' open' : '') + '><summary>' + t('lv.timeline', { n: v.length }) + '</summary>' + (v.length ? '<ul class="lvtl">' + v.slice().reverse().map((x) => '<li><span class="n">' + mmss(x.t / 1000) + '</span> ' + (x.at ? new Date(x.at).toLocaleTimeString(lang === 'ru' ? 'ru-RU' : 'en-GB') : '') + ' · ' + esc(BP.vioName ? BP.vioName(x.type) : x.type) + '</li>').join('') + '</ul>' : '<p class="note">' + t('rv.noEvents') + '</p>') + '</details>';
    }
    let vSig = -1;

    // ---- sticky bar: what the student is on now; "full analysis" opens the question in a side panel ----
    const ansText = (i) => (A.answers[i] === undefined ? t('lv.barNone') : LET[A.answers[i]] + ' (' + KIND[kindOf(i)] + ')');
    function bar(cur) {
      const ix = [...cur], b = $('#lv-bar');
      const one = (i) => '<span class="lvbq"><b>' + t('lv.barQ', { n: i + 1, m: n }) + '</b> · ' + esc(tx(BP.TOPICS[items[i].topic].name, lang)) + ' · ' + t('lv.barTime', { t: mmss((A.times || {})[i] || 0) }) + ' · ' + t('lv.barAns') + ': <b>' + esc(ansText(i)) + '</b> <button type="button" class="pri" data-act="lvFull" data-i="' + i + '">' + t('lv.full') + '</button></span>';
      const h = !ix.length ? '<b>' + t('lv.done') + '.</b>' : '<span class="lvbn">' + t('lv.barNow') + (per > 1 ? ' ' + t('lv.screen', { s: Math.floor(ix[0] / per) + 1, m: Math.ceil(n / per), a: ix[0] + 1, b: ix[ix.length - 1] + 1 }) : '') + '</span>' + ix.map(one).join('');
      if (b.dataset.h !== h) { b.dataset.h = h; b.innerHTML = h; }
    }
    let pSig = '';
    function panel(cur) {
      const pn = $('#lv-panel'), i = pref.panel; pn.hidden = i === null;
      if (i === null) return;
      const mv = $('#lv-moved'), c0 = [...cur][0];
      mv.hidden = !(cur.size && !cur.has(i)); if (!mv.hidden) mv.innerHTML = '<button type="button" class="link" data-act="lvFull" data-i="' + c0 + '">' + t('lv.moved', { n: c0 + 1 }) + '</button>';
      const s2 = cardSig(i, cur.has(i)); if (s2 === pSig) return; pSig = s2;
      const it = items[i], kd = kindOf(i), body = $('#lv-pbody'), y = body.scrollTop;
      $('#lv-ptitle').textContent = t('q.n', { n: i + 1 });
      body.innerHTML = '<p class="qmeta">' + topicOf(it) + ' · ' + t('q.level', { n: it.diff }) + '</p>' + (it.passage ? '<details class="passdet"><summary>' + t('q.passage') + '</summary>' + BP.ui.passage(it) + '</details>' : '') +
        '<p class="stem">' + esc(tx(it.stem, 'en')) + '</p>' + (it.fig ? BP.ui.figure(it.fig) : '') + '<div class="opts">' + options(it, i) + '</div>' +
        '<div class="verdict ' + kd + '"><b>' + KIND[kd] + '</b></div>' + anHtml(i, cur.has(i)) + BP.ui.solution(it, lang, 3);
      body.scrollTop = y;
    }
    function openPanel(i) { pref.panel = i; pSig = ''; panel(curSet()); }

    function draw() {
      const cur = curSet(), curKey = [...cur].join(',');
      document.querySelectorAll('.lvslot, .lvq').forEach((el) => {
        const i = +el.dataset.i, c = cur.has(i), s = cardSig(i, c);
        if (sig[i] === s) return; sig[i] = s;
        const html = card(i, c, el.dataset.fig === '1' || (el.classList.contains('lvq') && el.querySelector('.fig') !== null));
        if (el.classList.contains('lvslot')) { el.className = 'lvslotdone'; el.innerHTML = html; }
        else { const was = [...el.querySelectorAll('.sols details')].map((d) => d.open); el.outerHTML = html; document.querySelectorAll('#lv-q' + i + ' .sols details').forEach((d, k) => { if (was[k] !== undefined) d.open = was[k]; }); }
      });
      const rows = $('#lv-rows');
      if (!rows.children.length) rows.innerHTML = items.map((_, i) => row(i, false)).join('');
      items.forEach((_, i) => { const c = cur.has(i), s = [A.answers[i], A.flags[i] ? 1 : 0, sec((A.times || {})[i] || 0), c ? 1 : 0, pref.key ? 1 : 0].join('|'); if (rowSig[i] !== s) { rowSig[i] = s; const el = document.getElementById('lv-r' + i); el.outerHTML = row(i, c); } });
      grid(cur); head(); banner(); bar(cur); panel(cur);
      const vs = (A.violations || []).length; if (vs !== vSig) { vSig = vs; violations(); }
      if (curKey !== prevCur) { prevCur = curKey; if (pref.follow && cur.size) goTo([...cur][0]); }
    }
    function goTo(i) { const el = document.getElementById(pref.compact ? 'lv-r' + i : 'lv-q' + i); if (el) el.scrollIntoView({ behavior: 'smooth', block: pref.compact ? 'center' : 'start' }); }

    ctx.act('lvJump', (b) => goTo(+b.dataset.i));
    ctx.act('lvFull', (b) => openPanel(+b.dataset.i));
    ctx.act('lvPanelClose', () => { pref.panel = null; panel(curSet()); });
    $('#lv-sols').addEventListener('change', (e) => {
      pref.sols = e.target.checked; pref.sol = new Set(pref.sols ? items.map((_, i) => i) : []);
      document.querySelectorAll('.lvsolwrap').forEach((d) => { d.open = pref.sols; });
    });
    $('#lv-cards').addEventListener('toggle', (e) => { const d = e.target; if (d.classList && d.classList.contains('lvsolwrap')) { if (d.open) pref.sol.add(+d.dataset.i); else pref.sol.delete(+d.dataset.i); } }, true);
    $('#lv-follow').addEventListener('change', (e) => { pref.follow = e.target.checked; if (pref.follow) { const c = [...curSet()]; if (c.length) goTo(c[0]); } });
    $('#lv-key').addEventListener('change', (e) => { pref.key = e.target.checked; draw(); });
    $('#lv-compact').addEventListener('change', (e) => { pref.compact = e.target.checked; applyMode(); });
    applyMode(); draw();

    // ---- live data: realtime push + 5 s poll as a fallback; the newer updatedAt wins ----
    const take = (a) => { if (!a || a.id !== id) return; if ((a.updatedAt || 0) < (A.updatedAt || 0) && A.status === a.status) return; A = a; draw(); };
    let unsub = null, gone = false;
    try { const u = ctx.store.subscribeAttempts && ctx.store.subscribeAttempts(take); Promise.resolve(u).then((f) => { if (gone && typeof f === 'function') f(); else unsub = f; }); } catch (e) { /* the poll below still works */ }
    const poll = setInterval(async () => { const a = await ctx.soft('getAttempt', null, id); if (a) take(a); }, 5000);
    const tick = setInterval(head, 1000);
    ctx.onLeave(() => { gone = true; clearInterval(poll); clearInterval(tick); if (typeof unsub === 'function') unsub(); });
  }

  BP.teacherLive = live;
})(window.BP);
