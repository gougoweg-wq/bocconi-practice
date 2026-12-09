/* Teacher cabinet: students, live attempts, assignments, student detail, attempt comparison, CSV export. ctx comes from app.js. */
(function (BP) {
  'use strict';
  const S = BP.stats, ORDER = BP.ASSEMBLE.SECTION_ORDER;
  const pc = (x) => Math.round(100 * x) + '%';
  const sgn = (x, d) => (x > 0 ? '+' : '') + (d === undefined ? BP.i18n.num(x) : x.toFixed(d));
  const modeLabel = (ctx, a) => ctx.esc(ctx.specName(a.spec));
  const base = () => location.href.split('#')[0].replace(/\?.*$/, '');

  function attemptsCsv(ctx, attempts) {
    return S.csv(attempts.map((a) => ({
      attempt_id: a.id, user_id: a.userId, student: a.userName, mode: a.spec.mode, topic: a.spec.topic || '', status: a.status, assignment_id: (a.assignmentId || (a.spec && a.spec.assignmentId)) || '',
      started_at: new Date(a.startedAt).toISOString(), finished_at: a.finishedAt ? new Date(a.finishedAt).toISOString() : '', minutes: a.finishedAt ? Math.round((a.finishedAt - a.startedAt) / 600) / 100 : '',
      questions: a.score ? a.score.total : '', raw_score: a.score ? a.score.raw : '', correct: a.score ? a.score.correct : '', wrong: a.score ? a.score.wrong : '', blank: a.score ? a.score.blank : '', violations: (a.violations || []).length,
    })));
  }

  async function home(ctx) {
    const esc = ctx.esc, t = ctx.t, num = ctx.num, ago = (x) => (x ? BP.i18n.ago(x) : t('t.never'));
    const [students, attempts, asgs] = await Promise.all([ctx.soft('listStudents', []), ctx.soft('listAttempts', [], { all: true }), ctx.soft('listAssignments', [], {})]);
    const results = await Promise.all(students.map((s) => ctx.soft('listItemResults', [], { userId: s.id })));
    const pred = students.map((s, i) => (results[i].length ? S.predict(results[i], { penOf: BP.cabinet.penOf }) : null));
    let live = attempts.filter((a) => a.status === 'active');
    const done = {}; attempts.forEach((a) => { const g = a.assignmentId || (a.spec && a.spec.assignmentId); if (g && a.status === 'finished') done[g] = (done[g] || 0) + 1; });
    const stName = (id) => { const s = students.find((x) => x.id === id); return s ? s.name || s.email : id; };

    const stRows = students.length ? students.map((s, i) => '<tr><td><a href="#/teacher/student/' + encodeURIComponent(s.id) + '">' + esc(s.name || s.email || t('t.noName')) + '</a></td><td>' + (s.lastActive ? ago(s.lastActive) : t('t.never')) + '</td><td class="n">' + s.attempts + '</td><td class="n">' +
      (pred[i] ? '<b>' + num(pred[i].score, 1) + '</b> / 50 <span class="' + (pred[i].score >= 17 ? 'oktxt' : 'badtxt') + '">' + sgn(pred[i].delta) + ' ' + t('t.vs17') + '</span>' + (pred[i].provisional ? ' <span class="mute" title="' + esc(t('t.provTip')) + '">*</span>' : '') : '<span class="mute">–</span>') + '</td></tr>').join('')
      : '<tr><td colspan="4" class="mute">' + t('t.noStudents') + '</td></tr>';
    const asgRows = asgs.map((a) => '<tr><td>' + ctx.fmtDate(a.createdAt) + '</td><td>' + esc(ctx.specName(a.spec)) + ' <span class="mute">' + (a.refs ? a.refs.length : '') + ' ' + t('t.qShort') + '</span></td><td>' + (a.studentId ? esc(stName(a.studentId)) : t('t.allStudents')) + '</td><td>' + esc(a.note || '') + '</td><td>' + (a.dueAt ? ctx.fmtDate(a.dueAt) : '') + '</td><td class="n">' + (done[a.id] || 0) + '</td><td><a href="#/exam?a=' + encodeURIComponent(a.id) + '">' + t('t.openLink') + '</a></td></tr>').join('');

    ctx.setPage('<main class="page wide"><div class="phead"><div><h1>' + t('nav.students') + '</h1><p class="mute">' + t('t.summary', { s: students.length, a: attempts.length }) + '</p></div><div class="pact"><button type="button" class="pri" data-act="toggleAsg" id="asgbtn" aria-expanded="false">' + t('t.assign') + '</button></div></div>' + ctx.warnings() +
      '<section id="asgbox" hidden><form id="asg" class="asg"><label>' + t('t.test') + ' <select id="a-mode"><option value="official">' + t('t.optOfficial') + '</option><option value="short25">' + t('t.optShort25') + '</option><option value="short15">' + t('t.optShort15') + '</option><option value="topic">' + t('mode.topic') + '</option></select></label>' +
      '<span id="a-topic-box" hidden><label>' + t('home.topic') + ' <select id="a-topic">' + ctx.topicOptions() + '</select></label> <label>' + t('home.difficulty') + ' <select id="a-diff"><option value="">' + t('home.mixed') + '</option><option value="1">' + t('home.d1') + '</option><option value="2">' + t('home.d2') + '</option><option value="3">' + t('home.d3') + '</option></select></label> <label>' + t('home.count') + ' <select id="a-n"><option>5</option><option selected>10</option><option>15</option><option>20</option></select></label></span>' +
      '<label>' + t('t.forWhom') + ' <select id="a-student"><option value="">' + t('t.allStudents') + '</option>' + students.map((s) => '<option value="' + esc(s.id) + '">' + esc(s.name || s.email || s.id) + '</option>').join('') + '</select></label>' +
      '<label>' + t('t.due') + ' <input type="date" id="a-due"></label><label class="wide">' + t('t.note') + ' <input id="a-note" maxlength="300" placeholder="' + t('t.optional') + '"></label>' +
      '<button type="submit" class="pri">' + t('t.create') + '</button></form><div id="a-out"></div></section>' +
      '<table class="t students"><tr><th>' + t('t.name') + '</th><th>' + t('t.lastActive') + '</th><th class="n">' + t('t.attempts') + '</th><th class="n">' + t('t.predicted') + '</th></tr>' + stRows + '</table>' +
      '<section id="livebox" hidden><h2 class="sec">' + t('t.live') + '</h2><div id="live"></div></section>' +
      (asgRows ? '<details class="more"><summary>' + t('t.assignments', { n: asgs.length }) + '</summary><table class="t"><tr><th>' + t('t.created') + '</th><th>' + t('t.test') + '</th><th>' + t('t.forWhom') + '</th><th>' + t('t.note') + '</th><th>' + t('t.due') + '</th><th class="n">' + t('t.finished') + '</th><th></th></tr>' + asgRows + '</table></details>' : '') +
      '<p class="io"><button type="button" class="link" data-act="csvAttempts">' + t('t.csvAttempts') + '</button><button type="button" class="link" data-act="csvItems">' + t('t.csvItems') + '</button></p></main>');

    // ----- live panel: shown only while somebody is taking a test -----
    const drawLive = () => {
      const now = Date.now(), box = document.getElementById('live'); if (!box) return;
      live = live.filter((a) => a.status === 'active').sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      document.getElementById('livebox').hidden = !live.length;
      box.innerHTML = live.length ? '<table class="t"><tr><th>' + t('t.student') + '</th><th>' + t('t.test') + '</th><th>' + t('t.progress') + '</th><th class="n">' + t('t.timeLeft') + '</th><th class="n">' + t('cab.winEvents') + '</th><th>' + t('t.update') + '</th></tr>' + live.map((a) => {
        const l = S.live(a, now), pct = l.total ? Math.round(100 * l.answered / l.total) : 0;
        return '<tr><td><a href="#/teacher/student/' + encodeURIComponent(a.userId) + '">' + esc(a.userName || stName(a.userId)) + '</a></td><td>' + modeLabel(ctx, a) + '</td><td><span class="pbar"><i style="width:' + pct + '%"></i></span> ' + l.answered + ' / ' + l.total + '</td><td class="n">' +
          (l.left === null ? ctx.mmss(l.elapsed) + ' ' + t('t.elapsed') : l.left <= 0 ? '<span class="badtxt">' + t('t.timeUp') + '</span>' : ctx.mmss(l.left)) + '</td><td class="n' + (l.violations ? ' badtxt' : '') + '">' + l.violations + '</td><td>' + ago(l.seen) + '</td></tr>';
      }).join('') + '</table>' : '';
    };
    drawLive();
    const tick = setInterval(drawLive, 1000);
    let unsub = null;
    try {
      const u = ctx.store.subscribeAttempts && ctx.store.subscribeAttempts((a) => {
        if (!a) return;
        const i = attempts.findIndex((x) => x.id === a.id); if (i >= 0) attempts[i] = a; else attempts.unshift(a);
        live = attempts.filter((x) => x.status === 'active'); drawLive();
      });
      Promise.resolve(u).then((f) => { unsub = f; });
    } catch (e) { /* no realtime: the list refreshes below */ }
    const poll = setInterval(async () => { const fresh = await ctx.soft('listAttempts', null, { all: true }); if (fresh) { attempts.length = 0; fresh.forEach((a) => attempts.push(a)); live = attempts.filter((x) => x.status === 'active'); drawLive(); } }, 30000);
    ctx.onLeave(() => { clearInterval(tick); clearInterval(poll); if (typeof unsub === 'function') unsub(); });

    // ----- assignment form -----
    const $ = (s) => document.querySelector(s);
    ctx.act('toggleAsg', () => { const b = $('#asgbox'); b.hidden = !b.hidden; $('#asgbtn').setAttribute('aria-expanded', !b.hidden); });
    $('#a-mode').addEventListener('change', () => { $('#a-topic-box').hidden = $('#a-mode').value !== 'topic'; });
    $('#asg').addEventListener('submit', async (e) => {
      e.preventDefault();
      const out = $('#a-out'), btn = e.target.querySelector('button[type=submit]'); btn.disabled = true; out.innerHTML = '<p class="note">' + t('t.building') + '</p>';
      try {
        const mode = $('#a-mode').value, spec = { mode, seed: BP.newSeed() };
        if (mode === 'topic') { spec.topic = $('#a-topic').value; spec.n = +$('#a-n').value; if ($('#a-diff').value) spec.diff = +$('#a-diff').value; }
        const built = BP.assemble(spec), refs = built.items.map((it) => [it.tpl, it.seed, it.diff, it.ctxSeed === undefined ? null : it.ctxSeed, it.q === undefined ? null : it.q]);
        const due = $('#a-due').value ? new Date($('#a-due').value + 'T23:59:59').getTime() : null;
        const r = await ctx.call('createAssignment', { studentId: $('#a-student').value || null, spec: built.spec, refs, note: $('#a-note').value.trim(), dueAt: due });
        const link = base() + '#/exam?a=' + encodeURIComponent(r.id);
        out.innerHTML = '<div class="linkbox"><p>' + t('t.created2', { n: built.items.length }) + '</p><div class="row"><input id="a-link" readonly value="' + esc(link) + '"><button type="button" data-act="copy">' + t('t.copy') + '</button><a class="btn" href="#/exam?a=' + encodeURIComponent(r.id) + '">' + t('t.startMyself') + '</a></div></div>';
      } catch (x) { out.innerHTML = '<p class="err">' + t('t.createFail') + ' ' + esc(x.message || x) + '</p>'; }
      btn.disabled = false;
    });
    ctx.act('copy', async () => { const i = $('#a-link'); i.select(); try { await navigator.clipboard.writeText(i.value); } catch (x) { document.execCommand('copy'); } $('#a-out').querySelector('[data-act=copy]').textContent = t('t.copied'); });
    ctx.act('csvAttempts', () => ctx.download('bocconi-attempts.csv', attemptsCsv(ctx, attempts)));
    ctx.act('csvItems', async () => ctx.download('bocconi-item-results.csv', S.csv(await ctx.call('listItemResults', {}))));
  }

  async function student(ctx, id) {
    const esc = ctx.esc, t = ctx.t, d = await BP.cabinet.load(ctx, id), students = await ctx.soft('listStudents', []);
    const s = students.find((x) => x.id === id) || {}, name = s.name || (d.attempts[0] && d.attempts[0].userName) || id;
    ctx.setPage('<main class="page wide"><p class="crumb"><a href="#/teacher">← ' + t('nav.students') + '</a></p><div class="phead"><div><h1>' + esc(name) + '</h1><p class="mute">' + esc(s.email || '') + (s.email ? ' · ' : '') + t('t.attemptsN', { n: d.attempts.length }) + '</p></div><div class="pact"><button type="button" data-act="compare">' + t('t.compareBtn') + '</button></div></div><p id="cmp-msg" class="err"></p>' + ctx.warnings() +
      BP.cabinet.analytics(ctx, d, { compare: true, teacher: true }) +
      '<p class="io"><button type="button" class="link" data-act="csvAttempts">' + t('t.csvAttempts') + '</button><button type="button" class="link" data-act="csvItems">' + t('t.csvItems') + '</button></p></main>');
    ctx.act('csvAttempts', () => ctx.download('bocconi-attempts-' + id.slice(0, 8) + '.csv', attemptsCsv(ctx, d.attempts)));
    ctx.act('csvItems', () => ctx.download('bocconi-item-results-' + id.slice(0, 8) + '.csv', S.csv(d.results)));
    ctx.act('compare', () => {
      const ids = Array.from(document.querySelectorAll('[data-cmp]:checked')).map((e) => e.dataset.cmp);
      if (ids.length !== 2) { document.getElementById('cmp-msg').textContent = t('t.tickTwo'); return; }
      const order = ids.map((i) => d.attempts.find((a) => a.id === i)).sort((a, b) => a.startedAt - b.startedAt);
      location.hash = '#/teacher/compare?a=' + order[0].id + '&b=' + order[1].id;
    });
  }

  async function compare(ctx, q) {
    const esc = ctx.esc, t = ctx.t, p = new URLSearchParams(q), [A, B] = await Promise.all([ctx.call('getAttempt', p.get('a')), ctx.call('getAttempt', p.get('b'))]);
    if (!A || !B || !A.score || !B.score) { ctx.msgPage(t('t.cannotCmp'), t('t.cannotCmpText'), '#/teacher'); return; }
    const C = S.compare(A.score, B.score), tn = ctx.topicName, lang = ctx.lang();
    const head = (a, l) => '<div><h3>' + l + '</h3><p>' + esc(a.userName) + ' · ' + ctx.fmtDate(a.startedAt) + '<br>' + modeLabel(ctx, a) + '<br>' + t('t.score') + ' <b>' + ctx.num(a.score.raw) + ' / ' + a.score.total + '</b> · ' + t('cab.timeCol') + ' ' + ctx.mmss(((a.finishedAt || a.startedAt) - a.startedAt) / 1000) + ' · ' + t('cab.winEvents') + ' ' + (a.violations || []).length + '<br><a href="#/review/' + esc(a.id) + '">' + t('t.openReview') + '</a></p></div>';
    const d = (x, pct) => x === null ? '<span class="mute">–</span>' : '<span class="' + (x > 0 ? 'oktxt' : x < 0 ? 'badtxt' : 'mute') + '">' + (pct ? sgn(Math.round(x * 100)) + ' ' + t('t.pp') : sgn(x)) + '</span>';
    const cell = (c) => (c ? ctx.num(c.raw) + ' <span class="mute">(' + c.correct + '/' + c.n + ')</span>' : '<span class="mute">–</span>');
    const rows = (arr, name) => arr.map((r) => '<tr><td>' + esc(name(r.key)) + '</td><td class="n">' + cell(r.a) + '</td><td class="n">' + cell(r.b) + '</td><td class="n">' + d(r.dRaw) + '</td><td class="n">' + (r.a ? pc(r.a.acc) : '') + '</td><td class="n">' + (r.b ? pc(r.b.acc) : '') + '</td><td class="n">' + d(r.dAcc, true) + '</td></tr>').join('');
    const th = (f) => '<tr><th>' + f + '</th><th class="n" title="' + esc(t('t.cellTip')) + '">' + t('t.first') + '</th><th class="n">' + t('t.second') + '</th><th class="n">' + t('t.change') + '</th><th class="n">' + t('t.firstAcc') + '</th><th class="n">' + t('t.secondAcc') + '</th><th class="n">' + t('t.change') + '</th></tr>';
    ctx.setPage('<main class="page wide"><p class="crumb"><a href="#/teacher/student/' + encodeURIComponent(A.userId) + '">← ' + esc(A.userName) + '</a></p><h1>' + t('t.cmpTitle') + '</h1>' +
      '<div class="cmpgrid">' + head(A, t('t.first')) + head(B, t('t.second')) + '<div><h3>' + t('t.change') + '</h3><p class="big">' + sgn(B.score.raw - A.score.raw) + '</p><p class="note">' + t('t.cmpNote') + '</p></div></div>' +
      '<h2 class="sec">' + t('t.bySection') + '</h2><table class="t">' + th(t('rv.section')) + rows(C.sections, (k) => ctx.tx(BP.SECTIONS[k], lang)) + '</table>' +
      '<h2 class="sec">' + t('rv.byTopic') + '</h2><table class="t">' + th(t('rv.topic')) + rows(C.topics, (k) => (BP.TOPICS[k] ? tn(k) : k)) + '</table></main>');
  }

  BP.teacher = { home, student, compare };
})(window.BP);
