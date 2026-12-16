/* SupabaseAdapter: same API as LocalAdapter (contract at the top of js/store.js), backed by the tables in sql/schema.sql.
   Load order: js/config.js, vendor/supabase.js, js/store.js, js/store-supabase.js.
   Replaces BP.store when window.supabase and BP.config exist, the browser is online and localStorage 'bp.offline' !== '1'. */
(function (BP) {
  'use strict';
  const DAY = 86400000, DUE_DAYS = 3, NEED_CORRECT = 2, PAGE = 1000;
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const iso = (ms) => (ms == null ? null : new Date(ms).toISOString());
  const ms = (s) => (s ? new Date(s).getTime() : null);
  const clone = (x) => (x === undefined ? x : JSON.parse(JSON.stringify(x)));
  const must = (r) => { if (r.error) { const e = new Error(r.error.message || String(r.error)); e.code = r.error.code; throw e; } return r.data; };
  const STATUS_OUT = { active: 'in_progress', finished: 'finished' }, STATUS_IN = { in_progress: 'active', finished: 'finished', abandoned: 'abandoned' };

  // ---- row mapping (exported for tests) ----
  function attemptToRow(a, userId) {
    const sc = a.score || null, m = a.meta || null;
    return {
      id: a.id, user_id: userId, mode: a.spec && a.spec.mode || null, seed: a.spec && a.spec.seed != null ? String(a.spec.seed) : null,
      spec: a.spec || null, status: STATUS_OUT[a.status] || 'abandoned', started_at: iso(a.startedAt), finished_at: iso(a.finishedAt),
      time_limit_sec: m && m.timeMin ? Math.round(m.timeMin * 60) : null,
      answers: a.answers || {}, times: a.times || {}, flags: a.flags || {}, violations: a.violations || [],
      score: sc ? sc.raw : null, correct: sc ? sc.correct : null, wrong: sc ? sc.wrong : null, blank: sc ? sc.blank : null,
      by_section: sc ? sc.bySection || null : null, by_topic: sc ? sc.byTopic || null : null,
      user_name: a.userName || null, refs: a.refs || null, notes: a.notes || {}, hints: a.hints || {},
      extra: { key: a.key, meta: m, pos: a.pos, auto: !!a.auto, nbIds: a.nbIds || null, log: a.log || null, checked: a.checked || null, total: sc ? sc.total : null },
    };
  }
  function rowToAttempt(r) {
    const x = r.extra || {}, sc = r.status === 'finished' || r.score != null
      ? { raw: r.score, correct: r.correct, wrong: r.wrong, blank: r.blank, total: x.total, bySection: r.by_section || {}, byTopic: r.by_topic || {} } : null;
    const a = {
      id: r.id, userId: r.user_id, userName: r.user_name || '', key: x.key, spec: r.spec, meta: x.meta, status: STATUS_IN[r.status] || r.status,
      startedAt: ms(r.started_at), finishedAt: ms(r.finished_at), refs: r.refs || [], answers: r.answers || {}, times: r.times || {}, flags: r.flags || {},
      notes: r.notes || {}, hints: r.hints || {}, violations: r.violations || [], pos: x.pos || 0, auto: !!x.auto, score: sc, updatedAt: ms(r.updated_at),
    };
    if (x.nbIds) a.nbIds = x.nbIds;
    if (x.log) a.log = x.log;
    if (x.checked) a.checked = x.checked;
    return a;
  }
  const resultToRow = (r, attemptId, userId) => ({
    attempt_id: attemptId, user_id: userId, idx: r.idx, template_id: r.templateId != null ? r.templateId : r.template_id, topic: r.topic, section: r.section, diff: r.diff,
    chosen: r.chosen == null ? null : r.chosen, correct: r.correct == null ? null : !!r.correct,
    mistake_tag: r.mistakeTag != null ? r.mistakeTag : (r.mistake_tag != null ? r.mistake_tag : null), time_sec: r.timeSec != null ? r.timeSec : (r.time_sec != null ? r.time_sec : null),
  });
  const rowToResult = (r) => ({ attemptId: r.attempt_id, userId: r.user_id, idx: r.idx, templateId: r.template_id, topic: r.topic, section: r.section, diff: r.diff, chosen: r.chosen, correct: r.correct, mistakeTag: r.mistake_tag, timeSec: r.time_sec == null ? null : Number(r.time_sec), createdAt: ms(r.created_at) });
  const rowToAssignment = (r) => ({ id: r.id, studentId: r.student_id || null, spec: r.spec, refs: r.refs || null, note: r.note || '', dueAt: ms(r.due_at), createdAt: ms(r.created_at), createdBy: r.created_by });
  const rowToNb = (r) => ({ id: r.item_id, templateId: r.template_id, diff: r.diff, seed: r.seed, topic: r.topic, section: r.section, tag: r.mistake_tag, attemptId: r.attempt_ref, createdAt: ms(r.first_seen), due: ms(r.due_at), streak: r.streak || 0, resolved: !!r.resolved });

  function SupabaseAdapter(client) {
    let cached = null;
    /** every page of a query; mk() builds a fresh query each time */
    async function pages(mk) {
      let out = [];
      for (let from = 0; ; from += PAGE) {
        const rows = must(await mk().range(from, from + PAGE - 1)) || [];
        out = out.concat(rows);
        if (rows.length < PAGE) return out;
      }
    }
    async function me() {
      const u = await st.getUser();
      if (!u) throw new Error('Not signed in');
      return u;
    }

    const st = {
      kind: 'supabase',
      client,

      // ---- auth ----
      async getUser() {
        const s = must(await client.auth.getSession());
        const au = s && s.session && s.session.user;
        if (!au) { cached = null; return null; }
        if (cached && cached.id === au.id) return Object.assign({}, cached);
        const meta = au.user_metadata || {};
        const p = must(await client.from('profiles').select('id,email,display_name,role').eq('id', au.id).maybeSingle());
        cached = { id: au.id, name: (p && p.display_name) || meta.display_name || '', email: (p && p.email) || au.email || '', role: p && p.role === 'teacher' ? 'teacher' : 'student' };
        return Object.assign({}, cached);
      },
      async setUserName(name) {
        const u = await me();
        must(await client.from('profiles').update({ display_name: name }).eq('id', u.id));
        cached = Object.assign({}, u, { name });
        return Object.assign({}, cached);
      },
      /* Only the logins in BP.CONFIG.logins exist. Supabase needs passwords of >= 6 chars, but the short passwords
         ('1234') are the real ones, so the password sent to Supabase is always pw + '#bp'. The account is created on
         first sign-in (Supabase Auth must have "Confirm email" turned off). */
      async signIn(login, password) {
        const cfg = BP.CONFIG || BP.config || {}, key = String(login || '').trim().toLowerCase();
        const acc = Object.prototype.hasOwnProperty.call(cfg.logins || {}, key) ? cfg.logins[key] : null;
        const wrong = () => new Error(BP.t ? BP.t('login.wrong') : 'Неверный логин или пароль');
        if (!acc || !password) throw wrong();
        const email = key + '@' + (cfg.emailDomain || 'bocconi-prep.local'), pw = String(password) + '#bp';
        cached = null;
        const r = await client.auth.signInWithPassword({ email, password: pw });
        if (r.error) {
          if (!/invalid/i.test(r.error.code || r.error.message || '')) must(r);
          const s = await client.auth.signUp({ email, password: pw, options: { data: { name: acc.name } } });
          if (s.error) { if (/already|registered|exists/i.test(s.error.code || s.error.message || '')) throw wrong(); must(s); }
          if (s.data && s.data.user && s.data.user.identities && !s.data.user.identities.length) throw wrong(); // user exists
          if (!s.data || !s.data.session) throw new Error(BP.t ? BP.t('login.confirmOff') : 'Включено подтверждение email: отключите «Confirm email» в Supabase Auth settings.');
        }
        return st.getUser();
      },
      async signOut() { cached = null; must(await client.auth.signOut()); },
      onAuthChange(cb) {
        const r = client.auth.onAuthStateChange((evt) => {
          if (evt === 'TOKEN_REFRESHED') return;
          cached = null;
          setTimeout(() => { st.getUser().then(cb, () => cb(null)); }, 0); // never await supabase calls inside this callback
        });
        const sub = r && r.data && r.data.subscription;
        return () => { if (sub) sub.unsubscribe(); };
      },

      // ---- attempts ----
      async saveAttempt(a) {
        if (!UUID.test(a.id)) throw new Error('Attempt id must be a UUID: create it with BP.newId("a")');
        const u = await me();
        a.userId = u.id;
        must(await client.from('attempts').upsert(attemptToRow(a, u.id), { onConflict: 'id' }));
        if (a.status === 'finished' && Array.isArray(a.itemResults) && a.itemResults.length) {
          must(await client.from('item_results').upsert(a.itemResults.map((r) => resultToRow(r, a.id, u.id)), { onConflict: 'attempt_id,idx' }));
        }
        return a;
      },
      async getAttempt(id) {
        if (!UUID.test(id)) return null;
        const r = must(await client.from('attempts').select('*').eq('id', id).maybeSingle());
        return r ? rowToAttempt(r) : null;
      },
      async listAttempts(f) {
        f = f || {};
        const uid = f.userId || (f.all ? null : (await me()).id);
        const rows = await pages(() => { let q = client.from('attempts').select('*').order('started_at', { ascending: false }); if (uid) q = q.eq('user_id', uid); return q; });
        return rows.map(rowToAttempt);
      },
      subscribeAttempts(cb) {
        const ch = client.channel('attempts-' + Math.random().toString(36).slice(2))
          .on('postgres_changes', { event: '*', schema: 'public', table: 'attempts' }, (p) => { if (p && p.new && p.new.id) cb(rowToAttempt(p.new)); })
          .subscribe();
        return () => { client.removeChannel(ch); };
      },

      // ---- teacher ----
      async listStudents() {
        const [profiles, atts] = await Promise.all([
          pages(() => client.from('profiles').select('id,email,display_name,role').eq('role', 'student').order('created_at', { ascending: true })),
          pages(() => client.from('attempts').select('id,user_id,updated_at').order('id', { ascending: true })),
        ]);
        const by = {};
        atts.forEach((a) => { const s = by[a.user_id] || (by[a.user_id] = { n: 0, t: 0 }); s.n++; s.t = Math.max(s.t, ms(a.updated_at) || 0); });
        return profiles.map((p) => ({ id: p.id, name: p.display_name || '', email: p.email || '', lastActive: by[p.id] ? by[p.id].t : null, attempts: by[p.id] ? by[p.id].n : 0 }));
      },
      async listItemResults(f) {
        f = f || {};
        const rows = await pages(() => { let q = client.from('item_results').select('*').order('id', { ascending: true }); if (f.userId) q = q.eq('user_id', f.userId); return q; });
        return rows.map(rowToResult);
      },
      async createAssignment(x) {
        const row = { student_id: x.studentId || null, spec: x.spec || null, refs: x.refs || null, note: x.note || '', due_at: iso(x.dueAt) };
        const r = must(await client.from('assignments').insert(row).select('id').single());
        return { id: r.id };
      },
      async listAssignments(f) {
        f = f || {};
        const u = f.forMe ? await me() : null;
        const rows = await pages(() => { let q = client.from('assignments').select('*').order('created_at', { ascending: false }); if (u) q = q.or('student_id.eq.' + u.id + ',student_id.is.null'); return q; });
        return rows.map(rowToAssignment);
      },
      async getAssignment(id) {
        if (!UUID.test(id)) return null;
        const r = must(await client.from('assignments').select('*').eq('id', id).maybeSingle());
        return r ? rowToAssignment(r) : null;
      },

      // ---- notebook ----
      async listNotebookAll(f) {
        const uid = (f && f.userId) || (await me()).id; // userId: teacher looks at a student's notebook (RLS)
        return (await pages(() => client.from('mistake_notebook').select('*').eq('user_id', uid).order('id', { ascending: true }))).map(rowToNb);
      },
      async addNotebookEntries(entries) {
        const u = await me(), due = iso(Date.now() + DUE_DAYS * DAY);
        if (entries.length) {
          must(await client.from('mistake_notebook').upsert(entries.map((e) => ({
            user_id: u.id, item_id: e.id, template_id: e.templateId, diff: e.diff, seed: e.seed != null ? String(e.seed) : null, topic: e.topic, section: e.section,
            mistake_tag: e.tag == null ? null : e.tag, attempt_ref: e.attemptId || null, due_at: due, streak: 0, resolved: false,
          })), { onConflict: 'user_id,item_id' }));
        }
        return st.listNotebookAll();
      },
      async listNotebook() { return (await st.listNotebookAll()).filter((e) => !e.resolved); },
      async listNotebookDue(now) {
        now = now || Date.now();
        return (await st.listNotebook()).filter((e) => e.due <= now).sort((a, b) => a.due - b.due);
      },
      async resolveNotebook(results) {
        const u = await me(), cur = await st.listNotebookAll(), due = iso(Date.now() + DUE_DAYS * DAY);
        await Promise.all(results.map(async (r) => {
          const e = cur.find((x) => x.id === r.id); if (!e) return;
          const streak = r.correct ? e.streak + 1 : 0;
          must(await client.from('mistake_notebook').update({ streak, resolved: streak >= NEED_CORRECT, due_at: due }).eq('user_id', u.id).eq('item_id', r.id));
        }));
        return st.listNotebookAll();
      },

      // ---- export ----
      async exportJSON() {
        const [attempts, notebook, itemResults, user] = await Promise.all([st.listAttempts({}), st.listNotebookAll(), st.listItemResults({ userId: (await me()).id }), st.getUser()]);
        return JSON.stringify({ v: 1, source: 'supabase', user, attempts, notebook, itemResults }, null, 1);
      },
      importJSON() { return Promise.reject(new Error('Import is only available in offline (local) mode')); },
    };
    return BP.withSaveSoon ? BP.withSaveSoon(st) : st;
  }

  BP.SupabaseAdapter = SupabaseAdapter;
  BP.supabaseMap = { attemptToRow, rowToAttempt, resultToRow, rowToResult, rowToAssignment, rowToNb };

  // ---- selection ----
  const hasWin = typeof window !== 'undefined' && typeof navigator !== 'undefined';
  if (hasWin && BP.config && BP.config.supabaseUrl && BP.config.supabaseKey && window.supabase && window.supabase.createClient && navigator.onLine) {
    let off = false; try { off = localStorage.getItem('bp.offline') === '1'; } catch (e) { /* storage unavailable */ }
    if (!off) {
      try {
        BP.supabaseClient = window.supabase.createClient(BP.config.supabaseUrl, BP.config.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'bp.sb.auth' } });
        BP.store = SupabaseAdapter(BP.supabaseClient);
      } catch (e) { if (typeof console !== 'undefined') console.warn('Supabase unavailable, using local storage:', e); }
    }
  }
})(typeof window !== 'undefined' ? (window.BP = window.BP || {}) : (globalThis.BP = globalThis.BP || {}));
