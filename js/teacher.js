/* Teacher cabinet: students, live attempts, assignments, student detail (tabs), attempt comparison, CSV export. ctx comes from app.js. */
(function (BP) {
  'use strict';
  const S = BP.stats, ORDER = BP.ASSEMBLE.SECTION_ORDER, I = BP.i18n;
  const pc = (x) => Math.round(100 * x) + '%';
  const sgn = (x, d) => (x > 0 ? '+' : '') + (d === undefined ? I.num(x) : x.toFixed(d));
  const sd = (x) => (x > 0 ? '+' : x < 0 ? '−' : '') + I.num(Math.abs(x), 1); // signed delta, one decimal, locale comma
  const modeLabel = (ctx, a) => ctx.esc(ctx.specName(a.spec));
  const base = () => location.href.split('#')[0].replace(/\?.*$/, '');
  const linkOf = (id) => base() + '#/exam?a=' + encodeURIComponent(id);
  const FRESH = 120000; // an attempt updated within 2 minutes counts as "now on the site"
  const gid = (a) => a.assignmentId || (a.spec && a.spec.assignmentId);
  const refsOf = (built) => built.items.map((it) => [it.tpl, it.seed, it.diff, it.ctxSeed === undefined ? null : it.ctxSeed, it.q === undefined ? null : it.q]);

  /** violation type string (stored in English by the exam page) -> text in the UI language; unknown types are shown as stored */
  const vioName = (type) => { const k = 'vio.' + String(type).replace(/\s+/g, '_'); return I.D[k] ? BP.t(k) : String(type); };
  BP.vioName = vioName;

  /** o = {mode, topics:[..], n (per topic), diff}; returns {spec, refs}. Several topics: refs of each topic one after another. */
  function buildAsg(o) {
    if (o.mode !== 'topic') { const b = BP.assemble({ mode: o.mode, seed: BP.newSeed() }); return { spec: b.spec, refs: refsOf(b) }; }
    const seed = BP.newSeed(); let refs = [];
    o.topics.forEach((tp) => { const sp = { mode: 'topic', topic: tp, n: o.n, seed: seed + '/' + tp }; if (o.diff) sp.diff = o.diff; refs = refs.concat(refsOf(BP.assemble(sp))); });
    const spec = { mode: 'topic', topic: o.topics[0], n: refs.length, seed }; if (o.topics.length > 1) spec.topics = o.topics.slice(); if (o.diff) spec.diff = o.diff;
    return { spec, refs };
  }
  /** status of assignment g for one student from the attempts linked to it: {k:'new'|'prog'|'done', a: attempt} */
  function asgState(g, uid, attempts) {
    const mine = attempts.filter((a) => a.userId === uid && gid(a) === g.id), fin = mine.filter((a) => a.status === 'finished').sort((a, b) => (b.finishedAt || b.startedAt) - (a.finishedAt || a.startedAt))[0];
    if (fin) return { k: 'done', a: fin };
    const act = mine.find((a) => a.status === 'active'); return act ? { k: 'prog', a: act } : { k: 'new' };
  }
  const ST_KEY = { new: 'ta.stNew', prog: 'ta.stProg', done: 'ta.stDone' };
  const forStudent = (g, uid) => !g.studentId || g.studentId === uid;
  async function copyText(text, input) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { try { if (input) input.select(); return document.execCommand('copy'); } catch (x) { return false; } }
  }
  /** weakest topics (up to 3) of a student from his stored answers */
  async function weakTopics(ctx, uid) {
    const res = await ctx.soft('listItemResults', [], { userId: uid });
    return S.weakAreas(res, { penOf: BP.cabinet.penOf, limit: 3 }).topics.map((w) => w.key);
  }

  function attemptsCsv(ctx, attempts) {
    return S.csv(attempts.map((a) => ({
      attempt_id: a.id, user_id: a.userId, student: a.userName, mode: a.spec.mode, topic: a.spec.topic || '', status: a.status, assignment_id: gid(a) || '',
      started_at: new Date(a.startedAt).toISOString(), finished_at: a.finishedAt ? new Date(a.finishedAt).toISOString() : '', minutes: a.finishedAt ? Math.round((a.finishedAt - a.startedAt) / 600) / 100 : '',
      questions: a.score ? a.score.total : '', raw_score: a.score ? a.score.raw : '', correct: a.score ? a.score.correct : '', wrong: a.score ? a.score.wrong : '', blank: a.score ? a.score.blank : '', violations: (a.violations || []).length,
    })));
  }

  /** "Practice exam: 14,0 of 50 in the latest vs 7,3 in the first (+6,7)" for one comparable group of attempts (S.modeTrend row) */
  function trendLine(ctx, x) {
    const t = ctx.t, c = x.delta > 0 ? 'oktxt' : x.delta < 0 ? 'badtxt' : 'mute';
    return t('ta.trendLine', { m: ctx.esc(ctx.specName(x.spec)), l: ctx.num(x.last, 1), t: x.total, f: ctx.num(x.first, 1), d: '<b class="' + c + '">' + sd(x.delta) + '</b>', n: x.count });
  }
  const trendHtml = (ctx, attempts) => { const g = S.modeTrend(attempts).filter((x) => x.count >= 2); return g.length ? g.slice(0, 4).map((x) => trendLine(ctx, x)).join('<br>') : '<span class="mute">' + ctx.t('ta.trendNone') + '</span>'; };

  /** status badge + due text of assignment g for student uid */
  function asgBadge(ctx, g, uid, attempts, now) {
    const t = ctx.t, st = asgState(g, uid, attempts), late = g.dueAt && g.dueAt < now && st.k !== 'done';
    const b = '<span class="st st-' + st.k + '">' + t(ST_KEY[st.k]) + '</span>';
    const sc = st.k === 'done' && st.a.score ? ' <span class="mute">' + ctx.num(st.a.score.raw, 1) + ' / ' + st.a.score.total + '</span>' : '';
    const due = st.k === 'done' ? '' : g.dueAt ? '<div class="' + (late ? 'badtxt' : 'mute') + '">' + t('home.due', { d: ctx.fmtDay(g.dueAt) }) + (late ? ', ' + t('ta.overdue') : '') + '</div>' : '<div class="mute">' + t('ta.noDue') + '</div>';
    return b + sc + due;
  }

  async function home(ctx) {
    const esc = ctx.esc, t = ctx.t, num = ctx.num, ago = (x) => (x ? I.ago(x) : t('t.never'));
    let [students, attempts, asgs] = await Promise.all([ctx.soft('listStudents', []), ctx.soft('listAttempts', [], { all: true }), ctx.soft('listAssignments', [], {})]);
    const isStudent = new Set(students.map((s) => s.id)); attempts = attempts.filter((a) => isStudent.has(a.userId)); // teacher accounts' own attempts (e.g. the guest) are not students' work
    const results = await Promise.all(students.map((s) => ctx.soft('listItemResults', [], { userId: s.id })));
    const pred = students.map((s, i) => (results[i].length ? S.predict(results[i], { penOf: BP.cabinet.penOf }) : null));
    const weak = results.map((r) => S.weakAreas(r, { limit: 3 }).topics);
    const lastDone = (id) => attempts.filter((a) => a.userId === id && a.status === 'finished' && a.score).sort((a, b) => (b.finishedAt || b.startedAt) - (a.finishedAt || a.startedAt))[0];
    let live = attempts.filter((a) => a.status === 'active');
    const stName = (id) => { const s = students.find((x) => x.id === id); return s ? s.name || s.email : id; };
    const asgName = (g) => esc(ctx.specName(g.spec)) + ' <span class="mute">' + (g.refs ? g.refs.length : '') + ' ' + t('t.qShort') + '</span>';
    const enc = encodeURIComponent;

    // ----- students table -----
    const asgCell = (s, now) => {
      const mine = asgs.filter((g) => forStudent(g, s.id)).map((g) => ({ g, st: asgState(g, s.id, attempts) }));
      const open = mine.filter((x) => x.st.k !== 'done').sort((a, b) => (a.st.k === 'prog' ? 0 : 1) - (b.st.k === 'prog' ? 0 : 1) || (a.g.dueAt || 9e15) - (b.g.dueAt || 9e15)), x = open[0] || mine[0];
      if (!x) return '<span class="mute">' + t('ta.noAsgShort') + '</span>';
      return asgBadge(ctx, x.g, s.id, attempts, now) + '<div>' + asgName(x.g) + (open.length > 1 ? ' <span class="mute">' + t('ta.moreAsg', { n: open.length - 1 }) + '</span>' : '') + '</div>';
    };
    const stRow = (s, i, now) => {
      const ld = lastDone(s.id), href = '#/teacher/student/' + enc(s.id), P = pred[i];
      const lastAct = Math.max(s.lastActive || 0, ...attempts.filter((a) => a.userId === s.id).map((a) => a.updatedAt || a.finishedAt || a.startedAt || 0));
      const act = attempts.find((a) => a.userId === s.id && a.status === 'active' && now - (a.updatedAt || a.startedAt) < FRESH);
      const badge = act ? ' <a class="lvb" href="#/teacher/live/' + enc(act.id) + '" title="' + esc(t('ta.liveTip')) + '">' + t('ta.liveTest') + '</a>' : now - lastAct < FRESH ? ' <span class="lvb off">' + t('ta.onSite') + '</span>' : '';
      return '<tr><td><a href="' + href + '">' + esc(s.name || s.email || t('t.noName')) + '</a>' + badge + '</td><td>' + (lastAct ? ago(lastAct) : t('t.never')) + '</td>' +
        '<td title="' + esc(t('tip.pred')) + '">' + (P ? '<span class="' + (P.score >= P.threshold ? 'oktxt' : 'badtxt') + '">' + t('ta.predLine', { s: '<b>' + Math.round(P.score) + '</b>', thr: P.threshold }) + '</span>' + (P.provisional ? '<div class="mute" title="' + esc(t('t.provTip')) + '">' + t('ta.prov') + '</div>' : '') : '<span class="mute">–</span>') + '</td>' +
        '<td>' + asgCell(s, now) + '</td><td>' +
        (ld ? '<a href="#/review/' + esc(ld.id) + '">' + num(ld.score.raw, 1) + ' / ' + ld.score.total + '</a> <span class="mute">' + esc(ctx.specName(ld.spec)) + ', ' + ago(ld.finishedAt || ld.startedAt) + '</span>' : '<span class="mute">–</span>') + '</td><td>' +
        (weak[i].length ? weak[i].map((w) => esc(ctx.topicName(w.key)) + ' <span class="badtxt">' + Math.round(w.mastery) + '</span>').join(' · ') : '<span class="mute">–</span>') + '</td><td><a href="' + href + '">' + t('tp.more') + '</a></td></tr>';
    };
    const studentsRows = () => { const now = Date.now(); return students.length ? students.map((s, i) => stRow(s, i, now)).join('') : '<tr><td colspan="7" class="mute">' + t('t.noStudents') + '</td></tr>'; };

    // ----- assignments table: status computed from the attempts linked to each assignment -----
    const asgRows = () => {
      const now = Date.now();
      return asgs.map((g) => {
        const targets = g.studentId ? [g.studentId] : students.map((s) => s.id), sts = targets.map((u) => asgState(g, u, attempts)), nDone = sts.filter((x) => x.k === 'done').length, nProg = sts.filter((x) => x.k === 'prog').length;
        const status = g.studentId ? asgBadge(ctx, g, g.studentId, attempts, now) : '<b>' + t('ta.doneOf', { a: nDone, b: targets.length }) + '</b>' + (nProg ? ' <span class="mute">· ' + t('ta.inProg', { n: nProg }) + '</span>' : '') +
          (g.dueAt ? '<div class="' + (g.dueAt < now && nDone < targets.length ? 'badtxt' : 'mute') + '">' + t('home.due', { d: ctx.fmtDay(g.dueAt) }) + '</div>' : '<div class="mute">' + t('ta.noDue') + '</div>');
        return '<tr><td>' + ctx.fmtDate(g.createdAt) + '</td><td>' + asgName(g) + (g.note ? '<div class="mute">' + esc(g.note) + '</div>' : '') + '</td><td>' + (g.studentId ? esc(stName(g.studentId)) : t('t.allStudents')) + '</td><td>' + status + '</td><td><button type="button" class="link" data-act="copyLink" data-link="' + esc(linkOf(g.id)) + '">' + t('ta.copyLink') + '</button> <span class="cpmsg oktxt" role="status"></span></td></tr>';
      }).join('');
    };
    const asgSection = () => (asgs.length ? '<h2 class="sec">' + t('ta.asgList') + ' <span class="mute">(' + asgs.length + ')</span></h2><table class="t"><tr><th>' + t('t.created') + '</th><th>' + t('t.test') + '</th><th>' + t('t.forWhom') + '</th><th>' + t('ta.status') + '</th><th></th></tr><tbody id="asg-body">' + asgRows() + '</tbody></table>' : '');

    // ----- assignment form -----
    const topicBoxes = ORDER.map((sec) => {
      const ts = Object.keys(BP.TOPICS).filter((k) => BP.TOPICS[k].section === sec && Object.values(BP.templates).some((x) => x.topic === k));
      return ts.length ? '<div class="tg"><b>' + esc(ctx.tx(BP.SECTIONS[sec], ctx.lang())) + '</b>' + ts.map((k) => '<label class="chk"><input type="checkbox" name="a-t" value="' + k + '"> ' + esc(ctx.topicName(k)) + (Object.values(BP.templates).filter((x) => x.topic === k).every((x) => x.practiceOnly) ? ' <span class="mute">(' + t('home.practiceOnly') + ')</span>' : '') + '</label>').join('') + '</div>' : '';
    }).join('');

    ctx.setPage('<main class="page wide"><div class="phead"><div><h1>' + t('nav.students') + '</h1><p class="mute">' + t('t.summary', { s: students.length, a: attempts.length }) + '</p></div><div class="pact"><button type="button" class="pri" data-act="toggleAsg" id="asgbtn" aria-expanded="false">' + t('ta.newAsg') + '</button></div></div>' + ctx.warnings() +
      '<section id="asgbox" hidden><form id="asg" class="asg"><label>' + t('t.test') + ' <select id="a-mode"><option value="official">' + t('t.optOfficial') + '</option><option value="short25">' + t('t.optShort25') + '</option><option value="short15">' + t('t.optShort15') + '</option><option value="topic">' + t('mode.topic') + '</option><option value="weak">' + t('ta.modeWeak') + '</option></select></label>' +
      '<label>' + t('t.forWhom') + ' <select id="a-student"><option value="">' + t('t.allStudents') + '</option>' + students.map((s) => '<option value="' + esc(s.id) + '">' + esc(s.name || s.email || s.id) + '</option>').join('') + '</select></label>' +
      '<label>' + t('ta.dueOpt') + ' <input type="date" id="a-due"><small class="mute">' + t('ta.dueHint') + '</small></label><label class="wide">' + t('t.note') + ' <input id="a-note" maxlength="300" placeholder="' + t('t.optional') + '"></label>' +
      '<div id="a-topic-box" class="topicbox" hidden><b>' + t('ta.topics') + '</b><div class="tgs">' + topicBoxes + '</div></div>' +
      '<p id="a-weak-note" class="note" hidden>' + t('ta.weakNoteForm') + '</p>' +
      '<span id="a-cnt-box" hidden><label>' + t('ta.perTopic') + ' <select id="a-n"><option>3</option><option selected>5</option><option>10</option><option>15</option><option>20</option></select></label> <label id="a-diff-box">' + t('home.difficulty') + ' <select id="a-diff"><option value="">' + t('home.mixed') + '</option><option value="1">' + t('home.d1') + '</option><option value="2">' + t('home.d2') + '</option><option value="3">' + t('home.d3') + '</option></select></label></span>' +
      '<button type="submit" class="pri">' + t('t.create') + '</button></form><div id="a-out" role="status"></div></section>' +
      '<table class="t students"><tr><th>' + t('t.name') + '</th><th>' + t('t.lastActive') + '</th><th>' + t('t.predicted') + '</th><th>' + t('ta.colAsg') + '</th><th>' + t('tp.lastTest') + '</th><th title="' + esc(t('tp.weakTip')) + '">' + t('tp.weak3') + '</th><th></th></tr><tbody id="st-body">' + studentsRows() + '</tbody></table>' +
      '<section id="livebox" hidden><h2 class="sec">' + t('t.live') + '</h2><div id="live"></div></section>' + asgSection() +
      '<p class="io"><button type="button" class="link" data-act="csvAttempts">' + t('t.csvAttempts') + '</button><button type="button" class="link" data-act="csvItems">' + t('t.csvItems') + '</button></p></main>');

    const $ = (s) => document.querySelector(s);
    const drawStudents = () => { const b = $('#st-body'); if (b) b.innerHTML = studentsRows(); const a = $('#asg-body'); if (a) a.innerHTML = asgRows(); };

    // ----- live panel: shown only while somebody is taking a test -----
    const drawLive = () => {
      const now = Date.now(), box = document.getElementById('live'); if (!box) return;
      live = live.filter((a) => a.status === 'active').sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
      document.getElementById('livebox').hidden = !live.length;
      box.innerHTML = live.length ? '<table class="t"><tr><th>' + t('t.student') + '</th><th>' + t('t.test') + '</th><th>' + t('t.progress') + '</th><th class="n">' + t('t.timeLeft') + '</th><th class="n">' + t('cab.winEvents') + '</th><th>' + t('t.update') + '</th><th></th></tr>' + live.map((a) => {
        const l = S.live(a, now), pct = l.total ? Math.round(100 * l.answered / l.total) : 0;
        return '<tr><td><a href="#/teacher/student/' + enc(a.userId) + '">' + esc(a.userName || stName(a.userId)) + '</a></td><td>' + modeLabel(ctx, a) + '</td><td><span class="pbar"><i style="width:' + pct + '%"></i></span> ' + l.answered + ' / ' + l.total + '</td><td class="n">' +
          (l.left === null ? ctx.mmss(l.elapsed) + ' ' + t('t.elapsed') : l.left <= 0 ? '<span class="badtxt">' + t('t.timeUp') + '</span>' : ctx.mmss(l.left)) + '</td><td class="n' + (l.violations ? ' badtxt' : '') + '">' + l.violations + '</td><td>' + ago(l.seen) + '</td><td><a class="btn" href="#/teacher/live/' + enc(a.id) + '">' + t('lv.watch') + '</a></td></tr>';
      }).join('') + '</table>' : '';
    };
    drawLive();
    const tick = setInterval(drawLive, 1000), tick2 = setInterval(drawStudents, 20000);
    let unsub = null;
    try {
      const u = ctx.store.subscribeAttempts && ctx.store.subscribeAttempts((a) => {
        if (!a) return;
        const i = attempts.findIndex((x) => x.id === a.id); if (i >= 0) attempts[i] = a; else if (isStudent.has(a.userId)) attempts.unshift(a);
        live = attempts.filter((x) => x.status === 'active'); drawLive(); drawStudents();
      });
      Promise.resolve(u).then((f) => { unsub = f; });
    } catch (e) { /* no realtime: the list refreshes below */ }
    const poll = setInterval(async () => { const fresh = await ctx.soft('listAttempts', null, { all: true }); if (fresh) { attempts.length = 0; fresh.filter((a) => isStudent.has(a.userId)).forEach((a) => attempts.push(a)); live = attempts.filter((x) => x.status === 'active'); drawLive(); drawStudents(); } }, 30000);
    ctx.onLeave(() => { clearInterval(tick); clearInterval(tick2); clearInterval(poll); if (typeof unsub === 'function') unsub(); });

    // ----- form behaviour -----
    const mode = () => $('#a-mode').value;
    const syncForm = () => {
      const m = mode(); $('#a-topic-box').hidden = m !== 'topic'; $('#a-weak-note').hidden = m !== 'weak'; $('#a-cnt-box').hidden = m !== 'topic' && m !== 'weak'; $('#a-diff-box').hidden = m !== 'topic';
    };
    ctx.act('toggleAsg', () => { const b = $('#asgbox'); b.hidden = !b.hidden; $('#asgbtn').setAttribute('aria-expanded', !b.hidden); });
    $('#a-mode').addEventListener('change', () => { $('#a-n').value = mode() === 'topic' ? '10' : '5'; syncForm(); });
    const hp = new URLSearchParams(location.hash.split('?')[1] || ''); // #/teacher?s=<student>&t=<topic,topic>|w=1 opens the form prefilled
    if (hp.get('s') || hp.get('t') || hp.get('w')) {
      $('#asgbox').hidden = false; $('#asgbtn').setAttribute('aria-expanded', 'true');
      if (hp.get('s') && students.some((s) => s.id === hp.get('s'))) $('#a-student').value = hp.get('s');
      if (hp.get('w')) { $('#a-mode').value = 'weak'; } else if (hp.get('t')) { $('#a-mode').value = 'topic'; $('#a-n').value = '10'; const want = hp.get('t').split(','); document.querySelectorAll('input[name=a-t]').forEach((c) => { c.checked = want.indexOf(c.value) >= 0; }); }
    }
    syncForm();
    $('#asg').addEventListener('submit', async (e) => {
      e.preventDefault();
      const out = $('#a-out'), btn = e.target.querySelector('button[type=submit]'), sid = $('#a-student').value || null, m = mode(), n = +$('#a-n').value; btn.disabled = true;
      const fail = (msg) => { out.innerHTML = '<p class="err">' + esc(msg) + '</p>'; btn.disabled = false; };
      try {
        let o, topics = [];
        if (m === 'weak') {
          if (!sid) return fail(t('ta.pickWeakStudent'));
          out.innerHTML = '<p class="note">' + t('t.building') + '</p>'; topics = await weakTopics(ctx, sid);
          if (!topics.length) return fail(t('ta.noWeakData'));
          o = { mode: 'topic', topics, n };
        } else if (m === 'topic') {
          topics = Array.from(document.querySelectorAll('input[name=a-t]:checked')).map((c) => c.value);
          if (!topics.length) return fail(t('ta.pickTopic'));
          o = { mode: 'topic', topics, n, diff: +$('#a-diff').value || 0 };
        } else o = { mode: m };
        out.innerHTML = '<p class="note">' + t('t.building') + '</p>';
        const b = buildAsg(o), due = $('#a-due').value ? new Date($('#a-due').value + 'T23:59:59').getTime() : null;
        const note = $('#a-note').value.trim() || (m === 'weak' ? t('ta.weakNote') : '');
        const r = await ctx.call('createAssignment', { studentId: sid, spec: b.spec, refs: b.refs, note, dueAt: due });
        const link = linkOf(r.id);
        out.innerHTML = '<div class="linkbox"><p><b>' + t('ta.created') + '</b></p><ul class="facts2"><li>' + t('t.test') + ': ' + esc(ctx.specName(b.spec)) + ' · ' + t('ta.nQ', { n: b.refs.length }) + '</li><li>' + t('t.forWhom') + ': ' + (sid ? esc(stName(sid)) : t('t.allStudents')) + '</li><li>' + t('t.due') + ': ' + (due ? '<b>' + ctx.fmtDay(due) + '</b>' : t('ta.noDue')) + '</li>' +
          (topics.length ? '<li>' + t('ta.topicsList') + ': ' + topics.map((k) => esc(ctx.topicName(k))).join(', ') + '</li>' : '') + '</ul><div class="row"><input id="a-link" readonly value="' + esc(link) + '" aria-label="' + esc(t('ta.linkLabel')) + '"><button type="button" class="pri" data-act="copyLink" data-link="' + esc(link) + '">' + t('ta.copyLink') + '</button><a class="btn" href="#/exam?a=' + enc(r.id) + '">' + t('t.startMyself') + '</a></div><p class="cpmsg oktxt" role="status"></p></div>';
        asgs = await ctx.soft('listAssignments', asgs, {}); // new row + status
        const old = $('#asg-body');
        if (old) drawStudents(); else { const holder = document.createElement('div'); holder.innerHTML = asgSection(); const anchor = $('.io'); while (holder.firstChild) anchor.parentNode.insertBefore(holder.firstChild, anchor); drawStudents(); }
      } catch (x) { return fail(t('t.createFail') + ' ' + (x.message || x)); }
      btn.disabled = false;
    });
    ctx.act('copyLink', async (b) => {
      const wrap = b.closest('.linkbox') || b.parentNode, msg = wrap.querySelector('.cpmsg') || b.nextElementSibling, inp = wrap.querySelector('input'), label = t('ta.copyLink');
      const ok = await copyText(b.dataset.link, inp);
      if (msg && msg.classList) msg.textContent = ok ? t('ta.linkCopied') : t('ta.copyFail');
      b.textContent = ok ? t('t.copied') : label; setTimeout(() => { b.textContent = label; if (msg && msg.classList) msg.textContent = ''; }, 3500);
    });
    ctx.act('csvAttempts', () => ctx.download('bocconi-attempts.csv', attemptsCsv(ctx, attempts)));
    ctx.act('csvItems', async () => ctx.download('bocconi-item-results.csv', S.csv(await ctx.call('listItemResults', {}))));
  }

  // ======================= teacher: full picture of one student =======================
  const f0 = (x) => Math.round(x);
  const dur = (s) => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(r).padStart(2, '0'); };
  const LET = () => BP.LETTERS || 'ABCDE';
  const TABS = [['over', 'ta.tabOver'], ['err', 'ta.tabErr'], ['topics', 'ta.tabTopics'], ['hist', 'ta.tabHist']];
  const tabNow = () => {
    const m = /[?&]tab=(\w+)/.exec(location.hash); let v = m && m[1];
    if (!TABS.some((x) => x[0] === v)) { try { v = localStorage.getItem('bp.tpTab'); } catch (e) { v = null; } }
    return TABS.some((x) => x[0] === v) ? v : 'over';
  };

  /** d = {attempts, results, asgs}; returns {html, bind()}. bind() wires the tabs, sortable table, error list and buttons after the page is in the DOM. */
  async function detail(ctx, d, id) {
    const esc = ctx.esc, t = ctx.t, num = ctx.num, lang = ctx.lang(), tn = ctx.topicName, now = Date.now(), res = d.results, asgList = (d.asgs || []).slice();
    const secName = (s) => esc(ctx.tx(BP.SECTIONS[s], lang));
    const diag = (tag) => { tag = String(tag).split('|')[0]; return BP.MISTAKES[tag] ? ctx.tx(BP.MISTAKES[tag], lang) : tag; };
    /** tags whose displayed text is identical become one entry (counts and topics summed, tag = 'a|b') */
    const mergeTags = (arr) => { const m = {}, out = []; arr.forEach((x) => { const k = diag(x.tag), e = m[k]; if (!e) { m[k] = Object.assign({}, x, { topics: Object.assign({}, x.topics) }); out.push(m[k]); } else { e.tag += '|' + x.tag; e.count += x.count; e.share += x.share || 0; Object.keys(x.topics || {}).forEach((q) => { e.topics[q] = (e.topics[q] || 0) + x.topics[q]; }); if ((x.last || 0) > (e.last || 0)) e.last = x.last; } }); return out.sort((a, b) => b.count - a.count); };
    const diagLine = (tag) => { const d = diag(tag).replace(/[.\s]+$/, ''); return d.charAt(0).toUpperCase() + d.slice(1) + '.'; }; // «Сравнили приблизительно и …»
    const attemptBy = {}; d.attempts.forEach((a) => { attemptBy[a.id] = a; });
    const aLabel = (a) => (a ? ctx.fmtDate(a.startedAt) + ' · ' + esc(ctx.specName(a.spec)) : '');
    const trendCell = (tr) => (!tr || tr.dir === null ? '<span class="mute" title="' + esc(t('cab.trendNeed')) + '">–</span>'
      : '<span class="tr ' + tr.dir + '" title="' + esc(t('cab.trendDetail', { a: f0(tr.recent), na: tr.nRecent, b: f0(tr.before), nb: tr.nBefore })) + '">' + (tr.dir === 'up' ? '↑' : tr.dir === 'down' ? '↓' : '→') + ' ' + (tr.delta > 0 ? '+' : '') + f0(tr.delta) + '</span>');
    const th = (k, cls) => '<th' + (cls ? ' class="' + cls + '"' : '') + '>' + t(k) + '</th>';
    const sec = (anchor, title, body, note) => '<section id="tp-' + anchor + '"><h2 class="sec">' + title + '</h2>' + (note ? '<p class="note">' + note + '</p>' : '') + body + '</section>';
    const enc = encodeURIComponent;

    const notebook = await ctx.soft('listNotebookAll', [], { userId: id });
    const hasRes = res.length > 0, noData = '<p class="lead">' + t('cab.noDataTeacher') + '</p>';
    const P = hasRes ? S.predict(res, { now, penOf: BP.cabinet.penOf }) : null, SM = S.summary(d.attempts), M = hasRes ? S.mastery(res, { now }) : {}, T = hasRes ? S.trend(res, { now }) : {}, TM = hasRes ? S.timing(res) : { byTopic: {}, slowCorrect: [] };
    const W = hasRes ? S.weakAreas(res, { now, limit: 6 }) : { topics: [], types: [] }, SS = hasRes ? S.sectionStats(res, { penOf: BP.cabinet.penOf }) : [], DS = hasRes ? S.diffStats(res) : [], MK = hasRes ? mergeTags(S.mistakes(res)) : [], E = hasRes ? S.errorList(res, d.attempts) : [];

    // ================= tab 1: overview =================
    const summary = hasRes ? '<section class="tpsum"><div><div class="label">' + t('cab.predicted') + '</div><div class="big" title="' + esc(t('tip.pred')) + '">' + num(P.score, 1) + ' <small>/ 50</small></div><div class="verd ' + (P.score >= P.threshold ? 'ok' : 'bad') + '">' + t(P.score >= P.threshold ? 'cab.above' : 'cab.below', { n: P.threshold, d: num(Math.abs(P.delta)) }) + '</div>' +
      (P.provisional ? '<p class="note">' + t('cab.provisional', { n: P.n }) + '</p>' : '') + '</div><dl class="facts"><dt>' + t('tp.trend') + '</dt><dd>' + trendHtml(ctx, d.attempts) + '</dd><dt>' + t('tp.tests') + '</dt><dd>' + SM.tests + ' <span class="mute">/ ' + t('tp.attemptsAll', { n: d.attempts.length }) + '</span></dd><dt>' + t('tp.questions') + '</dt><dd>' + SM.questions + ' <span class="mute">(' + t('tp.answersStored', { n: res.length }) + ')</span></dd><dt>' + t('tp.totalTime') + '</dt><dd>' + dur(SM.totalSec) + '</dd><dt>' + t('t.lastActive') + '</dt><dd>' + (SM.lastAt ? ctx.fmtDate(SM.lastAt) + ' <span class="mute">(' + I.ago(SM.lastAt) + ')</span>' : '–') + '</dd></dl></section>' : noData;

    const weakRow = (w, k, acts) => {
      const tp = BP.templates[w.tpl], name = w.kind === 'type' ? esc(tp && tp.type ? ctx.tx(tp.type, lang) : w.key) + ' <span class="mute">' + esc(tn(w.topic)) + '</span>' : esc(tn(w.key));
      const wt = mergeTags(w.tags).slice(0, 2), tags = wt.length ? wt.map((x) => '<div class="tagline"><b>' + x.count + '×</b> ' + esc(diagLine(x.tag)) + '</div>').join('') : '<span class="mute">' + t('tp.noTags') + '</span>';
      return '<tr><td class="n">' + (k + 1) + '</td><td>' + name + '</td><td>' + BP.cabinet.bar100(w.mastery) + '</td><td class="n"><b>' + f0(w.mastery) + '</b></td><td class="n" title="' + esc(t('cab.cwb', { c: w.correct, w: w.wrong, b: w.blank })) + '">' + w.correct + '/' + w.n + ' <span class="mute">' + f0(100 * w.acc) + '%</span></td><td class="n">' + (w.avgSec ? f0(w.avgSec) : '') + '</td><td>' + trendCell(w.trend) + '</td><td class="wide">' + tags + '</td><td><button type="button" data-act="assignTopic" data-topic="' + esc(w.topic) + '">' + t('tp.assignTrain') + '</button></td></tr>';
    };
    const weakHead = (first) => '<tr><th class="n">#</th><th>' + first + '</th><th>' + t('cab.mastery100') + '</th><th class="n">' + t('cab.value') + '</th><th class="n">' + t('tp.accNN') + '</th><th class="n" title="' + esc(t('cab.secPerQ')) + '">' + t('tp.avgSec') + '</th><th>' + t('cab.trend') + '</th><th>' + t('tp.topMist') + '</th><th></th></tr>';
    const msgBox = '<p class="asg-msg note" role="status"></p>';
    const weakTop = hasRes ? sec('weak', t('tp.weakTitle'), '<p class="pact2"><button type="button" class="pri" data-act="assignWeak"' + (W.topics.length ? '' : ' disabled') + '>' + t('ta.giveWeak') + '</button> <a href="#/teacher?s=' + enc(id) + '&w=1">' + t('ta.setup') + '</a></p>' +
      '<table class="t weakt">' + weakHead(t('rv.topic')) + (W.topics.slice(0, 3).map(weakRow).join('') || '<tr><td colspan="9" class="mute">' + t('tp.noWeak') + '</td></tr>') + '</table>' + msgBox +
      (W.topics.length > 3 || W.types.length ? '<p class="note"><button type="button" class="link" data-act="goTab" data-tab="topics">' + t('ta.allWeak') + '</button></p>' : ''), t('tp.weakNote')) : '';

    const asgTable = () => {
      if (!asgList.length) return '<p class="lead">' + t('ta.noAsg') + '</p>';
      const nw = Date.now();
      return '<table class="t"><tr><th>' + t('t.test') + '</th><th>' + t('ta.status') + '</th><th></th></tr>' + asgList.map((g) => '<tr><td>' + esc(ctx.specName(g.spec)) + ' <span class="mute">' + (g.refs ? g.refs.length : '') + ' ' + t('t.qShort') + ' · ' + ctx.fmtDay(g.createdAt) + '</span>' + (g.note ? '<div class="mute">' + esc(g.note) + '</div>' : '') + '</td><td>' + asgBadge(ctx, g, id, d.attempts, nw) + '</td><td><button type="button" class="link" data-act="copyLink" data-link="' + esc(linkOf(g.id)) + '">' + t('ta.copyLink') + '</button> <span class="cpmsg oktxt" role="status"></span></td></tr>').join('') + '</table>';
    };
    const recent = d.attempts.slice().sort((a, b) => b.startedAt - a.startedAt).slice(0, 5);
    const recentT = recent.length ? '<table class="t"><tr>' + th('cab.date') + th('cab.test') + th('cab.score', 'n') + th('cab.winEvents', 'n') + '<th></th></tr>' + recent.map((a) => {
      const fin = a.status === 'finished', v = (a.violations || []).length;
      return '<tr><td>' + ctx.fmtDate(a.startedAt) + '</td><td>' + esc(ctx.specName(a.spec)) + (gid(a) ? ' <span class="tag">' + t('cab.assigned') + '</span>' : '') + '</td><td class="n">' + (a.score ? num(a.score.raw, 1) + ' / ' + a.score.total : '<span class="mute">' + t('ta.inProgress') + '</span>') + '</td><td class="n' + (v ? ' badtxt' : '') + '">' + v + '</td><td>' + (fin ? '<a href="#/review/' + esc(a.id) + '">' + t('home.review') + '</a>' : a.status === 'active' ? '<a href="#/teacher/live/' + enc(a.id) + '">' + t('lv.watch') + '</a>' : '') + '</td></tr>';
    }).join('') + '</table><p class="note"><button type="button" class="link" data-act="goTab" data-tab="hist">' + t('ta.allHist') + '</button></p>' : '<p class="lead">' + t('cab.noAttempts') + '</p>';
    const paneOver = summary + weakTop + sec('asg', t('ta.studentAsg'), '<div id="st-asg">' + asgTable() + '</div>') + sec('recent', t('ta.recent'), recentT);

    // ================= tab 2: mistakes =================
    const mist = hasRes ? sec('mist', t('tp.mistTitle'), MK.length ? '<table class="t mistt"><tr>' + th('cab.times', 'n') + th('cab.share', 'n') + '<th>' + t('tp.diagnosis') + '</th><th>' + t('cab.where') + '</th><th>' + t('tp.lastSeen') + '</th><th></th></tr>' + MK.map((m) => {
      const where = Object.entries(m.topics).sort((a, b) => b[1] - a[1]).map(([k, n]) => esc(tn(k)) + ' (' + n + ')').join(', ');
      return '<tr data-act="tagErr" data-tag="' + esc(m.tag) + '" class="clk"><td class="n">' + m.count + '</td><td class="n">' + f0(100 * m.share) + '%</td><td>' + esc(diagLine(m.tag)) + '</td><td>' + where + '</td><td>' + (m.last ? ctx.fmtDate(m.last) : '') + '</td><td><button type="button" class="link" data-act="tagErr" data-tag="' + esc(m.tag) + '">' + t('tp.showQs') + '</button></td></tr>';
    }).join('') + '</table>' : '<p class="lead">' + t('cab.noMistakes') + '</p>', t('tp.mistNote')) : '';
    const opt = (v, l, on) => '<option value="' + esc(v) + '"' + (on ? ' selected' : '') + '>' + l + '</option>';
    const uniq = (f) => [...new Set(E.map(f).filter(Boolean))];
    const errAttempts = uniq((e) => e.attemptId).filter((x) => attemptBy[x]);
    const filters = '<div class="filt"><label>' + t('rv.topic') + ' <select id="f-topic">' + opt('', t('tp.any')) + uniq((e) => e.topic).sort((a, b) => (tn(a) < tn(b) ? -1 : 1)).map((k) => opt(k, esc(tn(k)))).join('') + '</select></label>' +
      '<label>' + t('rv.section') + ' <select id="f-section">' + opt('', t('tp.any')) + ORDER.filter((s) => E.some((e) => e.section === s)).map((s) => opt(s, secName(s))).join('') + '</select></label>' +
      '<label>' + t('cab.test') + ' <select id="f-attempt">' + opt('', t('tp.any')) + errAttempts.map((x) => opt(x, aLabel(attemptBy[x]))).join('') + '</select></label>' +
      '<label>' + t('tp.kind') + ' <select id="f-kind">' + opt('', t('tp.any')) + opt('wrong', t('q.wrong')) + opt('blank', t('q.blank')) + '</select></label>' +
      '<label>' + t('tp.tag') + ' <select id="f-tag">' + opt('', t('tp.any')) + mergeTags(uniq((e) => e.tag).map((x) => ({ tag: x, count: 0, share: 0, topics: {} }))).map((x) => opt(x.tag, esc(diag(x.tag.split('|')[0]).slice(0, 70)))).join('') + '</select></label></div>';
    const errs = hasRes ? sec('err', t('tp.errTitle'), filters + '<p class="note" id="err-count" role="status"></p><div class="errhead"><span>' + t('cab.date') + '</span><span>' + t('cab.test') + '</span><span>#</span><span>' + t('rv.topic') + '</span><span>' + t('tp.lv') + '</span><span>' + t('tp.result') + '</span><span class="n">' + t('u.s') + '</span><span>' + t('tp.diagnosis') + '</span></div><div id="err-rows"></div><p><button type="button" id="err-more" data-act="errMore" hidden></button></p>', t('tp.errNote')) : '';
    const paneErr = hasRes ? mist + errs : noData;

    // ================= tab 3: topics =================
    const weakTypes = hasRes ? sec('weakt', t('tp.weakTypes'), '<table class="t weakt">' + weakHead(t('tp.qType')) + (W.types.map(weakRow).join('') || '<tr><td colspan="9" class="mute">' + t('tp.noWeak') + '</td></tr>') + '</table>' + msgBox) : '';
    const weakAllTopics = hasRes && W.topics.length > 3 ? '<h3>' + t('tp.weakTopics') + '</h3><table class="t weakt">' + weakHead(t('rv.topic')) + W.topics.map(weakRow).join('') + '</table>' + msgBox : '';
    const secT = '<table class="t"><tr>' + th('rv.section') + th('cab.answers', 'n') + th('tp.acc', 'n') + th('tp.blankRate', 'n') + th('tp.avgSec', 'n') + '<th class="n" title="P(correct) − P(wrong) × penalty">' + t('cab.ppq') + '</th>' + th('tp.pointsSum', 'n') + '<th class="n" title="' + esc(t('tp.penTip')) + '">' + t('tp.penLost') + '</th><th>' + t('tp.hint') + '</th></tr>' +
      SS.map((x) => '<tr><td>' + secName(x.section) + '</td><td class="n">' + x.n + '</td><td class="n">' + f0(100 * x.acc) + '%</td><td class="n">' + f0(100 * x.blankRate) + '%</td><td class="n">' + (x.avgSec ? f0(x.avgSec) : '') + '</td><td class="n">' + num(x.ppq, 2) + '</td><td class="n">' + num(x.points, 1) + '</td><td class="n' + (x.penLost > 0 ? ' badtxt' : '') + '">' + (x.penLost ? '−' + num(x.penLost, 2) : '0') + '</td><td>' + (x.guessHurts ? '<span class="badtxt">' + t('tp.guessHurts') + '</span>' : '<span class="mute">–</span>') + '</td></tr>').join('') + '</table>';
    const diffT = '<h3>' + t('tp.byDiff') + '</h3><table class="t narrow"><tr>' + th('rv.section') + [1, 2, 3].map((x) => '<th class="n">' + t('q.level', { n: x }) + '</th>').join('') + '</tr>' +
      DS.map((x) => '<tr><td>' + secName(x.section) + '</td>' + [1, 2, 3].map((k) => '<td class="n">' + (x.d[k] ? f0(100 * x.d[k].acc) + '% <span class="mute">(' + x.d[k].n + ')</span>' : '<span class="mute">–</span>') + '</td>').join('') + '</tr>').join('') + '</table>';
    const sections = hasRes ? sec('sections', t('tp.secTitle'), secT + diffT) : '';

    const topicsAll = Object.keys(M);
    const sorters = { sec: (a, b) => ORDER.indexOf(BP.TOPICS[a].section) - ORDER.indexOf(BP.TOPICS[b].section) || (tn(a) < tn(b) ? -1 : 1), mastery: (a, b) => M[a].value - M[b].value, acc: (a, b) => M[a].correct / M[a].n - M[b].correct / M[b].n, time: (a, b) => ((TM.byTopic[b] || {}).avg || 0) - ((TM.byTopic[a] || {}).avg || 0) };
    const masteryBody = (key) => topicsAll.slice().sort(sorters[key]).map((k) => {
      const m = M[k], tm = TM.byTopic[k];
      return '<tr><td>' + esc(tn(k)) + '</td><td>' + secName(m.section) + '</td><td class="n" title="' + esc(t('cab.cwb', { c: m.correct, w: m.wrong, b: m.blank })) + '">' + m.n + '</td><td title="' + esc(t('tip.mastery', { wc: m.sumWC.toFixed(2), w: m.sumW.toFixed(2), k: m.k, wc2: (m.sumWC + 1.5).toFixed(2), w2: (m.sumW + 3).toFixed(2), v: f0(m.value) })) + '">' + BP.cabinet.bar100(m.value) + '</td><td class="n"><b>' + f0(m.value) + '</b></td><td class="n">' + f0(100 * m.correct / m.n) + '%</td><td class="n">' + (tm ? f0(tm.avg) : '') + '</td><td>' + trendCell(T[k]) + '</td></tr>';
    }).join('');
    const sortBtn = (k, l) => '<button type="button" data-act="sortM" data-k="' + k + '"' + (k === 'sec' ? ' class="on"' : '') + '>' + t(l) + '</button>';
    const missing = hasRes ? Object.keys(BP.TOPICS).filter((k) => !M[k] && Object.values(BP.templates).some((y) => y.topic === k && !y.practiceOnly)) : [];
    const mastery = hasRes ? sec('mastery', t('cab.mastery') + ' <span class="tip" title="' + esc(t('tip.masteryAll')) + '">' + t('cab.formula') + '</span>', '<div class="sortbar"><span class="mute">' + t('tp.sortBy') + '</span> ' + sortBtn('sec', 'tp.sSec') + sortBtn('mastery', 'tp.sMastery') + sortBtn('acc', 'tp.sAcc') + sortBtn('time', 'tp.sTime') + '</div>' +
      '<table class="t mt"><thead><tr>' + th('rv.topic') + th('rv.section') + th('cab.answers', 'n') + th('cab.mastery100') + th('cab.value', 'n') + th('tp.acc', 'n') + th('tp.avgSec', 'n') + '<th title="' + esc(t('cab.trendTip')) + '">' + t('cab.trend') + '</th></tr></thead><tbody id="tp-mbody">' + masteryBody('sec') + '</tbody></table>' +
      (missing.length ? '<p class="note">' + t('cab.notPracticed') + ' ' + missing.map((k) => esc(tn(k))).join(', ') + '.</p>' : '')) : '';

    const slow = hasRes ? S.slowQuestions(res) : [], shown = slow.slice(0, 15);
    const slowT = TM.slowCorrect.length ? '<table class="t"><tr><th>' + t('cab.slow') + '</th><th>' + t('rv.section') + '</th><th class="n">' + t('cab.topicAvg') + '</th><th class="n">' + t('cab.secAvg') + '</th><th class="n">' + t('tp.acc') + '</th></tr>' + TM.slowCorrect.map((y) => '<tr><td>' + esc(tn(y.topic)) + '</td><td>' + secName(y.section) + '</td><td class="n">' + f0(y.avg) + '</td><td class="n">' + f0(y.secAvg) + '</td><td class="n">' + f0(100 * y.acc) + '%</td></tr>').join('') + '</table>' : '<p class="lead">' + t('cab.noSlow') + '</p>';
    const slowQ = shown.length ? '<table class="t"><tr><th>' + t('cab.test') + '</th><th class="n">#</th><th>' + t('rv.topic') + '</th><th class="n">' + t('tp.timeS') + '</th><th class="n">' + t('cab.secAvg') + '</th><th class="n">×</th><th>' + t('tp.result') + '</th></tr>' + shown.map((x) => '<tr><td>' + (attemptBy[x.attemptId] ? '<a href="#/review/' + esc(x.attemptId) + '">' + aLabel(attemptBy[x.attemptId]) + '</a>' : '') + '</td><td class="n">' + (x.idx + 1) + '</td><td>' + esc(tn(x.topic)) + '</td><td class="n">' + f0(x.timeSec) + '</td><td class="n">' + f0(x.secAvg) + '</td><td class="n">' + num(x.ratio, 1) + '</td><td>' + (x.blank ? t('q.blank') : x.correct ? '<span class="oktxt">' + t('q.correct') + '</span>' : '<span class="badtxt">' + t('q.wrong') + '</span>') + '</td></tr>').join('') + '</table>' + (slow.length > shown.length ? '<p class="note">' + t('tp.moreSlow', { n: slow.length - shown.length }) + '</p>' : '') : '<p class="lead">' + t('tp.noSlowQ') + '</p>';
    const scrRows = d.attempts.filter((a) => a.status === 'finished').map((a) => ({ a, sc: S.screenTimes(a) })).filter((x) => x.sc).map((x) => {
      const avg = x.sc.reduce((s, y) => s + y.sec, 0) / x.sc.length, worst = x.sc.reduce((m, y) => (y.sec > m.sec ? y : m), x.sc[0]), over = x.sc.filter((y) => y.sec > 270).length;
      return '<tr><td><a href="#/review/' + esc(x.a.id) + '">' + aLabel(x.a) + '</a></td><td class="n">' + x.sc.length + '</td><td class="n">' + dur(avg) + '</td><td class="n">' + t('tp.screenN', { n: worst.screen, t: dur(worst.sec) }) + '</td><td class="n' + (over ? ' badtxt' : '') + '">' + over + '</td></tr>';
    }).join('');
    const scrT = scrRows ? '<h3>' + t('tp.screensTitle') + '</h3><p class="note">' + t('tp.screensNote') + '</p><table class="t"><tr><th>' + t('cab.test') + '</th><th class="n">' + t('tp.screens') + '</th><th class="n">' + t('tp.avgScreen') + '</th><th class="n">' + t('tp.slowest') + '</th><th class="n">' + t('tp.over45') + '</th></tr>' + scrRows + '</table>' : '';
    const time = hasRes ? sec('time', t('cab.time'), '<p class="note">' + t('cab.pace') + '</p><h3>' + t('cab.slow') + '</h3>' + slowT + '<h3>' + t('tp.slowQTitle') + '</h3><p class="note">' + t('tp.slowQNote') + '</p>' + slowQ + scrT) : '';
    const paneTopics = hasRes ? weakAllTopics + weakTypes + sections + mastery + time : noData;

    // ================= tab 4: history =================
    const vio = d.attempts.filter((a) => a.violations && a.violations.length);
    const procT = vio.length ? '<table class="t"><tr><th>' + t('cab.test') + '</th><th class="n">' + t('cab.winEvents') + '</th><th>' + t('tp.timeline') + '</th></tr>' + vio.map((a) => '<tr><td><a href="#/review/' + esc(a.id) + '">' + aLabel(a) + '</a></td><td class="n badtxt">' + a.violations.length + '</td><td>' + a.violations.map((v) => '<span class="vio"><b>' + ctx.mmss(v.t / 1000) + '</b> ' + esc(vioName(v.type)) + (v.at ? ' <span class="mute">(' + new Date(v.at).toLocaleTimeString(lang === 'ru' ? 'ru-RU' : 'en-GB') + ')</span>' : '') + '</span>').join('<br>') + '</td></tr>').join('') + '</table>' : '<p class="lead">' + t('tp.noViol') + '</p>';
    const NB = S.notebookStats(notebook, now);
    const nbT = NB.rows.length ? '<p class="note">' + t('tp.nbTotals', { o: NB.open, d: NB.overdue, r: NB.resolved }) + '</p><table class="t"><tr><th>' + t('rv.topic') + '</th><th class="n">' + t('tp.nbOpen') + '</th><th class="n">' + t('tp.nbOver') + '</th><th>' + t('tp.nbNext') + '</th><th class="n">' + t('tp.nbDone') + '</th></tr>' + NB.rows.map((r) => '<tr><td>' + esc(tn(r.topic)) + '</td><td class="n">' + r.open + '</td><td class="n' + (r.overdue ? ' badtxt' : '') + '">' + r.overdue + '</td><td>' + (r.nextDue ? ctx.fmtDay(r.nextDue) : '–') + '</td><td class="n">' + r.resolved + '</td></tr>').join('') + '</table>' : '<p class="lead">' + t('tp.nbEmpty') + '</p>';
    const paneHist = sec('hist', t('cab.history'), '<p class="pact2"><button type="button" data-act="compare">' + t('t.compareBtn') + '</button> <span class="mute">' + t('ta.cmpHint') + '</span></p><p id="cmp-msg" class="err" role="status"></p>' + BP.cabinet.attemptsTable(ctx, d.attempts, { compare: true, teacher: true })) +
      sec('proc', t('tp.procTitle'), procT) + sec('nb', t('tp.nbTitle'), nbT, t('tp.nbNote'));

    const cur = tabNow();
    const html = '<div class="tabs" role="tablist">' + TABS.map(([k, l]) => '<button type="button" role="tab" id="tab-' + k + '" data-act="goTab" data-tab="' + k + '" aria-selected="' + (k === cur) + '" aria-controls="pane-' + k + '"' + (k === cur ? ' class="on"' : '') + '>' + t(l) + '</button>').join('') + '</div>' +
      [['over', paneOver], ['err', paneErr], ['topics', paneTopics], ['hist', paneHist]].map(([k, h]) => '<div class="pane" role="tabpanel" id="pane-' + k + '" aria-labelledby="tab-' + k + '"' + (k === cur ? '' : ' hidden') + '>' + h + '</div>').join('');

    function bind() {
      const $ = (s) => document.getElementById(s);
      const showTab = (k) => {
        TABS.forEach(([x]) => { $('pane-' + x).hidden = x !== k; const b = $('tab-' + x); b.classList.toggle('on', x === k); b.setAttribute('aria-selected', x === k); });
        try { localStorage.setItem('bp.tpTab', k); } catch (e) { /* storage unavailable */ }
        try { history.replaceState(null, '', '#/teacher/student/' + enc(id) + '?tab=' + k); } catch (e) { /* ignore */ }
      };
      ctx.act('goTab', (b) => { showTab(b.dataset.tab); window.scrollTo(0, 0); });
      ctx.act('sortM', (b) => { $('tp-mbody').innerHTML = masteryBody(b.dataset.k); document.querySelectorAll('[data-act=sortM]').forEach((x) => x.classList.toggle('on', x === b)); });
      ctx.act('copyLink', async (b) => {
        const msg = b.parentNode.querySelector('.cpmsg'), inp = b.parentNode.querySelector('input'), label = t('ta.copyLink'), ok = await copyText(b.dataset.link, inp);
        if (msg) msg.textContent = ok ? t('ta.linkCopied') : t('ta.copyFail'); b.textContent = ok ? t('t.copied') : label;
        setTimeout(() => { b.textContent = label; if (msg) msg.textContent = ''; }, 3500);
      });
      /** one click: creates the assignment for this student at once and shows the link */
      async function give(btn, topics, n) {
        const boxes = document.querySelectorAll('.asg-msg'); btn.disabled = true;
        try {
          const b = buildAsg({ mode: 'topic', topics, n }), note = topics.length > 1 ? t('ta.weakNote') : t('tp.asgNote');
          const r = await ctx.call('createAssignment', { studentId: id, spec: b.spec, refs: b.refs, note, dueAt: null });
          asgList.unshift({ id: r.id, studentId: id, spec: b.spec, refs: b.refs, note, dueAt: null, createdAt: Date.now() });
          const st = $('st-asg'); if (st) st.innerHTML = asgTable();
          const link = linkOf(r.id);
          boxes.forEach((m) => { m.className = 'asg-msg note oktxt'; m.innerHTML = esc(t('ta.assignedMsg', { t: topics.map(tn).join(', '), n: b.refs.length })) + ' <input class="lnk" readonly value="' + esc(link) + '" aria-label="' + esc(t('ta.linkLabel')) + '"> <button type="button" data-act="copyLink" data-link="' + esc(link) + '">' + t('ta.copyLink') + '</button> <span class="cpmsg oktxt" role="status"></span>'; });
          btn.textContent = t('tp.assigned');
        } catch (x) { btn.disabled = false; boxes.forEach((m) => { m.className = 'asg-msg note err'; m.textContent = t('t.createFail') + ' ' + (x.message || x); }); }
      }
      ctx.act('assignTopic', (b) => give(b, [b.dataset.topic], 10));
      ctx.act('assignWeak', (b) => { const tp = W.topics.slice(0, 3).map((w) => w.key); if (tp.length) give(b, tp, 5); });

      // error list: filters, lazy pages, lazy question rebuild
      if (hasRes) {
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

      // comparison: only attempts of one mode and size; after the first tick the other formats are greyed out
      const boxes = Array.from(document.querySelectorAll('[data-cmp]'));
      const syncBoxes = () => {
        const on = boxes.filter((b) => b.checked), key = on.length ? S.modeKey(attemptBy[on[0].dataset.cmp]) : null;
        boxes.forEach((b) => { b.disabled = !b.checked && (on.length >= 2 || (key !== null && S.modeKey(attemptBy[b.dataset.cmp]) !== key)); });
      };
      boxes.forEach((b) => b.addEventListener('change', syncBoxes));
      ctx.act('compare', () => {
        const msg = $('cmp-msg'), ids = boxes.filter((b) => b.checked).map((b) => b.dataset.cmp);
        if (ids.length !== 2) { msg.textContent = t('t.tickTwo'); return; }
        const order = ids.map((i) => attemptBy[i]).sort((a, b) => a.startedAt - b.startedAt);
        if (S.modeKey(order[0]) !== S.modeKey(order[1])) { msg.textContent = t('ta.cmpOnlySame'); return; }
        location.hash = '#/teacher/compare?a=' + order[0].id + '&b=' + order[1].id;
      });
    }
    return { html, bind };
  }

  async function student(ctx, id) {
    const esc = ctx.esc, t = ctx.t, d = await BP.cabinet.load(ctx, id), students = await ctx.soft('listStudents', []);
    d.asgs = (await ctx.soft('listAssignments', [], {})).filter((g) => forStudent(g, id));
    const s = students.find((x) => x.id === id) || {}, name = s.name || (d.attempts[0] && d.attempts[0].userName) || id;
    const D = await detail(ctx, d, id), act = d.attempts.find((a) => a.status === 'active');
    ctx.setPage('<main class="page wide"><p class="crumb"><a href="#/teacher">← ' + t('nav.students') + '</a></p><div class="phead"><div><h1>' + esc(name) + '</h1><p class="mute">' + esc(s.email || '') + (s.email ? ' · ' : '') + t('t.attemptsN', { n: d.attempts.length }) + '</p></div><div class="pact">' + (act ? '<a class="btn" href="#/teacher/live/' + encodeURIComponent(act.id) + '">' + t('lv.watchLive') + '</a> ' : '') + '<a class="btn" href="#/teacher?s=' + encodeURIComponent(id) + '">' + t('ta.newAsgFor') + '</a></div></div>' + ctx.warnings() +
      D.html +
      '<p class="io"><button type="button" class="link" data-act="csvAttempts">' + t('t.csvAttempts') + '</button><button type="button" class="link" data-act="csvItems">' + t('t.csvItems') + '</button></p></main>');
    D.bind();
    ctx.act('csvAttempts', () => ctx.download('bocconi-attempts-' + id.slice(0, 8) + '.csv', attemptsCsv(ctx, d.attempts)));
    ctx.act('csvItems', () => ctx.download('bocconi-item-results-' + id.slice(0, 8) + '.csv', S.csv(d.results)));
  }

  async function compare(ctx, q) {
    const esc = ctx.esc, t = ctx.t, p = new URLSearchParams(q), [A, B] = await Promise.all([ctx.call('getAttempt', p.get('a')), ctx.call('getAttempt', p.get('b'))]);
    if (!A || !B || !A.score || !B.score) { ctx.msgPage(t('t.cannotCmp'), t('t.cannotCmpText'), '#/teacher'); return; }
    if (S.modeKey(A) !== S.modeKey(B)) { ctx.msgPage(t('t.cannotCmp'), t('ta.cmpOnlySame'), '#/teacher/student/' + encodeURIComponent(A.userId)); return; }
    const C = S.compare(A.score, B.score), tn = ctx.topicName, lang = ctx.lang();
    const head = (a, l) => '<div><h3>' + l + '</h3><p>' + esc(a.userName) + ' · ' + ctx.fmtDate(a.startedAt) + '<br>' + modeLabel(ctx, a) + '<br>' + t('t.score') + ' <b>' + ctx.num(a.score.raw, 1) + ' / ' + a.score.total + '</b> · ' + t('cab.timeCol') + ' ' + ctx.mmss(((a.finishedAt || a.startedAt) - a.startedAt) / 1000) + ' · ' + t('cab.winEvents') + ' ' + (a.violations || []).length + '<br><a href="#/review/' + esc(a.id) + '">' + t('t.openReview') + '</a></p></div>';
    const d = (x, pct) => x === null ? '<span class="mute">–</span>' : '<span class="' + (x > 0 ? 'oktxt' : x < 0 ? 'badtxt' : 'mute') + '">' + (pct ? sgn(Math.round(x * 100)) + ' ' + t('t.pp') : sgn(x)) + '</span>';
    const cell = (c) => (c ? ctx.num(c.raw) + ' <span class="mute">(' + c.correct + '/' + c.n + ')</span>' : '<span class="mute">–</span>');
    const rows = (arr, name) => arr.map((r) => '<tr><td>' + esc(name(r.key)) + '</td><td class="n">' + cell(r.a) + '</td><td class="n">' + cell(r.b) + '</td><td class="n">' + d(r.dRaw) + '</td><td class="n">' + (r.a ? pc(r.a.acc) : '') + '</td><td class="n">' + (r.b ? pc(r.b.acc) : '') + '</td><td class="n">' + d(r.dAcc, true) + '</td></tr>').join('');
    const th = (f) => '<tr><th>' + f + '</th><th class="n" title="' + esc(t('t.cellTip')) + '">' + t('t.first') + '</th><th class="n">' + t('t.second') + '</th><th class="n">' + t('t.change') + '</th><th class="n">' + t('t.firstAcc') + '</th><th class="n">' + t('t.secondAcc') + '</th><th class="n">' + t('t.change') + '</th></tr>';
    ctx.setPage('<main class="page wide"><p class="crumb"><a href="#/teacher/student/' + encodeURIComponent(A.userId) + '">← ' + esc(A.userName) + '</a></p><h1>' + t('t.cmpTitle') + '</h1>' +
      '<p class="lead">' + trendLine(ctx, S.modeTrend([A, B])[0]) + '</p>' +
      '<div class="cmpgrid">' + head(A, t('t.first')) + head(B, t('t.second')) + '<div><h3>' + t('t.change') + '</h3><p class="big">' + sd(B.score.raw - A.score.raw) + '</p><p class="note">' + t('t.cmpNote') + '</p></div></div>' +
      '<h2 class="sec">' + t('t.bySection') + '</h2><table class="t">' + th(t('rv.section')) + rows(C.sections, (k) => ctx.tx(BP.SECTIONS[k], lang)) + '</table>' +
      '<h2 class="sec">' + t('rv.byTopic') + '</h2><table class="t">' + th(t('rv.topic')) + rows(C.topics, (k) => (BP.TOPICS[k] ? tn(k) : k)) + '</table></main>');
  }

  BP.teacher = { home, student, compare, vioName };
})(window.BP);
