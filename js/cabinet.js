/* Analytics page shared by the student cabinet (#/me) and the teacher's student view. Builds HTML from BP.stats; ctx comes from app.js. */
(function (BP) {
  'use strict';
  const S = BP.stats, ORDER = BP.ASSEMBLE.SECTION_ORDER;
  const f0 = (x) => Math.round(x), pc = (x) => Math.round(100 * x) + '%';
  const optsCache = {};

  /** number of answer options of a template (for the wrong-answer penalty); 5 when unknown */
  function penOf(r) {
    const id = r.templateId || r.template_id;
    if (!(id in optsCache)) {
      let n = 5;
      try { const t = BP.templates[id]; n = BP.makeItem(id, 'p', r.diff || 2, t && t.context ? 'p/ctx' : undefined, t && t.context ? 0 : undefined).options.length; } catch (e) { /* unknown template */ }
      optsCache[id] = n;
    }
    return optsCache[id] === 3 ? BP.ASSEMBLE.PENALTY_3 : BP.ASSEMBLE.PENALTY_5;
  }

  /** attempts + item results (+ time stamps taken from attempts when the store gave none) of one user */
  async function load(ctx, userId) {
    const [attempts, raw] = await Promise.all([ctx.soft('listAttempts', [], { userId }), ctx.soft('listItemResults', [], { userId })]);
    const at = {}; attempts.forEach((a) => { at[a.id] = a.finishedAt || a.startedAt; });
    const results = raw.map((r) => (S.tsOf(r, null) === null && at[r.attemptId] ? Object.assign({}, r, { createdAt: at[r.attemptId] }) : r));
    return { attempts, results };
  }

  const bar100 = (v, cls) => '<svg class="mbar ' + (cls || '') + '" width="160" height="12" viewBox="0 0 220 12" preserveAspectRatio="none" role="img" aria-label="' + f0(v) + ' / 100"><rect class="bg" x="0" y="3" width="220" height="6"/><rect class="fg' + (v < 40 ? ' low' : '') + '" x="0" y="3" width="' + (2.2 * v).toFixed(1) + '" height="6"/><line x1="110" x2="110" y1="0" y2="12"/></svg>';
  const scale50 = (ctx, score, thr) => {
    const x = (v) => (Math.max(0, Math.min(50, v)) * 8).toFixed(1);
    return '<svg class="pscale" width="408" height="44" viewBox="0 0 408 44" role="img" aria-label="' + ctx.num(score) + ' / 50, ' + thr + '"><rect x="0" y="16" width="400" height="8" class="bg"/><rect x="0" y="16" width="' + x(score) + '" height="8" class="fg ' + (score >= thr ? 'ok' : 'low') + '"/>' +
      '<line x1="' + x(thr) + '" x2="' + x(thr) + '" y1="8" y2="32" class="thr"/><text x="' + x(thr) + '" y="44" text-anchor="middle">' + ctx.t('cab.threshold', { n: thr }) + '</text><text x="0" y="12">0</text><text x="400" y="12" text-anchor="end">50</text></svg>';
  };

  const masteryTip = (ctx, m) => ctx.t('tip.mastery', { wc: m.sumWC.toFixed(2), w: m.sumW.toFixed(2), k: m.k, wc2: (m.sumWC + 1.5).toFixed(2), w2: (m.sumW + 3).toFixed(2), v: f0(m.value) });

  /** d = {attempts, results}; o = {now, compare:boolean (teacher view: window events, tick boxes), teacher:boolean}. Returns HTML. */
  function analytics(ctx, d, o) {
    o = o || {}; const esc = ctx.esc, t = ctx.t, num = ctx.num, now = o.now || Date.now(), lang = ctx.lang();
    const res = d.results, tn = ctx.topicName;
    const M = S.mastery(res, { now }), T = S.trend(res, { now }), TM = S.timing(res), MK = S.mistakes(res, 8), P = S.predict(res, { now, penOf });
    const secName = (s) => esc(ctx.tx(BP.SECTIONS[s], lang));
    const tip = t('tip.pred');
    let h = '';

    if (!res.length) {
      h += o.teacher ? '<p class="lead">' + t('cab.noDataTeacher') + '</p>'
        : '<div class="empty"><p>' + t('cab.empty') + '</p><a class="btn pri big" href="#/exam?m=official">' + t('home.startOfficial') + '</a></div>';
    } else {
      // ----- prediction -----
      const prov = P.provisional ? '<p class="note">' + t('cab.provisional', { n: P.n }) + '</p>' : '';
      h += '<section class="pred"><div><div class="label">' + t('cab.predicted') + '</div><div class="big" title="' + esc(tip) + '">' + num(P.score, 1) + ' <small>/ 50</small></div><div class="verd ' + (P.score >= P.threshold ? 'ok' : 'bad') + '">' + t(P.score >= P.threshold ? 'cab.above' : 'cab.below', { n: P.threshold, d: num(Math.abs(P.delta)) }) + '</div></div><div>' + scale50(ctx, P.score, P.threshold) + prov + '</div></section><p class="metric">' + t('cab.predictedSub') + ' ' + t('cab.thrSub') + '</p>';

      // ----- weak topics -----
      const weak = Object.values(M).sort((a, b) => a.value - b.value).slice(0, 3);
      h += '<h2 class="sec">' + t('cab.weak') + '</h2><p class="metric">' + t('cab.weakSub') + '</p><div class="weak">' + weak.map((m) =>
        '<div class="wrow"><span class="wn">' + esc(tn(m.topic)) + '</span>' + bar100(m.value) + '<b class="wv" title="' + esc(masteryTip(ctx, m)) + '">' + f0(m.value) + '%</b>' +
        (o.teacher ? '' : '<button type="button" data-act="train" data-topic="' + esc(m.topic) + '">' + t('cab.train') + '</button>') + '</div>').join('') + '</div>';
    }

    // ----- history -----
    h += '<h2 class="sec">' + t('cab.history') + '</h2>' + attemptsTable(ctx, d.attempts, o);

    if (res.length) {
      // ----- details -----
      let x = '<h3>' + t('cab.bySection') + '</h3><p class="metric">' + t('cab.bySectionNote') + '</p><table class="t"><tr><th>' + t('rv.section') + '</th><th class="n">' + t('cab.answers') + '</th><th class="n">' + t('cab.pCorrect') + '</th><th class="n">' + t('cab.pWrong') + '</th><th class="n">' + t('cab.pBlank') + '</th><th class="n">' + t('cab.ppq') + '</th><th class="n">' + t('cab.quota') + '</th><th class="n">' + t('cab.contrib') + '</th></tr>' +
        P.bySection.map((s) => '<tr><td>' + secName(s.section) + '</td><td class="n">' + s.n + '</td><td class="n">' + pc(s.pc) + '</td><td class="n">' + pc(s.pw) + '</td><td class="n">' + pc(s.pb) + '</td><td class="n">' + num(s.ev, 2) + '</td><td class="n">' + s.quota + '</td><td class="n">' + num(s.points, 1) + '</td></tr>').join('') +
        '<tr class="tot"><td>' + t('cab.total') + '</td><td class="n">' + P.n + '</td><td></td><td></td><td></td><td></td><td class="n">50</td><td class="n" title="' + esc(tip) + '">' + num(P.score, 1) + '</td></tr></table>';

      x += '<h3>' + t('cab.mastery') + ' <span class="tip" title="' + esc(t('tip.masteryAll')) + '">' + t('cab.formula') + '</span></h3><p class="metric">' + t('cab.masteryNote') + '</p>';
      const topics = Object.keys(BP.TOPICS).filter((k) => M[k]).sort((a, b) => ORDER.indexOf(BP.TOPICS[a].section) - ORDER.indexOf(BP.TOPICS[b].section) || (tn(a) < tn(b) ? -1 : 1));
      x += '<table class="t mt"><tr><th>' + t('rv.topic') + '</th><th class="n">' + t('cab.answers') + '</th><th>' + t('cab.mastery100') + '</th><th class="n">' + t('cab.value') + '</th><th title="' + esc(t('cab.trendTip')) + '">' + t('cab.trend') + '</th><th class="n">' + t('cab.secPerQ') + '</th></tr>';
      ORDER.forEach((s) => {
        const ts = topics.filter((k) => BP.TOPICS[k].section === s); if (!ts.length) return;
        const sa = TM.bySection[s];
        x += '<tr class="secrow"><td colspan="5">' + secName(s) + '</td><td class="n">' + (sa ? f0(sa.avg) + ' ' + t('cab.avg') : '') + '</td></tr>';
        ts.forEach((k) => {
          const m = M[k], tr = T[k], tm = TM.byTopic[k];
          const trend = !tr || tr.dir === null ? '<span class="mute" title="' + esc(t('cab.trendNeed')) + '">–</span>'
            : '<span class="tr ' + tr.dir + '" title="' + esc(t('cab.trendDetail', { a: f0(tr.recent), na: tr.nRecent, b: f0(tr.before), nb: tr.nBefore })) + '">' + (tr.dir === 'up' ? '↑' : tr.dir === 'down' ? '↓' : '→') + ' ' + (tr.delta > 0 ? '+' : '') + f0(tr.delta) + '</span>';
          x += '<tr><td>' + esc(tn(k)) + '</td><td class="n" title="' + esc(t('cab.cwb', { c: m.correct, w: m.wrong, b: m.blank })) + '">' + m.n + '</td><td title="' + esc(masteryTip(ctx, m)) + '">' + bar100(m.value) + '</td><td class="n" title="' + esc(masteryTip(ctx, m)) + '"><b>' + f0(m.value) + '%</b></td><td>' + trend + '</td><td class="n">' + (tm ? f0(tm.avg) : '') + '</td></tr>';
        });
      });
      x += '</table>';
      const missing = Object.keys(BP.TOPICS).filter((k) => !M[k] && Object.values(BP.templates).some((y) => y.topic === k && !y.practiceOnly));
      if (missing.length) x += '<p class="note">' + t('cab.notPracticed') + ' ' + missing.map((k) => esc(tn(k))).join(', ') + '.</p>';

      x += '<h3>' + t('cab.time') + '</h3>';
      if (!Object.keys(TM.byTopic).length) x += '<p class="lead">' + t('cab.noTiming') + '</p>';
      else {
        x += '<p class="note">' + t('cab.pace') + '</p>';
        x += TM.slowCorrect.length ? '<table class="t"><tr><th>' + t('cab.slow') + '</th><th>' + t('rv.section') + '</th><th class="n">' + t('cab.topicAvg') + '</th><th class="n">' + t('cab.secAvg') + '</th><th class="n">' + t('rv.accuracyCol') + '</th></tr>' +
          TM.slowCorrect.map((y) => '<tr><td>' + esc(tn(y.topic)) + '</td><td>' + secName(y.section) + '</td><td class="n">' + f0(y.avg) + '</td><td class="n">' + f0(y.secAvg) + '</td><td class="n">' + pc(y.acc) + '</td></tr>').join('') + '</table>'
          : '<p class="lead">' + t('cab.noSlow') + '</p>';
      }

      x += '<h3>' + t('cab.mistakes') + '</h3><p class="metric">' + t('cab.mistakesNote') + '</p>';
      if (!MK.length) x += '<p class="lead">' + t('cab.noMistakes') + '</p>';
      else {
        x += '<table class="t"><tr><th class="n">' + t('cab.times') + '</th><th class="n">' + t('cab.share') + '</th><th>' + t('cab.means') + '</th><th>' + t('cab.where') + '</th></tr>' + MK.map((m) => {
          const txt = BP.MISTAKES[m.tag] ? ctx.tx(BP.MISTAKES[m.tag], lang) : m.tag;
          const where = Object.entries(m.topics).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, n]) => esc(tn(k)) + ' (' + n + ')').join(', ');
          return '<tr><td class="n">' + m.count + '</td><td class="n">' + pc(m.share) + '</td><td>' + esc(t('cab.mistakeSent', { x: txt.replace(/[.\s]+$/, '') })) + '</td><td>' + where + '</td></tr>';
        }).join('') + '</table>';
      }
      h += '<details class="more"><summary>' + t('cab.details') + '</summary><div class="detbody">' + x + '</div></details>';
    }
    return h;
  }

  function attemptsTable(ctx, attempts, o) {
    const esc = ctx.esc, t = ctx.t;
    if (!attempts.length) return '<p class="lead">' + t('cab.noAttempts') + '</p>';
    const rows = o.teacher ? attempts : attempts.slice(0, 30);
    return '<table class="t"><tr>' + (o.compare ? '<th title="' + esc(t('cab.cmpTip')) + '">' + t('cab.compare') + '</th>' : '') + '<th>' + t('cab.date') + '</th><th>' + t('cab.test') + '</th><th class="n">' + t('cab.score') + '</th><th class="n">' + t('cab.timeCol') + '</th>' + (o.compare ? '<th class="n">' + t('cab.winEvents') + '</th>' : '') + '<th></th></tr>' + rows.map((a) => {
      const fin = a.status === 'finished', used = ((a.finishedAt || a.startedAt) - a.startedAt) / 1000, v = (a.violations || []).length;
      return '<tr>' + (o.compare ? '<td>' + (fin ? '<input type="checkbox" data-cmp="' + esc(a.id) + '" aria-label="' + t('cab.compare') + '">' : '') + '</td>' : '') + '<td>' + ctx.fmtDate(a.startedAt) + '</td><td>' + esc(ctx.specName(a.spec)) + ((a.assignmentId || (a.spec && a.spec.assignmentId)) ? ' <span class="tag">' + t('cab.assigned') + '</span>' : '') + '</td><td class="n">' + (a.score ? ctx.num(a.score.raw) + ' / ' + a.score.total : '') + '</td><td class="n">' + (fin ? ctx.mmss(used) : t('cab.inProgress')) + '</td>' + (o.compare ? '<td class="n' + (v ? ' badtxt' : '') + '">' + v + '</td>' : '') + '<td>' +
        (fin ? '<a href="#/review/' + esc(a.id) + '">' + t('home.review') + '</a>' : o.compare ? '' : '<a href="#/exam?' + esc(a.key) + '">' + t('home.resume') + '</a>') + '</td></tr>';
    }).join('') + '</table>';
  }

  /** open assignments of the current student, compact list */
  function assignmentsHtml(ctx, asgs, attempts) {
    const esc = ctx.esc, t = ctx.t, gid = (a) => a.assignmentId || (a.spec && a.spec.assignmentId), done = new Set(attempts.filter((a) => a.status === 'finished' && gid(a)).map(gid));
    const open = asgs.filter((a) => !done.has(a.id));
    if (!open.length) return '';
    return '<h2 class="sec">' + t('cab.assignments') + '</h2><table class="t">' + open.map((a) => {
      const late = a.dueAt && a.dueAt < Date.now();
      return '<tr><td>' + esc(ctx.specName(a.spec)) + (a.note ? ' <span class="mute">· ' + esc(a.note) + '</span>' : '') + '</td><td' + (late ? ' class="badtxt"' : '') + '>' + (a.dueAt ? t('home.due', { d: ctx.fmtDate(a.dueAt) }) + (late ? ' (' + t('cab.overdue') + ')' : '') : '') + '</td><td><a class="btn pri" href="#/exam?a=' + encodeURIComponent(a.id) + '">' + t('c.start') + '</a></td></tr>';
    }).join('') + '</table>';
  }

  async function studentRoute(ctx) {
    const t = ctx.t, u = ctx.user, d = await load(ctx, u.id);
    const asgs = await ctx.soft('listAssignments', [], { forMe: true });
    ctx.setPage('<main class="page"><h1>' + t('nav.progress') + '</h1>' + ctx.warnings() + assignmentsHtml(ctx, asgs, d.attempts) + analytics(ctx, d) + '</main>');
    ctx.act('train', (b) => ctx.startTopic(b.dataset.topic));
  }

  BP.cabinet = { bar100, load, analytics, attemptsTable, assignmentsHtml, studentRoute, penOf };
})(window.BP);
