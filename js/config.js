/* Supabase connection. Both values are public by design (the publishable key only works within the row level security policies in sql/schema.sql). */
(function (BP) {
  BP.config = {
    supabaseUrl: 'https://yavcmahjrjhajewqitng.supabase.co',
    supabaseKey: 'sb_publishable_Z2WB7XlC5CcMH_5b_ABhyg_10uuc28Q',
    // The only two accounts (no registration). Supabase email = login + '@' + emailDomain.
    logins: { admin: { role: 'teacher', name: 'Матвей' }, nikita: { role: 'student', name: 'Никита' } },
    emailDomain: 'bocconi-prep.local',
  };
  BP.CONFIG = BP.config;
})(typeof window !== 'undefined' ? (window.BP = window.BP || {}) : (globalThis.BP = globalThis.BP || {}));
