/* Storage interface BP.store. Every method returns a Promise. Two adapters share this API:
   LocalAdapter (this file, localStorage, one local user who is a student) and SupabaseAdapter (js/store-supabase.js).
   js/store-supabase.js replaces BP.store with SupabaseAdapter when Supabase is configured and reachable (see "Selection").
   Attempts hold the spec plus compact item refs, never full item objects (items are rebuilt with BP.assemble / BP.makeItem).

   ======================= API CONTRACT =======================
   BP.store.kind                'local' | 'supabase'
   BP.newId('a')                new attempt id. It is a UUID, as Supabase requires. Always create attempt ids with it.
                                Other prefixes give short readable ids.

   AUTH
   getUser()                    -> {id, name, email, role:'student'|'teacher'} | null
                                   Local: always a student, created on first call. Supabase: null when signed out.
   setUserName(name)            -> user    (display name; app already uses it)
   signIn(login, password)      -> user    only the logins in BP.CONFIG.logins (admin = teacher, nikita = student); no registration.
                                   Rejects with Error(message). Local: plain password compare; the login is remembered in localStorage.
   signOut()                    -> void
   onAuthChange(cb)             -> unsubscribe()   cb(user|null) on every sign-in / sign-out (Local never fires after the first call).

   ATTEMPTS (attempt object as built in app.js: {id, userId, userName, key, spec, meta, status:'active'|'finished',
            startedAt(ms), finishedAt(ms|null), refs:[[tpl,seed,diff,ctxSeed,q]...], answers{i:choice}, times{i:sec}, flags{}, notes{},
            hints{}, violations[], pos, auto, nbIds, score{raw,correct,wrong,blank,total,bySection,byTopic}} )
   saveAttempt(a)               -> a       upsert by a.id. Sets a.updatedAt. Used as the live heartbeat during an exam.
                                   ON FINISH (a.status === 'finished') the caller also sets a.itemResults, an array of
                                   {idx, templateId, topic, section, diff, chosen (null if blank), correct (bool), mistakeTag, timeSec}.
                                   The store writes it to item_results (Local: bp.itemres) and does NOT keep it on the attempt.
                                   Calling saveAttempt again for a finished attempt with itemResults replaces that attempt's rows.
   saveSoon(a, ms=800)          -> Promise  debounced saveAttempt (one timer per attempt id; latest object wins). saveSoon.flush() -> Promise.
   getAttempt(id)               -> a | null
   listAttempts({userId, all})  -> [a] newest first. {userId}: that user. {all:true}: every attempt (teacher; a student only gets own via RLS).
                                   Neither: Local returns all local, Supabase returns the signed-in user's.
   subscribeAttempts(cb)        -> unsubscribe()   cb(a) whenever an attempt is inserted or updated (Supabase realtime; teachers see all
                                   students, students only their own. Local: same-tab saves plus storage event / 2 s poll).

   TEACHER (Local acts on local data so the teacher UI can be tried offline; Supabase needs role 'teacher' for most of these)
   listStudents()               -> [{id, name, email, lastActive(ms|null), attempts(count)}]
   listItemResults({userId})    -> [{attemptId, userId, idx, templateId, topic, section, diff, chosen, correct, mistakeTag, timeSec, createdAt}]
                                   userId omitted: all (teacher) / own (student).
   createAssignment({studentId|null, spec, refs, note, dueAt(ms|null)}) -> {id}   studentId null = for every student.
   listAssignments({forMe})     -> [{id, studentId, spec, refs, note, dueAt, createdAt, createdBy}] newest first.
                                   forMe:true: only those addressed to the current user or to everyone.
   getAssignment(id)            -> assignment | null

   NOTEBOOK (a wrong answer is added with due = +3 days; two correct answers in a row resolve it)
   addNotebookEntries(entries)  entries [{id, templateId, diff, seed, topic, section, tag, attemptId}]; an existing id is re-opened. -> all entries
   listNotebook()               -> unresolved entries [{id, templateId, diff, seed, topic, section, tag, attemptId, createdAt, due, streak, resolved}]
   listNotebookDue(now)         -> unresolved entries with due <= now, oldest due first
   listNotebookAll({userId})    -> every entry incl. resolved (teacher: userId of a student)
   resolveNotebook([{id, correct}])  correct: streak+1 (resolved at 2), wrong: streak 0; either way due moves +3 days. -> entries

   EXPORT
   exportJSON()                 -> string  Local: everything. Supabase: signed-in user's attempts + notebook.
   importJSON(json)             -> {attempts, notebook}   Local only; Supabase rejects.

   SELECTION (js/store-supabase.js): BP.store = SupabaseAdapter when window.supabase and BP.config exist, navigator.onLine,
   and localStorage 'bp.offline' !== '1'. Otherwise LocalAdapter. BP.localStore always holds the LocalAdapter.
   Force offline: localStorage.setItem('bp.offline','1') (BP.setOffline(true)) and reload.
   ============================================================= */
