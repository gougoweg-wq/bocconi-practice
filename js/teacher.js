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
    let [students, attempts, asgs] = await Promise.all([ctx.soft('listStudents', []), ctx.soft('listAttempts', [], { all: true }), ctx.soft('listAssignments', [], {})]);
    const isStudent = new Set(students.map((s) => s.id)); attempts = attempts.filter((a) => isStudent.has(a.userId)); // teacher accounts' own attempts (e.g. the guest) are not students' work
    const results = await Promise.all(students.map((s) => ctx.soft('listItemResults', [], { userId: s.id })));
    const pred = students.map((s, i) => (results[i].length ? S.predict(results[i], { penOf: BP.cabinet.penOf }) : null));
    const weak = results.map((r) => S.weakAreas(r, { limit: 3 }).topics);
    const lastDone = (id) => attempts.filter((a) => a.userId === id && a.status === 'finished' && a.score).sort((a, b) => (b.finishedAt || b.startedAt) - (a.finishedAt || a.startedAt))[0];
    let live = attempts.filter((a) => a.status === 'active');
    const done = {}; attempts.forEach((a) => { const g = a.assignmentId || (a.spec && a.spec.assignmentId); if (g && a.status === 'finished') done[g] = (done[g] || 0) + 1; });
    const stName = (id) => { const s = students.find((x) => x.id === id); return s ? s.name || s.email : id; };

    const stRows = students.length ? students.map((s, i) => { const ld = lastDone(s.id), href = '#/teacher/student/' + encodeURIComponent(s.id); return '<tr><td><a href="' + href + '">' + esc(s.name || s.email || t('t.noName')) + '</a></td><td>' + (s.lastActive ? ago(s.lastActive) : t('t.never')) + '</td><td class="n">' + s.attempts + '</td><td class="n">' +
      (pred[i] ? '<b>' + num(pred[i].score, 1) + '</b> / 50 <span class="' + (pred[i].score >= 17 ? 'oktxt' : 'badtxt') + '">' + sgn(pred[i].delta) + ' ' + t('t.vs17') + '</span>' + (pred[i].provisional ? ' <span class="mute" title="' + esc(t('t.provTip')) + '">*</span>' : '') : '<span class="mute">–</span>') + '</td><td>' +
      (ld ? '<a href="#/review/' + esc(ld.id) + '">' + num(ld.score.raw) + ' / ' + ld.score.total + '</a> <span class="mute">' + ctx.esc(ctx.specName(ld.spec)) + ', ' + ago(ld.finishedAt || ld.startedAt) + '</span>' : '<span class="mute">–</span>') + '</td><td>' +
      (weak[i].length ? weak[i].map((w) => esc(ctx.topicName(w.key)) + ' <span class="badtxt">' + Math.round(w.mastery) + '</span>').join(' · ') : '<span class="mute">–</span>') + '</td><td><a href="' + href + '">' + t('tp.more') + '</a></td></tr>'; }).join('')
      : '<tr><td colspan="7" class="mute">' + t('t.noStudents') + '</td></tr>';
    const asgRows = asgs.map((a) => '<tr><td>' + ctx.fmtDate(a.createdAt) + '</td><td>' + esc(ctx.specName(a.spec)) + ' <span class="mute">' + (a.refs ? a.refs.length : '') + ' ' + t('t.qShort') + '</span></td><td>' + (a.studentId ? esc(stName(a.studentId)) : t('t.allStudents')) + '</td><td>' + esc(a.note || '') + '</td><td>' + (a.dueAt ? ctx.fmtDate(a.dueAt) : '') + '</td><td class="n">' + (done[a.id] || 0) + '</td><td><a href="#/exam?a=' + encodeURIComponent(a.id) + '">' + t('t.openLink') + '</a></td></tr>').join('');

    ctx.setPage('<main class="page wide"><div class="phead"><div><h1>' + t('nav.students') + '</h1><p class="mute">' + t('t.summary', { s: students.length, a: attempts.length }) + '</p></div><div class="pact"><button type="button" class="pri" data-act="toggleAsg" id="asgbtn" aria-expanded="false">' + t('t.assign') + '</button></div></div>' + ctx.warnings() +
      '<section id="asgbox" hidden><form id="asg" class="asg"><label>' + t('t.test') + ' <select id="a-mode"><option value="official">' + t('t.optOfficial') + '</option><option value="short25">' + t('t.optShort25') + '</option><option value="short15">' + t('t.optShort15') + '</option><option value="topic">' + t('mode.topic') + '</option></select></label>' +
      '<span id="a-topic-box" hidden><label>' + t('home.topic') + ' <select id="a-topic">' + ctx.topicOptions() + '</select></label> <label>' + t('home.difficulty') + ' <select id="a-diff"><option value="">' + t('home.mixed') + '</option><option value="1">' + t('home.d1') + '</option><option value="2">' + t('home.d2') + '</option><option value="3">' + t('home.d3') + '</option></select></label> <label>' + t('home.count') + ' <select id="a-n"><option>5</option><option selected>10</option><option>15</option><option>20</option></select></label></span>' +
      '<label>' + t('t.forWhom') + ' <select id="a-student"><option value="">' + t('t.allStudents') + '</option>' + students.map((s) => '<option value="' + esc(s.id) + '">' + esc(s.name || s.email || s.id) + '</option>').join('') + '</select></label>' +
      '<label>' + t('t.due') + ' <input type="date" id="a-due"></label><label class="wide">' + t('t.note') + ' <input id="a-note" maxlength="300" placeholder="' + t('t.optional') + '"></label>' +
      '<button type="submit" class="pri">' + t('t.create') + '</button></form><div id="a-out"></div></section>' +
      '<table class="t students"><tr><th>' + t('t.name') + '</th><th>' + t('t.lastActive') + '</th><th class="n">' + t('t.attempts') + '</th><th class="n">' + t('t.predicted') + '</th><th>' + t('tp.lastTest') + '</th><th title="' + esc(t('tp.weakTip')) + '">' + t('tp.weak3') + '</th><th></th></tr>' + stRows + '</table>' +
      '<section id="livebox" hidden><h2 class="sec">' + t('t.live') + '</h2><div id="live"></div></section>' +
      (asgRows ? '<details class="more"><summary>' + t('t.assignments', { n: asgs.length }) + '</summary><table class="t"><tr><th>' + t('t.created') + '</th><th>' + t('t.test') + '</th><th>' + t('t.forWhom') + '</th><th>' + t('t.note') + '</th><th>' + t('t.due') + '</th><th class="n">' + t('t.finished') + '</th><th></th></tr>' + asgRows + '</table></details>' : '') +
      '<p class="io"><button type="button" class="link" data-act="csvAttempts">' + t('t.csvAttempts') + '</button><button type="button" class="link" data-act="csvItems">' + t('t.csvItems') + '</button></p></main>');

    // ----- live panel: shown only while somebody is taking a test -----
    const drawLive = () => {
      const now = Date.now(), box = document.getElementById('live'); if (!box) return;
      live = live.filter((a) => a.status === 'active').sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      document.getElementById('livebox').hidden = !live.length;
      box.innerHTML = live.length ? '<table class="t"><tr><th>' + t('t.student') + '</th><th>' + t('t.test') + '</th><th>' + t('t.progress') + '</th><th class="n">' + t('t.timeLeft') + '</th><th class="n">' + t('cab.winEvents') + '</th><th>' + t('t.update') + '</th><th></th></tr>' + live.map((a) => {
        const l = S.live(a, now), pct = l.total ? Math.round(100 * l.answered / l.total) : 0;
        return '<tr><td><a href="#/teacher/student/' + encodeURIComponent(a.userId) + '">' + esc(a.userName || stName(a.userId)) + '</a></td><td>' + modeLabel(ctx, a) + '</td><td><span class="pbar"><i style="width:' + pct + '%"></i></span> ' + l.answered + ' / ' + l.total + '</td><td class="n">' +
          (l.left === null ? ctx.mmss(l.elapsed) + ' ' + t('t.elapsed') : l.left <= 0 ? '<span class="badtxt">' + t('t.timeUp') + '</span>' : ctx.mmss(l.left)) + '</td><td class="n' + (l.violations ? ' badtxt' : '') + '">' + l.violations + '</td><td>' + ago(l.seen) + '</td><td><a class="btn" href="#/teacher/live/' + encodeURIComponent(a.id) + '">' + t('lv.watch') + '</a></td></tr>';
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

  // ======================= teacher: full picture of one student =======================
  const f0 = (x) => Math.round(x);
  const dur = (s) => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(r).padStart(2, '0'); };
  const LET = () => BP.LETTERS || 'ABCDE';

  /** d = {attempts, results}; returns {html, bind()}. bind() wires the sortable table, the error list and the buttons after the page is in the DOM. */
  async function detail(ctx, d, id) {
    const esc = ctx.esc, t = ctx.t, num = ctx.num, lang = ctx.lang(), tn = ctx.topicName, now = Date.now(), res = d.results;
    const secName = (s) => esc(ctx.tx(BP.SECTIONS[s], lang));
    const diag = (tag) => { tag = String(tag).split('|')[0]; return BP.MISTAKES[tag] ? ctx.tx(BP.MISTAKES[tag], lang) : tag; };
    /** tags whose displayed text is identical become one entry (counts and topics summed, tag = 'a|b') */
    const mergeTags = (arr) => { const m = {}, out = []; arr.forEach((x) => { const k = diag(x.tag), e = m[k]; if (!e) { m[k] = Object.assign({}, x, { topics: Object.assign({}, x.topics) }); out.push(m[k]); } else { e.tag += '|' + x.tag; e.count += x.count; e.share += x.share || 0; Object.keys(x.topics || {}).forEach((q) => { e.topics[q] = (e.topics[q] || 0) + x.topics[q]; }); if ((x.last || 0) > (e.last || 0)) e.last = x.last; } }); return out.sort((a, b) => b.count - a.count); };
    const diagLine = (tag) => t('cab.youGet') + ' ' + diag(tag);
    const attemptBy = {}; d.attempts.forEach((a) => { attemptBy[a.id] = a; });
    const aLabel = (a) => (a ? ctx.fmtDate(a.startedAt) + ' · ' + esc(ctx.specName(a.spec)) : '');
    const trendCell = (tr) => (!tr || tr.dir === null ? '<span class="mute" title="' + esc(t('cab.trendNeed')) + '">–</span>'
      : '<span class="tr ' + tr.dir + '" title="' + esc(t('cab.trendDetail', { a: f0(tr.recent), na: tr.nRecent, b: f0(tr.before), nb: tr.nBefore })) + '">' + (tr.dir === 'up' ? '↑' : tr.dir === 'down' ? '↓' : '→') + ' ' + (tr.delta > 0 ? '+' : '') + f0(tr.delta) + '</span>');
    const th = (k, cls) => '<th' + (cls ? ' class="' + cls + '"' : '') + '>' + t(k) + '</th>';
    const sec = (anchor, title, body, note) => '<section id="tp-' + anchor + '"><h2 class="sec">' + title + '</h2>' + (note ? '<p class="note">' + note + '</p>' : '') + body + '</section>';
    const nav = [['weak', 'tp.weakTitle'], ['sections', 'tp.secTitle'], ['mastery', 'cab.mastery'], ['mist', 'tp.mistTitle'], ['err', 'tp.errTitle'], ['time', 'cab.time'], ['proc', 'tp.procTitle'], ['hist', 'cab.history'], ['nb', 'tp.nbTitle']];
    const navHtml = '<p class="tpnav">' + nav.map(([a, k]) => '<button type="button" class="link" data-act="jump" data-to="tp-' + a + '">' + t(k) + '</button>').join(' · ') + '</p>';

    const notebook = await ctx.soft('listNotebookAll', [], { userId: id });
    const hist = '<section id="tp-hist"><h2 class="sec">' + t('cab.history') + '</h2>' + BP.cabinet.attemptsTable(ctx, d.attempts, { compare: true, teacher: true }) + '</section>';
    if (!res.length) return { html: '<p class="lead">' + t('cab.noDataTeacher') + '</p>' + hist, bind() {} };

    const P = S.predict(res, { now, penOf: BP.cabinet.penOf }), SM = S.summary(d.attempts), M = S.mastery(res, { now }), T = S.trend(res, { now }), TM = S.timing(res);
    const W = S.weakAreas(res, { now, limit: 6 }), SS = S.sectionStats(res, { penOf: BP.cabinet.penOf }), DS = S.diffStats(res), MK = mergeTags(S.mistakes(res)), E = S.errorList(res, d.attempts);

    // ---- 1. summary ----
    const trendTxt = SM.k ? num(SM.first, 1) + ' → ' + num(SM.last, 1) + ' <span class="' + (SM.dir === 'up' ? 'oktxt' : SM.dir === 'down' ? 'badtxt' : 'mute') + '">(' + sgn(SM.delta, 1).replace('.', lang === 'ru' ? ',' : '.') + ')</span> <span class="mute">' + t('tp.trendOf', { k: SM.k }) + '</span>' : '<span class="mute">' + t('tp.trendNeed') + '</span>';
    const summary = '<section class="tpsum"><div><div class="label">' + t('cab.predicted') + '</div><div class="big" title="' + esc(t('tip.pred')) + '">' + num(P.score, 1) + ' <small>/ 50</small></div><div class="verd ' + (P.score >= P.threshold ? 'ok' : 'bad') + '">' + t(P.score >= P.threshold ? 'cab.above' : 'cab.below', { n: P.threshold, d: num(Math.abs(P.delta)) }) + '</div>' +
      (P.provisional ? '<p class="note">' + t('cab.provisional', { n: P.n }) + '</p>' : '') + '</div><dl class="facts"><dt>' + t('tp.trend') + '</dt><dd>' + trendTxt + '</dd><dt>' + t('tp.tests') + '</dt><dd>' + SM.tests + ' <span class="mute">/ ' + t('tp.attemptsAll', { n: d.attempts.length }) + '</span></dd><dt>' + t('tp.questions') + '</dt><dd>' + SM.questions + ' <span class="mute">(' + t('tp.answersStored', { n: res.length }) + ')</span></dd><dt>' + t('tp.totalTime') + '</dt><dd>' + dur(SM.totalSec) + '</dd><dt>' + t('t.lastActive') + '</dt><dd>' + (SM.lastAt ? ctx.fmtDate(SM.lastAt) + ' <span class="mute">(' + BP.i18n.ago(SM.lastAt) + ')</span>' : '–') + '</dd></dl></section>';

    // ---- 2. weak spots ----
    const weakRow = (w, k) => {
      const tp = BP.templates[w.tpl], name = w.kind === 'type' ? esc(tp && tp.type ? ctx.tx(tp.type, lang) : w.key) + ' <span class="mute">' + esc(tn(w.topic)) + '</span>' : esc(tn(w.key));
      const wt = mergeTags(w.tags).slice(0, 2), tags = wt.length ? wt.map((x) => '<div class="tagline"><b>' + x.count + '×</b> ' + esc(diagLine(x.tag)) + '</div>').join('') : '<span class="mute">' + t('tp.noTags') + '</span>';
      return '<tr><td class="n">' + (k + 1) + '</td><td>' + name + '</td><td>' + BP.cabinet.bar100(w.mastery) + '</td><td class="n"><b>' + f0(w.mastery) + '</b></td><td class="n" title="' + esc(t('cab.cwb', { c: w.correct, w: w.wrong, b: w.blank })) + '">' + w.correct + '/' + w.n + ' <span class="mute">' + f0(100 * w.acc) + '%</span></td><td class="n">' + (w.avgSec ? f0(w.avgSec) : '') + '</td><td>' + trendCell(w.trend) + '</td><td class="wide">' + tags + '</td><td><button type="button" data-act="assignTopic" data-topic="' + esc(w.topic) + '">' + t('tp.assignTrain') + '</button></td></tr>';
    };
    const weakHead = (first) => '<tr><th class="n">#</th><th>' + first + '</th><th>' + t('cab.mastery100') + '</th><th class="n">' + t('cab.value') + '</th><th class="n">' + t('tp.accNN') + '</th><th class="n" title="' + esc(t('cab.secPerQ')) + '">' + t('tp.avgSec') + '</th><th>' + t('cab.trend') + '</th><th>' + t('tp.topMist') + '</th><th></th></tr>';
    const weak = sec('weak', t('tp.weakTitle'), '<h3>' + t('tp.weakTopics') + '</h3><table class="t weakt">' + weakHead(t('rv.topic')) + (W.topics.map(weakRow).join('') || '<tr><td colspan="9" class="mute">' + t('tp.noWeak') + '</td></tr>') + '</table>' +
      '<h3>' + t('tp.weakTypes') + '</h3><table class="t weakt">' + weakHead(t('tp.qType')) + (W.types.map(weakRow).join('') || '<tr><td colspan="9" class="mute">' + t('tp.noWeak') + '</td></tr>') + '</table><p id="asg-msg" class="note" role="status"></p>', t('tp.weakNote'));

    // ---- 3. sections + difficulty ----
    const secT = '<table class="t"><tr>' + th('rv.section') + th('cab.answers', 'n') + th('tp.acc', 'n') + th('tp.blankRate', 'n') + th('tp.avgSec', 'n') + '<th class="n" title="P(correct) − P(wrong) × penalty">' + t('cab.ppq') + '</th>' + th('tp.pointsSum', 'n') + '<th class="n" title="' + esc(t('tp.penTip')) + '">' + t('tp.penLost') + '</th><th>' + t('tp.hint') + '</th></tr>' +
      SS.map((x) => '<tr><td>' + secName(x.section) + '</td><td class="n">' + x.n + '</td><td class="n">' + f0(100 * x.acc) + '%</td><td class="n">' + f0(100 * x.blankRate) + '%</td><td class="n">' + (x.avgSec ? f0(x.avgSec) : '') + '</td><td class="n">' + num(x.ppq, 2) + '</td><td class="n">' + num(x.points, 1) + '</td><td class="n' + (x.penLost > 0 ? ' badtxt' : '') + '">' + (x.penLost ? '−' + num(x.penLost, 2) : '0') + '</td><td>' + (x.guessHurts ? '<span class="badtxt">' + t('tp.guessHurts') + '</span>' : '<span class="mute">–</span>') + '</td></tr>').join('') + '</table>';
    const diffT = '<h3>' + t('tp.byDiff') + '</h3><table class="t narrow"><tr>' + th('rv.section') + [1, 2, 3].map((x) => '<th class="n">' + t('q.level', { n: x }) + '</th>').join('') + '</tr>' +
      DS.map((x) => '<tr><td>' + secName(x.section) + '</td>' + [1, 2, 3].map((k) => '<td class="n">' + (x.d[k] ? f0(100 * x.d[k].acc) + '% <span class="mute">(' + x.d[k].n + ')</span>' : '<span class="mute">–</span>') + '</td>').join('') + '</tr>').join('') + '</table>';
    const sections = sec('sections', t('tp.secTitle'), secT + diffT);

    // ---- 4. mastery table (sortable) ----
    const topicsAll = Object.keys(M);
    const sorters = { sec: (a, b) => ORDER.indexOf(BP.TOPICS[a].section) - ORDER.indexOf(BP.TOPICS[b].section) || (tn(a) < tn(b) ? -1 : 1), mastery: (a, b) => M[a].value - M[b].value, acc: (a, b) => M[a].correct / M[a].n - M[b].correct / M[b].n, time: (a, b) => ((TM.byTopic[b] || {}).avg || 0) - ((TM.byTopic[a] || {}).avg || 0) };
    const masteryBody = (key) => topicsAll.slice().sort(sorters[key]).map((k) => {
      const m = M[k], tm = TM.byTopic[k];
      return '<tr><td>' + esc(tn(k)) + '</td><td>' + secName(m.section) + '</td><td class="n" title="' + esc(t('cab.cwb', { c: m.correct, w: m.wrong, b: m.blank })) + '">' + m.n + '</td><td title="' + esc(t('tip.mastery', { wc: m.sumWC.toFixed(2), w: m.sumW.toFixed(2), k: m.k, wc2: (m.sumWC + 1.5).toFixed(2), w2: (m.sumW + 3).toFixed(2), v: f0(m.value) })) + '">' + BP.cabinet.bar100(m.value) + '</td><td class="n"><b>' + f0(m.value) + '</b></td><td class="n">' + f0(100 * m.correct / m.n) + '%</td><td class="n">' + (tm ? f0(tm.avg) : '') + '</td><td>' + trendCell(T[k]) + '</td></tr>';
    }).join('');
    const sortBtn = (k, l) => '<button type="button" data-act="sortM" data-k="' + k + '"' + (k === 'sec' ? ' class="on"' : '') + '>' + t(l) + '</button>';
    const missing = Object.keys(BP.TOPICS).filter((k) => !M[k] && Object.values(BP.templates).some((y) => y.topic === k && !y.practiceOnly));
    const mastery = sec('mastery', t('cab.mastery') + ' <span class="tip" title="' + esc(t('tip.masteryAll')) + '">' + t('cab.formula') + '</span>', '<div class="sortbar"><span class="mute">' + t('tp.sortBy') + '</span> ' + sortBtn('sec', 'tp.sSec') + sortBtn('mastery', 'tp.sMastery') + sortBtn('acc', 'tp.sAcc') + sortBtn('time', 'tp.sTime') + '</div>' +
      '<table class="t mt"><thead><tr>' + th('rv.topic') + th('rv.section') + th('cab.answers', 'n') + th('cab.mastery100') + th('cab.value', 'n') + th('tp.acc', 'n') + th('tp.avgSec', 'n') + '<th title="' + esc(t('cab.trendTip')) + '">' + t('cab.trend') + '</th></tr></thead><tbody id="tp-mbody">' + masteryBody('sec') + '</tbody></table>' +
      (missing.length ? '<p class="note">' + t('cab.notPracticed') + ' ' + missing.map((k) => esc(tn(k))).join(', ') + '.</p>' : ''));

    // ---- 5. mistake tags ----
    const mist = sec('mist', t('tp.mistTitle'), MK.length ? '<table class="t mistt"><tr>' + th('cab.times', 'n') + th('cab.share', 'n') + '<th>' + t('tp.diagnosis') + '</th><th>' + t('cab.where') + '</th><th>' + t('tp.lastSeen') + '</th><th></th></tr>' + MK.map((m) => {
      const x = BP.MISTAKES[m.tag.split('|')[0]], where = Object.entries(m.topics).sort((a, b) => b[1] - a[1]).map(([k, n]) => esc(tn(k)) + ' (' + n + ')').join(', ');
      return '<tr data-act="tagErr" data-tag="' + esc(m.tag) + '" class="clk"><td class="n">' + m.count + '</td><td class="n">' + f0(100 * m.share) + '%</td><td><div>' + esc(t('cab.youGet', null, 'ru') + ' ' + (x ? x.ru : m.tag)) + '</div><div class="mute">' + esc(t('cab.youGet', null, 'en') + ' ' + (x ? x.en : m.tag)) + '</div></td><td>' + where + '</td><td>' + (m.last ? ctx.fmtDate(m.last) : '') + '</td><td><button type="button" class="link" data-act="tagErr" data-tag="' + esc(m.tag) + '">' + t('tp.showQs') + '</button></td></tr>';
    }).join('') + '</table>' : '<p class="lead">' + t('cab.noMistakes') + '</p>', t('tp.mistNote'));

    // ---- 6. all errors ----
    const opt = (v, l, on) => '<option value="' + esc(v) + '"' + (on ? ' selected' : '') + '>' + l + '</option>';
    const uniq = (f) => [...new Set(E.map(f).filter(Boolean))];
    const errAttempts = uniq((e) => e.attemptId).filter((x) => attemptBy[x]);
    const filters = '<div class="filt"><label>' + t('rv.topic') + ' <select id="f-topic">' + opt('', t('tp.any')) + uniq((e) => e.topic).sort((a, b) => (tn(a) < tn(b) ? -1 : 1)).map((k) => opt(k, esc(tn(k)))).join('') + '</select></label>' +
      '<label>' + t('rv.section') + ' <select id="f-section">' + opt('', t('tp.any')) + ORDER.filter((s) => E.some((e) => e.section === s)).map((s) => opt(s, secName(s))).join('') + '</select></label>' +
      '<label>' + t('cab.test') + ' <select id="f-attempt">' + opt('', t('tp.any')) + errAttempts.map((x) => opt(x, aLabel(attemptBy[x]))).join('') + '</select></label>' +
      '<label>' + t('tp.kind') + ' <select id="f-kind">' + opt('', t('tp.any')) + opt('wrong', t('q.wrong')) + opt('blank', t('q.blank')) + '</select></label>' +
      '<label>' + t('tp.tag') + ' <select id="f-tag">' + opt('', t('tp.any')) + mergeTags(uniq((e) => e.tag).map((x) => ({ tag: x, count: 0, share: 0, topics: {} }))).map((x) => opt(x.tag, esc(diag(x.tag.split('|')[0]).slice(0, 70)))).join('') + '</select></label></div>';
    const errs = sec('err', t('tp.errTitle'), filters + '<p class="note" id="err-count" role="status"></p><div class="errhead"><span>' + t('cab.date') + '</span><span>' + t('cab.test') + '</span><span>#</span><span>' + t('rv.topic') + '</span><span>' + t('tp.lv') + '</span><span>' + t('tp.result') + '</span><span class="n">' + t('u.s') + '</span><span>' + t('tp.diagnosis') + '</span></div><div id="err-rows"></div><p><button type="button" id="err-more" data-act="errMore" hidden></button></p>', t('tp.errNote'));

    // ---- 7. time ----
    const slow = S.slowQuestions(res), shown = slow.slice(0, 15);
    const slowT = TM.slowCorrect.length ? '<table class="t"><tr><th>' + t('cab.slow') + '</th><th>' + t('rv.section') + '</th><th class="n">' + t('cab.topicAvg') + '</th><th class="n">' + t('cab.secAvg') + '</th><th class="n">' + t('tp.acc') + '</th></tr>' + TM.slowCorrect.map((y) => '<tr><td>' + esc(tn(y.topic)) + '</td><td>' + secName(y.section) + '</td><td class="n">' + f0(y.avg) + '</td><td class="n">' + f0(y.secAvg) + '</td><td class="n">' + f0(100 * y.acc) + '%</td></tr>').join('') + '</table>' : '<p class="lead">' + t('cab.noSlow') + '</p>';
    const slowQ = shown.length ? '<table class="t"><tr><th>' + t('cab.test') + '</th><th class="n">#</th><th>' + t('rv.topic') + '</th><th class="n">' + t('tp.timeS') + '</th><th class="n">' + t('cab.secAvg') + '</th><th class="n">×</th><th>' + t('tp.result') + '</th></tr>' + shown.map((x) => '<tr><td>' + (attemptBy[x.attemptId] ? '<a href="#/review/' + esc(x.attemptId) + '">' + aLabel(attemptBy[x.attemptId]) + '</a>' : '') + '</td><td class="n">' + (x.idx + 1) + '</td><td>' + esc(tn(x.topic)) + '</td><td class="n">' + f0(x.timeSec) + '</td><td class="n">' + f0(x.secAvg) + '</td><td class="n">' + num(x.ratio, 1) + '</td><td>' + (x.blank ? t('q.blank') : x.correct ? '<span class="oktxt">' + t('q.correct') + '</span>' : '<span class="badtxt">' + t('q.wrong') + '</span>') + '</td></tr>').join('') + '</table>' + (slow.length > shown.length ? '<p class="note">' + t('tp.moreSlow', { n: slow.length - shown.length }) + '</p>' : '') : '<p class="lead">' + t('tp.noSlowQ') + '</p>';
    const scrRows = d.attempts.filter((a) => a.status === 'finished').map((a) => ({ a, sc: S.screenTimes(a) })).filter((x) => x.sc).map((x) => {
      const avg = x.sc.reduce((s, y) => s + y.sec, 0) / x.sc.length, worst = x.sc.reduce((m, y) => (y.sec > m.sec ? y : m), x.sc[0]), over = x.sc.filter((y) => y.sec > 270).length;
      return '<tr><td><a href="#/review/' + esc(x.a.id) + '">' + aLabel(x.a) + '</a></td><td class="n">' + x.sc.length + '</td><td class="n">' + dur(avg) + '</td><td class="n">' + t('tp.screenN', { n: worst.screen, t: dur(worst.sec) }) + '</td><td class="n' + (over ? ' badtxt' : '') + '">' + over + '</td></tr>';
    }).join('');
    const scrT = scrRows ? '<h3>' + t('tp.screensTitle') + '</h3><p class="note">' + t('tp.screensNote') + '</p><table class="t"><tr><th>' + t('cab.test') + '</th><th class="n">' + t('tp.screens') + '</th><th class="n">' + t('tp.avgScreen') + '</th><th class="n">' + t('tp.slowest') + '</th><th class="n">' + t('tp.over45') + '</th></tr>' + scrRows + '</table>' : '';
    const time = sec('time', t('cab.time'), '<p class="note">' + t('cab.pace') + '</p><h3>' + t('cab.slow') + '</h3>' + slowT + '<h3>' + t('tp.slowQTitle') + '</h3><p class="note">' + t('tp.slowQNote') + '</p>' + slowQ + scrT);

    // ---- 8. proctoring ----
    const vio = d.attempts.filter((a) => a.violations && a.violations.length);
    const procT = vio.length ? '<table class="t"><tr><th>' + t('cab.test') + '</th><th class="n">' + t('cab.winEvents') + '</th><th>' + t('tp.timeline') + '</th></tr>' + vio.map((a) => '<tr><td><a href="#/review/' + esc(a.id) + '">' + aLabel(a) + '</a></td><td class="n badtxt">' + a.violations.length + '</td><td>' + a.violations.map((v) => '<span class="vio"><b>' + ctx.mmss(v.t / 1000) + '</b> ' + esc(v.type) + (v.at ? ' <span class="mute">(' + new Date(v.at).toLocaleTimeString(lang === 'ru' ? 'ru-RU' : 'en-GB') + ')</span>' : '') + '</span>').join('<br>') + '</td></tr>').join('') + '</table>' : '<p class="lead">' + t('tp.noViol') + '</p>';
    const proc = sec('proc', t('tp.procTitle'), procT);

    // ---- 10. notebook ----
    const NB = S.notebookStats(notebook, now);
    const nbT = NB.rows.length ? '<p class="note">' + t('tp.nbTotals', { o: NB.open, d: NB.overdue, r: NB.resolved }) + '</p><table class="t"><tr><th>' + t('rv.topic') + '</th><th class="n">' + t('tp.nbOpen') + '</th><th class="n">' + t('tp.nbOver') + '</th><th>' + t('tp.nbNext') + '</th><th class="n">' + t('tp.nbDone') + '</th></tr>' + NB.rows.map((r) => '<tr><td>' + esc(tn(r.topic)) + '</td><td class="n">' + r.open + '</td><td class="n' + (r.overdue ? ' badtxt' : '') + '">' + r.overdue + '</td><td>' + (r.nextDue ? ctx.fmtDay(r.nextDue) : '–') + '</td><td class="n">' + r.resolved + '</td></tr>').join('') + '</table>' : '<p class="lead">' + t('tp.nbEmpty') + '</p>';
    const nbSec = sec('nb', t('tp.nbTitle'), nbT, t('tp.nbNote'));

    const html = navHtml + summary + weak + sections + mastery + mist + errs + time + proc + hist + nbSec;

    function bind() {
      const $ = (s) => document.getElementById(s);
      ctx.act('jump', (b) => { const e = $(b.dataset.to); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      ctx.act('sortM', (b) => { $('tp-mbody').innerHTML = masteryBody(b.dataset.k); document.querySelectorAll('[data-act=sortM]').forEach((x) => x.classList.toggle('on', x === b)); });
      ctx.act('assignTopic', async (b) => {
        const msg = $('asg-msg'); b.disabled = true;
        try {
          const spec = { mode: 'topic', topic: b.dataset.topic, n: 10, seed: BP.newSeed() }, built = BP.assemble(spec), refs = built.items.map((it) => [it.tpl, it.seed, it.diff, it.ctxSeed === undefined ? null : it.ctxSeed, it.q === undefined ? null : it.q]);
          await ctx.call('createAssignment', { studentId: id, spec: built.spec, refs, note: t('tp.asgNote'), dueAt: null });
          b.textContent = t('tp.assigned'); msg.className = 'note oktxt'; msg.textContent = t('tp.assignedMsg', { t: tn(b.dataset.topic) });
        } catch (x) { b.disabled = false; msg.className = 'note err'; msg.textContent = t('t.createFail') + ' ' + (x.message || x); }
      });

      // error list: filters, lazy pages, lazy question rebuild
      const PAGE = 40, f = { topic: '', section: '', attemptId: '', kind: '', tag: '' }, box = $('err-rows'), cache = {}; let list = [], shownN = 0;
      const ids = { topic: 'f-topic', section: 'f-section', attemptId: 'f-attempt', kind: 'f-kind', tag: 'f-tag' };
      const row = (e) => {
        const a = attemptBy[e.attemptId], k = E.indexOf(e);
        return '<details class="errrow" data-e="' + k + '"><summary><span>' + (a ? ctx.fmtDate(e.at) : '') + '</span><span>' + (a ? esc(ctx.specName(a.spec)) : '') + '</span><span>' + (e.idx + 1) + '</span><span>' + esc(tn(e.topic)) + '</span><span>' + e.diff + '</span><span class="' + (e.kind === 'blank' ? 'mute' : 'badtxt') + '">' + (e.kind === 'blank' ? t('q.blank') : t('q.wrong') + (e.chosen !== null ? ' ' + LET()[e.chosen] : '')) + '</span><span class="n">' + (e.timeSec ? f0(e.timeSec) : '') + '</span><span>' + (e.tag ? esc(diag(e.tag)) : '') + '</span></summary><div class="errbody"></div></details>';
      };
      const draw = (more) => {
        if (!more) { list = S.filterErrors(E, f); shownN = 0; box.innerHTML = ''; }
        const part = list.slice(shownN, shownN + PAGE); shownN += part.length; box.insertAdjacentHTML('beforeend', part.map(row).join(''));
        $('err-count').textContent = t('tp.errCount', { a: shownN, b: list.length, c: E.length });
        const mb = $('err-more'); mb.hidden = shownN >= list.length; mb.textContent = t('tp.showMore', { n: Math.min(PAGE, list.length - shownN) });
        if (!list.length) box.innerHTML = '<p class="lead">' + t('tp.noErrors') + '</p>';
      };
      Object.keys(ids).forEach((k) => $(ids[k]).addEventListener('change', (ev) => { f[k] = ev.target.value; draw(false); }));
      ctx.act('errMore', () => draw(true));
      ctx.act('tagErr', (b) => { Object.keys(ids).forEach((k) => { f[k] = ''; $(ids[k]).value = ''; }); f.tag = b.dataset.tag; $('f-tag').value = f.tag; draw(false); $('tp-err').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      box.addEventListener('toggle', (ev) => {
        const det = ev.target; if (!det.classList.contains('errrow') || !det.open || det.dataset.done) return; det.dataset.done = '1';
        const e = E[+det.dataset.e], a = attemptBy[e.attemptId], body = det.querySelector('.errbody');
        try {
          const items = cache[a.id] || (cache[a.id] = ctx.itemsOf(a)), i = e.idx;
          body.innerHTML = BP.ui.screen(items, [i], () => ({ sel: e.chosen, reveal: true, review: true, flagged: !!(a.flags || {})[i], note: (a.notes || {})[i], time: e.timeSec, hint: !!(a.hints || {})[i], byTeacher: true, openSol: 3 }), { lang, review: true, meta: true }) + '<p><a href="#/review/' + esc(a.id) + '">' + t('t.openReview') + '</a></p>';
        } catch (x) { console.warn(x); body.innerHTML = '<p class="err">' + t('tp.noRebuild') + '</p>'; }
      }, true);
      draw(false);
    }
    return { html, bind };
  }

  async function student(ctx, id) {
    const esc = ctx.esc, t = ctx.t, d = await BP.cabinet.load(ctx, id), students = await ctx.soft('listStudents', []);
    const s = students.find((x) => x.id === id) || {}, name = s.name || (d.attempts[0] && d.attempts[0].userName) || id;
    const D = await detail(ctx, d, id);
    ctx.setPage('<main class="page wide"><p class="crumb"><a href="#/teacher">← ' + t('nav.students') + '</a></p><div class="phead"><div><h1>' + esc(name) + '</h1><p class="mute">' + esc(s.email || '') + (s.email ? ' · ' : '') + t('t.attemptsN', { n: d.attempts.length }) + '</p></div><div class="pact">' + (d.attempts.find((a) => a.status === 'active') ? '<a class="btn" href="#/teacher/live/' + encodeURIComponent(d.attempts.find((a) => a.status === 'active').id) + '">' + t('lv.watchLive') + '</a> ' : '') + '<button type="button" data-act="compare">' + t('t.compareBtn') + '</button></div></div><p id="cmp-msg" class="err"></p>' + ctx.warnings() +
      D.html +
      '<p class="io"><button type="button" class="link" data-act="csvAttempts">' + t('t.csvAttempts') + '</button><button type="button" class="link" data-act="csvItems">' + t('t.csvItems') + '</button></p></main>');
    D.bind();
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
