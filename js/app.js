/* App: hash routing (#/login, #/, #/me, #/exam?<spec>|?a=<assignment>, #/review/<id>, #/teacher[/student/<id>|/live/<attemptId>|/compare]), sign-in, home, exam runner with light proctoring, review.
   All interface text comes from BP.t (js/i18n.js); questions and options stay English. */
(function (BP) {
  'use strict';
  const esc = BP.ui.esc, tx = BP.ui.tx, store = BP.store, app = document.getElementById('app'), I = BP.i18n, t = BP.t;
  const MIN = 60000;
  const MODES = { official: 1, short25: 1, short15: 1, topic: 1, adaptive: 1, notebook: 1 };
  let teardown = () => {}, rerender = null, actions = {};
  let curUser = null, notes = [];
  const lang = () => I.lang();
  const roleOf = (u) => (!u ? null : u.role || 'student');
  const loginOf = (u) => (!u ? '' : u.login || String(u.email || '').split('@')[0]).toLowerCase();
  const canSwitch = () => { const l = (BP.config && BP.config.logins) || {}, k = loginOf(curUser); return !!(curUser && k && Object.prototype.hasOwnProperty.call(l, k) && l[k].canSwitch); };
  const viewMode = () => { let m = null; try { m = localStorage.getItem('bp.viewMode'); } catch (e) { /* storage unavailable */ } return m === 'student' ? 'student' : 'teacher'; };
  const isTeacher = () => (canSwitch() ? viewMode() === 'teacher' : roleOf(curUser) === 'teacher');
  const needsStore = (name) => (typeof store[name] === 'function' ? null : new Error('This storage does not support ' + name + ' yet.'));
  /** call a store method; rejects with a clear message when the method is missing */
  const call = (name, ...args) => { const e = needsStore(name); return e ? Promise.reject(e) : Promise.resolve(store[name](...args)); };
  /** like call, but returns fallback on failure and remembers a warning for the page (details go to the console only) */
  const soft = (name, fallback, ...args) => call(name, ...args).catch((e) => { console.warn(name, e); notes.push(name); return fallback; });
  const warnings = () => (notes.length ? '<p class="warnbox">' + t('warn.data') + '</p>' : '');
  function download(name, text, mime) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['﻿', text], { type: (mime || 'text/csv') + ';charset=utf-8' })); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }

  const mmss = (s) => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const fmtDate = (ts) => new Date(ts).toLocaleString(lang() === 'ru' ? 'ru-RU' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const fmtDay = (ts) => new Date(ts).toLocaleDateString(lang() === 'ru' ? 'ru-RU' : 'en-GB', { day: 'numeric', month: 'long' });
  const num = I.num;
  const itemsOf = (a) => (a.refs ? a.refs.map((r) => BP.makeItem(r[0], r[1], r[2], r[3], r[4])) : BP.assemble(a.spec).items);
  const topicName = (k) => (BP.TOPICS[k] ? tx(BP.TOPICS[k].name, lang()) : k);
  const modeName = (id) => t('mode.' + id);
  /** "Short test, 15 questions" / "Topic practice: Algebra" for a spec */
  const specName = (spec) => modeName(spec.mode) + (spec.topics && spec.topics.length > 1 ? ': ' + spec.topics.map(topicName).join(', ') : spec.topic ? ': ' + topicName(spec.topic) : '');
  const MODES_API = MODES; // ctx.MODES keeps the list of valid modes

  function bar(min) {
    const tch = isTeacher(), h = location.hash || '#/', on = (p) => (h.indexOf(p) === 0 ? ' class="on"' : '');
    const tests = '<a href="#/"' + (h === '#/' || h === '' || h.indexOf('#/exam') === 0 || h.indexOf('#/review') === 0 ? ' class="on"' : '') + '>' + t(tch ? 'nav.takeTest' : 'nav.tests') + '</a>';
    const nav = !curUser || min ? '' : (tch ? '<a href="#/teacher"' + (h.indexOf('#/teacher') === 0 ? ' class="on"' : '') + '>' + t('nav.students') + '</a>' + tests
      : tests + '<a href="#/me"' + on('#/me') + '>' + t('nav.progress') + '</a>');
    const who = !curUser || min ? '' : (curUser.name || curUser.email ? '<span class="who">' + esc(curUser.name || curUser.email) + '</span>' : '') +
      '<button type="button" class="link inv" data-act="signout">' + t('nav.signout') + '</button>';
    const vm = !curUser || min || !canSwitch() ? '' : '<span class="seg vm" role="group" aria-label="' + esc(t('nav.viewMode')) + '">' + [['teacher', 'nav.modeTeacher'], ['student', 'nav.modeStudent']].map((m) => '<button type="button" data-view="' + m[0] + '" class="' + (m[0] === (tch ? 'teacher' : 'student') ? 'on' : '') + '" aria-pressed="' + (m[0] === (tch ? 'teacher' : 'student')) + '">' + t(m[1]) + '</button>').join('') + '</span>';
    return '<header class="top"><a class="brand" href="' + (tch ? '#/teacher' : '#/') + '">Bocconi Prep</a><nav class="nav">' + nav + '</nav><span class="sp"></span>' + vm + who + langSeg() + '</header>';
  }
  const langSeg = () => '<span class="seg" role="group" aria-label="Language">' + ['ru', 'en'].map((l) => '<button type="button" data-lang="' + l + '" class="' + (l === lang() ? 'on' : '') + '">' + l.toUpperCase() + '</button>').join('') + '</span>';
  function footer(wide) {
    if (!curUser || store.kind !== 'local' || !isTeacher()) return ''; // import / export / offline tools are for the teacher
    return '<footer class="foot' + (wide ? ' wide' : '') + '"><span>' + t('foot.offline') + '</span><button type="button" class="link" data-act="export">' + t('foot.export') + '</button>' +
      '<label class="link">' + t('foot.import') + '<input id="imp" type="file" accept="application/json" hidden></label>' +
      (BP.setOffline ? '<button type="button" class="link" data-act="online">' + t('foot.online') + '</button>' : '') + '</footer>';
  }
  function setPage(html, min) {
    app.innerHTML = bar(min) + html + footer(html.indexOf('page wide') >= 0); window.scrollTo(0, 0);
    const imp = document.getElementById('imp');
    if (imp) imp.addEventListener('change', async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try { await store.importJSON(await f.text()); route(); } catch (x) { alert(t('foot.importFail') + ' ' + x.message); }
    });
  }
  const msgPage = (title, text, back) => setPage('<main class="page narrow"><h1>' + title + '</h1>' + (text ? '<p class="lead">' + text + '</p>' : '') + '<p><a href="' + (back || '#/') + '">' + t('c.home') + '</a></p></main>');
  function fail(e) { console.error(e); msgPage(t('err.title'), esc(e && e.message || e)); }
  function confirmBox(msg, okLabel) {
    return new Promise((res) => {
      const d = document.createElement('div'); d.className = 'modal';
      d.innerHTML = '<div class="dlg" role="alertdialog" aria-modal="true"><p>' + msg + '</p><div class="row"><button type="button" data-r="0">' + t('c.cancel') + '</button><button type="button" class="pri" data-r="1">' + (okLabel || t('c.ok')) + '</button></div></div>';
      document.body.appendChild(d);
      const close = (v) => { d.remove(); res(v); };
      d.addEventListener('click', (e) => { const r = e.target.dataset && e.target.dataset.r; if (r !== undefined) close(r === '1'); });
      d.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(false); });
      d.querySelector('.pri').focus();
    });
  }
  const requestFS = () => { const e = document.documentElement; try { const p = (e.requestFullscreen || e.webkitRequestFullscreen || (() => {})).call(e); if (p && p.catch) p.catch(() => {}); } catch (x) { /* not supported */ } };
  const inFS = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const exitFS = () => { try { if (inFS()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (x) { /* ignore */ } };
  function $(s) { return document.querySelector(s); }

  // ---------------- routing ----------------
  const topicOptions = (mastery) => BP.ASSEMBLE.SECTION_ORDER.map((sec) => {
    const topics = Object.keys(BP.TOPICS).filter((k) => BP.TOPICS[k].section === sec).map((k) => {
      const tp = Object.values(BP.templates).filter((x) => x.topic === k);
      return tp.length ? '<option value="' + k + '">' + esc(topicName(k)) + (tp.every((x) => x.practiceOnly) ? ' (' + t('home.practiceOnly') + ')' : '') + (mastery && mastery[k] !== undefined ? ' · ' + t('home.masteryOpt', { p: mastery[k] }) : '') + '</option>' : '';
    }).join('');
    return topics ? '<optgroup label="' + esc(t('home.sec.' + sec)) + '">' + topics + '</optgroup>' : '';
  }).join('');
  const ctx = {
    esc, tx, store, t, num, bar, setPage, msgPage, fail, fmtDate, fmtDay, mmss, MODES: MODES_API, modeName, specName, topicName, topicOptions, itemsOf, call, soft, warnings, download,
    lang, ago: I.ago, get user() { return curUser; },
    act: (n, f) => { actions[n] = f; },
    onLeave: (f) => { const prev = teardown; teardown = () => { prev(); f(); }; },
    startTopic: (topic) => { location.hash = '#/exam?' + BP.encodeSpec({ mode: 'topic', topic, n: 10, seed: BP.newSeed() }); },
  };
  async function route() {
    teardown(); teardown = () => {}; rerender = null; actions = {}; notes = [];
    const h = location.hash.replace(/^#/, '') || '/';
    const qi = h.indexOf('?'), path = qi < 0 ? h : h.slice(0, qi), q = qi < 0 ? '' : h.slice(qi + 1);
    document.documentElement.lang = lang();
    try {
      try { curUser = await store.getUser(); } catch (e) { curUser = null; console.warn(e); }
      if (curUser && store.kind === 'local' && !curUser.login) curUser = null; // local mode also needs a login
      if (!curUser && path !== '/login') { sessionStorage.setItem('bp.next', location.hash); location.replace('#/login'); return; }
      if (curUser && path === '/login') { location.replace(isTeacher() ? '#/teacher' : '#/'); return; }
      const teacherOnly = path.indexOf('/teacher') === 0;
      if (canSwitch() && ((teacherOnly && !isTeacher()) || (path === '/me' && isTeacher()))) { location.replace(isTeacher() ? '#/teacher' : '#/'); return; }
      if (teacherOnly && !isTeacher()) { msgPage(t('err.teacherTitle'), t('err.teacherText')); return; }
      if (path === '/login') await loginRoute();
      else if (path === '/exam') await examRoute(q);
      else if (path.indexOf('/review/') === 0) await reviewRoute(decodeURIComponent(path.slice(8)));
      else if (path === '/me') await BP.cabinet.studentRoute(ctx);
      else if (path === '/teacher') await BP.teacher.home(ctx);
      else if (path.indexOf('/teacher/student/') === 0) await BP.teacher.student(ctx, decodeURIComponent(path.slice(17)));
      else if (path.indexOf('/teacher/live/') === 0) await BP.teacherLive(ctx, decodeURIComponent(path.slice(14)));
      else if (path === '/teacher/compare') await BP.teacher.compare(ctx, q);
      else await homeRoute();
    } catch (e) { fail(e); }
  }
  window.addEventListener('hashchange', route);
  try { if (store.onAuthChange) store.onAuthChange((u) => { if ((u && u.id) !== (curUser && curUser.id)) route(); }); } catch (e) { console.warn(e); }
  app.addEventListener('click', (e) => {
    const v = e.target.closest('[data-view]');
    if (v && canSwitch()) {
      try { localStorage.setItem('bp.viewMode', v.dataset.view === 'student' ? 'student' : 'teacher'); } catch (x) { /* storage unavailable */ }
      const dest = isTeacher() ? '#/teacher' : '#/';
      if (location.hash === dest || (dest === '#/' && !location.hash)) route(); else location.hash = dest;
      return;
    }
    const tb = e.target.closest('[data-soltab]');
    if (tb) { const box = tb.closest('.solt'); box.querySelectorAll('[data-soltab]').forEach((x) => { const on = x === tb; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); }); box.querySelectorAll('[data-solpane]').forEach((x) => { x.hidden = x.dataset.solpane !== tb.dataset.soltab; }); return; }
    const l = e.target.closest('[data-lang]');
    if (l) {
      I.setLang(l.dataset.lang);
      if (rerender) rerender(); else { const y = window.scrollY; route().then(() => window.scrollTo(0, y)); }
      return;
    }
    const b = e.target.closest('[data-act]');
    if (b && actions[b.dataset.act]) actions[b.dataset.act](b, e);
    else if (b && b.dataset.act === 'signout') call('signOut').then(() => { curUser = null; location.hash = '#/login'; route(); }).catch(fail);
    else if (b && b.dataset.act === 'online') { BP.setOffline(false); location.reload(); }
    else if (b && b.dataset.act === 'export') exportData();
  });
  async function exportData() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([await store.exportJSON()], { type: 'application/json' }));
    a.download = 'bocconi-prep-export.json'; a.click(); URL.revokeObjectURL(a.href);
  }

  // ---------------- login ----------------
  async function loginRoute() {
    const draw = (msg) => {
      setPage('<main class="intro login"><h1>' + t('login.title') + '</h1><p class="lead">' + t('login.lead') + '</p>' +
        '<form id="lf" novalidate><label for="l-mail">' + t('login.login') + '</label><input id="l-mail" autocomplete="username" autocapitalize="none" required>' +
        '<label for="l-pw">' + t('login.password') + '</label><input id="l-pw" type="password" autocomplete="current-password" required>' +
        '<div class="err" id="l-msg" role="status">' + esc(msg || '') + '</div>' +
        '<button type="submit" class="pri" id="l-go">' + t('login.signin') + '</button></form>' +
        (store.kind === 'local' ? '' : '<p class="alt tiny"><button type="button" class="link" data-act="offline">' + t('login.offline') + '</button></p>') + '</main>', true);
      document.getElementById('lf').addEventListener('submit', submit);
      document.getElementById('l-mail').focus();
    };
    async function submit(e) {
      e.preventDefault();
      const mail = document.getElementById('l-mail').value.trim(), pw = document.getElementById('l-pw').value;
      const msg = document.getElementById('l-msg');
      if (!mail || !pw) { msg.textContent = t('login.fill'); return; }
      const go = document.getElementById('l-go'); go.disabled = true;
      try {
        await call('signIn', mail, pw);
        curUser = await store.getUser();
        const next = sessionStorage.getItem('bp.next'); sessionStorage.removeItem('bp.next');
        const dest = isTeacher() ? '#/teacher' : (next && next.indexOf('#/login') !== 0 ? next : '#/');
        if (location.hash === dest) route(); else location.hash = dest;
      } catch (x) { go.disabled = false; msg.textContent = (x && x.message) || t('login.fail'); }
    }
    actions.offline = () => { if (BP.setOffline) BP.setOffline(true); else localStorage.setItem('bp.offline', '1'); location.reload(); };
    rerender = () => draw();
    draw();
  }

  // ---------------- home ----------------
  function masteryOf(results) { // topic -> 0..100 for the adaptive mode (topics with at least 3 answers)
    const m = {}; Object.values(BP.stats.mastery(results)).forEach((x) => { if (x.n >= 3) m[x.topic] = Math.round(x.value); });
    return m;
  }
  const factsOf = (mode, n) => { const m = BP.ASSEMBLE.MODES[mode]; return m ? t('facts.timed', { n: m.total, m: m.timeMin }) : n ? t('facts.untimed', { n }) : ''; };

  async function homeRoute() {
    const user = curUser;
    const [attempts, nbAll, nbDue, asgs, results] = await Promise.all([soft('listAttempts', [], { userId: user.id }), soft('listNotebook', []), soft('listNotebookDue', []), soft('listAssignments', [], { forMe: true }), soft('listItemResults', [], { userId: user.id })]);
    const doneAsg = new Set(attempts.filter((a) => a.status === 'finished' && (a.assignmentId || (a.spec && a.spec.assignmentId))).map((a) => a.assignmentId || a.spec.assignmentId));
    const openAsg = asgs.filter((a) => !doneAsg.has(a.id) && a.spec && MODES[a.spec.mode] && a.refs && a.refs.length);
    const asg = openAsg[0], asgActive = asg && attempts.some((a) => a.status === 'active' && a.key === 'a=' + asg.id);
    const nextDue = nbAll.length ? Math.min.apply(null, nbAll.map((e) => e.due)) : 0;
    const last = attempts.find((a) => a.status === 'finished' && a.score), unfinished = attempts.find((a) => a.status === 'active');

    const hero = asg
      ? '<section class="hero assigned"><p class="eyebrow">' + t('home.fromTeacher') + '</p><h1>' + esc(specName(asg.spec)) + '</h1><p class="facts">' + factsOf(asg.spec.mode, asg.refs.length) + (asg.dueAt ? ' · ' + t('home.due', { d: fmtDate(asg.dueAt) }) : '') + '</p>' +
        (asg.note ? '<p class="anote">' + esc(asg.note) + '</p>' : '') +
        '<a class="btn pri big" href="#/exam?a=' + encodeURIComponent(asg.id) + '">' + (asgActive ? t('home.continueAsg') : t('home.startAsg')) + '</a>' +
        (openAsg.length > 1 ? '<p class="facts"><a href="#/me">' + t('home.moreAsg', { n: openAsg.length - 1 }) + '</a></p>' : '') + '</section>'
      : '<section class="hero"><p class="eyebrow">' + t('home.eyebrow') + '</p><h1>' + t('home.heroTitle') + '</h1><button type="button" class="pri big" data-act="start" data-mode="official">' + t('home.startOfficial') + '</button><p class="facts">' + t('home.officialFacts') + '</p></section>';

    const modeRow = (id, meta) => '<div class="mrow"><div><b>' + modeName(id) + '</b><span class="mute"> · ' + meta + '</span></div><button type="button" data-act="start" data-mode="' + id + '">' + t('c.start') + '</button></div>';
    const lastLine = unfinished
      ? '<p class="last">' + t('home.unfinished') + ': ' + esc(specName(unfinished.spec)) + ' · <a href="#/exam?' + esc(unfinished.key) + '">' + t('home.resume') + '</a></p>'
      : last ? '<p class="last">' + t('home.last') + ': <b>' + num(last.score.raw) + ' / ' + last.score.total + '</b> · ' + I.ago(last.finishedAt || last.startedAt) + ' · <a href="#/review/' + esc(last.id) + '">' + t('home.review') + '</a></p>' : '';
    const mastery = masteryOf(results);
    const nbList = nbDue.length ? nbDue : nbAll; // nothing due: still let the student practise the whole notebook now
    const nbBtn = nbDue.length ? '<button type="button" class="pri" data-act="start" data-mode="notebook">' + t('c.start') + '</button>'
      : nbAll.length ? '<button type="button" class="pri" data-act="start" data-mode="notebook">' + t('home.nbNow') + '</button>'
      : '<button type="button" data-act="start" data-mode="short15">' + t('home.nbEmptyGo') + '</button>';

    setPage('<main class="page home">' + warnings() + hero + lastLine +
      '<section class="panel formats"><h2>' + t('home.formats') + '</h2><p class="mute">' + t('home.formatsSub') + '</p>' + (asg ? modeRow('official', factsOf('official')) : '') + modeRow('short25', t('x.minutes', { n: BP.ASSEMBLE.MODES.short25.timeMin })) + modeRow('short15', t('x.minutes', { n: BP.ASSEMBLE.MODES.short15.timeMin })) + modeRow('adaptive', t('facts.untimed', { n: 25 })) + '</section>' +
      '<div class="duo"><section class="panel"><h2>' + t('home.topicTitle') + '</h2><p class="mute">' + t('home.topicSub') + '</p>' +
      '<button type="button" data-act="togglePick" id="pickbtn" aria-expanded="false">' + t('home.pickTopic') + '</button>' +
      '<div id="pick" hidden><label class="fl">' + t('home.topic') + '<select id="topic">' + topicOptions(mastery) + '</select></label><details class="cfgd"><summary>' + t('home.settings') + '</summary><div class="cfg"><label>' + t('home.difficulty') + ' <select id="diff"><option value="">' + t('home.mixed') + '</option><option value="1">' + t('home.d1') + '</option><option value="2">' + t('home.d2') + '</option><option value="3">' + t('home.d3') + '</option></select></label><label>' + t('home.count') + ' <select id="n"><option>5</option><option selected>10</option><option>15</option><option>20</option></select></label></div></details>' +
      '<button type="button" class="pri" data-act="start" data-mode="topic">' + t('c.start') + '</button></div></section>' +
      '<section class="panel"><h2>' + t('home.nbTitle') + '</h2><p class="mute">' + (nbDue.length ? t('home.nbSub', { n: nbDue.length }) : nbAll.length ? t('home.nbNext', { d: fmtDay(nextDue) }) : t('home.nbEmpty')) + '</p>' + nbBtn + '</section></div></main>');

    actions.togglePick = () => { const p = $('#pick'), open = p.hidden; p.hidden = !open; $('#pickbtn').setAttribute('aria-expanded', open); if (open) $('#topic').focus(); };
    actions.start = (b) => {
      const mode = b.dataset.mode, spec = { mode, seed: BP.newSeed() };
      if (mode === 'topic') { spec.topic = $('#topic').value; spec.n = +$('#n').value; if ($('#diff').value) spec.diff = +$('#diff').value; }
      if (mode === 'adaptive') spec.mastery = masteryOf(results);
      if (mode === 'notebook') spec.entries = nbList.slice(0, 10).map((e) => ({ templateId: e.templateId, diff: e.diff }));
      location.hash = '#/exam?' + BP.encodeSpec(spec);
    };
  }

  // ---------------- exam: entry ----------------
  async function examRoute(q) {
    const user = curUser, M0 = /^a=/.test(q) ? decodeURIComponent(q.slice(2).split('&')[0]) : null;
    let spec, key, fixedRefs = null, asg = null;
    if (M0) {
      asg = await call('getAssignment', M0);
      if (!asg) { msgPage(t('exam.noAsg'), t('exam.noAsgText')); return; }
      const to = asg.studentId || asg.student_id;
      if (to && to !== user.id) { msgPage(t('exam.notYours'), t('exam.notYoursText')); return; }
      spec = asg.spec; fixedRefs = asg.refs; key = 'a=' + asg.id;
      if (!spec || !MODES[spec.mode] || !fixedRefs || !fixedRefs.length) throw new Error(t('exam.damaged'));
    } else {
      spec = BP.decodeSpec(q);
      if (!spec.mode || !MODES[spec.mode]) { location.replace('#/'); return; }
      if (spec.seed === undefined) { spec.seed = BP.newSeed(); location.replace('#/exam?' + BP.encodeSpec(spec)); return; }
      key = BP.encodeSpec(spec);
    }
    const active = (await call('listAttempts', { userId: user.id })).find((a) => a.status === 'active' && a.key === key);
    let built = null;
    if (!active) built = BP.assemble(spec);
    const meta = active ? active.meta : built.meta, n = active ? active.refs.length : fixedRefs ? fixedRefs.length : built.items.length;
    const timed = !!meta.timeMin, official = !meta.backNav && (meta.perScreen || 1) > 1;
    const rules = [];
    if (official) rules.push(t('rule.official'));
    else if (meta.instant) rules.push(t('rule.instant'));
    else rules.push(t('rule.free'));
    if (!meta.instant) rules.push(t('rule.score'));
    if (timed) rules.push(t('rule.proctor'));
    else if (!meta.instant) rules.push(t('rule.untimed'));
    else rules.push(t('rule.keys'));
    setPage('<main class="intro"><h1>' + esc(specName(spec)) + '</h1><div class="lead">' + t('x.qCount', { n }) + (timed ? ' · ' + t('x.minutes', { n: meta.timeMin }) : ' · ' + t('x.noLimit')) + '</div><ul>' + rules.slice(0, 3).map((r) => '<li>' + r + '</li>').join('') + '</ul>' +
      (asg && (asg.note || asg.dueAt) ? '<p class="notice">' + t('exam.assigned') + (asg.note ? ' ' + esc(asg.note) : '') + (asg.dueAt ? ' ' + t('home.due', { d: fmtDate(asg.dueAt) }) : '') + '</p>' : '') +
      (user.name ? '' : '<label for="name">' + t('exam.yourName') + '</label><input id="name" value="" placeholder="' + t('exam.namePh') + '" autocomplete="name">') +
      (active ? '<p class="mute">' + t('exam.found', { d: fmtDate(active.startedAt) }) + (timed ? ' ' + t('exam.timerRuns') : '') + '</p>' : '') +
      '<div class="row"><button type="button" class="pri big" id="go">' + (active ? t('exam.continue') : t('exam.begin')) + '</button><a href="#/">' + t('c.back') + '</a></div></main>');
    $('#go').addEventListener('click', async () => {
      const name = user.name || ($('#name') && $('#name').value.trim());
      if (!name) { $('#name').focus(); return; }
      if (timed) requestFS(); // must run inside the click, before any await
      if (!user.name) { await call('setUserName', name); curUser.name = name; }
      let A = active;
      if (!A) {
        A = { id: BP.newId('a'), userId: user.id, userName: name, key, spec: asg ? Object.assign({}, built.spec, { assignmentId: asg.id }) : built.spec, meta: built.meta, status: 'active', assignmentId: asg ? asg.id : undefined, startedAt: Date.now(), finishedAt: null,
          refs: fixedRefs || built.items.map((it) => [it.tpl, it.seed, it.diff, it.ctxSeed, it.q]), answers: {}, times: {}, flags: {}, notes: {}, hints: {}, violations: [], pos: 0, score: null };
        if (spec.mode === 'notebook') {
          const pool = await soft('listNotebook', []), used = new Set();
          A.nbIds = (spec.entries || []).map((e) => { const m = pool.find((x) => !used.has(x.id) && x.templateId === e.templateId && x.diff === e.diff); if (m) used.add(m.id); return m ? m.id : null; });
        }
      } else { A.userName = name; if (timed) A.violations.push({ type: 'page reloaded', t: Date.now() - A.startedAt, at: new Date().toISOString() }); }
      await call('saveAttempt', A);
      runExam(A, itemsOf(A), !!active);
    });
  }

  // ---------------- exam: runner ----------------
  function runExam(A, items, resumed) {
    const meta = A.meta, timed = !!meta.timeMin, instant = !!meta.instant, free = !!meta.backNav, per = free ? 1 : (meta.perScreen || 1); // one question per screen, except the official format
    const deadline = timed ? A.startedAt + meta.timeMin * MIN : null;
    const hints = A.hints || (A.hints = {});
    const checked = A.checked || (A.checked = {}); // practice: an answer is final only after «Проверить»
    // compact per-question behaviour log for the teacher: log[i] = [[sec since start, code, value?], ...] (codes in js/render.js), at most 60 events per question
    const log = A.log || (A.log = {}); let away = false;
    const rec = (i, code, v) => { const a = log[i] || (log[i] = []), e = [Math.round((Date.now() - A.startedAt) / 1000), code]; if (v !== undefined) e.push(v); a.push(e); if (a.length > 60) a.shift(); };
    let pos = Math.min(A.pos || 0, items.length - 1); pos -= pos % per;
    let focus = pos, done = false, saveT = null, drawer = null;

    app.innerHTML = '<div class="exam"><header class="xbar"><div class="xname" id="xname"></div><div class="xprog" id="prog" aria-live="polite"></div><div class="xr">' +
      '<button type="button" class="tgl" data-act="drawer" data-d="grid" id="tg-grid"></button>' + (free ? '<button type="button" class="tgl" data-act="drawer" data-d="notes" id="tg-notes"></button>' : '') + langSeg() + '<span id="timer"></span></div></header>' +
      '<div id="banner" role="status"></div><div class="xbody"><main class="xmain" id="main"></main></div>' +
      '<aside class="drawer" id="drawer" hidden><div class="dh"><b id="dtitle"></b><button type="button" class="link" data-act="drawer" data-d="" id="dclose"></button></div>' +
      '<div id="dgrid"><div class="grid" id="grid"></div><div class="legend" id="legend"></div><div class="bar"><button type="button" class="pri" data-act="finish" id="dfinish"></button></div></div>' +
      (free ? '<div id="dnotes"><label id="nlabel" for="notes"></label><textarea id="notes"></textarea></div>' : '') + '</aside></div>';
    const main = $('#main');

    const idxs = () => { const a = []; for (let i = pos; i < Math.min(items.length, pos + per); i++) a.push(i); return a; };
    const answered = (i) => A.answers[i] !== undefined;
    const stOf = (i) => ({ sel: answered(i) ? A.answers[i] : null, reveal: instant && answered(i) && !!checked[i], flagged: !!A.flags[i], hint: !!hints[i], focus: per > 1 && i === focus });
    const quiet = (p) => { if (p && p.catch) p.catch((e) => console.warn('save failed', e)); return p; };
    // live progress for the teacher: debounced save on every change (now === true: save at once; a number: that debounce)
    const persist = (now) => {
      clearTimeout(saveT); A.updatedAt = Date.now();
      if (now === true) return quiet(store.saveAttempt(A));
      if (typeof store.saveSoon === 'function') return quiet(store.saveSoon(A, typeof now === 'number' ? now : 3000));
      saveT = setTimeout(() => quiet(store.saveAttempt(A)), 300);
    };

    function drawLabels() {
      $('#xname').textContent = specName(A.spec);
      $('#prog').textContent = per > 1 ? t('x.screen', { n: Math.floor(pos / per) + 1, m: Math.ceil(items.length / per) }) : t('x.question', { n: pos + 1, m: items.length });
      $('#tg-grid').textContent = t('x.all'); if (free) $('#tg-notes').textContent = t('x.notes');
      $('#dclose').textContent = t('c.close'); $('#dfinish').textContent = t('x.submit');
      $('#legend').textContent = free ? t('x.legendFree') : t('x.legendOfficial');
      $('#timer').setAttribute('aria-label', t('x.timeLeft'));
      if (free) { $('#notes').placeholder = t('x.scratch'); syncNotes(); }
      $('#dtitle').textContent = drawer === 'notes' ? t('x.notes') : t('x.all');
    }
    function drawDrawer() {
      $('#drawer').hidden = !drawer; $('#dgrid').hidden = drawer !== 'grid'; if (free) $('#dnotes').hidden = drawer !== 'notes';
      $('#tg-grid').classList.toggle('on', drawer === 'grid'); if (free) $('#tg-notes').classList.toggle('on', drawer === 'notes');
      $('#dtitle').textContent = drawer === 'notes' ? t('x.notes') : t('x.all');
      if (drawer === 'notes') $('#notes').focus();
    }
    function drawMain() {
      const sc = Array.from(main.querySelectorAll('.runctx')).map((e) => e.scrollTop), y = window.scrollY;
      const last = pos + per >= items.length, ix = idxs();
      const nav = '<div class="xnav">' + (free ? '<button type="button" data-act="prev"' + (pos === 0 ? ' disabled' : '') + '>' + t('x.back') + '</button>' : '') + '<span class="sp"></span>' +
        (instant ? idxs().filter((i) => answered(i) && !checked[i]).map((i) => '<button type="button" class="pri big" data-act="check" data-i="' + i + '">' + t('x.check') + '</button>').join('') : '') +
        '<button type="button" class="' + (instant && idxs().some((i) => answered(i) && !checked[i]) ? '' : 'pri ') + 'big" data-act="next">' + (last ? t('x.finish') : t('x.next')) + '</button></div>';
      main.innerHTML = BP.ui.screen(items, ix, stOf, { lang: lang(), meta: instant, flagBtn: free, hintBtn: instant }) + nav;
      main.classList.toggle('wide', !!main.querySelector('.withpass'));
      main.querySelectorAll('.runctx').forEach((e, k) => { e.scrollTop = sc[k] || 0; });
      window.scrollTo(0, y);
    }
    function drawGrid() {
      const ix = idxs();
      $('#grid').innerHTML = items.map((_, i) => '<button type="button" class="' + (answered(i) ? 'ans ' : '') + (A.flags[i] ? 'fl ' : '') + (ix.includes(i) ? 'cur ' : '') + (free ? '' : 'dead') + '" data-act="grid" data-i="' + i + '"' + (free ? '' : ' tabindex="-1" aria-disabled="true"') + ' aria-label="' + t('q.n', { n: i + 1 }) + (answered(i) ? ', ' + t('x.answered') : '') + '">' + (i + 1) + '</button>').join('');
    }
    function syncNotes() { if (!free) return; $('#nlabel').textContent = t('x.noteFor', { n: focus + 1 }); $('#notes').value = A.notes[focus] || ''; }
    function setFocus(i) { if (i === focus) return; focus = i; main.querySelectorAll('.q').forEach((e) => e.classList.toggle('focus', per > 1 && +e.dataset.i === i)); syncNotes(); }
    function draw() { drawMain(); drawGrid(); drawLabels(); drawDrawer(); }
    function go(p, i) { const moved = p !== pos; if (moved) idxs().forEach((q) => rec(q, 'l')); pos = p; focus = i === undefined ? p : i; A.pos = pos; if (moved) idxs().forEach((q) => rec(q, 'o')); persist(); draw(); if (i === undefined) window.scrollTo(0, 0); else { const e = $('#q' + i); if (e) e.scrollIntoView({ block: 'center' }); } }

    function pick(i, k) {
      if (instant && checked[i]) return;
      const was = A.answers[i];
      if (was === k) { delete A.answers[i]; rec(i, 'x'); } else { A.answers[i] = k; rec(i, was === undefined ? 'p' : 'c', k); }
      focus = i; persist(); drawMain(); drawGrid(); syncNotes();
    }
    const unanswered = (ix) => ix.filter((i) => !answered(i)).length;
    const all = () => items.map((_, i) => i);
    async function next() {
      const last = pos + per >= items.length;
      if (free) { if (!last) go(pos + per); else actions.finish(); return; }
      const u = unanswered(last ? all() : idxs());
      const ok = await confirmBox(last ? t('x.confirmFinish') + (u ? ' ' + t('x.unanswered', { n: u }) : '') : t('x.confirmNext') + (u ? ' ' + t('x.unansweredHere', { n: u }) : ''), last ? t('x.finish') : t('x.next'));
      if (ok) { if (last) finish(false); else go(pos + per); }
    }
    actions.pick = (b) => pick(+b.dataset.i, +b.dataset.k);
    actions.flag = (b) => { const i = +b.dataset.i; if (A.flags[i]) delete A.flags[i]; else A.flags[i] = true; rec(i, A.flags[i] ? 'f' : 'u'); persist(); draw(); };
    actions.hint = (b) => { if (!hints[+b.dataset.i]) rec(+b.dataset.i, 'h'); hints[+b.dataset.i] = true; persist(); drawMain(); };
    actions.check = (b) => { const i = +b.dataset.i; if (!answered(i) || checked[i]) return; checked[i] = true; rec(i, 'k'); persist(); drawMain(); drawGrid(); };
    actions.next = next;
    actions.prev = () => { if (pos > 0) go(pos - per); };
    actions.grid = (b) => { if (free) { const i = +b.dataset.i; drawer = null; go(i - (i % per), i); } };
    actions.drawer = (b) => { const d = b.dataset.d || null; drawer = drawer === d ? null : d; drawDrawer(); };
    actions.finish = async () => {
      const u = unanswered(all());
      if (await confirmBox(t('x.confirmSubmit') + ' ' + (u ? t('x.unanswered', { n: u }) : t('x.allAnswered')), t('x.submitOk'))) finish(false);
    };
    actions.fs = () => { requestFS(); $('#banner').style.display = 'none'; };
    actions.dismiss = () => { $('#banner').style.display = 'none'; };
    rerender = () => { drawMain(); drawLabels(); document.querySelectorAll('[data-lang]').forEach((b) => b.classList.toggle('on', b.dataset.lang === lang())); if (!$('#banner').hidden && $('#banner').style.display === 'flex') banner(); };

    main.addEventListener('click', (e) => { const q = e.target.closest('.q'); if (q) setFocus(+q.dataset.i); });
    if (free) $('#notes').addEventListener('input', (e) => { if (e.target.value) A.notes[focus] = e.target.value; else delete A.notes[focus]; const lg = log[focus]; if (!lg || !lg.length || lg[lg.length - 1][1] !== 'n') rec(focus, 'n'); persist(); });

    // ----- timer and time per question -----
    let lastTick = Date.now(), lastSave = lastTick;
    function drawTimer(now) {
      const tm = $('#timer');
      if (timed) { const left = Math.max(0, deadline - now) / 1000; tm.textContent = mmss(left); tm.classList.toggle('low', left < 300); }
      else tm.textContent = mmss((now - A.startedAt) / 1000);
    }
    const iv = setInterval(() => {
      const now = Date.now(), dt = Math.min(now - lastTick, 3000) / 1000; lastTick = now;
      if (!document.hidden && !done) { const ix = idxs(); ix.forEach((i) => { A.times[i] = Math.round(((A.times[i] || 0) + dt / ix.length) * 100) / 100; }); }
      drawTimer(now);
      if (deadline && now >= deadline) finish(true);
      else if (now - lastSave > 10000) { lastSave = now; persist(true); }
    }, 500);

    // ----- light proctoring (timed modes) -----
    const grace = Date.now() + 1500;
    function banner() {
      const b = $('#banner'), n = A.violations.length;
      b.innerHTML = '<span>' + t('x.banner', { n }) + '</span>' + (inFS() ? '' : '<button type="button" data-act="fs">' + t('x.toFS') + '</button>') + '<button type="button" data-act="dismiss">' + t('x.dismiss') + '</button>';
      b.style.display = 'flex';
    }
    function violation(type) {
      if (done || Date.now() < grace) return;
      const tt = Date.now() - A.startedAt, lv = A.violations[A.violations.length - 1];
      if (lv && tt - lv.t < 1500) return;
      A.violations.push({ type, t: tt, at: new Date().toISOString() }); persist(500); banner();
    }
    const L = {
      vis: () => { if (document.hidden) violation('tab hidden'); },
      blur: () => violation('window lost focus'),
      fs: () => { if (!inFS()) violation('left full screen'); },
      block: (e) => { if (!(e.target.id === 'notes' && e.type !== 'contextmenu')) e.preventDefault(); },
      key: (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey || (e.target.matches && e.target.matches('textarea,input')) || e.key.length !== 1) return;
        const k = /[1-5]/.test(e.key) ? +e.key - 1 : 'abcde'.indexOf(e.key.toLowerCase());
        if (k >= 0 && k < items[focus].options.length) pick(focus, k);
      },
      away: (a) => { if (done || a === away) return; away = a; idxs().forEach((q) => rec(q, a ? 'b' : 'v')); persist(1500); },
      hide: () => { persist(true); if (store.saveSoon && store.saveSoon.flush) store.saveSoon.flush(); },
    };
    const evAway = [() => L.away(document.hidden), () => L.away(true), () => L.away(document.hidden)];
    const ev = [[document, 'keydown', L.key], [window, 'pagehide', L.hide], [document, 'visibilitychange', evAway[0]], [window, 'blur', evAway[1]], [window, 'focus', evAway[2]]];
    if (timed) ev.push([document, 'visibilitychange', L.vis], [window, 'blur', L.blur], [document, 'fullscreenchange', L.fs], [document, 'webkitfullscreenchange', L.fs],
      [document, 'copy', L.block], [document, 'cut', L.block], [document, 'contextmenu', L.block], [document, 'selectstart', L.block], [document, 'dragstart', L.block]);
    ev.forEach(([tg, n, f]) => tg.addEventListener(n, f));
    const stop = () => { clearInterval(iv); clearTimeout(saveT); ev.forEach(([tg, n, f]) => tg.removeEventListener(n, f)); };
    teardown = () => { if (!done) { stop(); idxs().forEach((q) => rec(q, 'l')); persist(true); } };

    async function finish(auto) {
      if (done) return; idxs().forEach((q) => rec(q, 'l')); done = true; stop();
      document.querySelectorAll('.modal').forEach((m) => m.remove());
      A.status = 'finished'; A.finishedAt = deadline ? Math.min(Date.now(), deadline) : Date.now(); A.auto = !!auto; A.pos = pos;
      A.score = BP.score(items, A.answers); A.score.total = items.length;
      A.itemResults = items.map((it, i) => {
        const c = A.answers[i] === undefined ? null : A.answers[i], right = c !== null && c === it.key;
        return { idx: i, templateId: it.tpl, topic: it.topic, section: it.section, diff: it.diff, chosen: c, correct: right, mistakeTag: c !== null && !right ? (it.tags[c] || null) : null, timeSec: A.times[i] || 0 };
      });
      if (store.saveSoon && store.saveSoon.flush) await store.saveSoon.flush();
      await store.saveAttempt(A);
      delete A.itemResults;
      const ans = (i) => A.answers[i];
      if (A.nbIds) await store.resolveNotebook(items.map((it, i) => ({ id: A.nbIds[i], correct: ans(i) === it.key, a: ans(i) })).filter((r) => r.id && r.a !== undefined));
      else {
        const wrong = items.map((it, i) => [it, i]).filter(([it, i]) => answered(i) && ans(i) !== it.key);
        if (wrong.length) await store.addNotebookEntries(wrong.map(([it, i]) => ({ id: it.id, templateId: it.tpl, diff: it.diff, seed: it.seed, topic: it.topic, section: it.section, tag: it.tags[ans(i)], attemptId: A.id })));
      }
      exitFS();
      location.hash = '#/review/' + A.id;
    }

    idxs().forEach((q) => rec(q, 'o'));
    draw(); drawTimer(Date.now());
    if (resumed && timed) banner();
    if (deadline && Date.now() >= deadline) finish(true);
  }

  // ---------------- review ----------------
  async function reviewRoute(id) {
    const A = await call('getAttempt', id);
    if (!A) { msgPage(t('rv.notFound'), '', '#/'); return; }
    const mine = A.userId === curUser.id, back = isTeacher() && !mine ? '#/teacher' : '#/';
    if (A.status === 'active' && !mine) { msgPage(t('rv.inProgress'), t('rv.notFinished', { name: esc(A.userName) }), back); return; }
    if (A.status === 'active') { location.replace('#/exam?' + A.key); return; }
    const items = itemsOf(A), sc = A.score || BP.score(items, A.answers), total = items.length;
    const kindOf = (i) => (A.answers[i] === undefined ? 'blank' : A.answers[i] === items[i].key ? 'ok' : 'bad');
    const fixed = !!BP.ASSEMBLE.MODES[A.spec.mode], thr = 17 * total / 50;
    const used = ((A.finishedAt || A.startedAt) - A.startedAt) / 1000;
    const counts = { all: total, bad: 0, blank: 0, flag: 0 };
    items.forEach((_, i) => { const k = kindOf(i); if (k !== 'ok') counts[k]++; if (A.flags[i]) counts.flag++; });
    let filter = !isTeacher() && counts.bad ? 'bad' : 'all'; // a student lands on the mistakes

    const nOf = (b) => b.correct + b.wrong + b.blank;
    const secRows = BP.ASSEMBLE.SECTION_ORDER.filter((s) => sc.bySection[s]).map((s) => { const b = sc.bySection[s], n = nOf(b), acc = n ? Math.round(100 * b.correct / n) : 0;
      return '<div class="srow"><span class="sn">' + esc(tx(BP.SECTIONS[s], lang())) + '</span><span class="sbar"><i style="width:' + acc + '%"></i></span><span class="sv"><b>' + b.correct + '</b> / ' + n + '</span></div>'; }).join('');
    const topRows = Object.keys(sc.byTopic).sort((a, b) => BP.ASSEMBLE.SECTION_ORDER.indexOf(BP.TOPICS[a].section) - BP.ASSEMBLE.SECTION_ORDER.indexOf(BP.TOPICS[b].section) || (topicName(a) < topicName(b) ? -1 : 1)).map((k) => {
      const b = sc.byTopic[k], n = nOf(b), acc = n ? Math.round(100 * b.correct / n) : 0;
      return '<tr><td>' + esc(topicName(k)) + '</td><td class="n">' + b.correct + ' / ' + n + '</td><td class="n">' + b.wrong + '</td><td class="n">' + b.blank + '</td>' + (fixed ? '<td class="n">' + num(b.raw) + '</td>' : '') + '<td><span class="acc" style="width:' + acc * 0.6 + 'px"></span>' + acc + '%</td></tr>'; }).join('');
    const diff = Math.abs(sc.raw - thr);
    const verdict = fixed ? '<div class="verd ' + (sc.raw >= thr ? 'ok' : 'bad') + '">' + t(sc.raw >= thr ? 'rv.above' : 'rv.below', { thr: num(thr), total, d: num(diff) }) + '</div>'
      : '<div class="verd">' + t('rv.acc2', { p: Math.round(100 * sc.correct / total) }) + '</div>';
    const tch = isTeacher(), hintsN = Object.keys(A.hints || {}).filter((k) => A.hints[k]).length, notesN = Object.keys(A.notes || {}).filter((k) => A.notes[k]).length;
    const secSum = {}; items.forEach((it, i) => { if (A.times[i] > 0) { const x = secSum[it.section] || (secSum[it.section] = { s: 0, n: 0 }); x.s += A.times[i]; x.n++; } });
    const tms = Object.values(A.times || {}).filter((x) => x > 0), avgT = tms.length ? tms.reduce((x, y) => x + y, 0) / tms.length : 0, expT = BP.ui.expectedSec(A, total), endT = ((A.finishedAt || A.updatedAt || A.startedAt) - A.startedAt) / 1000;
    const secAvg = (it) => (secSum[it.section] ? secSum[it.section].s / secSum[it.section].n : 0);
    const viol = !(A.violations && A.violations.length) ? (tch ? '<p class="note">' + t('rv.noEvents') + '</p>' : '')
      : tch ? '<h3 class="sec">' + t('rv.events', { n: A.violations.length }) + '</h3><table class="t narrow"><tr><th class="n">#</th><th class="n">' + t('rv.sinceStart') + '</th><th>' + t('rv.clock') + '</th><th>' + t('rv.event') + '</th></tr>' +
        A.violations.map((v, k) => '<tr><td class="n">' + (k + 1) + '</td><td class="n">' + mmss(v.t / 1000) + '</td><td>' + (v.at ? new Date(v.at).toLocaleTimeString(lang() === 'ru' ? 'ru-RU' : 'en-GB') : '') + '</td><td>' + esc(BP.vioName ? BP.vioName(v.type) : v.type) + '</td></tr>').join('') + '</table>'
      : '<details class="more small"><summary>' + t('rv.events', { n: A.violations.length }) + '</summary><p class="viol">' + A.violations.map((v) => mmss(v.t / 1000) + ' — ' + esc(BP.vioName ? BP.vioName(v.type) : v.type)).join('<br>') + '</p></details>';
    const scr = tch ? BP.stats.screenTimes(A) : null;
    const teachBox = !tch ? '' : '<p class="mute">' + t('rv.teachLine', { h: hintsN, f: counts.flag, n: notesN }) + '</p>' + viol +
      (scr ? '<h3 class="sec">' + t('rv.screens') + '</h3><table class="t narrow"><tr><th>' + t('rv.screen') + '</th><th>' + t('rv.questionsCol') + '</th><th class="n">' + t('cab.timeCol') + '</th></tr>' + scr.map((x) => '<tr><td>' + x.screen + '</td><td>' + x.from + '–' + x.to + '</td><td class="n">' + mmss(x.sec) + '</td></tr>').join('') + '</table>' : '');

    function draw() {
      const y = window.scrollY;
      const ix = items.map((_, i) => i).filter((i) => filter === 'all' || (filter === 'flag' ? A.flags[i] : kindOf(i) === filter));
      const f = (k, label) => '<button type="button" data-act="filter" data-f="' + k + '" class="' + (filter === k ? 'on' : '') + '">' + label + ' (' + counts[k] + ')</button>';
      $('#qs').innerHTML = '<div class="filters">' + f('all', t('rv.fAll')) + f('bad', t('rv.fWrong')) + f('blank', t('rv.fBlank')) + (counts.flag ? f('flag', t('rv.fFlag')) : '') + '</div><div class="rev">' +
        (ix.length ? BP.ui.screen(items, ix, (i) => ({ sel: A.answers[i] === undefined ? null : A.answers[i], reveal: true, review: true, flagged: !!A.flags[i], note: A.notes[i], time: A.times[i],
          hint: tch && !!(A.hints || {})[i], secAvg: tch ? secAvg(items[i]) : 0, analytics: tch ? BP.ui.analytics(items[i], { a: A.answers[i], T: A.times[i] || 0, log: (A.log || {})[i], hint: !!(A.hints || {})[i], flag: !!A.flags[i], avg: avgT, exp: expT, end: endT }, lang(), { verdict: true }) : '', byTeacher: tch, openSol: tch ? (kindOf(i) === 'ok' ? 2 : 3) : false }), { lang: lang(), review: true, meta: true }) : '<p class="lead">' + t('rv.noneInFilter') + '</p>') + '</div>';
      window.scrollTo(0, y);
    }
    setPage('<main class="page"><p class="crumb"><a href="' + back + '">← ' + (isTeacher() && !mine ? t('nav.students') : t('nav.tests')) + '</a></p><h1>' + esc(specName(A.spec)) + '</h1><p class="lead">' + esc(A.userName) + ' · ' + fmtDate(A.startedAt) + (A.auto ? ' · ' + t('rv.auto') : '') +
      (mine ? ' · <a href="#/exam?' + esc(A.key) + '">' + t('rv.retake') + '</a>' : '') + '</p>' +
      '<section class="sum"><div class="big">' + (fixed ? num(sc.raw) + ' <small>/ ' + total + '</small>' : sc.correct + ' <small>' + t('rv.ofCorrect', { n: total }) + '</small>') + '</div><div>' + verdict + '<p class="mute">' + t('rv.counts', { c: sc.correct, w: sc.wrong, b: sc.blank, time: mmss(used) }) + '</p></div></section>' +
      '<div class="secs">' + secRows + '</div>' +
      (mine && counts.bad + counts.blank ? '<p class="retry"><button type="button" class="pri big" data-act="repeatMistakes">' + t('rv.repeat') + '</button> <span class="mute">' + t('rv.repeatSub') + '</span></p>' : '') +
      '<div class="pdfbar"><button type="button" class="pri" data-act="pdfFb">' + t('rv.pdf') + '</button><button type="button" data-act="pdfTest">' + t('rv.print') + '</button><span id="pdfmsg" role="status"></span></div>' + (tch ? teachBox : viol) +
      '<details class="more"' + (tch ? ' open' : '') + '><summary>' + t('rv.byTopic') + '</summary><table class="t"><tr><th>' + t('rv.topic') + '</th><th class="n">' + t('rv.correctOf') + '</th><th class="n">' + t('q.wrong') + '</th><th class="n">' + t('q.blank') + '</th>' + (fixed ? '<th class="n">' + t('rv.points') + '</th>' : '') + '<th>' + t('rv.accuracyCol') + '</th></tr>' + topRows + '</table></details>' +
      '<h2 class="sec">' + t('rv.questions') + '</h2><div id="qs"></div></main>');
    actions.filter = (b) => { filter = b.dataset.f; draw(); };
    actions.repeatMistakes = () => { // same templates and difficulty, new seeds
      const entries = items.map((it, i) => [it, i]).filter(([, i]) => kindOf(i) !== 'ok').slice(0, 15).map(([it]) => ({ templateId: it.tpl, diff: it.diff }));
      location.hash = '#/exam?' + BP.encodeSpec({ mode: 'notebook', seed: BP.newSeed(), entries });
    };
    const pdf = async (job) => {
      const msg = $('#pdfmsg'), btns = document.querySelectorAll('.pdfbar button');
      if (!BP.pdf) { msg.className = 'err'; msg.textContent = t('pdf.missing'); return; }
      btns.forEach((x) => { x.disabled = true; }); msg.className = 'mute'; msg.textContent = t('pdf.working');
      try { const f = await job(); msg.className = 'oktxt'; msg.textContent = t('pdf.done') + ' ' + f; } catch (e) { console.error(e); msg.className = 'err'; msg.textContent = t('pdf.fail') + ' ' + (e && e.message || e); }
      btns.forEach((x) => { x.disabled = false; });
    };
    actions.pdfFb = () => pdf(() => BP.pdf.feedback(A, items, lang()));
    actions.pdfTest = () => pdf(() => BP.pdf.printTest(items, A.spec, 'en'));
    draw();
  }

  route();
})(window.BP);