(function (BP) {
  'use strict';
  const DAY = 86400000, DUE_DAYS = 3, NEED_CORRECT = 2;
  const KEY = { user: 'bp.user', att: 'bp.attempts', nb: 'bp.notebook', ir: 'bp.itemres', asg: 'bp.assignments' };
  const LOGINS = () => (BP.CONFIG && BP.CONFIG.logins) || {};
  const PASSWORDS = { admin: 'admin1234', nikita: '1234', guest: '1234' }; // local mode only: plain compare, nothing secret lives in the browser
  const hex = (n) => { let s = ''; for (let i = 0; i < n; i++) s += Math.floor(Math.random() * 16).toString(16); return s; };
  const uuid = () => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
    return hex(8) + '-' + hex(4) + '-4' + hex(3) + '-' + '89ab'[Math.floor(Math.random() * 4)] + hex(3) + '-' + hex(12);
  };
  const uid = (p) => (p === 'a' ? uuid() : p + Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
  const clone = (x) => (x === undefined ? x : JSON.parse(JSON.stringify(x)));

  /** adds saveSoon(a, ms) to an adapter: debounced saveAttempt, one timer per attempt id */
  function withSaveSoon(st) {
    const timers = {}, waiters = {}, latest = {};
    const run = (id) => {
      clearTimeout(timers[id]); delete timers[id];
      const a = latest[id], w = waiters[id] || []; delete latest[id]; delete waiters[id];
      return st.saveAttempt(a).then((r) => { w.forEach((x) => x.res(r)); return r; }, (e) => { w.forEach((x) => x.rej(e)); throw e; });
    };
    st.saveSoon = (a, ms) => new Promise((res, rej) => {
      latest[a.id] = a; (waiters[a.id] = waiters[a.id] || []).push({ res, rej });
      clearTimeout(timers[a.id]);
      timers[a.id] = setTimeout(() => { run(a.id).catch(() => {}); }, ms == null ? 800 : ms);
    });
    st.saveSoon.flush = () => Promise.all(Object.keys(latest).map((id) => run(id).catch(() => null)));
    return st;
  }

  /** localStorage adapter; pass another Storage-like object for tests */
  function LocalAdapter(ls) {
    ls = ls || window.localStorage;
    const rd = (k, d) => { try { const v = JSON.parse(ls.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
    const wr = (k, v) => ls.setItem(k, JSON.stringify(v));
    const ok = (v) => Promise.resolve(v);
    const readUser = () => {
      let u = rd(KEY.user, null);
      if (!u) { u = { id: uid('u'), name: '' }; wr(KEY.user, u); }
      return { id: u.id, name: u.name || '', email: u.email || '', role: u.role || 'student', login: u.login || '' };
    };
    const subs = new Set(); let poll = null, seen = {};
    const stamp = () => { const s = {}; Object.values(rd(KEY.att, {})).forEach((a) => { s[a.id] = a.updatedAt || 0; }); return s; };
    const notify = (a) => subs.forEach((cb) => { try { cb(clone(a)); } catch (e) { /* listener error must not break storage */ } });
    const check = () => {
      const m = rd(KEY.att, {});
      Object.values(m).forEach((a) => { if (seen[a.id] !== (a.updatedAt || 0)) { seen[a.id] = a.updatedAt || 0; notify(a); } });
    };
    const onStorage = (e) => { if (!e || !e.key || e.key === KEY.att) check(); };

    const st = {
      kind: 'local',
      getUser() { return ok(readUser()); },
      setUserName(name) { const u = readUser(); u.name = name; wr(KEY.user, { id: u.id, name, role: u.role, login: u.login }); return ok(u); },
      signIn(login, password) {
        const key = String(login || '').trim().toLowerCase(), pw = PASSWORDS[key];
        const acc = Object.prototype.hasOwnProperty.call(LOGINS(), key) ? LOGINS()[key] : null;
        if (!acc || pw !== password) return Promise.reject(new Error(BP.t ? BP.t('login.wrong') : 'Неверный логин или пароль'));
        wr(KEY.user, { id: 'u_' + key, name: acc.name, role: acc.role, login: key });
        return ok(readUser());
      },
      signOut() { const u = readUser(); wr(KEY.user, { id: u.id, name: u.name }); return ok(); },
      onAuthChange(cb) { let on = true; Promise.resolve().then(() => { if (on) cb(readUser()); }); return () => { on = false; }; },

      /** create or update (by attempt.id). a.itemResults (finish only) goes to the item results store, not onto the attempt. */
      saveAttempt(a) {
        const m = rd(KEY.att, {}), c = clone(a), rows = c.itemResults;
        delete c.itemResults; c.updatedAt = Date.now(); a.updatedAt = c.updatedAt;
        m[a.id] = c; wr(KEY.att, m);
        if (c.status === 'finished' && Array.isArray(rows)) {
          const keep = rd(KEY.ir, []).filter((r) => r.attemptId !== a.id), now = Date.now();
          rows.forEach((r) => keep.push({
            attemptId: a.id, userId: c.userId || null, idx: r.idx, templateId: r.templateId != null ? r.templateId : r.template_id, topic: r.topic, section: r.section,
            diff: r.diff, chosen: r.chosen == null ? null : r.chosen, correct: r.correct == null ? null : !!r.correct,
            mistakeTag: r.mistakeTag != null ? r.mistakeTag : (r.mistake_tag != null ? r.mistake_tag : null),
            timeSec: r.timeSec != null ? r.timeSec : (r.time_sec != null ? r.time_sec : null), createdAt: now,
          }));
          wr(KEY.ir, keep);
        }
        if (subs.size) { seen[a.id] = c.updatedAt; notify(c); }
        return ok(a);
      },
      getAttempt(id) { return ok(clone(rd(KEY.att, {})[id] || null)); },
      /** newest first; {userId} filters, {all} and no filter both return everything */
      listAttempts(f) {
        f = f || {};
        const arr = Object.values(rd(KEY.att, {})).filter((a) => f.all || !f.userId || a.userId === f.userId);
        return ok(clone(arr.sort((x, y) => y.startedAt - x.startedAt)));
      },
      subscribeAttempts(cb) {
        if (!subs.size) {
          seen = stamp();
          if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('storage', onStorage);
          poll = setInterval(check, 2000); if (poll && poll.unref) poll.unref();
        }
        subs.add(cb);
        return () => {
          subs.delete(cb);
          if (!subs.size) { clearInterval(poll); poll = null; if (typeof window !== 'undefined' && window.removeEventListener) window.removeEventListener('storage', onStorage); }
        };
      },

      listStudents() {
        const u = readUser(), by = {}, teachers = Object.keys(LOGINS()).filter((l) => LOGINS()[l].role === 'teacher').map((l) => 'u_' + l);
        if (u.role === 'student') by[u.id] = { id: u.id, name: u.name, email: u.email, lastActive: null, attempts: 0 };
        Object.values(rd(KEY.att, {})).forEach((a) => {
          const k = a.userId || u.id; if (teachers.indexOf(k) >= 0 || (k === u.id && u.role !== 'student')) return;
          const s = by[k] || (by[k] = { id: k, name: a.userName || '', email: '', lastActive: null, attempts: 0 });
          s.attempts++; const t = a.updatedAt || a.finishedAt || a.startedAt || 0; if (t > (s.lastActive || 0)) s.lastActive = t;
          if (!s.name && a.userName) s.name = a.userName;
        });
        return ok(Object.values(by));
      },
      listItemResults(f) {
        f = f || {};
        return ok(clone(rd(KEY.ir, []).filter((r) => !f.userId || r.userId === f.userId)));
      },
      createAssignment(x) {
        const list = rd(KEY.asg, []), u = readUser();
        const row = { id: uid('g'), studentId: x.studentId || null, spec: clone(x.spec || null), refs: clone(x.refs || null), note: x.note || '', dueAt: x.dueAt || null, createdAt: Date.now(), createdBy: u.id };
        list.push(row); wr(KEY.asg, list);
        return ok({ id: row.id });
      },
      listAssignments(f) {
        f = f || {}; const u = readUser();
        const arr = rd(KEY.asg, []).filter((g) => !f.forMe || !g.studentId || g.studentId === u.id);
        return ok(clone(arr.sort((a, b) => b.createdAt - a.createdAt)));
      },
      getAssignment(id) { return ok(clone(rd(KEY.asg, []).find((g) => g.id === id) || null)); },

      /** entries: [{id, templateId, diff, seed, topic, section, tag, attemptId}]; existing ids are re-opened */
      addNotebookEntries(entries) {
        const nb = rd(KEY.nb, []), now = Date.now();
        entries.forEach((e) => {
          const fresh = Object.assign({}, e, { createdAt: now, due: now + DUE_DAYS * DAY, streak: 0, resolved: false });
          const i = nb.findIndex((x) => x.id === e.id);
          if (i >= 0) nb[i] = Object.assign(nb[i], { due: fresh.due, streak: 0, resolved: false, tag: e.tag }); else nb.push(fresh);
        });
        wr(KEY.nb, nb);
        return ok(clone(nb));
      },
      /** every entry, resolved ones too (f.userId is accepted for API parity: Local holds one user) */
      listNotebookAll() { return ok(clone(rd(KEY.nb, []))); },
      /** all unresolved entries */
      listNotebook() { return ok(clone(rd(KEY.nb, []).filter((e) => !e.resolved))); },
      /** unresolved entries whose due date has come, oldest due first */
      listNotebookDue(now) {
        now = now || Date.now();
        return ok(clone(rd(KEY.nb, []).filter((e) => !e.resolved && e.due <= now).sort((a, b) => a.due - b.due)));
      },
      /** results: [{id, correct}]. Correct: streak+1 (resolved at 2), wrong: streak reset. Either way due moves +3 days. */
      resolveNotebook(results) {
        const nb = rd(KEY.nb, []), now = Date.now();
        results.forEach((r) => {
          const e = nb.find((x) => x.id === r.id); if (!e) return;
          e.streak = r.correct ? e.streak + 1 : 0;
          e.resolved = e.streak >= NEED_CORRECT;
          e.due = now + DUE_DAYS * DAY;
        });
        wr(KEY.nb, nb);
        return ok(clone(nb));
      },
      exportJSON() { return ok(JSON.stringify({ v: 1, user: rd(KEY.user, null), attempts: rd(KEY.att, {}), notebook: rd(KEY.nb, []), itemResults: rd(KEY.ir, []), assignments: rd(KEY.asg, []) }, null, 1)); },
      /** merges: attempts and notebook entries by id (imported wins); user kept unless absent */
      importJSON(json) {
        const d = typeof json === 'string' ? JSON.parse(json) : json;
        if (!d || d.v !== 1) return Promise.reject(new Error('Not a Bocconi Prep export'));
        const m = Object.assign(rd(KEY.att, {}), d.attempts || {}); wr(KEY.att, m);
        const nb = rd(KEY.nb, []);
        (d.notebook || []).forEach((e) => { const i = nb.findIndex((x) => x.id === e.id); if (i >= 0) nb[i] = e; else nb.push(e); });
        wr(KEY.nb, nb);
        if (d.itemResults && d.itemResults.length) {
          const ids = new Set(d.itemResults.map((r) => r.attemptId));
          wr(KEY.ir, rd(KEY.ir, []).filter((r) => !ids.has(r.attemptId)).concat(d.itemResults));
        }
        if (d.assignments && d.assignments.length) {
          const asg = rd(KEY.asg, []);
          d.assignments.forEach((g) => { const i = asg.findIndex((x) => x.id === g.id); if (i >= 0) asg[i] = g; else asg.push(g); });
          wr(KEY.asg, asg);
        }
        if (d.user && !rd(KEY.user, null)) wr(KEY.user, d.user);
        return ok({ attempts: Object.keys(d.attempts || {}).length, notebook: (d.notebook || []).length });
      },
    };
    return withSaveSoon(st);
  }

  BP.LocalAdapter = LocalAdapter;
  BP.withSaveSoon = withSaveSoon;
  BP.newId = uid;
  BP.localStore = typeof localStorage !== 'undefined' ? LocalAdapter() : null;
  BP.store = BP.localStore; // js/store-supabase.js may replace it
  BP.setOffline = (on) => { try { if (on) localStorage.setItem('bp.offline', '1'); else localStorage.removeItem('bp.offline'); } catch (e) { /* storage unavailable */ } };
})(typeof window !== 'undefined' ? (window.BP = window.BP || {}) : (globalThis.BP = globalThis.BP || {}));
