/* Algebra templates: special products, evaluating expressions, algebraic fractions, remainder theorem, linear systems.
   Check functions recompute by numeric evaluation / brute-force search, independent of the construction in make(). */
(function (BP) {
  'use strict';
  const { T, fmt, S } = BP;
  const M = BP.m;
  const sl = (se, sr, steps, det) => S(T(se, sr), steps.map((x) => T(x[0], x[1])), det.map((x) => T(x[0], x[1])));
  const withText = (list, show) => list.filter((x) => Number.isFinite(x.v)).map((x) => Object.assign({}, x, { v: M.round(x.v, 2), text: show(M.round(x.v, 2)) }));
  const fin2 = (o) => { const m = {}; for (const k in o.mistakes) m[k] = typeof o.mistakes[k] === 'number' ? M.round(o.mistakes[k], 2) : o.mistakes[k]; return { answer: typeof o.answer === 'number' ? M.round(o.answer, 2) : o.answer, mistakes: m }; };
  const wrapCheck = (fn) => (p) => fin2(fn(p));
  const mkNum = (r, ans, list, show, step, min) => {
    const c = { v: M.round(ans, 2), text: show(M.round(ans, 2)) };
    let cands = withText(list, show);
    if (M.isInt(c.v)) { let k = 0; cands = cands.filter((x) => M.isInt(x.v) || ++k <= 2); }
    return [c, ...BP.pickDistractors(r, c, cands, 4, BP.nearFiller(ans, show, { step: step || Math.max(1, Math.round(Math.abs(ans) * 0.1)), min }))];
  };
  // string options: correct {text}, cands [{text, tag}]; v = text
  const mkStr = (r, correct, cands, filler) => {
    const c = { v: correct, text: correct };
    return [c, ...BP.pickDistractors(r, c, cands.filter((x) => x.text).map((x) => ({ v: x.text, text: x.text, tag: x.tag })), 4, filler || null)];
  };
  const XS = [-3.5, -2.25, -1.5, 0.5, 1.5, 2.5, 4, 5.5, 7.25, 9];
  const sameFn = (f, g) => XS.every((x) => { const a = f(x), b = g(x); if (!Number.isFinite(a) || !Number.isFinite(b)) return true; return Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(a)); }) && XS.some((x) => Number.isFinite(f(x)) && Number.isFinite(g(x)));
  const P = (cs) => fmt.poly(cs);
  const paren = (s) => '(' + s + ')';

  // ---------- Special products ----------
  BP.mistake('alg_sq_nocross', 'forgot the middle term (wrote (u + v)² = u² + v²)', 'забыли средний член (написали (u + v)² = u² + v²)');
  BP.mistake('alg_sq_half', 'used uv instead of 2uv as the middle term', 'взяли средний член uv вместо 2uv');
  BP.mistake('alg_sq_sign', 'got the sign of the middle term wrong', 'ошиблись в знаке среднего члена');
  BP.mistake('alg_sq_coef', 'did not square the coefficient of x', 'не возвели в квадрат коэффициент при x');
  BP.mistake('alg_fac_sign', 'chose the wrong sign inside the square', 'выбрали не тот знак внутри квадрата');
  BP.mistake('alg_fac_diffsq', 'read the trinomial as a difference of squares', 'приняли трёхчлен за разность квадратов');
  BP.mistake('alg_fac_mid', 'used the middle coefficient as the number inside the bracket', 'взяли средний коэффициент как число в скобке');
  BP.mistake('alg_fac_double', 'doubled the number inside the bracket', 'удвоили число в скобке');
  BP.mistake('alg_dsq_sq', 'used a² − b² = (a − b)²', 'применили a² − b² = (a − b)²');
  BP.mistake('alg_dsq_diff', 'gave only the difference a − b', 'дали только разность a − b');
  BP.mistake('alg_dsq_sum', 'gave only the sum a + b', 'дали только сумму a + b');
  BP.mistake('alg_dsq_half', 'halved the product (a − b)(a + b)', 'поделили произведение (a − b)(a + b) пополам');
  BP.mistake('alg_nsq_nocross', 'dropped the middle term of the square', 'отбросили средний член квадрата');
  BP.mistake('alg_nsq_half', 'used half of the middle term', 'взяли половину среднего члена');
  BP.mistake('alg_nsq_sign', 'used the wrong sign for the middle term', 'взяли не тот знак среднего члена');

  BP.register({
    id: 'alg.special_products',
    topic: 'algebra',
    type: T('Expanding, factoring and special products', 'Раскрытие скобок, разложение и формулы сокращённого умножения'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? [0, 3, 2] : diff === 2 ? [0, 1, 2, 3] : [0, 1, 1, 3, 2]);
      let params, stem, choices, hint, sol;
      if (kind === 0) {
        const p = r.pick(diff === 1 ? [1, 2, 3] : [2, 3, 4, 5]), q = r.pick([-7, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]);
        if (Math.abs(q) < 2 && p === 1) throw new Error('retry');
        const lin = P([p, q]);
        stem = r.pick(['Which of the following is equal to (' + lin + ')²?', 'Expand (' + lin + ')².', 'The expression (' + lin + ')² is equivalent to:']);
        const c = P([p * p, 2 * p * q, q * q]);
        const cands = [{ text: P([p * p, 0, q * q]), tag: 'alg_sq_nocross' }, { text: P([p * p, p * q, q * q]), tag: 'alg_sq_half' }, { text: P([p * p, -2 * p * q, q * q]), tag: 'alg_sq_sign' }, { text: P([p, 2 * p * q, q * q]), tag: 'alg_sq_coef' }];
        choices = mkStr(r, c, cands, (rr) => { const t = P([p * p, 2 * p * q + rr.pick([-1, 1]) * rr.int(1, 3), q * q]); return { v: t, text: t }; });
        params = { kind, p, q };
        hint = T('(u + v)² = u² + 2uv + v². Here u = ' + (p === 1 ? 'x' : p + 'x') + ', v = ' + q + '.', '(u + v)² = u² + 2uv + v². Здесь u = ' + (p === 1 ? 'x' : p + 'x') + ', v = ' + q + '.');
        sol = sl('(' + lin + ')² = ' + c + '.', '(' + lin + ')² = ' + c + '.',
          [['u² = ' + P([p * p, 0, 0]) + ', v² = ' + q * q + '.', 'u² = ' + P([p * p, 0, 0]) + ', v² = ' + q * q + '.'], ['Middle term 2uv = 2 · ' + (p === 1 ? 'x' : p + 'x') + ' · (' + fmt.neg(q) + ') = ' + P([2 * p * q, 0]) + '.', 'Средний член 2uv = 2 · ' + (p === 1 ? 'x' : p + 'x') + ' · (' + fmt.neg(q) + ') = ' + P([2 * p * q, 0]) + '.'], ['Sum: ' + c + '.', 'Сумма: ' + c + '.']],
          [['The square of a sum or difference always has three terms. The middle term is TWICE the product of the two parts and keeps the sign of the bracket.', 'Квадрат суммы или разности всегда имеет три члена. Средний член — УДВОЕННОЕ произведение частей, и его знак совпадает со знаком в скобке.'], ['Test with x = 1: (' + p + ' + ' + fmt.neg(q) + ')² = ' + (p + q) * (p + q) + ' and ' + c.replace(/x²/g, 'x2').replace(/x/g, '1').replace(/x2/g, '1') + ' should give the same.', 'Проверка при x = 1: (' + p + ' + ' + fmt.neg(q) + ')² = ' + (p + q) * (p + q) + '; выражение-ответ при x = 1 должно дать то же число.']]);
      } else if (kind === 1) {
        const a = r.pick([1, 2, 3]), b = r.pick([2, 3, 4, 5, 6]), s = r.pick([-1, 1]);
        const tri = P([a * a, s * 2 * a * b, b * b]);
        const lin = (sg, aa, bb) => 'x'.length && P([aa, sg * bb]);
        const cand = (t) => paren(t);
        stem = r.pick(['The expression ' + tri + ' can be written as:', 'Which factorisation is correct for ' + tri + '?', 'Factorise ' + tri + '.']);
        const sq = (sg, aa, bb) => paren(P([aa, sg * bb])) + '²';
        const c = sq(s, a, b);
        const cands = [{ text: sq(-s, a, b), tag: 'alg_fac_sign' }, { text: paren(P([a, -b])) + paren(P([a, b])), tag: 'alg_fac_diffsq' }, { text: sq(s, a, 2 * a * b), tag: 'alg_fac_mid' }, { text: sq(s, a, 2 * b), tag: 'alg_fac_double' }];
        choices = mkStr(r, c, cands, (rr) => { const t = sq(s, a, b + rr.int(1, 3)); return { v: t, text: t }; });
        void lin; void cand;
        params = { kind, a, b, s };
        hint = T('Look for a perfect square: first term (' + (a === 1 ? 'x' : a + 'x') + ')², last term ' + b + '².', 'Ищите полный квадрат: первый член (' + (a === 1 ? 'x' : a + 'x') + ')², последний ' + b + '².');
        sol = sl(tri + ' = (' + P([a, s * b]) + ')².', tri + ' = (' + P([a, s * b]) + ')².',
          [['First term: ' + P([a * a, 0, 0]) + ' = (' + (a === 1 ? 'x' : a + 'x') + ')².', 'Первый член: ' + P([a * a, 0, 0]) + ' = (' + (a === 1 ? 'x' : a + 'x') + ')².'], ['Last term: ' + b * b + ' = ' + b + '².', 'Последний член: ' + b * b + ' = ' + b + '².'], ['Middle term: 2 · ' + (a === 1 ? 'x' : a + 'x') + ' · ' + b + ' = ' + 2 * a * b + 'x, with sign ' + (s < 0 ? 'minus' : 'plus') + ', so (' + P([a, s * b]) + ')².', 'Средний член: 2 · ' + (a === 1 ? 'x' : a + 'x') + ' · ' + b + ' = ' + 2 * a * b + 'x со знаком ' + (s < 0 ? 'минус' : 'плюс') + ', значит (' + P([a, s * b]) + ')².']],
          [['A difference of squares has NO middle term, so a trinomial with a middle term is never (u − v)(u + v).', 'У разности квадратов НЕТ среднего члена, поэтому трёхчлен со средним членом никогда не равен (u − v)(u + v).'], ['Always expand your answer back: ' + sq(s, a, b) + ' gives ' + tri + '.', 'Всегда раскрывайте ответ обратно: ' + sq(s, a, b) + ' даёт ' + tri + '.']]);
      } else if (kind === 2) {
        const big = r.pick([101, 102, 103, 99, 98, 52, 51, 49, 48, 1001, 999]);
        const small = big > 500 ? (big > 1000 ? big - 4 : big - 4) : big > 100 ? big - 4 : big - 4;
        const A = r.pick([[101, 99], [102, 98], [53, 47], [52, 48], [1001, 999], [75, 25], [64, 36], [205, 195]]);
        const [a, b] = A; void big; void small;
        stem = r.pick(['What is the value of ' + fmt.int(a) + '² ' + fmt.MINUS + ' ' + fmt.int(b) + '²?', 'Without a calculator: ' + fmt.int(a) + '² ' + fmt.MINUS + ' ' + fmt.int(b) + '² =']);
        const v = (a - b) * (a + b);
        const show = (x) => fmt.int(x);
        const list = [{ v: (a - b) * (a - b), tag: 'alg_dsq_sq' }, { v: a - b, tag: 'alg_dsq_diff' }, { v: a + b, tag: 'alg_dsq_sum' }, { v: v / 2, tag: 'alg_dsq_half' }];
        const c = { v, text: show(v) };
        choices = [c, ...BP.pickDistractors(r, c, list.filter((x) => Number.isFinite(x.v)).map((x) => Object.assign(x, { text: show(x.v) })), 4, BP.nearFiller(v, show, { step: Math.max(2, Math.round(v * 0.05)), min: 1, integer: true }))];
        params = { kind, a, b };
        hint = T('Use a² − b² = (a − b)(a + b).', 'Используйте a² − b² = (a − b)(a + b).');
        sol = sl(fmt.int(a) + '² − ' + fmt.int(b) + '² = (' + fmt.int(a) + ' − ' + fmt.int(b) + ')(' + fmt.int(a) + ' + ' + fmt.int(b) + ') = ' + (a - b) + ' × ' + fmt.int(a + b) + ' = ' + fmt.int(v) + '.', fmt.int(a) + '² − ' + fmt.int(b) + '² = (' + fmt.int(a) + ' − ' + fmt.int(b) + ')(' + fmt.int(a) + ' + ' + fmt.int(b) + ') = ' + (a - b) + ' × ' + fmt.int(a + b) + ' = ' + fmt.int(v) + '.',
          [['Recognise a difference of squares.', 'Узнаём разность квадратов.'], ['Difference: ' + (a - b) + ', sum: ' + fmt.int(a + b) + '.', 'Разность: ' + (a - b) + ', сумма: ' + fmt.int(a + b) + '.'], ['Product: ' + fmt.int(v) + '.', 'Произведение: ' + fmt.int(v) + '.']],
          [['The identity a² − b² = (a − b)(a + b) turns two big squares into one easy product. Note that (a − b)² is a different thing: it has the middle term −2ab.', 'Тождество a² − b² = (a − b)(a + b) превращает два больших квадрата в простое произведение. Заметьте: (a − b)² — другое выражение, в нём есть средний член −2ab.'], ['Rough check of size: ' + fmt.int(a) + '² is about ' + fmt.int(a * a) + ', so the answer must be far smaller than that but not tiny.', 'Грубая оценка: ' + fmt.int(a) + '² около ' + fmt.int(a * a) + ', значит ответ намного меньше, но не мал.']]);
      } else {
        const A = r.pick([100, 50, 200, 20]), d = r.int(2, 5), sg = r.pick([-1, 1]);
        const n = A + sg * d;
        stem = r.pick(['What is ' + n + '²?', 'Compute ' + n + '² without a calculator.']);
        const v = n * n;
        const list = [{ v: A * A + d * d, tag: 'alg_nsq_nocross' }, { v: A * A + sg * A * d + d * d, tag: 'alg_nsq_half' }, { v: A * A - sg * 2 * A * d + d * d, tag: 'alg_nsq_sign' }];
        list.push({ v: A * A + sg * 2 * A * d, tag: 'alg_sq_nocross' });
        const c = { v, text: fmt.int(v) };
        choices = [c, ...BP.pickDistractors(r, c, list.map((x) => Object.assign(x, { text: fmt.int(x.v) })), 4, BP.nearFiller(v, fmt.int, { step: d, min: 1, integer: true }))];
        params = { kind, A, d, sg };
        hint = T('Write ' + n + ' = ' + A + (sg < 0 ? ' − ' : ' + ') + d + ' and use (u ± v)².', 'Запишите ' + n + ' = ' + A + (sg < 0 ? ' − ' : ' + ') + d + ' и используйте (u ± v)².');
        sol = sl(n + '² = (' + A + (sg < 0 ? ' − ' : ' + ') + d + ')² = ' + A * A + (sg < 0 ? ' − ' : ' + ') + 2 * A * d + ' + ' + d * d + ' = ' + v + '.', n + '² = (' + A + (sg < 0 ? ' − ' : ' + ') + d + ')² = ' + A * A + (sg < 0 ? ' − ' : ' + ') + 2 * A * d + ' + ' + d * d + ' = ' + v + '.',
          [[n + ' = ' + A + (sg < 0 ? ' − ' : ' + ') + d + '.', n + ' = ' + A + (sg < 0 ? ' − ' : ' + ') + d + '.'], ['Square: ' + A * A + ', middle term ' + (sg < 0 ? '−' : '+') + ' 2 · ' + A + ' · ' + d + ' = ' + (sg < 0 ? '−' : '+') + ' ' + 2 * A * d + ', last ' + d * d + '.', 'Квадрат: ' + A * A + ', средний член ' + (sg < 0 ? '−' : '+') + ' 2 · ' + A + ' · ' + d + ' = ' + (sg < 0 ? '−' : '+') + ' ' + 2 * A * d + ', последний ' + d * d + '.'], ['Total: ' + v + '.', 'Итого: ' + v + '.']],
          [['Squaring a number near a round number is much faster with (A ± d)² = A² ± 2Ad + d².', 'Возводить в квадрат число рядом с круглым быстрее по формуле (A ± d)² = A² ± 2Ad + d².'], ['Skipping the middle term would give ' + fmt.int(A * A + d * d) + ', which is far from ' + n + '².', 'Пропуск среднего члена даст ' + fmt.int(A * A + d * d) + ', что далеко от ' + n + '².']]);
      }
      return { params, stem: T(stem), choices, hint, sol };
    },
    check(p) {
      if (p.kind === 0) {
        const { p: a, q } = p;
        const target = (x) => (a * x + q) * (a * x + q);
        const poly = (c) => (x) => c[0] * x * x + c[1] * x + c[2];
        const defs = { ans: [a * a, 2 * a * q, q * q], alg_sq_nocross: [a * a, 0, q * q], alg_sq_half: [a * a, a * q, q * q], alg_sq_sign: [a * a, -2 * a * q, q * q], alg_sq_coef: [a, 2 * a * q, q * q] };
        if (!sameFn(poly(defs.ans), target)) throw new Error('bad');
        const m = {}; for (const k in defs) if (k !== 'ans') m[k] = P(defs[k]);
        return { answer: P(defs.ans), mistakes: m };
      }
      if (p.kind === 1) {
        const { a, b, s } = p;
        const target = (x) => a * a * x * x + s * 2 * a * b * x + b * b;
        const sq = (sg, aa, bb) => (x) => Math.pow(aa * x + sg * bb, 2);
        const txt = (sg, aa, bb) => paren(P([aa, sg * bb])) + '²';
        if (!sameFn(sq(s, a, b), target)) throw new Error('bad');
        for (const f of [sq(-s, a, b), sq(s, a, 2 * a * b), sq(s, a, 2 * b)]) if (sameFn(f, target)) throw new Error('mistake equals answer');
        return { answer: txt(s, a, b), mistakes: { alg_fac_sign: txt(-s, a, b), alg_fac_diffsq: paren(P([a, -b])) + paren(P([a, b])), alg_fac_mid: txt(s, a, 2 * a * b), alg_fac_double: txt(s, a, 2 * b) } };
      }
      if (p.kind === 2) {
        const { a, b } = p;
        let v = 0; v = a * a - b * b;
        return { answer: v, mistakes: { alg_dsq_sq: (a - b) * (a - b), alg_dsq_diff: a - b, alg_dsq_sum: a + b, alg_dsq_half: v / 2 } };
      }
      const { A, d, sg } = p;
      const n = A + sg * d;
      return { answer: n * n, mistakes: { alg_nsq_nocross: A * A + d * d, alg_nsq_half: A * A + sg * A * d + d * d, alg_nsq_sign: A * A - sg * 2 * A * d + d * d, alg_sq_nocross: A * A + sg * 2 * A * d } };
    },
  });

  // ---------- Evaluating expressions from identities ----------
  BP.mistake('alg_ev_nocross', 'squared the given sum/difference but forgot the correction term (kept k² as the answer)', 'возвели данное в квадрат, но забыли поправку (оставили k²)');
  BP.mistake('alg_ev_sign', 'used the wrong sign for the correction term', 'взяли не тот знак поправки');
  BP.mistake('alg_ev_double', 'doubled the given value instead of squaring it', 'удвоили данное значение вместо возведения в квадрат');
  BP.mistake('alg_ev_one', 'subtracted 1 instead of 2', 'вычли 1 вместо 2');
  BP.mistake('alg_ev_nocube', 'cubed the given value and forgot the correction term', 'возвели данное в куб и забыли поправку');
  BP.mistake('alg_ev_3', 'subtracted 3 instead of 3k', 'вычли 3 вместо 3k');
  BP.mistake('alg_ev_sq', 'gave the value of the square expression instead of the cube', 'дали значение для квадрата вместо куба');
  BP.mistake('alg_ev_onep', 'subtracted p instead of 2p', 'вычли p вместо 2p');
  BP.mistake('alg_ev_lin', 'subtracted 2p from the sum itself (no squaring)', 'вычли 2p из самой суммы (без возведения в квадрат)');
  BP.mistake('alg_ev_prod', 'multiplied the two given numbers', 'перемножили два данных числа');
  BP.mistake('alg_ev_sumcube', 'used s³ only (forgot −3sp)', 'взяли только s³ (забыли −3sp)');
  BP.mistake('alg_ev_s3p', 'used s³ − sp instead of s³ − 3sp', 'взяли s³ − sp вместо s³ − 3sp');

  BP.register({
    id: 'alg.evaluate',
    topic: 'algebra',
    type: T('Evaluating expressions from identities (x + 1/x, x + y and xy)', 'Вычисление выражений через тождества (x + 1/x, x + y и xy)'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? [0, 1] : diff === 2 ? [0, 1, 2, 3] : [2, 3, 4, 3]);
      let params, stem, ans, list, show = (v) => fmt.num(v, 2), hint, sol, step = 2;
      if (kind === 0) {
        const k = r.int(3, 9), plus = r.chance(0.6);
        const X = plus ? 'x + 1/x' : 'x ' + fmt.MINUS + ' 1/x';
        stem = r.pick(['If ' + X + ' = ' + k + ', what is the value of x² + 1/x²?', 'The positive number x satisfies ' + X + ' = ' + k + '. Then x² + 1/x² equals:']);
        ans = plus ? k * k - 2 : k * k + 2;
        list = [{ v: k * k, tag: 'alg_ev_nocross' }, { v: plus ? k * k + 2 : k * k - 2, tag: 'alg_ev_sign' }, { v: 2 * k, tag: 'alg_ev_double' }, { v: k * k - 1, tag: 'alg_ev_one' }];
        params = { kind, k, plus }; step = k;
        hint = T('Square both sides: (x ' + (plus ? '+' : '−') + ' 1/x)² = x² ' + (plus ? '+ 2 +' : '− 2 +') + ' 1/x².', 'Возведите обе части в квадрат: (x ' + (plus ? '+' : '−') + ' 1/x)² = x² ' + (plus ? '+ 2 +' : '− 2 +') + ' 1/x².');
        sol = sl('(' + X + ')² = x² ' + (plus ? '+ 2 +' : '− 2 +') + ' 1/x² ⇒ x² + 1/x² = ' + k + '² ' + (plus ? '− 2' : '+ 2') + ' = ' + ans + '.', '(' + X + ')² = x² ' + (plus ? '+ 2 +' : '− 2 +') + ' 1/x² ⇒ x² + 1/x² = ' + k + '² ' + (plus ? '− 2' : '+ 2') + ' = ' + ans + '.',
          [['Square both sides: ' + k + '² = ' + k * k + '.', 'Возводим обе части в квадрат: ' + k + '² = ' + k * k + '.'], ['Expand: x² ' + (plus ? '+ 2 ·' : '− 2 ·') + ' x · 1/x + 1/x² = x² ' + (plus ? '+ 2 +' : '− 2 +') + ' 1/x².', 'Раскрываем: x² ' + (plus ? '+ 2 ·' : '− 2 ·') + ' x · 1/x + 1/x² = x² ' + (plus ? '+ 2 +' : '− 2 +') + ' 1/x².'], ['So x² + 1/x² = ' + k * k + (plus ? ' − 2 = ' : ' + 2 = ') + ans + '.', 'Значит x² + 1/x² = ' + k * k + (plus ? ' − 2 = ' : ' + 2 = ') + ans + '.']],
          [['You never need x itself: the cross term x · 1/x is always 1, so the identity does all the work.', 'Само x находить не нужно: произведение x · 1/x всегда равно 1, и всю работу делает тождество.'], ['For x − 1/x the middle term has the opposite sign, so the correction is +2.', 'Для x − 1/x знак среднего члена противоположный, поэтому поправка равна +2.']]);
      } else if (kind === 1 || kind === 2) {
        let x, y;
        for (let t = 0; t < 100; t++) { x = r.int(-6, 8); y = r.int(-6, 8); if (x !== y && x * y !== 0 && Math.abs(x + y) > 1) break; }
        const s = x + y, pr = x * y, dd = x - y;
        const cube = kind === 2;
        const useDiff = !cube && r.chance(0.4);
        if (cube) {
          stem = r.pick(['The real numbers x and y satisfy x + y = ' + fmt.neg(s) + ' and xy = ' + fmt.neg(pr) + '. What is x³ + y³?', 'If x + y = ' + fmt.neg(s) + ' and xy = ' + fmt.neg(pr) + ', then x³ + y³ equals:']);
          ans = x ** 3 + y ** 3;
          list = [{ v: s ** 3, tag: 'alg_ev_sumcube' }, { v: s ** 3 - s * pr, tag: 'alg_ev_s3p' }, { v: s * s - 2 * pr, tag: 'alg_ev_sq' }, { v: s ** 3 + 3 * s * pr, tag: 'alg_ev_sign' }];
          hint = T('x³ + y³ = (x + y)³ − 3xy(x + y).', 'x³ + y³ = (x + y)³ − 3xy(x + y).');
          sol = sl('x³ + y³ = ' + fmt.neg(s) + '³ − 3 · ' + fmt.neg(pr) + ' · ' + fmt.neg(s) + ' = ' + fmt.neg(ans) + '.', 'x³ + y³ = ' + fmt.neg(s) + '³ − 3 · ' + fmt.neg(pr) + ' · ' + fmt.neg(s) + ' = ' + fmt.neg(ans) + '.',
            [['(x + y)³ = x³ + 3x²y + 3xy² + y³ = x³ + y³ + 3xy(x + y).', '(x + y)³ = x³ + 3x²y + 3xy² + y³ = x³ + y³ + 3xy(x + y).'], ['So x³ + y³ = (x + y)³ − 3xy(x + y).', 'Значит x³ + y³ = (x + y)³ − 3xy(x + y).'], ['Substitute: ' + fmt.neg(s ** 3) + ' − ' + fmt.neg(3 * pr * s) + ' = ' + fmt.neg(ans) + '.', 'Подставляем: ' + fmt.neg(s ** 3) + ' − ' + fmt.neg(3 * pr * s) + ' = ' + fmt.neg(ans) + '.']],
            [['Symmetric expressions of two numbers can always be written with s = x + y and p = xy. Learn: x² + y² = s² − 2p and x³ + y³ = s³ − 3sp.', 'Симметричные выражения от двух чисел всегда записываются через s = x + y и p = xy. Запомните: x² + y² = s² − 2p и x³ + y³ = s³ − 3sp.'], ['Check with the actual numbers (' + x + ' and ' + y + '): ' + x + '³ + ' + fmt.neg(y) + '³ = ' + fmt.neg(ans) + '.', 'Проверка на самих числах (' + x + ' и ' + y + '): ' + x + '³ + ' + fmt.neg(y) + '³ = ' + fmt.neg(ans) + '.']]);
          params = { kind, s, p: pr, cube };
        } else if (useDiff) {
          stem = r.pick(['If x ' + fmt.MINUS + ' y = ' + fmt.neg(dd) + ' and xy = ' + fmt.neg(pr) + ', what is the value of x² + y²?', 'The numbers x and y satisfy x ' + fmt.MINUS + ' y = ' + fmt.neg(dd) + ' and xy = ' + fmt.neg(pr) + '. Then x² + y² =']);
          ans = x * x + y * y;
          list = [{ v: dd * dd, tag: 'alg_ev_nocross' }, { v: dd * dd - 2 * pr, tag: 'alg_ev_sign' }, { v: dd * dd + pr, tag: 'alg_ev_onep' }, { v: dd * pr, tag: 'alg_ev_prod' }];
          hint = T('(x − y)² = x² − 2xy + y².', '(x − y)² = x² − 2xy + y².');
          sol = sl('x² + y² = (x − y)² + 2xy = ' + dd * dd + ' + ' + fmt.neg(2 * pr) + ' = ' + ans + '.', 'x² + y² = (x − y)² + 2xy = ' + dd * dd + ' + ' + fmt.neg(2 * pr) + ' = ' + ans + '.',
            [['(x − y)² = x² − 2xy + y².', '(x − y)² = x² − 2xy + y².'], ['x² + y² = (x − y)² + 2xy.', 'x² + y² = (x − y)² + 2xy.'], ['= ' + dd * dd + ' + 2 · ' + fmt.neg(pr) + ' = ' + ans + '.', '= ' + dd * dd + ' + 2 · ' + fmt.neg(pr) + ' = ' + ans + '.']],
            [['The sign of the correction follows the sign in the bracket: for (x − y)² we ADD 2xy to get x² + y²; for (x + y)² we SUBTRACT 2xy.', 'Знак поправки зависит от знака в скобке: для (x − y)² мы ПРИБАВЛЯЕМ 2xy, чтобы получить x² + y²; для (x + y)² — ВЫЧИТАЕМ 2xy.'], ['Check: ' + x + '² + ' + fmt.neg(y) + '² = ' + ans + '.', 'Проверка: ' + x + '² + ' + fmt.neg(y) + '² = ' + ans + '.']]);
          params = { kind, d: dd, p: pr, cube: false, useDiff };
        } else {
          stem = r.pick(['If x + y = ' + fmt.neg(s) + ' and xy = ' + fmt.neg(pr) + ', what is x² + y²?', 'The numbers x and y satisfy x + y = ' + fmt.neg(s) + ' and xy = ' + fmt.neg(pr) + '. Then x² + y² =']);
          ans = x * x + y * y;
          list = [{ v: s * s, tag: 'alg_ev_nocross' }, { v: s * s + 2 * pr, tag: 'alg_ev_sign' }, { v: s * s - pr, tag: 'alg_ev_onep' }, { v: s - 2 * pr, tag: 'alg_ev_lin' }];
          hint = T('(x + y)² = x² + 2xy + y².', '(x + y)² = x² + 2xy + y².');
          sol = sl('x² + y² = (x + y)² − 2xy = ' + s * s + ' − ' + fmt.neg(2 * pr) + ' = ' + ans + '.', 'x² + y² = (x + y)² − 2xy = ' + s * s + ' − ' + fmt.neg(2 * pr) + ' = ' + ans + '.',
            [['(x + y)² = x² + 2xy + y².', '(x + y)² = x² + 2xy + y².'], ['x² + y² = (x + y)² − 2xy.', 'x² + y² = (x + y)² − 2xy.'], ['= ' + s * s + ' − 2 · ' + fmt.neg(pr) + ' = ' + ans + '.', '= ' + s * s + ' − 2 · ' + fmt.neg(pr) + ' = ' + ans + '.']],
            [['You are not asked for x and y separately: the identity gives x² + y² directly. This is much faster than solving the system.', 'Раздельные x и y искать не нужно: тождество сразу даёт x² + y². Это намного быстрее, чем решать систему.'], ['Check with the actual numbers: ' + x + '² + ' + fmt.neg(y) + '² = ' + ans + '.', 'Проверка на самих числах: ' + x + '² + ' + fmt.neg(y) + '² = ' + ans + '.']]);
          params = { kind, s, p: pr, cube: false, useDiff: false };
        }
        step = Math.max(2, Math.round(Math.abs(ans) * 0.1));
      } else {
        const k = r.int(3, 6);
        stem = r.pick(['If x + 1/x = ' + k + ', what is the value of x³ + 1/x³?', 'The positive number x satisfies x + 1/x = ' + k + '. Then x³ + 1/x³ equals:']);
        ans = k ** 3 - 3 * k;
        list = [{ v: k ** 3, tag: 'alg_ev_nocube' }, { v: k ** 3 - 3, tag: 'alg_ev_3' }, { v: k * k - 2, tag: 'alg_ev_sq' }, { v: k ** 3 + 3 * k, tag: 'alg_ev_sign' }];
        params = { kind, k, cube: true, one: true }; step = k;
        hint = T('(x + 1/x)³ = x³ + 3(x + 1/x) + 1/x³.', '(x + 1/x)³ = x³ + 3(x + 1/x) + 1/x³.');
        sol = sl('x³ + 1/x³ = ' + k + '³ − 3 · ' + k + ' = ' + k ** 3 + ' − ' + 3 * k + ' = ' + ans + '.', 'x³ + 1/x³ = ' + k + '³ − 3 · ' + k + ' = ' + k ** 3 + ' − ' + 3 * k + ' = ' + ans + '.',
          [['Cube both sides: (x + 1/x)³ = ' + k ** 3 + '.', 'Возводим обе части в куб: (x + 1/x)³ = ' + k ** 3 + '.'], ['Expand: x³ + 3x + 3/x + 1/x³ = x³ + 1/x³ + 3(x + 1/x).', 'Раскрываем: x³ + 3x + 3/x + 1/x³ = x³ + 1/x³ + 3(x + 1/x).'], ['So x³ + 1/x³ = ' + k ** 3 + ' − 3 · ' + k + ' = ' + ans + '.', 'Значит x³ + 1/x³ = ' + k ** 3 + ' − 3 · ' + k + ' = ' + ans + '.']],
          [['The cross terms 3x²·(1/x) and 3x·(1/x²) simplify to 3x and 3/x, which together make 3(x + 1/x) = 3k.', 'Перекрёстные члены 3x²·(1/x) и 3x·(1/x²) упрощаются до 3x и 3/x, вместе дающих 3(x + 1/x) = 3k.'], ['Alternative: multiply (x + 1/x)(x² + 1/x²) = x³ + 1/x³ + (x + 1/x), so x³ + 1/x³ = k(k² − 2) − k.', 'Другой путь: (x + 1/x)(x² + 1/x²) = x³ + 1/x³ + (x + 1/x), значит x³ + 1/x³ = k(k² − 2) − k.']]);
      }
      return { params, stem: T(stem), choices: mkNum(r, ans, list, show, step), hint, sol };
    },
    check: wrapCheck((p) => {
      if (p.kind === 0) {
        const { k, plus } = p;
        // find x numerically: x + 1/x = k  or x - 1/x = k, x > 0
        const x = plus ? (k + Math.sqrt(k * k - 4)) / 2 : (k + Math.sqrt(k * k + 4)) / 2;
        return { answer: x * x + 1 / (x * x), mistakes: { alg_ev_nocross: k * k, alg_ev_sign: plus ? k * k + 2 : k * k - 2, alg_ev_double: 2 * k, alg_ev_one: k * k - 1 } };
      }
      if (p.one) {
        const { k } = p;
        const x = (k + Math.sqrt(k * k - 4)) / 2;
        return { answer: x ** 3 + 1 / x ** 3, mistakes: { alg_ev_nocube: k ** 3, alg_ev_3: k ** 3 - 3, alg_ev_sq: k * k - 2, alg_ev_sign: k ** 3 + 3 * k } };
      }
      // brute force integer pairs
      let found = null;
      for (let x = -12; x <= 12 && !found; x++) for (let y = -12; y <= 12; y++) {
        if (p.useDiff ? (x - y === p.d && x * y === p.p) : (x + y === p.s && x * y === p.p)) { found = [x, y]; break; }
      }
      const [x, y] = found;
      if (p.cube) { const s = p.s, pr = p.p; return { answer: x ** 3 + y ** 3, mistakes: { alg_ev_sumcube: s ** 3, alg_ev_s3p: s ** 3 - s * pr, alg_ev_sq: s * s - 2 * pr, alg_ev_sign: s ** 3 + 3 * s * pr } }; }
      if (p.useDiff) { const d = p.d, pr = p.p; return { answer: x * x + y * y, mistakes: { alg_ev_nocross: d * d, alg_ev_sign: d * d - 2 * pr, alg_ev_onep: d * d + pr, alg_ev_prod: d * pr } }; }
      const s = p.s, pr = p.p;
      return { answer: x * x + y * y, mistakes: { alg_ev_nocross: s * s, alg_ev_sign: s * s + 2 * pr, alg_ev_onep: s * s - pr, alg_ev_lin: s - 2 * pr } };
    }),
  });

  // ---------- Algebraic fractions ----------
  BP.mistake('alg_fr_sign', 'changed the signs of both numbers in the factors', 'поменяли знаки у обоих чисел в множителях');
  BP.mistake('alg_fr_numsign', 'changed the sign in the numerator only', 'поменяли знак только в числителе');
  BP.mistake('alg_fr_densign', 'changed the sign in the denominator only', 'поменяли знак только в знаменателе');
  BP.mistake('alg_fr_inv', 'turned the fraction upside down', 'перевернули дробь');
  BP.mistake('alg_fr_sumden', 'added a² instead of subtracting it in the common denominator', 'прибавили a² вместо вычитания в общем знаменателе');
  BP.mistake('alg_fr_nocoef', 'forgot the factor a in the numerator', 'потеряли множитель a в числителе');
  BP.mistake('alg_fr_zero', 'concluded that the two fractions cancel', 'решили, что дроби взаимно уничтожаются');
  BP.mistake('alg_fr_neg', 'got the overall sign of the numerator wrong', 'ошиблись в общем знаке числителя');
  BP.mistake('alg_fr_term', 'cancelled term by term (x²/x and a²/a)', 'сокращали почленно (x²/x и a²/a)');
  BP.mistake('alg_fr_asq', 'kept a² instead of a in the answer', 'оставили a² вместо a в ответе');
  BP.mistake('alg_fr_half', 'cancelled only the x and left x² − a in the answer', 'сократили лишь x и оставили x² − a');
  BP.mistake('alg_fr_square', 'squared the factor in the answer', 'возвели множитель в квадрат');

  BP.register({
    id: 'alg.fractions',
    topic: 'algebra',
    type: T('Algebraic fractions: simplifying and combining', 'Алгебраические дроби: сокращение и сложение'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? [2, 2, 1] : diff === 2 ? [0, 1, 2] : [0, 0, 1]);
      let params, stem, choices, hint, sol;
      if (kind === 0) {
        let p, q, t;
        for (let i = 0; i < 100; i++) { p = r.int(-4, 5); q = r.int(-5, 6); t = r.int(-5, 6); if (p && q && t && p !== q && p !== t && q !== t && q !== -t && p + q !== 0 && p + t !== 0) break; }
        if (!(p && q && t && p !== q && p !== t && q !== t && q !== -t)) throw new Error('retry');
        const num = [1, -(p + q), p * q], den = [1, -(p + t), p * t];
        const f = (a, b) => paren(P([1, a])) + '/' + paren(P([1, b]));
        stem = r.pick(['Simplify (' + P(num) + ') / (' + P(den) + ') for all x for which it is defined.', 'For x ≠ ' + p + ' and x ≠ ' + t + ', the expression (' + P(num) + ') / (' + P(den) + ') is equal to:']);
        const c = f(-q, -t);
        const cands = [{ text: f(q, t), tag: 'alg_fr_sign' }, { text: f(q, -t), tag: 'alg_fr_numsign' }, { text: f(-q, t), tag: 'alg_fr_densign' }, { text: f(-t, -q), tag: 'alg_fr_inv' }];
        choices = mkStr(r, c, cands, null);
        params = { kind, p, q, t };
        hint = T('Factorise numerator and denominator; one factor is common.', 'Разложите числитель и знаменатель на множители; один множитель общий.');
        sol = sl(P(num) + ' = ' + paren(P([1, -p])) + paren(P([1, -q])) + ' and ' + P(den) + ' = ' + paren(P([1, -p])) + paren(P([1, -t])) + ', so the result is ' + c + '.', P(num) + ' = ' + paren(P([1, -p])) + paren(P([1, -q])) + ' и ' + P(den) + ' = ' + paren(P([1, -p])) + paren(P([1, -t])) + ', значит результат ' + c + '.',
          [['Numerator: roots ' + p + ' and ' + q + ' (sum ' + (p + q) + ', product ' + p * q + ') give ' + paren(P([1, -p])) + paren(P([1, -q])) + '.', 'Числитель: корни ' + p + ' и ' + q + ' (сумма ' + (p + q) + ', произведение ' + p * q + ') дают ' + paren(P([1, -p])) + paren(P([1, -q])) + '.'], ['Denominator: roots ' + p + ' and ' + t + ' give ' + paren(P([1, -p])) + paren(P([1, -t])) + '.', 'Знаменатель: корни ' + p + ' и ' + t + ' дают ' + paren(P([1, -p])) + paren(P([1, -t])) + '.'], ['Cancel the common factor ' + paren(P([1, -p])) + ': ' + c + '.', 'Сокращаем общий множитель ' + paren(P([1, -p])) + ': ' + c + '.']],
          [['Only FACTORS can be cancelled, never single terms. After factorising, a root r gives the factor (x − r): the sign in the bracket is opposite to the root.', 'Сокращать можно только МНОЖИТЕЛИ, но не отдельные слагаемые. После разложения корень r даёт множитель (x − r): знак в скобке противоположен знаку корня.'], ['Check with x = 10: ' + fmt.num((100 + 10 * num[1] + num[2]) / (100 + 10 * den[1] + den[2]), 4) + ' on both sides.', 'Проверка при x = 10: ' + fmt.num((100 + 10 * num[1] + num[2]) / (100 + 10 * den[1] + den[2]), 4) + ' с обеих сторон.']]);
      } else if (kind === 1) {
        const a = r.int(2, 6);
        const flip = r.chance(0.5);
        const c = fmt.int(2 * a) + '/(x² ' + fmt.MINUS + ' ' + a * a + ')';
        stem = flip ? r.pick(['Simplify 1/(x ' + fmt.MINUS + ' ' + a + ') ' + fmt.MINUS + ' 1/(x + ' + a + ').', 'The expression 1/(x ' + fmt.MINUS + ' ' + a + ') ' + fmt.MINUS + ' 1/(x + ' + a + ') is equal to:']) : r.pick(['Simplify 1/(x ' + fmt.MINUS + ' ' + a + ') ' + fmt.MINUS + ' 1/(x + ' + a + ').', 'Which expression is equal to 1/(x ' + fmt.MINUS + ' ' + a + ') ' + fmt.MINUS + ' 1/(x + ' + a + ')?']);
        const cands = [{ text: fmt.MINUS + fmt.int(2 * a) + '/(x² ' + fmt.MINUS + ' ' + a * a + ')', tag: 'alg_fr_neg' }, { text: fmt.int(2 * a) + '/(x² + ' + a * a + ')', tag: 'alg_fr_sumden' }, { text: '2/(x² ' + fmt.MINUS + ' ' + a * a + ')', tag: 'alg_fr_nocoef' }, { text: '0', tag: 'alg_fr_zero' }];
        choices = mkStr(r, c, cands, null);
        params = { kind, a };
        hint = T('Use the common denominator (x − ' + a + ')(x + ' + a + ') = x² − ' + a * a + '.', 'Возьмите общий знаменатель (x − ' + a + ')(x + ' + a + ') = x² − ' + a * a + '.');
        sol = sl('[(x + ' + a + ') − (x − ' + a + ')] / (x² − ' + a * a + ') = ' + c + '.', '[(x + ' + a + ') − (x − ' + a + ')] / (x² − ' + a * a + ') = ' + c + '.',
          [['Common denominator: (x − ' + a + ')(x + ' + a + ') = x² − ' + a * a + '.', 'Общий знаменатель: (x − ' + a + ')(x + ' + a + ') = x² − ' + a * a + '.'], ['Numerator: (x + ' + a + ') − (x − ' + a + ') = ' + 2 * a + '.', 'Числитель: (x + ' + a + ') − (x − ' + a + ') = ' + 2 * a + '.'], ['Result: ' + c + '.', 'Результат: ' + c + '.']],
          [['Fractions with different denominators cannot be subtracted by subtracting numerators only. Bring both to the common denominator first.', 'Дроби с разными знаменателями нельзя вычитать, вычитая одни числители. Сначала приведите к общему знаменателю.'], ['Check with x = ' + (a + 2) + ': 1/2 − 1/' + (2 * a + 2) + ' = ' + fmt.num(0.5 - 1 / (2 * a + 2), 4) + ' and ' + 2 * a + '/' + ((a + 2) ** 2 - a * a) + ' = ' + fmt.num((2 * a) / ((a + 2) ** 2 - a * a), 4) + '.', 'Проверка при x = ' + (a + 2) + ': 1/2 − 1/' + (2 * a + 2) + ' = ' + fmt.num(0.5 - 1 / (2 * a + 2), 4) + ' и ' + 2 * a + '/' + ((a + 2) ** 2 - a * a) + ' = ' + fmt.num((2 * a) / ((a + 2) ** 2 - a * a), 4) + '.']]);
      } else {
        const a = r.int(2, 9), e = r.pick([-1, 1]);
        const den = 'x ' + (e < 0 ? fmt.MINUS : '+') + ' ' + a;
        const resSign = -e;
        const res = (s, aa) => 'x ' + (s < 0 ? fmt.MINUS : '+') + ' ' + aa;
        const c = res(resSign, a);
        stem = r.pick(['Simplify (x² ' + fmt.MINUS + ' ' + a * a + ') / (' + den + ').', 'For x ≠ ' + fmt.neg(-e * a) + ', (x² ' + fmt.MINUS + ' ' + a * a + ') / (' + den + ') is equal to:']);
        const cands = [{ text: res(-resSign, a), tag: 'alg_fr_term' }, { text: res(resSign, a * a), tag: 'alg_fr_asq' }, { text: 'x² ' + (resSign < 0 ? fmt.MINUS : '+') + ' ' + a, tag: 'alg_fr_half' }, { text: '(' + c + ')²', tag: 'alg_fr_square' }];
        choices = mkStr(r, c, cands, (rr) => { const t = res(resSign, a + rr.int(1, 3)); return { v: t, text: t }; });
        params = { kind, a, e };
        hint = T('x² − ' + a * a + ' is a difference of squares.', 'x² − ' + a * a + ' — разность квадратов.');
        sol = sl('(x² − ' + a * a + ')/(' + den + ') = (x − ' + a + ')(x + ' + a + ')/(' + den + ') = ' + c + '.', '(x² − ' + a * a + ')/(' + den + ') = (x − ' + a + ')(x + ' + a + ')/(' + den + ') = ' + c + '.',
          [['Factorise: x² − ' + a * a + ' = (x − ' + a + ')(x + ' + a + ').', 'Раскладываем: x² − ' + a * a + ' = (x − ' + a + ')(x + ' + a + ').'], ['Cancel the common factor (' + den + ').', 'Сокращаем общий множитель (' + den + ').'], ['What remains: ' + c + '.', 'Остаётся: ' + c + '.']],
          [['Cancelling x² with x and a² with a is not allowed: x² − a² is a single expression, not a product.', 'Сокращать x² с x и a² с a нельзя: x² − a² — одно выражение, а не произведение.'], ['Check with x = 10: (100 − ' + a * a + ')/(10 ' + (e < 0 ? '−' : '+') + ' ' + a + ') = ' + fmt.num((100 - a * a) / (10 + e * a), 4) + ' = ' + (10 + resSign * a) + '.', 'Проверка при x = 10: (100 − ' + a * a + ')/(10 ' + (e < 0 ? '−' : '+') + ' ' + a + ') = ' + fmt.num((100 - a * a) / (10 + e * a), 4) + ' = ' + (10 + resSign * a) + '.']]);
      }
      return { params, stem: T(stem), choices, hint, sol };
    },
    check(p) {
      const E = (x) => x;
      void E;
      if (p.kind === 0) {
        const { p: a, q, t } = p;
        const orig = (x) => ((x - a) * (x - q)) / ((x - a) * (x - t));
        const f = (u, v) => ({ fn: (x) => (x - u) / (x - v), txt: paren(P([1, -u])) + '/' + paren(P([1, -v])) });
        const cor = f(q, t);
        if (!sameFn(orig, cor.fn)) throw new Error('bad');
        const g = (u, v) => paren(P([1, u])) + '/' + paren(P([1, v]));
        return { answer: cor.txt, mistakes: { alg_fr_sign: g(q, t), alg_fr_numsign: g(q, -t), alg_fr_densign: g(-q, t), alg_fr_inv: g(-t, -q) } };
      }
      if (p.kind === 1) {
        const a = p.a;
        const orig = (x) => 1 / (x - a) - 1 / (x + a);
        const cor = (x) => (2 * a) / (x * x - a * a);
        if (!sameFn(orig, cor)) throw new Error('bad');
        return { answer: fmt.int(2 * a) + '/(x² ' + fmt.MINUS + ' ' + a * a + ')', mistakes: { alg_fr_neg: fmt.MINUS + fmt.int(2 * a) + '/(x² ' + fmt.MINUS + ' ' + a * a + ')', alg_fr_sumden: fmt.int(2 * a) + '/(x² + ' + a * a + ')', alg_fr_nocoef: '2/(x² ' + fmt.MINUS + ' ' + a * a + ')', alg_fr_zero: '0' } };
      }
      const { a, e } = p;
      const orig = (x) => (x * x - a * a) / (x + e * a);
      const sgn = -e;
      if (!sameFn(orig, (x) => x + sgn * a)) throw new Error('bad');
      const res = (s, aa) => 'x ' + (s < 0 ? fmt.MINUS : '+') + ' ' + aa;
      return { answer: res(sgn, a), mistakes: { alg_fr_term: res(-sgn, a), alg_fr_asq: res(sgn, a * a), alg_fr_half: 'x² ' + (sgn < 0 ? fmt.MINUS : '+') + ' ' + a, alg_fr_square: '(' + res(sgn, a) + ')²' } };
    },
  });

  // ---------- Polynomials: remainder and roots ----------
  BP.mistake('alg_rem_negroot', 'substituted −r instead of r', 'подставили −r вместо r');
  BP.mistake('alg_rem_sign', 'got the sign of the result wrong', 'ошиблись в знаке результата');
  BP.mistake('alg_rem_noconst', 'left out the constant term', 'не учли свободный член');
  BP.mistake('alg_rem_divr', 'divided by r instead of r²', 'делили на r вместо r²');
  BP.mistake('alg_rem_lead', 'gave the leading coefficient', 'дали старший коэффициент');
  BP.mistake('alg_rem_nconst', 'forgot to add the constant term', 'забыли прибавить свободный член');
  BP.mistake('alg_rem_nob', 'left out the linear term', 'не учли линейный член');
  BP.mistake('alg_rem_rt', 'gave the root of the divisor itself', 'дали сам корень делителя');
  BP.mistake('alg_rem_const', 'gave the constant term of the polynomial', 'дали свободный член многочлена');
  BP.mistake('alg_rem_sum', 'added the coefficients (evaluated at 1)', 'сложили коэффициенты (подставили 1)');
  BP.mistake('alg_rem_otherneg', 'gave the other root with the wrong sign', 'дали второй корень с неверным знаком');
  BP.mistake('alg_rem_prod', 'gave the product of the roots (the constant term)', 'дали произведение корней (свободный член)');
  BP.mistake('alg_rem_negr', 'gave the opposite of the known root', 'дали число, противоположное известному корню');
  BP.mistake('alg_rem_sumroots', 'gave the coefficient b (minus the sum of the roots)', 'дали коэффициент b (минус сумма корней)');

  const pv = (cs, x) => cs.reduce((acc, c) => acc * x + c, 0);
  BP.register({
    id: 'alg.remainder',
    topic: 'algebra',
    type: T('Polynomials: remainder theorem, roots and parameters', 'Многочлены: теорема о остатке, корни и параметры'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? [1, 2] : diff === 2 ? [0, 1, 2] : [0, 0, 1, 2]);
      let params, stem, ans, list, show = (v) => fmt.num(v, 2), hint, sol, step = 2;
      if (kind === 0) {
        const rt = r.pick([1, 2, 3, -1, -2]), k = r.int(-5, 6), b = r.int(-6, 6);
        const c = -(rt ** 3 + k * rt * rt + b * rt);
        if (k === 0 || Math.abs(c) > 40 || c === 0) throw new Error('retry');
        const fac = P([1, -rt]);
        const rest = (b === 0 ? '' : (b < 0 ? ' ' + fmt.MINUS + ' ' : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x') + (c < 0 ? ' ' + fmt.MINUS + ' ' : ' + ') + Math.abs(c);
        stem = r.pick(['The polynomial x³ + kx²' + rest + ' is divisible by (' + fac + '). What is k?', 'For which value of k is x³ + kx²' + rest + ' divisible by (' + fac + ')?']);
        ans = k; params = { kind, rt, k, b, c };
        const kNeg = (rt ** 3 - b * rt - c) / (rt * rt) * -1;
        list = [{ v: -k, tag: 'alg_rem_sign' }, { v: (rt ** 3 - b * rt + c) * -1 / (rt * rt) * -1 * -1, tag: 'alg_rem_negroot' }, { v: -(rt ** 3 + b * rt) / (rt * rt), tag: 'alg_rem_noconst' }, { v: -(rt ** 3 + b * rt + c) / rt, tag: 'alg_rem_divr' }, { v: -(rt ** 3 + c) / (rt * rt), tag: 'alg_rem_nob' }, { v: rt, tag: 'alg_rem_rt' }];
        void kNeg;
        // negroot: p(-rt) = 0 -> -rt^3 + k rt^2 - b rt + c = 0
        list[1].v = (rt ** 3 + b * rt - c) / (rt * rt);
        hint = T('If p is divisible by (x − ' + rt + '), then p(' + rt + ') = 0.', 'Если p делится на (x − ' + rt + '), то p(' + rt + ') = 0.');
        sol = sl('p(' + rt + ') = ' + rt ** 3 + ' + ' + fmt.neg(k * 0) + 'k·' + rt * rt + ' ' + (b * rt < 0 ? '−' : '+') + ' ' + Math.abs(b * rt) + ' ' + (c < 0 ? '−' : '+') + ' ' + Math.abs(c) + ' = 0 ⇒ k = ' + k + '.', 'p(' + rt + ') = ' + rt ** 3 + ' + k·' + rt * rt + ' ' + (b * rt < 0 ? '−' : '+') + ' ' + Math.abs(b * rt) + ' ' + (c < 0 ? '−' : '+') + ' ' + Math.abs(c) + ' = 0 ⇒ k = ' + k + '.',
          [['Factor theorem: (x − ' + rt + ') divides p exactly if and only if p(' + rt + ') = 0.', 'Теорема Безу: (x − ' + rt + ') делит p нацело тогда и только тогда, когда p(' + rt + ') = 0.'], ['Substitute x = ' + rt + ': ' + rt ** 3 + ' + ' + rt * rt + 'k ' + (b * rt < 0 ? '−' : '+') + ' ' + Math.abs(b * rt) + ' ' + (c < 0 ? '−' : '+') + ' ' + Math.abs(c) + ' = 0.', 'Подставим x = ' + rt + ': ' + rt ** 3 + ' + ' + rt * rt + 'k ' + (b * rt < 0 ? '−' : '+') + ' ' + Math.abs(b * rt) + ' ' + (c < 0 ? '−' : '+') + ' ' + Math.abs(c) + ' = 0.'], ['Solve: ' + rt * rt + 'k = ' + fmt.neg(-(rt ** 3 + b * rt + c)) + ', so k = ' + k + '.', 'Решаем: ' + rt * rt + 'k = ' + fmt.neg(-(rt ** 3 + b * rt + c)) + ', значит k = ' + k + '.']],
          [['The root of the divisor (x − ' + rt + ') is x = ' + rt + ' with the SAME sign as the number in the bracket changed: (x + 2) has root −2.', 'Корень делителя (x − ' + rt + ') равен x = ' + rt + ' — знак числа в скобке нужно поменять: у (x + 2) корень −2.'], ['Check by substituting k = ' + k + ' back into p(' + rt + ').', 'Проверка: подставьте k = ' + k + ' обратно в p(' + rt + ').']]);
      } else if (kind === 1) {
        const rt = r.pick([1, 2, 3, -1, -2, -3]);
        const cs = [r.pick([1, 2, 1, 3]), r.int(-4, 5), r.int(-5, 5), r.int(-8, 8)];
        const val = pv(cs, rt);
        const plus = rt < 0;
        const poly = P(cs);
        const div = P([1, -rt]);
        stem = r.pick(['What is the remainder when ' + poly + ' is divided by (' + div + ')?', 'Dividing the polynomial p(x) = ' + poly + ' by (' + div + ') leaves the remainder:']);
        ans = val; params = { kind, rt, cs };
        list = [{ v: pv(cs, -rt), tag: 'alg_rem_negroot' }, { v: cs[3], tag: 'alg_rem_const' }, { v: pv(cs, 1), tag: 'alg_rem_sum' }, { v: -val, tag: 'alg_rem_sign' }, { v: cs[0], tag: 'alg_rem_lead' }, { v: val - cs[3], tag: 'alg_rem_nconst' }];
        step = 3;
        hint = T('The remainder of p(x) divided by (x − a) is p(a). Here a = ' + rt + '.', 'Остаток от деления p(x) на (x − a) равен p(a). Здесь a = ' + rt + '.');
        sol = sl('p(' + rt + ') = ' + fmt.neg(val) + '.', 'p(' + rt + ') = ' + fmt.neg(val) + '.',
          [['Divisor (' + div + ') has root x = ' + rt + '.', 'У делителя (' + div + ') корень x = ' + rt + '.'], ['Remainder = p(' + rt + ') = ' + cs[0] + '·(' + rt + ')³ + ' + fmt.neg(cs[1]) + '·(' + rt + ')² + ' + fmt.neg(cs[2]) + '·(' + rt + ') + ' + fmt.neg(cs[3]) + '.', 'Остаток = p(' + rt + ') = ' + cs[0] + '·(' + rt + ')³ + ' + fmt.neg(cs[1]) + '·(' + rt + ')² + ' + fmt.neg(cs[2]) + '·(' + rt + ') + ' + fmt.neg(cs[3]) + '.'], ['= ' + fmt.neg(val) + '.', '= ' + fmt.neg(val) + '.']],
          [['Remainder theorem: you do not need long division. Substitute the root of the divisor into the polynomial.', 'Теорема о остатке: деление в столбик не нужно. Подставьте корень делителя в многочлен.'], [plus ? 'The divisor (x + ' + Math.abs(rt) + ') means a = ' + rt + ', not ' + Math.abs(rt) + '.' : 'Careful with signs: a is the number that makes the divisor zero.', plus ? 'Делитель (x + ' + Math.abs(rt) + ') означает a = ' + rt + ', а не ' + Math.abs(rt) + '.' : 'Осторожно со знаками: a — число, обращающее делитель в нуль.']]);
      } else {
        let rr, s;
        for (let t = 0; t < 100; t++) { rr = r.int(-6, 7); s = r.int(-7, 8); if (rr && s && rr !== s && rr + s !== 0) break; }
        if (!(rr && s && rr !== s && rr + s !== 0)) throw new Error('retry');
        const b = -(rr + s), c = rr * s;
        stem = r.pick(['x = ' + fmt.neg(rr) + ' is a root of x² ' + (b < 0 ? fmt.MINUS : '+') + ' ' + Math.abs(b) + 'x ' + (c < 0 ? fmt.MINUS : '+') + ' ' + Math.abs(c) + ' = 0. What is the other root?', 'One solution of x² ' + (b < 0 ? fmt.MINUS : '+') + ' ' + Math.abs(b) + 'x ' + (c < 0 ? fmt.MINUS : '+') + ' ' + Math.abs(c) + ' = 0 is ' + fmt.neg(rr) + '. The other solution is:']);
        ans = s; params = { kind, rr, b, c };
        list = [{ v: -s, tag: 'alg_rem_otherneg' }, { v: c, tag: 'alg_rem_prod' }, { v: -rr, tag: 'alg_rem_negr' }, { v: b, tag: 'alg_rem_sumroots' }];
        hint = T('The roots multiply to the constant term and add up to minus the x-coefficient.', 'Корни перемножаются в свободный член и складываются в минус коэффициент при x.');
        sol = sl('Sum of roots = ' + fmt.neg(-b) + ', so the other root is ' + fmt.neg(-b) + ' − ' + fmt.neg(rr) + ' = ' + fmt.neg(s) + '.', 'Сумма корней = ' + fmt.neg(-b) + ', значит второй корень ' + fmt.neg(-b) + ' − ' + fmt.neg(rr) + ' = ' + fmt.neg(s) + '.',
          [['For x² + bx + c: sum of roots = −b = ' + fmt.neg(-b) + ', product = c = ' + fmt.neg(c) + '.', 'Для x² + bx + c: сумма корней = −b = ' + fmt.neg(-b) + ', произведение = c = ' + fmt.neg(c) + '.'], ['Other root: ' + fmt.neg(-b) + ' − ' + fmt.neg(rr) + ' = ' + fmt.neg(s) + '.', 'Второй корень: ' + fmt.neg(-b) + ' − ' + fmt.neg(rr) + ' = ' + fmt.neg(s) + '.'], ['Check the product: ' + fmt.neg(rr) + ' × ' + fmt.neg(s) + ' = ' + fmt.neg(c) + '.', 'Проверка по произведению: ' + fmt.neg(rr) + ' × ' + fmt.neg(s) + ' = ' + fmt.neg(c) + '.']],
          [['Vieta: x² + bx + c = (x − r)(x − s) = x² − (r + s)x + rs. Both facts must hold, so one check can catch a sign slip.', 'Виета: x² + bx + c = (x − r)(x − s) = x² − (r + s)x + rs. Выполняются оба факта, поэтому одной проверкой можно поймать ошибку знака.'], ['Alternative: divide the polynomial by (x − ' + fmt.neg(rr) + ').', 'Другой путь: разделите многочлен на (x − ' + fmt.neg(rr) + ').']]);
      }
      return { params, stem: T(stem), choices: mkNum(r, ans, list, show, step), hint, sol };
    },
    check: wrapCheck((p) => {
      if (p.kind === 0) {
        const { rt, b, c } = p;
        // brute force k with p(rt) = 0
        let kk = null; for (let k = -100; k <= 100; k++) if (rt ** 3 + k * rt * rt + b * rt + c === 0) kk = k;
        const f0 = (-rt) ** 3 + b * -rt + c, f1 = (-rt) ** 3 + rt * rt + b * -rt + c;
        const kneg = -f0 / (f1 - f0);
        return { answer: kk, mistakes: { alg_rem_sign: -kk, alg_rem_negroot: kneg, alg_rem_noconst: -(rt ** 3 + b * rt) / (rt * rt), alg_rem_divr: -(rt ** 3 + b * rt + c) / rt, alg_rem_nob: -(rt ** 3 + c) / (rt * rt), alg_rem_rt: rt } };
      }
      if (p.kind === 1) {
        const { rt, cs } = p;
        // polynomial long division (synthetic) independent route
        let rem = 0; for (const c of cs) rem = rem * rt + c;
        return { answer: rem, mistakes: { alg_rem_negroot: pv(cs, -rt), alg_rem_const: cs[3], alg_rem_sum: cs.reduce((a, b) => a + b, 0), alg_rem_sign: -rem, alg_rem_lead: cs[0], alg_rem_nconst: rem - cs[3] } };
      }
      const { rr, b, c } = p;
      let s = null; for (let x = -50; x <= 50; x++) if (x !== rr && x * x + b * x + c === 0) s = x;
      return { answer: s, mistakes: { alg_rem_otherneg: -s, alg_rem_prod: c, alg_rem_negr: -rr, alg_rem_sumroots: b } };
    }),
  });

  // ---------- Linear systems ----------
  BP.mistake('alg_sys_x', 'gave x instead of the requested quantity', 'дали x вместо запрошенной величины');
  BP.mistake('alg_sys_y', 'gave y instead of the requested quantity', 'дали y вместо запрошенной величины');
  BP.mistake('alg_sys_rhs', 'combined the right-hand sides without dividing by the coefficient total', 'сложили правые части, не поделив на суммарный коэффициент');
  BP.mistake('alg_sys_prod', 'multiplied the two unknowns', 'перемножили две неизвестные');
  BP.mistake('alg_sys_rev', 'gave the opposite order of the difference', 'дали разность в обратном порядке');
  BP.mistake('alg_sys_negx', 'gave −x', 'дали −x');
  BP.mistake('alg_sys_sumxy', 'gave x + y', 'дали x + y');
  BP.mistake('alg_sys_ab_swap', 'swapped the roles of a and b', 'поменяли ролями a и b');
  BP.mistake('alg_sys_xy_swap', 'swapped the roles of x and y in the second equation', 'поменяли ролями x и y во втором уравнении');
  BP.mistake('alg_sys_sign', 'made a sign error in one coefficient', 'ошиблись в знаке одного коэффициента');
  BP.mistake('alg_sys_none_claim', 'concluded that no values work without checking', 'решили, что подходящих значений нет, не проверив');
  BP.mistake('alg_sys_every_claim', 'concluded that every value works', 'решили, что подходит любое значение');
  BP.mistake('alg_sys_ignore1', 'checked the second equation only (the first one is not satisfied)', 'проверили только второе уравнение (первое не выполняется)');
  BP.mistake('alg_sys_ignore2', 'checked the second equation only (the first one is not satisfied), other pair', 'проверили только второе уравнение (первое не выполняется), другая пара');
  BP.mistake('alg_sys_ignore3', 'checked the second equation only (the first one is not satisfied), third pair', 'проверили только второе уравнение (первое не выполняется), третья пара');
  BP.mistake('alg_sys_k_m', 'used the multiplier m only (forgot the coefficient of x)', 'взяли только множитель m (забыли коэффициент при x)');
  BP.mistake('alg_sys_k_b', 'used the coefficient of y instead of the coefficient of x', 'взяли коэффициент при y вместо коэффициента при x');
  BP.mistake('alg_sys_k_rhs', 'matched the right-hand sides instead of the coefficients', 'сравнивали правые части вместо коэффициентов');
  BP.mistake('alg_sys_k_a', 'copied the coefficient of x from the first equation', 'скопировали коэффициент при x из первого уравнения');
  BP.mistake('alg_sys_k_neg', 'got the sign of k wrong', 'ошиблись в знаке k');
  BP.mistake('alg_sys_claim_none', 'concluded that the system has no solution', 'решили, что у системы нет решений');
  BP.mistake('alg_sys_claim_one', 'concluded that the system has exactly one solution', 'решили, что у системы ровно одно решение');
  BP.mistake('alg_sys_claim_two', 'concluded that the system has two solutions', 'решили, что у системы два решения');
  BP.mistake('alg_sys_claim_four', 'concluded that the system has four solutions', 'решили, что у системы четыре решения');
  BP.mistake('alg_sys_claim_inf', 'concluded that the system has infinitely many solutions', 'решили, что у системы бесконечно много решений');

  const eqT = (a, b, c) => P([a, b]).replace(/x/, 'x').replace(/(^|[^\d])(\d*)$/, '$1$2') && (a === 0 ? '' : (a === 1 ? 'x' : a === -1 ? fmt.MINUS + 'x' : fmt.neg(a) + 'x')) + (b === 0 ? '' : (b < 0 ? ' ' + fmt.MINUS + ' ' : ' + ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'y') + ' = ' + fmt.neg(c);
  BP.register({
    id: 'alg.sys_solve',
    topic: 'algebra',
    type: T('Systems of linear equations: solving', 'Системы линейных уравнений: решение'),
    make(r, diff) {
      let x, y, a1, b1, a2, b2;
      for (let t = 0; t < 300; t++) {
        x = r.int(-4, 8); y = r.int(-4, 8); a1 = r.int(1, diff === 1 ? 2 : 4); b1 = r.int(1, diff === 1 ? 2 : 4) * r.sign(); a2 = r.int(1, 4) * r.sign(); b2 = r.int(1, 4);
        if (a1 * b2 - a2 * b1 !== 0 && x !== y && x * y !== 0 && Math.abs(x) !== Math.abs(y)) break;
      }
      const c1 = a1 * x + b1 * y, c2 = a2 * x + b2 * y;
      if (a1 * b2 - a2 * b1 === 0 || x === y) throw new Error('retry');
      const ask = r.pick(diff === 1 ? ['x', 'y', 'sum'] : ['sum', 'diff', 'x', 'y', 'diff']);
      const names = { x: 'x', y: 'y', sum: 'x + y', diff: 'x ' + fmt.MINUS + ' y' };
      const e1 = eqT(a1, b1, c1), e2 = eqT(a2, b2, c2);
      const stem2 = r.pick(['Solve the system  ' + e1 + ',  ' + e2 + '.  What is the value of ' + names[ask] + '?', 'The system ' + e1 + ' and ' + e2 + ' has a unique solution (x, y). Find ' + names[ask] + '.']);
      const val = { x, y, sum: x + y, diff: x - y }[ask];
      const list = ask === 'sum' ? [{ v: x, tag: 'alg_sys_x' }, { v: y, tag: 'alg_sys_y' }, { v: c1 + c2, tag: 'alg_sys_rhs' }, { v: x * y, tag: 'alg_sys_prod' }]
        : ask === 'diff' ? [{ v: y - x, tag: 'alg_sys_rev' }, { v: x, tag: 'alg_sys_x' }, { v: y, tag: 'alg_sys_y' }, { v: x * y, tag: 'alg_sys_prod' }]
          : ask === 'x' ? [{ v: y, tag: 'alg_sys_y' }, { v: -x, tag: 'alg_sys_negx' }, { v: x + y, tag: 'alg_sys_sumxy' }, { v: x * y, tag: 'alg_sys_prod' }]
            : [{ v: x, tag: 'alg_sys_x' }, { v: -y, tag: 'alg_sys_negx' }, { v: x + y, tag: 'alg_sys_sumxy' }, { v: x * y, tag: 'alg_sys_prod' }];
      const D = a1 * b2 - a2 * b1;
      return {
        params: { a1, b1, c1, a2, b2, c2, ask },
        stem: T(stem2),
        choices: mkNum(r, val, list, (v) => fmt.num(v, 2), 2),
        hint: T('Eliminate one unknown: multiply the equations so that the coefficients of y (or x) match.', 'Исключите одну неизвестную: домножьте уравнения так, чтобы коэффициенты при y (или x) совпали.'),
        sol: sl('Eliminating gives x = ' + fmt.neg(x) + ', y = ' + fmt.neg(y) + ', so ' + names[ask] + ' = ' + fmt.neg(val) + '.', 'Исключение даёт x = ' + fmt.neg(x) + ', y = ' + fmt.neg(y) + ', значит ' + names[ask] + ' = ' + fmt.neg(val) + '.',
          [['Multiply (1) by ' + fmt.neg(b2) + ' and (2) by ' + fmt.neg(b1) + ' to match the y-coefficients, then subtract.', 'Умножим (1) на ' + fmt.neg(b2) + ' и (2) на ' + fmt.neg(b1) + ', чтобы уравнять коэффициенты при y, затем вычтем.'], ['Determinant ' + a1 + '·' + fmt.neg(b2) + ' − ' + fmt.neg(a2) + '·' + fmt.neg(b1) + ' = ' + fmt.neg(D) + '; x = ' + fmt.neg(x) + '.', 'Определитель ' + a1 + '·' + fmt.neg(b2) + ' − ' + fmt.neg(a2) + '·' + fmt.neg(b1) + ' = ' + fmt.neg(D) + '; x = ' + fmt.neg(x) + '.'], ['Substitute into (1): y = ' + fmt.neg(y) + '. Then ' + names[ask] + ' = ' + fmt.neg(val) + '.', 'Подставим в (1): y = ' + fmt.neg(y) + '. Тогда ' + names[ask] + ' = ' + fmt.neg(val) + '.']],
          [['Always check the solution in BOTH equations: ' + a1 + '·' + fmt.neg(x) + ' + ' + fmt.neg(b1) + '·' + fmt.neg(y) + ' = ' + fmt.neg(c1) + ' and ' + fmt.neg(a2) + '·' + fmt.neg(x) + ' + ' + b2 + '·' + fmt.neg(y) + ' = ' + fmt.neg(c2) + '.', 'Всегда проверяйте решение в ОБОИХ уравнениях: ' + a1 + '·' + fmt.neg(x) + ' + ' + fmt.neg(b1) + '·' + fmt.neg(y) + ' = ' + fmt.neg(c1) + ' и ' + fmt.neg(a2) + '·' + fmt.neg(x) + ' + ' + b2 + '·' + fmt.neg(y) + ' = ' + fmt.neg(c2) + '.'], ['Read the question twice: the answer is ' + names[ask] + ', not necessarily x or y alone.', 'Читайте вопрос дважды: ответ — ' + names[ask] + ', а не обязательно x или y по отдельности.']]),
      };
    },
    check: wrapCheck((p) => {
      const { a1, b1, c1, a2, b2, c2, ask } = p;
      let sol = null;
      for (let x = -60; x <= 60 && !sol; x++) for (let y = -60; y <= 60; y++) if (a1 * x + b1 * y === c1 && a2 * x + b2 * y === c2) { sol = [x, y]; break; }
      const [x, y] = sol;
      const ans = { x, y, sum: x + y, diff: x - y }[ask];
      const mist = ask === 'sum' ? { alg_sys_x: x, alg_sys_y: y, alg_sys_rhs: c1 + c2, alg_sys_prod: x * y }
        : ask === 'diff' ? { alg_sys_rev: y - x, alg_sys_x: x, alg_sys_y: y, alg_sys_prod: x * y }
          : ask === 'x' ? { alg_sys_y: y, alg_sys_negx: -x, alg_sys_sumxy: x + y, alg_sys_prod: x * y }
            : { alg_sys_x: x, alg_sys_negx: -y, alg_sys_sumxy: x + y, alg_sys_prod: x * y };
      return { answer: ans, mistakes: mist };
    }),
  });

  // ---------- Linear systems: parameters and number of solutions ----------
  const NAMES = { none: 'No solution', one: 'Exactly one solution', two: 'Exactly two solutions', four: 'Exactly four solutions', inf: 'Infinitely many solutions' };
  const sg = (v) => (v < 0 ? ' ' + fmt.MINUS + ' ' : ' + ') + (Math.abs(v) === 1 ? '' : Math.abs(v));
  BP.register({
    id: 'alg.sys_param',
    topic: 'algebra',
    type: T('Systems with parameters and number of solutions', 'Системы с параметрами и число решений'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? [0, 2] : diff === 2 ? [0, 1, 2] : [0, 1, 2, 3]);
      let params, stem, choices, hint, sol;
      if (kind === 0) {
        let a, b;
        do { a = r.int(-5, 6); b = r.int(-5, 6); } while (!a || !b || a === b);
        const s1 = a + 2, s2 = 1 + 2 * b;
        const ask = r.pick(['diff', 'sum']);
        const nm = ask === 'diff' ? 'a ' + fmt.MINUS + ' b' : 'a + b';
        stem = 'The pair (x, y) = (1, 2) is a solution of the system  ax + y = ' + fmt.neg(s1) + ',  x + by = ' + fmt.neg(s2) + '.  What is the value of ' + nm + '?';
        const val = ask === 'diff' ? a - b : a + b;
        const ax = (s1 - 1) / 2, bx = s2 - 2;
        const list = ask === 'diff' ? [{ v: b - a, tag: 'alg_sys_ab_swap' }, { v: ax - bx, tag: 'alg_sys_xy_swap' }, { v: s1 + 2 - b, tag: 'alg_sys_sign' }]
          : [{ v: ax + bx, tag: 'alg_sys_xy_swap' }, { v: s1 + 2 + b, tag: 'alg_sys_sign' }, { v: s1 + s2, tag: 'alg_sys_rhs' }, { v: a * b, tag: 'alg_sys_prod' }];
        if (ask === 'diff') list.push({ v: a * b, tag: 'alg_sys_prod' }, { v: s1 + s2, tag: 'alg_sys_rhs' });
        choices = mkNum(r, val, list, (v) => fmt.num(v, 2), 2);
        params = { kind, a, b, ask, s1, s2 };
        hint = T('Substitute x = 1, y = 2 into each equation and solve for a and b.', 'Подставьте x = 1, y = 2 в каждое уравнение и найдите a и b.');
        sol = sl('a = ' + fmt.neg(a) + ', b = ' + fmt.neg(b) + ', so ' + nm + ' = ' + fmt.neg(val) + '.', 'a = ' + fmt.neg(a) + ', b = ' + fmt.neg(b) + ', значит ' + nm + ' = ' + fmt.neg(val) + '.',
          [['First equation: a·1 + 2 = ' + fmt.neg(s1) + ' ⇒ a = ' + fmt.neg(a) + '.', 'Первое уравнение: a·1 + 2 = ' + fmt.neg(s1) + ' ⇒ a = ' + fmt.neg(a) + '.'], ['Second equation: 1 + b·2 = ' + fmt.neg(s2) + ' ⇒ b = ' + fmt.neg(b) + '.', 'Второе уравнение: 1 + b·2 = ' + fmt.neg(s2) + ' ⇒ b = ' + fmt.neg(b) + '.'], [nm + ' = ' + fmt.neg(val) + '.', nm + ' = ' + fmt.neg(val) + '.']],
          [['The order matters: x = 1 goes with the coefficient a in the first equation, y = 2 with b in the second.', 'Порядок важен: x = 1 умножается на a в первом уравнении, y = 2 — на b во втором.'], ['Check: ' + fmt.neg(a) + '·1 + 2 = ' + fmt.neg(s1) + ' and 1 + ' + fmt.neg(b) + '·2 = ' + fmt.neg(s2) + '.', 'Проверка: ' + fmt.neg(a) + '·1 + 2 = ' + fmt.neg(s1) + ' и 1 + ' + fmt.neg(b) + '·2 = ' + fmt.neg(s2) + '.']]);
      } else if (kind === 1) {
        const a = r.int(1, 5), b = r.int(1, 5) * r.sign(), c = r.int(1, 9), m = r.pick([2, 3, -2, -3]);
        const nosol = r.chance(0.6);
        const d = nosol ? m * c + r.pick([-3, -2, -1, 1, 2, 3, 4]) : m * c;
        const k = m * a;
        const e1 = eqT(a, b, c), e2 = 'kx' + sg(m * b) + 'y = ' + fmt.neg(d);
        stem = nosol ? 'For which value of k does the system  ' + e1 + ',  ' + e2 + '  have no solution?' : 'For which value of k does the system  ' + e1 + ',  ' + e2 + '  have infinitely many solutions?';
        const list = [{ v: m, tag: 'alg_sys_k_m' }, { v: m * b, tag: 'alg_sys_k_b' }, { v: d, tag: 'alg_sys_k_rhs' }, { v: -k, tag: 'alg_sys_k_neg' }, { v: a, tag: 'alg_sys_k_a' }];
        choices = mkNum(r, k, list, (v) => fmt.num(v, 2), 2);
        params = { kind, a, b, c, m, d, nosol };
        hint = T('The lines are parallel when the coefficients are proportional. Compare ' + fmt.neg(m * b) + ' with ' + fmt.neg(b) + ' to find the factor.', 'Прямые параллельны, когда коэффициенты пропорциональны. Сравните ' + fmt.neg(m * b) + ' и ' + fmt.neg(b) + ', чтобы найти множитель.');
        sol = sl('The second equation has y-coefficient ' + fmt.neg(m * b) + ' = ' + fmt.neg(m) + ' × ' + fmt.neg(b) + ', so k = ' + fmt.neg(m) + ' × ' + a + ' = ' + fmt.neg(k) + '.', 'Коэффициент при y во втором уравнении ' + fmt.neg(m * b) + ' = ' + fmt.neg(m) + ' × ' + fmt.neg(b) + ', значит k = ' + fmt.neg(m) + ' × ' + a + ' = ' + fmt.neg(k) + '.',
          [['Coefficients of y: ' + fmt.neg(m * b) + ' / ' + fmt.neg(b) + ' = ' + fmt.neg(m) + ', so the x-coefficients must have the same ratio: k = ' + fmt.neg(m) + ' · ' + a + ' = ' + fmt.neg(k) + '.', 'Коэффициенты при y: ' + fmt.neg(m * b) + ' / ' + fmt.neg(b) + ' = ' + fmt.neg(m) + ', значит и коэффициенты при x в том же отношении: k = ' + fmt.neg(m) + ' · ' + a + ' = ' + fmt.neg(k) + '.'], ['Right-hand sides: ' + fmt.neg(m) + ' × ' + c + ' = ' + fmt.neg(m * c) + ', and the second equation has ' + fmt.neg(d) + '.', 'Правые части: ' + fmt.neg(m) + ' × ' + c + ' = ' + fmt.neg(m * c) + ', а во втором уравнении ' + fmt.neg(d) + '.'], [nosol ? 'They differ, so the parallel lines never meet: no solution.' : 'They are equal, so the lines coincide: infinitely many solutions.', nosol ? 'Они различны, значит параллельные прямые не пересекаются: решений нет.' : 'Они равны, значит прямые совпадают: решений бесконечно много.']],
          [['One value of k makes the lines parallel; the right-hand sides then decide between "no solution" (different) and "infinitely many" (proportional too).', 'Одно значение k делает прямые параллельными; правые части решают между «нет решений» (не пропорциональны) и «бесконечно много» (тоже пропорциональны).'], ['In this problem the right-hand sides are ' + (nosol ? 'NOT' : '') + ' in the same ratio, which matches the question.', 'В этой задаче правые части ' + (nosol ? 'НЕ' : '') + ' в том же отношении, что соответствует вопросу.']]);
      } else {
        const type = kind === 3 ? 3 : r.pick([0, 1, 2]);
        let ans, e1, e2, p;
        if (type === 3) {
          const m = r.int(-4, 5), c = r.int(-6, 6);
          const D = m * m + 4 * c;
          ans = D > 0 ? 'two' : D === 0 ? 'one' : 'none';
          e1 = 'y = x²'; e2 = 'y = ' + (m === 0 ? '' : (m === 1 ? 'x' : m === -1 ? fmt.MINUS + 'x' : fmt.neg(m) + 'x')) + (c === 0 ? (m === 0 ? '0' : '') : (m === 0 ? fmt.neg(c) : sg(c)));
          p = { type, m, c };
        } else {
          let a1, b1, a2, b2, c1, c2;
          do { a1 = r.int(1, 5); b1 = r.int(1, 5) * r.sign(); c1 = r.int(1, 9); } while (false);
          if (type === 0) { do { a2 = r.int(1, 5) * r.sign(); b2 = r.int(1, 5); } while (a1 * b2 - a2 * b1 === 0); c2 = r.int(-9, 9); ans = 'one'; }
          else { const m = r.pick([2, 3, -2, -1, -3]); a2 = m * a1; b2 = m * b1; c2 = type === 1 ? m * c1 + r.pick([-2, -1, 1, 2, 3]) : m * c1; ans = type === 1 ? 'none' : 'inf'; }
          e1 = eqT(a1, b1, c1); e2 = eqT(a2, b2, c2);
          p = { type, a1, b1, c1, a2, b2, c2 };
        }
        stem = 'How many solutions (x, y) does the system  ' + e1 + ',  ' + e2 + '  have?';
        const order = ['none', 'one', 'two', 'four', 'inf'];
        const c = { v: NAMES[ans], text: NAMES[ans] };
        const cands = order.filter((k) => k !== ans).map((k) => ({ v: NAMES[k], text: NAMES[k], tag: 'alg_sys_claim_' + (k === 'inf' ? 'inf' : k) }));
        choices = [c, ...BP.pickDistractors(r, c, cands, 4, null)];
        params = p;
        hint = type === 3 ? T('Substitute y = x² into the second equation: you get a quadratic in x. Look at its discriminant.', 'Подставьте y = x² во второе уравнение: получится квадратное уравнение. Посмотрите на его дискриминант.') : T('Compare the ratios of the coefficients of x, of y and of the right-hand sides.', 'Сравните отношения коэффициентов при x, при y и правых частей.');
        sol = type === 3
          ? sl(NAMES[ans] + ': x² ' + fmt.MINUS + ' ' + fmt.neg(p.m) + 'x ' + fmt.MINUS + ' ' + fmt.neg(p.c) + ' = 0 has discriminant ' + (p.m * p.m + 4 * p.c) + '.', NAMES[ans] === 'No solution' ? 'Решений нет: дискриминант ' + (p.m * p.m + 4 * p.c) + '.' : 'Ответ: дискриминант ' + (p.m * p.m + 4 * p.c) + '.',
            [['Set x² = ' + fmt.neg(p.m) + 'x + ' + fmt.neg(p.c) + '.', 'Приравняем x² = ' + fmt.neg(p.m) + 'x + ' + fmt.neg(p.c) + '.'], ['Discriminant D = ' + p.m + '² + 4·' + fmt.neg(p.c) + ' = ' + (p.m * p.m + 4 * p.c) + '.', 'Дискриминант D = ' + p.m + '² + 4·' + fmt.neg(p.c) + ' = ' + (p.m * p.m + 4 * p.c) + '.'], ['D > 0: two roots; D = 0: one; D < 0: none. Each x gives exactly one y.', 'D > 0: два корня; D = 0: один; D < 0: нет. Каждому x соответствует один y.']],
            [['A line and a parabola meet in at most two points, never four.', 'Прямая и парабола пересекаются не более чем в двух точках, и никогда не в четырёх.'], ['Each root x gives one point, because y is determined by y = x².', 'Каждому корню x соответствует одна точка, потому что y определяется формулой y = x².']])
          : sl(NAMES[ans] + '.', NAMES[ans] === 'No solution' ? 'Решений нет.' : ans === 'one' ? 'Ровно одно решение.' : 'Бесконечно много решений.',
            [['Determinant a₁b₂ − a₂b₁ = ' + (p.a1 * p.b2 - p.a2 * p.b1) + '.', 'Определитель a₁b₂ − a₂b₁ = ' + (p.a1 * p.b2 - p.a2 * p.b1) + '.'], [ans === 'one' ? 'It is not zero, so the lines cross in exactly one point.' : 'It is zero, so the lines are parallel or the same.', ans === 'one' ? 'Он не равен нулю, значит прямые пересекаются ровно в одной точке.' : 'Он равен нулю, значит прямые параллельны или совпадают.'], [ans === 'one' ? 'One solution.' : ans === 'none' ? 'The right-hand sides do not follow the same ratio, so the lines are parallel and different: none.' : 'The right-hand sides follow the same ratio, so the lines coincide: infinitely many.', ans === 'one' ? 'Одно решение.' : ans === 'none' ? 'Правые части не в том же отношении, значит прямые параллельны и различны: решений нет.' : 'Правые части в том же отношении, значит прямые совпадают: решений бесконечно много.']],
            [['Two lines in a plane: cross once, are parallel, or coincide. There is no "two solutions" or "four solutions" for two lines.', 'Две прямые на плоскости: пересекаются в одной точке, параллельны или совпадают. «Двух» или «четырёх» решений у двух прямых не бывает.'], ['Quick test: multiply the first equation by a number to see whether you can get the second one’s left side.', 'Быстрая проверка: умножьте первое уравнение на число и посмотрите, получится ли левая часть второго.']]);
      }
      return { params, stem: T(stem), choices, hint, sol };
    },
    check(p) {
      if (p.kind === 0) {
        let sol = null;
        for (let a = -30; a <= 30; a++) for (let b = -30; b <= 30; b++) if (a * 1 + 2 === p.s1 && 1 + b * 2 === p.s2) sol = [a, b];
        const [a, b] = sol, s1 = p.s1, s2 = p.s2;
        const ax = (s1 - 1) / 2, bx = s2 - 2;
        if (p.ask === 'diff') return fin2({ answer: a - b, mistakes: { alg_sys_ab_swap: b - a, alg_sys_xy_swap: ax - bx, alg_sys_sign: s1 + 2 - b, alg_sys_prod: a * b, alg_sys_rhs: s1 + s2 } });
        return fin2({ answer: a + b, mistakes: { alg_sys_xy_swap: ax + bx, alg_sys_sign: s1 + 2 + b, alg_sys_rhs: s1 + s2, alg_sys_prod: a * b } });
      }
      if (p.kind === 1) {
        const { a, b, c, m, d, nosol } = p;
        let kk = null;
        for (let k = -60; k <= 60; k++) {
          const det = a * (m * b) - b * k;
          const cons = a * d - k * c === 0;
          if (det === 0 && (nosol ? !cons : cons)) kk = k;
        }
        return fin2({ answer: kk, mistakes: { alg_sys_k_m: m, alg_sys_k_b: m * b, alg_sys_k_rhs: d, alg_sys_k_neg: -kk, alg_sys_k_a: a } });
      }
      let ans;
      if (p.type === 3) {
        const f = (x) => x * x - p.m * x - p.c;
        const vx = p.m / 2, v = f(vx);
        ans = Math.abs(v) < 1e-12 ? 'one' : v > 0 ? 'none' : 'two';
      } else {
        const { a1, b1, c1, a2, b2, c2 } = p;
        const det = a1 * b2 - a2 * b1;
        if (det !== 0) ans = 'one';
        else { const cons = a1 * c2 - a2 * c1 === 0 && b1 * c2 - b2 * c1 === 0; ans = cons ? 'inf' : 'none'; }
      }
      const m = {};
      for (const k of ['none', 'one', 'two', 'four', 'inf']) if (k !== ans) m['alg_sys_claim_' + k] = NAMES[k];
      return { answer: NAMES[ans], mistakes: m };
    },
  });
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
