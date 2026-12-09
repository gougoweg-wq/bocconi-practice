/* Exponentials & logarithms templates (topic 'explog', prefix exl. / exl_). */
(function (BP) {
  'use strict';
  const { T, fmt, S } = BP;
  const M = BP.m, MINUS = fmt.MINUS, INF = Infinity;
  const sl = (se, sr, steps, det) => S(T(se, sr), steps.map((x) => T(x[0], x[1])), det.map((x) => T(x[0], x[1])));
  const toF = (x) => { if (!Number.isFinite(x)) return null; for (let d = 1; d <= 24; d++) { const n = Math.round(x * d); if (Math.abs(x * d - n) < 1e-9 * Math.max(1, Math.abs(x * d))) return BP.F(n, d); } return null; };
  const ftxt = (x) => { const f = toF(x); return f ? f.toString() : null; };
  const nch = (r, ans, list) => {
    const c = { v: ans, text: ftxt(ans) };
    const cands = list.filter((x) => Number.isFinite(x.v) && ftxt(x.v) !== null).map((x) => Object.assign({}, x, { text: ftxt(x.v) }));
    return [c, ...BP.pickDistractors(r, c, cands, 4, BP.nearFiller(ans, ftxt, { step: 1 }))];
  };
  const FLIP = { '<': '>', '≤': '≥', '>': '<', '≥': '≤' }, TOG = { '<': '≤', '≤': '<', '>': '≥', '≥': '>' };
  const cmp = (a, op, b) => (op === '<' ? a < b : op === '≤' ? a <= b : op === '>' ? a > b : a >= b);
  const lg = (b) => 'log' + fmt.sub(b);                       // log₂
  const lgb = (b, s) => (s === 1 ? lg(b) : 'log_{1/' + b + '}');  // log₂ or log_{1/2}
  const vtxt = (b0, t) => (t >= 0 ? String(Math.pow(b0, t)) : '1/' + Math.pow(b0, -t)); // b0^t as a number / unit fraction
  const sgnT = (v) => (v < 0 ? ' ' + MINUS + ' ' : ' + ');

  // sets of the form [lo, hi, loInc, hiInc] (one or two intervals) -> text
  function ivt(set, form) {
    if (!set.length) return form === 'iv' ? '∅' : 'no solution';
    return set.map(([lo, hi, li, hinc]) => {
      const a = ftxt(lo), b = ftxt(hi);
      if (form === 'iv') return (li ? '[' : '(') + (lo === -INF ? MINUS + '∞' : a) + ', ' + (hi === INF ? '∞' : b) + (hinc ? ']' : ')');
      if (lo === -INF) return 'x' + (hinc ? '≤' : '<') + b;
      if (hi === INF) return 'x' + (li ? '≥' : '>') + a;
      return a + (li ? '≤' : '<') + 'x' + (hinc ? '≤' : '<') + b;
    }).join(' ∪ ');
  }
  // set where `ok(y)` holds, with the boundary lo (domain edge, excluded) and the critical point c: pieces (-inf,lo..), see use below
  function setOf(pred, crit) {
    const c = [...new Set(crit)].sort((a, b) => a - b), el = [];
    for (let i = 0; i <= c.length; i++) { el.push(pred(i === 0 ? c[0] - 1 : i === c.length ? c[i - 1] + 1 : (c[i - 1] + c[i]) / 2)); if (i < c.length) el.push(pred(c[i])); }
    const out = [];
    for (let s = 0; s < el.length; s++) {
      if (!el[s]) continue;
      let e = s; while (e + 1 < el.length && el[e + 1]) e++;
      out.push([s % 2 === 0 ? (s === 0 ? -INF : c[s / 2 - 1]) : c[(s - 1) / 2], e % 2 === 0 ? (e === el.length - 1 ? INF : c[e / 2]) : c[(e - 1) / 2], s % 2 === 1, e % 2 === 1]);
      s = e;
    }
    return out;
  }
  function scanSet(f) {
    const xs = []; for (let i = -80; i <= 160; i++) xs.push(i / 2);
    const out = [];
    for (let i = 0; i < xs.length; i++) {
      if (!f(xs[i])) continue;
      let j = i; while (j + 1 < xs.length && f(xs[j + 1])) j++;
      const a = xs[i], b = xs[j];
      out.push([i === 0 ? -INF : Number.isInteger(a) ? a : a - 0.5, j === xs.length - 1 ? INF : Number.isInteger(b) ? b : b + 0.5, i !== 0 && Number.isInteger(a), j !== xs.length - 1 && Number.isInteger(b)]);
      i = j;
    }
    return out;
  }
  const setChoices = (r, correct, list, form) => {
    const c = { v: ivt(correct, 'x'), text: ivt(correct, form) };
    return [c, ...BP.pickDistractors(r, c, list.map(([s, tag]) => ({ v: ivt(s, 'x'), text: ivt(s, form), tag })), 4)];
  };
  const formAsk = (form) => (form === 'iv' ? 'Give the solution set in interval notation.' : 'Which values of x satisfy it?');

  // =====================================================================
  // 1. Exponential equations
  // =====================================================================
  BP.mistake('exl_sign', 'got the sign wrong (e.g. ignored that a base below 1 or a shift reverses the sign)', 'ошиблись в знаке (например, не учли, что основание меньше 1 или сдвиг меняет знак)');
  BP.mistake('exl_inv', 'inverted the ratio (divided the exponents the wrong way round)', 'перевернули дробь (разделили показатели в обратном порядке)');
  BP.mistake('exl_diff', 'subtracted the exponents instead of dividing', 'вычли показатели вместо деления');
  BP.mistake('exl_mul', 'multiplied the exponents instead of dividing', 'перемножили показатели вместо деления');
  BP.mistake('exl_swap', 'swapped the exponents of the two bases when converting to a common base', 'перепутали показатели двух оснований при приведении к общему основанию');
  BP.mistake('exl_nodist', 'multiplied the exponent of the base but not the shift (x + p became αx + p)', 'умножили на показатель только x, но не сдвиг (x + p превратилось в αx + p)');
  BP.mistake('exl_signq', 'made a sign error in the shift of the second exponent', 'ошиблись в знаке сдвига во втором показателе');
  BP.mistake('exl_sumexp', 'added the exponents instead of dividing', 'сложили показатели вместо деления');
  BP.mistake('exl_invneg', 'inverted the ratio and also changed the sign', 'перевернули дробь и ещё и поменяли знак');
  BP.mistake('exl_nodist2', 'multiplied only the left exponent by its power (forgot the shift there)', 'умножили на показатель только x в левой части (сдвиг не умножили)');
  BP.mistake('exl_nodist3', 'multiplied only the right exponent by its power (forgot the shift there)', 'умножили на показатель только x в правой части (сдвиг не умножили)');
  BP.mistake('exl_sumx', 'gave the sum of the solutions instead of the larger one', 'дали сумму решений вместо большего');
  BP.mistake('exl_maxx', 'gave only the larger solution instead of the sum', 'дали только большее решение вместо суммы');
  BP.mistake('exl_signp', 'made a sign slip with the shift of the first exponent', 'ошиблись в знаке сдвига в первом показателе');
  BP.mistake('exl_dbl', 'doubled the answer (confused base 4 or 9 with exponent 2x)', 'удвоили ответ (спутали основание 4 или 9 с показателем 2x)');
  BP.mistake('exl_half', 'halved the answer (confused base 4 or 9 with exponent 2x)', 'поделили ответ пополам (спутали основание 4 или 9 с показателем 2x)');
  BP.mistake('exl_tsum', 'gave the sum of the values of t = base^x instead of the sum of the x', 'дали сумму значений t = основание^x вместо суммы x');
  BP.mistake('exl_tprod', 'gave the product of the values of t instead of the sum of the x', 'дали произведение значений t вместо суммы x');
  BP.mistake('exl_prodx', 'multiplied the two values of x instead of adding them', 'перемножили два значения x вместо сложения');
  BP.mistake('exl_tval', 'gave the value of t = base^x instead of x', 'дали значение t = основание^x вместо x');
  BP.mistake('exl_negroot', 'accepted the negative root of t (a power of a positive base is never negative)', 'приняли отрицательный корень для t (степень положительного числа не бывает отрицательной)');
  BP.mistake('exl_other', 'gave the smaller solution instead of the larger', 'дали меньшее решение вместо большего');

  BP.register({
    id: 'exl.exp_eq',
    topic: 'explog',
    type: T('Exponential equations (same base, substitution)', 'Показательные уравнения (общее основание, замена)'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const kind = diff === 1 ? 'one' : diff === 2 ? r.pick(['one', 'two', 'quad']) : r.pick(['two', 'quad', 'quad']);
      if (kind === 'one') {
        const b0 = r.pick([2, 3, 5]), al = b0 === 5 ? r.pick([1, 2]) : r.pick([1, 2, 3]), s = diff === 1 ? 1 : r.pick([1, -1]), t = r.intNot(-4, 5, [0]);
        if (Math.pow(b0, Math.abs(t)) > 130) return null;
        const A = Math.pow(b0, al), x = t / (s * al);
        const base = s === 1 ? String(A) : '(1/' + A + ')', eq = base + fmt.sup('x') + ' = ' + vtxt(b0, t);
        const stem = r.pick(['Solve ' + eq + '. What is x?', 'What is the solution of the equation ' + eq + '?', 'For which value of x does ' + eq + ' hold?']);
        const bs = s === 1 ? b0 + fmt.sup(al + 'x') : b0 + fmt.sup(MINUS + al + 'x');
        return {
          params: { kind, b0, al, s, t },
          stem: T(stem),
          choices: nch(r, x, [{ v: -x, tag: 'exl_sign' }, { v: al / t, tag: 'exl_inv' }, { v: t - al, tag: 'exl_diff' }, { v: al * t, tag: 'exl_mul' }, { v: t + al, tag: 'exl_sumexp' }, { v: -al / t, tag: 'exl_invneg' }]),
          hint: T('Write both sides as powers of the same base, then compare the exponents.', 'Запишите обе части как степени одного основания и сравните показатели.'),
          sol: sl(
            'Common base ' + b0 + ': ' + bs + ' = ' + b0 + fmt.sup(fmt.neg(t)) + ' ⇒ ' + (s === 1 ? '' : MINUS) + (al === 1 ? '' : al) + 'x = ' + fmt.neg(t) + ' ⇒ x = ' + ftxt(x) + '.',
            'Общее основание ' + b0 + ': ' + bs + ' = ' + b0 + fmt.sup(fmt.neg(t)) + ' ⇒ ' + (s === 1 ? '' : MINUS) + (al === 1 ? '' : al) + 'x = ' + fmt.neg(t) + ' ⇒ x = ' + ftxt(x) + '.',
            [
              ['Write the base as a power of ' + b0 + ': ' + (s === 1 ? A + ' = ' + b0 + fmt.sup(al) : '1/' + A + ' = ' + b0 + fmt.sup(MINUS + al)) + '.', 'Записываем основание как степень ' + b0 + ': ' + (s === 1 ? A + ' = ' + b0 + fmt.sup(al) : '1/' + A + ' = ' + b0 + fmt.sup(MINUS + al)) + '.'],
              ['The right side is ' + vtxt(b0, t) + ' = ' + b0 + fmt.sup(fmt.neg(t)) + '.', 'Правая часть ' + vtxt(b0, t) + ' = ' + b0 + fmt.sup(fmt.neg(t)) + '.'],
              ['Equal powers of the same base have equal exponents: ' + (s === 1 ? '' : MINUS) + (al === 1 ? '' : al) + 'x = ' + fmt.neg(t) + ', so x = ' + ftxt(x) + '.', 'Равные степени одного основания имеют равные показатели: ' + (s === 1 ? '' : MINUS) + (al === 1 ? '' : al) + 'x = ' + fmt.neg(t) + ', то есть x = ' + ftxt(x) + '.'],
            ],
            [['Check: ' + base + ' raised to ' + ftxt(x) + ' gives ' + vtxt(b0, t) + '. A base below 1 (a fraction) turns the exponent around: (1/2)ˣ = 2⁻ˣ.', 'Проверка: ' + base + ' в степени ' + ftxt(x) + ' даёт ' + vtxt(b0, t) + '. Основание меньше 1 (дробь) меняет знак показателя: (1/2)ˣ = 2⁻ˣ.']]
          ),
        };
      }
      if (kind === 'two') {
        const b0 = r.pick([2, 3]), al = r.int(1, 3), be = r.intNot(1, 3, [al]), p = r.int(-3, 3), q = r.int(-3, 3);
        const num = be * q - al * p, den = al - be;
        if (num % den !== 0 || Math.abs(num / den) > 10) return null;
        const x = num / den, ex = (c) => (c === 0 ? 'x' : 'x' + (c < 0 ? MINUS : '+') + Math.abs(c));
        const A = Math.pow(b0, al), B = Math.pow(b0, be), eq = A + fmt.sup(ex(p)) + ' = ' + B + fmt.sup(ex(q));
        return {
          params: { kind, b0, al, be, p, q },
          stem: T(r.pick(['Solve ' + eq + '. What is x?', 'What is the solution of ' + eq + '?'])),
          choices: nch(r, x, [{ v: (al * q - be * p) / (be - al), tag: 'exl_swap' }, { v: (q - p) / (al - be), tag: 'exl_nodist' }, { v: (-be * q - al * p) / (al - be), tag: 'exl_signq' }, { v: -x, tag: 'exl_sign' }, { v: (q - al * p) / (al - be), tag: 'exl_nodist2' }, { v: (be * q - p) / (al - be), tag: 'exl_nodist3' }, { v: (be * q + al * p) / (al - be), tag: 'exl_signp' }]),
          hint: T('Express both bases as powers of ' + b0 + ' and multiply each whole exponent (brackets!).', 'Выразите оба основания как степени ' + b0 + ' и умножьте на показатель весь показатель целиком (скобки!).'),
          sol: sl(
            b0 + fmt.sup(al + '(' + ex(p) + ')') + ' = ' + b0 + fmt.sup(be + '(' + ex(q) + ')') + ' ⇒ ' + al + '(' + ex(p) + ') = ' + be + '(' + ex(q) + ') ⇒ x = ' + fmt.neg(x) + '.',
            b0 + fmt.sup(al + '(' + ex(p) + ')') + ' = ' + b0 + fmt.sup(be + '(' + ex(q) + ')') + ' ⇒ ' + al + '(' + ex(p) + ') = ' + be + '(' + ex(q) + ') ⇒ x = ' + fmt.neg(x) + '.',
            [
              [A + ' = ' + b0 + fmt.sup(al) + ' and ' + B + ' = ' + b0 + fmt.sup(be) + '.', A + ' = ' + b0 + fmt.sup(al) + ' и ' + B + ' = ' + b0 + fmt.sup(be) + '.'],
              ['Equate the exponents: ' + al + '(' + ex(p) + ') = ' + be + '(' + ex(q) + '), i.e. ' + fmt.poly([al, al * p]) + ' = ' + fmt.poly([be, be * q]) + '.', 'Приравниваем показатели: ' + al + '(' + ex(p) + ') = ' + be + '(' + ex(q) + '), то есть ' + fmt.poly([al, al * p]) + ' = ' + fmt.poly([be, be * q]) + '.'],
              ['Collect x: ' + fmt.poly([al - be, 0]) + ' = ' + fmt.neg(be * q - al * p) + ', so x = ' + fmt.neg(x) + '.', 'Собираем x: ' + fmt.poly([al - be, 0]) + ' = ' + fmt.neg(be * q - al * p) + ', то есть x = ' + fmt.neg(x) + '.'],
            ],
            [['The exponent of ' + b0 + ' is ' + al + ' times the WHOLE exponent of ' + A + ', including the shift: ' + A + fmt.sup(ex(p)) + ' = ' + b0 + fmt.sup(al + '(' + ex(p) + ')') + '.', 'Показатель ' + b0 + ' равен ' + al + ', умноженному на ВЕСЬ показатель ' + A + ', включая сдвиг: ' + A + fmt.sup(ex(p)) + ' = ' + b0 + fmt.sup(al + '(' + ex(p) + ')') + '.']]
          ),
        };
      }
      // quad: B2^x − S·B^x + P = 0 with t = B^x
      const beta = r.pick([2, 3]), pos = diff === 2 ? true : r.chance(0.5);
      const u = r.int(0, 3), t1 = Math.pow(beta, u);
      let t2, w = null;
      if (pos) { w = r.intNot(0, 3, [u]); t2 = Math.pow(beta, w); } else t2 = -r.int(1, 3);
      const Ssum = t1 + t2, P = t1 * t2;
      if (Ssum === 0) return null;
      const bx = (c) => (c === 1 ? '' : c + '·') + beta + fmt.sup('x');
      const eq = beta * beta + fmt.sup('x') + sgnT(-Ssum) + bx(Math.abs(Ssum)) + sgnT(P) + Math.abs(P) + ' = 0';
      const ask = pos ? r.pick(['sum', 'larger']) : 'sol';
      const ans = pos ? (ask === 'sum' ? u + w : Math.max(u, w)) : u;
      const stem = { sum: 'What is the sum of all real solutions of ' + eq + '?', larger: 'What is the larger solution of ' + eq + '?', sol: r.pick(['What is the sum of all real solutions of ' + eq + '?', 'Find the real solution(s) of ' + eq + '. What is x?']) }[ask];
      const cand = pos ? (ask === 'sum' ? [{ v: Ssum, tag: 'exl_tsum' }, { v: P, tag: 'exl_tprod' }, { v: u * w, tag: 'exl_prodx' }, { v: Math.max(u, w), tag: 'exl_maxx' }, { v: Math.max(t1, t2), tag: 'exl_tval' }] : [{ v: Math.max(t1, t2), tag: 'exl_tval' }, { v: Math.min(u, w), tag: 'exl_other' }, { v: Ssum, tag: 'exl_tsum' }, { v: u + w, tag: 'exl_sumx' }, { v: P, tag: 'exl_tprod' }])
        : [{ v: t1, tag: 'exl_tval' }, { v: u + t2, tag: 'exl_negroot' }, { v: Ssum, tag: 'exl_tsum' }, { v: P, tag: 'exl_tprod' }];
      cand.push({ v: 2 * ans, tag: 'exl_dbl' }, { v: ans / 2, tag: 'exl_half' });
      const tq = 't² ' + sgnT(-Ssum).trim() + ' ' + (Math.abs(Ssum) === 1 ? '' : Math.abs(Ssum)) + 't ' + sgnT(P).trim() + ' ' + Math.abs(P) + ' = 0';
      return {
        params: { kind, beta, Ssum, P, ask },
        stem: T(stem),
        choices: nch(r, ans, cand),
        hint: T('Put t = ' + beta + 'ˣ. Then ' + beta * beta + 'ˣ = t². Solve for t, and remember t must be positive.', 'Положите t = ' + beta + 'ˣ. Тогда ' + beta * beta + 'ˣ = t². Найдите t и помните, что t должно быть положительным.'),
        sol: sl(
          'With t = ' + beta + 'ˣ: ' + tq + ' ⇒ t = ' + fmt.neg(t1) + ' or t = ' + fmt.neg(t2) + (pos ? '; ' + beta + 'ˣ = ' + t1 + ' ⇒ x = ' + u + ', ' + beta + 'ˣ = ' + t2 + ' ⇒ x = ' + w : '; t = ' + fmt.neg(t2) + ' < 0 is impossible, so only x = ' + u) + '. Answer: ' + fmt.neg(ans) + '.',
          'При t = ' + beta + 'ˣ: ' + tq + ' ⇒ t = ' + fmt.neg(t1) + ' или t = ' + fmt.neg(t2) + (pos ? '; ' + beta + 'ˣ = ' + t1 + ' ⇒ x = ' + u + ', ' + beta + 'ˣ = ' + t2 + ' ⇒ x = ' + w : '; t = ' + fmt.neg(t2) + ' < 0 невозможно, остаётся только x = ' + u) + '. Ответ: ' + fmt.neg(ans) + '.',
          [
            [beta * beta + 'ˣ = (' + beta + 'ˣ)², so with t = ' + beta + 'ˣ the equation becomes ' + tq + '.', beta * beta + 'ˣ = (' + beta + 'ˣ)², поэтому при t = ' + beta + 'ˣ уравнение принимает вид ' + tq + '.'],
            ['Two numbers with sum ' + fmt.neg(Ssum) + ' and product ' + fmt.neg(P) + ': t = ' + fmt.neg(t1) + ' and t = ' + fmt.neg(t2) + '.', 'Два числа с суммой ' + fmt.neg(Ssum) + ' и произведением ' + fmt.neg(P) + ': t = ' + fmt.neg(t1) + ' и t = ' + fmt.neg(t2) + '.'],
            [pos ? 'Both are positive: ' + beta + 'ˣ = ' + t1 + ' gives x = ' + u + ' and ' + beta + 'ˣ = ' + t2 + ' gives x = ' + w + '.' : beta + 'ˣ is always positive, so t = ' + fmt.neg(t2) + ' is rejected; ' + beta + 'ˣ = ' + t1 + ' gives x = ' + u + '.', pos ? 'Оба положительны: ' + beta + 'ˣ = ' + t1 + ' даёт x = ' + u + ', ' + beta + 'ˣ = ' + t2 + ' даёт x = ' + w + '.' : beta + 'ˣ всегда положительно, поэтому t = ' + fmt.neg(t2) + ' отбрасываем; ' + beta + 'ˣ = ' + t1 + ' даёт x = ' + u + '.'],
          ],
          [['The final step is easy to forget: t is not x. After finding t you must solve ' + beta + 'ˣ = t for every acceptable t.', 'Последний шаг легко забыть: t это не x. Найдя t, нужно решить ' + beta + 'ˣ = t для каждого подходящего t.']]
        ),
      };
    },
    check(p) {
      if (p.kind === 'one') {
        const { b0, al, s, t } = p, A = Math.pow(b0, s * al), V = Math.pow(b0, t);
        let x = NaN; for (let i = -72; i <= 72; i++) if (Math.abs(Math.pow(A, i / 6) - V) < 1e-9 * Math.max(1, V)) x = i / 6;
        return { answer: x, mistakes: { exl_sign: -x, exl_inv: al / t, exl_diff: t - al, exl_mul: al * t, exl_sumexp: t + al, exl_invneg: -al / t } };
      }
      if (p.kind === 'two') {
        const { b0, al, be, p: pp, q } = p, A = Math.pow(b0, al), B = Math.pow(b0, be);
        let x = NaN; for (let i = -30; i <= 30; i++) if (Math.abs(Math.pow(A, i + pp) - Math.pow(B, i + q)) <= 1e-12 * Math.pow(B, i + q)) x = i;
        return { answer: x, mistakes: { exl_swap: (al * q - be * pp) / (be - al), exl_nodist: (q - pp) / (al - be), exl_signq: (-be * q - al * pp) / (al - be), exl_sign: -x, exl_nodist2: (q - al * pp) / (al - be), exl_nodist3: (be * q - pp) / (al - be), exl_signp: (be * q + al * pp) / (al - be) } };
      }
      const { beta, Ssum, P, ask } = p;
      const xs = []; for (let x = -12; x <= 12; x++) if (Math.abs(Math.pow(beta * beta, x) - Ssum * Math.pow(beta, x) + P) < 1e-9) xs.push(x);
      const D = Math.sqrt(Ssum * Ssum - 4 * P), ta = (Ssum + D) / 2, tb = (Ssum - D) / 2;
      const answer = ask === 'sum' ? xs[0] + xs[1] : ask === 'larger' ? Math.max(...xs) : xs[0];
      return { answer, mistakes: { exl_tsum: Ssum, exl_tprod: P, exl_prodx: xs.length > 1 ? xs[0] * xs[1] : NaN, exl_tval: ask === 'sol' ? (ta > 0 ? ta : tb) : Math.max(ta, tb), exl_maxx: Math.max(...xs), exl_sumx: xs[0] + xs[1], exl_dbl: 2 * answer, exl_half: answer / 2, exl_other: Math.min(...xs), exl_negroot: Math.min(...xs) + Math.min(ta, tb) } };
    },
  });

  // =====================================================================
  // 2. Logarithm evaluation and properties
  // =====================================================================
  BP.mistake('exl_neg', 'got the sign of the logarithm wrong', 'ошиблись в знаке логарифма');
  BP.mistake('exl_div', 'divided the argument by the base instead of asking "which power?"', 'разделили аргумент на основание вместо вопроса «в какую степень?»');
  BP.mistake('exl_arg', 'gave the argument itself', 'дали сам аргумент');
  BP.mistake('exl_nolog', 'gave the argument of the combined logarithm instead of its value', 'дали аргумент объединённого логарифма вместо его значения');
  BP.mistake('exl_arith', 'added or subtracted the arguments instead of using the log rules', 'сложили или вычли аргументы вместо правил логарифмов');
  BP.mistake('exl_off1', 'was off by one in the exponent', 'ошиблись на единицу в показателе степени');
  BP.mistake('exl_bn', 'multiplied the base by the exponent', 'умножили основание на показатель');
  BP.mistake('exl_nk', 'multiplied the exponents instead of dividing', 'перемножили показатели вместо деления');
  BP.mistake('exl_nbase', 'ignored the power in the base (kept only the exponent of the argument)', 'не учли степень в основании (оставили только показатель аргумента)');
  BP.mistake('exl_prod', 'multiplied the base by the logarithm instead of raising the base to it', 'умножили основание на логарифм вместо возведения основания в степень');
  BP.mistake('exl_root', 'took a root instead of a power', 'извлекли корень вместо возведения в степень');
  BP.mistake('exl_rhs', 'gave the number on the right-hand side as the answer', 'дали число из правой части как ответ');
  BP.mistake('exl_base', 'gave the base as the answer', 'дали основание как ответ');
  BP.mistake('exl_recip', 'gave the reciprocal of the answer', 'дали число, обратное ответу');
  BP.mistake('exl_cpow', 'raised the right-hand side to the power of the base', 'возвели правую часть в степень, равную основанию');

  BP.register({
    id: 'exl.log_eval',
    topic: 'explog',
    type: T('Logarithm evaluation and properties', 'Вычисление логарифмов и их свойства'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const kind = diff === 1 ? r.pick(['pow', 'find']) : diff === 2 ? r.pick(['comb', 'chg', 'find', 'pow']) : r.pick(['comb', 'chg', 'find', 'pow']);
      if (kind === 'pow') {
        const b0 = r.pick([2, 3, 5, 10]), s = diff === 3 ? r.pick([1, -1]) : 1, t = diff === 1 ? r.int(2, 5) : r.intNot(-4, 5, [0, 1]);
        if (Math.pow(b0, Math.abs(t)) > 1000) return null;
        const A = Math.pow(b0, t), ans = t / s, base = s === 1 ? lg(b0) : 'log_{1/' + b0 + '}';
        const argT = t >= 0 ? String(A) : '1/' + Math.pow(b0, -t);
        const expr = base + ' ' + argT;
        return {
          params: { kind, b0, s, t },
          stem: T(r.pick(['Evaluate ' + expr + '.', 'What is the value of ' + expr + '?', 'If ' + base + ' ' + argT + ' = y, what is y?'])),
          choices: nch(r, ans, [{ v: -ans, tag: 'exl_neg' }, { v: s / t, tag: 'exl_inv' }, { v: Math.pow(b0, t - s), tag: 'exl_div' }, { v: A, tag: 'exl_arg' }, { v: ans + 1, tag: 'exl_off1' }, { v: ans * b0, tag: 'exl_bn' }]),
          hint: T('Ask: to which power must the base be raised to get the argument?', 'Спросите себя: в какую степень нужно возвести основание, чтобы получить аргумент?'),
          sol: sl(
            argT + ' = ' + (s === 1 ? b0 : '(1/' + b0 + ')') + fmt.sup(fmt.neg(ans)) + ' ⇒ ' + expr + ' = ' + ftxt(ans) + '.',
            argT + ' = ' + (s === 1 ? b0 : '(1/' + b0 + ')') + fmt.sup(fmt.neg(ans)) + ' ⇒ ' + expr + ' = ' + ftxt(ans) + '.',
            [['Write the argument as a power of ' + b0 + ': ' + argT + ' = ' + b0 + fmt.sup(fmt.neg(t)) + '.', 'Записываем аргумент как степень ' + b0 + ': ' + argT + ' = ' + b0 + fmt.sup(fmt.neg(t)) + '.'], s === 1 ? ['So the logarithm is the exponent: ' + fmt.neg(t) + '.', 'Значит, логарифм равен показателю: ' + fmt.neg(t) + '.'] : ['The base is 1/' + b0 + ' = ' + b0 + fmt.sup('−1') + ', so the exponent must be divided by −1: ' + fmt.neg(t) + ' ÷ (−1) = ' + ftxt(ans) + '.', 'Основание 1/' + b0 + ' = ' + b0 + fmt.sup('−1') + ', поэтому показатель нужно разделить на −1: ' + fmt.neg(t) + ' ÷ (−1) = ' + ftxt(ans) + '.'], ['Answer: ' + ftxt(ans) + '.', 'Ответ: ' + ftxt(ans) + '.']],
            [['A logarithm is an exponent: log_b a = y means bʸ = a. A fraction argument gives a negative logarithm when the base is above 1.', 'Логарифм это показатель степени: log_b a = y означает bʸ = a. Дробный аргумент даёт отрицательный логарифм при основании больше 1.']]
          ),
        };
      }
      if (kind === 'comb') {
        const diffType = r.chance(0.5);
        let n, txt, nolog, arith, b, m1, m2;
        if (diffType) {
          b = r.pick([2, 3, 5, 6, 10]); const g = r.pick([3, 5, 7, 11].filter((x) => x % b !== 0 && b % x !== 0));
          n = r.int(2, 4); const Mv = g * Math.pow(b, n);
          if (Mv > 1500) return null;
          m1 = Mv; m2 = g; txt = lg(b) + ' ' + Mv + ' ' + MINUS + ' ' + lg(b) + ' ' + g; nolog = Math.pow(b, n); arith = Mv - g;
        } else {
          b = r.pick([6, 10, 12]); n = 2; const divs = []; for (let d = 2; d < b * b; d++) if ((b * b) % d === 0 && d !== b) divs.push(d);
          const g = r.pick(divs), N = b * b / g; if (g > N) return null;
          m1 = g; m2 = N; txt = lg(b) + ' ' + g + ' + ' + lg(b) + ' ' + N; nolog = b * b; arith = g + N;
        }
        return {
          params: { kind, diffType, b, n, m1, m2 },
          stem: T(r.pick(['Evaluate ' + txt + '.', 'What is the value of ' + txt + '?'])),
          choices: nch(r, n, [{ v: nolog, tag: 'exl_nolog' }, { v: arith, tag: 'exl_arith' }, { v: n + 1, tag: 'exl_off1' }, { v: b * n, tag: 'exl_bn' }]),
          hint: T(diffType ? 'log a − log c = log(a/c) for the same base.' : 'log a + log c = log(a·c) for the same base.', diffType ? 'log a − log c = log(a/c) при одном основании.' : 'log a + log c = log(a·c) при одном основании.'),
          sol: sl(
            txt + ' = ' + lg(b) + ' (' + (m1 + (diffType ? '/' : '·') + m2) + ') = ' + lg(b) + ' ' + nolog + ' = ' + n + '.',
            txt + ' = ' + lg(b) + ' (' + (m1 + (diffType ? '/' : '·') + m2) + ') = ' + lg(b) + ' ' + nolog + ' = ' + n + '.',
            [[diffType ? 'Same base, so the difference of logs is the log of the quotient.' : 'Same base, so the sum of logs is the log of the product.', diffType ? 'Основание одно, поэтому разность логарифмов это логарифм частного.' : 'Основание одно, поэтому сумма логарифмов это логарифм произведения.'], ['The argument becomes ' + nolog + ' = ' + b + fmt.sup(n) + '.', 'Аргумент становится ' + nolog + ' = ' + b + fmt.sup(n) + '.'], ['So the value is ' + n + '.', 'Значит, значение равно ' + n + '.']],
            [['Do not try to evaluate the single logs: they are not whole numbers. The rules turn the expression into one log of a clean power.', 'Не пытайтесь считать отдельные логарифмы: они не целые. Правила превращают выражение в один логарифм от удобной степени.']]
          ),
        };
      }
      if (kind === 'chg') {
        const b0 = r.pick([2, 3, 5]), k = r.pick([2, 3]), n = r.intNot(1, 6, [k]);
        if (b0 === 5 && (k > 2 || n > 3)) return null;
        const B = Math.pow(b0, k), A = Math.pow(b0, n), ans = n / k;
        return {
          params: { kind, b0, k, n },
          stem: T(r.pick(['Evaluate ' + lg(B) + ' ' + A + '.', 'What is the value of ' + lg(B) + ' ' + A + '?'])),
          choices: nch(r, ans, [{ v: k / n, tag: 'exl_inv' }, { v: n * k, tag: 'exl_nk' }, { v: n - k, tag: 'exl_diff' }, { v: n, tag: 'exl_nbase' }]),
          hint: T('Write base and argument as powers of ' + b0 + '. If bᵏ is the base, log of bⁿ is n/k.', 'Запишите основание и аргумент как степени ' + b0 + '. Если основание bᵏ, то логарифм bⁿ равен n/k.'),
          sol: sl(
            lg(B) + ' ' + A + ' = ' + n + '/' + k + ' = ' + ftxt(ans) + ' (' + A + ' = ' + b0 + fmt.sup(n) + ', ' + B + ' = ' + b0 + fmt.sup(k) + ').',
            lg(B) + ' ' + A + ' = ' + n + '/' + k + ' = ' + ftxt(ans) + ' (' + A + ' = ' + b0 + fmt.sup(n) + ', ' + B + ' = ' + b0 + fmt.sup(k) + ').',
            [['Base ' + B + ' = ' + b0 + fmt.sup(k) + ' and argument ' + A + ' = ' + b0 + fmt.sup(n) + '.', 'Основание ' + B + ' = ' + b0 + fmt.sup(k) + ', аргумент ' + A + ' = ' + b0 + fmt.sup(n) + '.'], ['We need y with (' + b0 + fmt.sup(k) + ')ʸ = ' + b0 + fmt.sup(n) + ', i.e. ' + k + 'y = ' + n + '.', 'Нужно y, при котором (' + b0 + fmt.sup(k) + ')ʸ = ' + b0 + fmt.sup(n) + ', то есть ' + k + 'y = ' + n + '.'], ['y = ' + n + '/' + k + ' = ' + ftxt(ans) + '.', 'y = ' + n + '/' + k + ' = ' + ftxt(ans) + '.']],
            [['Change of base in one line: log_{bᵏ}(bⁿ) = n/k. The answer need not be an integer.', 'Замена основания одной строкой: log_{bᵏ}(bⁿ) = n/k. Ответ не обязан быть целым.']]
          ),
        };
      }
      // find: log_B x = c
      let B, c, ans;
      for (let i = 0; i < 60; i++) {
        B = r.pick([4, 8, 9, 16, 25, 27]); c = diff === 1 ? r.pick([2, 3, -1]) : r.pick([1 / 2, 3 / 2, 1 / 3, 2 / 3, -1, -2, 2, 3, -1 / 2]);
        ans = Math.pow(B, c);
        if (ftxt(ans) !== null && ans >= 0.01 && ans <= 2000) break;
        ans = NaN;
      }
      if (!Number.isFinite(ans)) return null;
      const cT = ftxt(c);
      return {
        params: { kind, B, c },
        stem: T(r.pick(['If ' + lg(B) + ' x = ' + cT + ', what is x?', 'Find x such that ' + lg(B) + ' x = ' + cT + '.', 'Solve ' + lg(B) + ' x = ' + cT + '.'])),
        choices: nch(r, ans, [{ v: B * c, tag: 'exl_prod' }, { v: Math.pow(B, 1 / c), tag: 'exl_root' }, { v: Math.pow(c, B), tag: 'exl_cpow' }, { v: Math.pow(B, -c), tag: 'exl_neg' }, { v: c, tag: 'exl_rhs' }, { v: B, tag: 'exl_base' }, { v: 1 / ans, tag: 'exl_recip' }]),
        hint: T('By definition log_B x = c means Bᶜ = x.', 'По определению log_B x = c означает Bᶜ = x.'),
        sol: sl(
          'x = ' + B + fmt.sup(cT) + ' = ' + ftxt(ans) + '.',
          'x = ' + B + fmt.sup(cT) + ' = ' + ftxt(ans) + '.',
          [['Definition: log_B x = c ⇔ x = Bᶜ, so x = ' + B + '^(' + cT + ').', 'Определение: log_B x = c ⇔ x = Bᶜ, значит x = ' + B + '^(' + cT + ').'], ['A power ' + (c < 0 ? 'with a negative exponent is the reciprocal; ' : '') + (Number.isInteger(c) ? '' : 'p/q means the q-th root raised to p; ') + 'so x = ' + ftxt(ans) + '.', 'Степень ' + (c < 0 ? 'с отрицательным показателем это обратное число; ' : '') + (Number.isInteger(c) ? '' : 'p/q означает корень q-й степени, возведённый в p; ') + 'значит x = ' + ftxt(ans) + '.']],
          [['Easy sanity check: the logarithm of x is positive when x > 1 and negative when 0 < x < 1 (base above 1).', 'Быстрая проверка: логарифм x положителен при x > 1 и отрицателен при 0 < x < 1 (основание больше 1).']]
        ),
      };
    },
    check(p) {
      if (p.kind === 'pow') {
        const { b0, s, t } = p, A = Math.pow(b0, t), Bs = Math.pow(b0, s);
        const ans = Math.log(A) / Math.log(Bs), r6 = Math.round(ans * 1e9) / 1e9;
        return { answer: r6, mistakes: { exl_neg: -r6, exl_inv: s / t, exl_div: A / Bs, exl_arg: A, exl_off1: r6 + 1, exl_bn: r6 * b0 } };
      }
      if (p.kind === 'comb') {
        const { b, n, diffType } = p, m = [p.m1, p.m2];
        const val = diffType ? Math.log(m[0] / m[1]) / Math.log(b) : Math.log(m[0] * m[1]) / Math.log(b);
        return { answer: Math.round(val * 1e9) / 1e9, mistakes: { exl_nolog: Math.pow(b, n), exl_arith: diffType ? m[0] - m[1] : m[0] + m[1], exl_off1: n + 1, exl_bn: b * n } };
      }
      if (p.kind === 'chg') {
        const { b0, k, n } = p, val = Math.log(Math.pow(b0, n)) / Math.log(Math.pow(b0, k));
        return { answer: Math.round(val * 1e9) / 1e9, mistakes: { exl_inv: k / n, exl_nk: n * k, exl_diff: n - k, exl_nbase: n } };
      }
      const { B, c } = p;
      return { answer: Math.exp(c * Math.log(B)), mistakes: { exl_prod: B * c, exl_root: Math.pow(B, 1 / c), exl_cpow: Math.pow(c, B), exl_neg: Math.pow(B, -c), exl_rhs: c, exl_base: B, exl_recip: 1 / Math.exp(c * Math.log(B)) } };
    },
  });

  // =====================================================================
  // 3. Logarithmic equations with domain check
  // =====================================================================
  BP.mistake('exl_ext', 'kept the extraneous root (outside the domain of the logarithms)', 'оставили посторонний корень (вне области определения логарифмов)');
  BP.mistake('exl_both', 'added both roots of the quadratic, including the one outside the domain', 'сложили оба корня квадратного уравнения, включая лишний');
  BP.mistake('exl_n', 'equated the product to n instead of to bⁿ', 'приравняли произведение к n вместо bⁿ');
  BP.mistake('exl_addarg', 'added the arguments instead of multiplying them', 'сложили аргументы вместо перемножения');
  BP.mistake('exl_lost', 'lost the negative root of x² = b²ⁿ (it is allowed when the argument is x²)', 'потеряли отрицательный корень x² = b²ⁿ (при аргументе x² он допустим)');
  BP.mistake('exl_extra', 'counted the root −bⁿ, which is outside the domain of log x', 'посчитали корень −bⁿ, который не входит в область определения log x');
  BP.mistake('exl_nosq', 'gave the solution itself instead of the sum of the squares', 'дали само решение вместо суммы квадратов');
  BP.mistake('exl_abs', 'gave the sum of the absolute values of the solutions instead of the sum of their squares', 'дали сумму модулей решений вместо суммы их квадратов');

  BP.register({
    id: 'exl.log_eq',
    topic: 'explog',
    type: T('Logarithmic equations (domain check)', 'Логарифмические уравнения (проверка ОДЗ)'),
    diffs: [2, 3],
    make(r, diff) {
      if (r.chance(diff === 3 ? 0.35 : 0.2)) {
        const b = r.pick([2, 3, 5, 10]), n = b === 2 ? r.int(1, 3) : b === 3 ? r.int(1, 2) : 1, two = r.chance(0.5), bn = Math.pow(b, n);
        const eq = two ? lg(b) + ' (x²) = ' + 2 * n : '2 ' + lg(b) + ' x = ' + 2 * n;
        const ans = two ? 2 * bn * bn : bn * bn;
        return {
          params: { kind: 'sq', b, n, two },
          stem: T(r.pick(['What is the sum of the squares of all real solutions of ' + eq + '?', 'Find the sum of the squares of the real solutions of ' + eq + '.'])),
          choices: nch(r, ans, [{ v: two ? bn * bn : 2 * bn * bn, tag: two ? 'exl_lost' : 'exl_extra' }, { v: bn, tag: 'exl_nosq' }, { v: 2 * bn, tag: 'exl_abs' }, { v: 2 * n, tag: 'exl_rhs' }]),
          hint: T(two ? 'The argument is x², which is positive for every x ≠ 0, of either sign.' : 'The argument is x itself, so x must be positive.', two ? 'Аргумент x² положителен при любом x ≠ 0, в том числе отрицательном.' : 'Аргумент это сам x, поэтому x обязан быть положительным.'),
          sol: sl(
            two ? 'x² = ' + b + fmt.sup(2 * n) + ' = ' + bn * bn + ' ⇒ x = ±' + bn + ' (both allowed); sum of squares = ' + ans + '.' : 'log x = ' + n + ' ⇒ x = ' + bn + ' (only x > 0); square = ' + ans + '.',
            two ? 'x² = ' + b + fmt.sup(2 * n) + ' = ' + bn * bn + ' ⇒ x = ±' + bn + ' (оба допустимы); сумма квадратов = ' + ans + '.' : 'log x = ' + n + ' ⇒ x = ' + bn + ' (только x > 0); квадрат = ' + ans + '.',
            two
              ? [['Domain: x² > 0, i.e. x ≠ 0.', 'ОДЗ: x² > 0, то есть x ≠ 0.'], ['x² = ' + b + fmt.sup(2 * n) + ' gives x = ' + bn + ' and x = ' + MINUS + bn + ', both with x ≠ 0.', 'x² = ' + b + fmt.sup(2 * n) + ' даёт x = ' + bn + ' и x = ' + MINUS + bn + ', оба при x ≠ 0.'], ['Sum of squares: ' + bn * bn + ' + ' + bn * bn + ' = ' + ans + '.', 'Сумма квадратов: ' + bn * bn + ' + ' + bn * bn + ' = ' + ans + '.']]
              : [['Domain: x > 0.', 'ОДЗ: x > 0.'], ['Divide by 2: log x = ' + n + ', so x = ' + b + fmt.sup(n) + ' = ' + bn + '.', 'Делим на 2: log x = ' + n + ', значит x = ' + b + fmt.sup(n) + ' = ' + bn + '.'], ['The root ' + MINUS + bn + ' is outside the domain. Square of the solution: ' + ans + '.', 'Корень ' + MINUS + bn + ' не входит в ОДЗ. Квадрат решения: ' + ans + '.']],
            [['log(x²) and 2·log x are different functions: the first is defined for negative x as well, the second is not. The rule log(xᵏ) = k·log x needs x > 0.', 'log(x²) и 2·log x это разные функции: первая определена и при отрицательных x, вторая нет. Правило log(xᵏ) = k·log x требует x > 0.']]
          ),
        };
      }
      let f = null;
      for (let i = 0; i < 300 && !f; i++) {
        const b = r.pick([2, 3]), n = r.int(1, b === 2 ? 4 : 2), p = r.int(-3, 5), q = r.int(-3, 5);
        if (p === q) continue;
        const bn = Math.pow(b, n), D = (p - q) * (p - q) + 4 * bn, sq = Math.round(Math.sqrt(D));
        if (sq * sq !== D || (sq + p + q) % 2 !== 0) continue;
        const x1 = (-(p + q) + sq) / 2, x2 = (-(p + q) - sq) / 2, dom = Math.max(-p, -q);
        if ((x1 > dom) === (x2 > dom)) continue;
        f = { b, n, p, q, bn, u: x1 > dom ? x1 : x2, w: x1 > dom ? x2 : x1, dom };
      }
      if (!f) return null;
      const { b, n, p, q, bn, u, w, dom } = f;
      const arg = (c) => (c === 0 ? 'x' : '(' + fmt.lin(1, c) + ')');
      const eq = lg(b) + ' ' + arg(p) + ' + ' + lg(b) + ' ' + arg(q) + ' = ' + n;
      const ask = r.pick(['sol', 'sum']);
      const stem = ask === 'sum' ? r.pick(['What is the sum of all real solutions of ' + eq + '?', 'Find the sum of the real solutions of ' + eq + '.']) : r.pick(['What is the solution of ' + eq + '?', 'The equation ' + eq + ' has exactly one real solution. What is it?']);
      const Dn = (p - q) * (p - q) + 4 * n, sqn = Math.sqrt(Dn);
      const quad = fmt.poly([1, p + q, p * q - bn]) + ' = 0';
      return {
        params: { kind: 'ext', b, n, p, q },
        stem: T(stem),
        choices: nch(r, u, [{ v: w, tag: 'exl_ext' }, { v: u + w, tag: 'exl_both' }, { v: (-(p + q) + sqn) / 2, tag: 'exl_n' }, { v: (bn - p - q) / 2, tag: 'exl_addarg' }, { v: -u, tag: 'exl_sign' }]),
        hint: T('Write down the domain first: every argument must be positive. Then combine the logs and check the roots.', 'Сначала запишите ОДЗ: каждый аргумент должен быть положительным. Затем объедините логарифмы и проверьте корни.'),
        sol: sl(
          'Domain x > ' + fmt.neg(dom) + '. ' + lg(b) + ' [' + arg(p) + arg(q) + '] = ' + n + ' ⇒ ' + quad + ' ⇒ x = ' + fmt.neg(u) + ' or ' + fmt.neg(w) + '; only ' + fmt.neg(u) + ' > ' + fmt.neg(dom) + '.',
          'ОДЗ x > ' + fmt.neg(dom) + '. ' + lg(b) + ' [' + arg(p) + arg(q) + '] = ' + n + ' ⇒ ' + quad + ' ⇒ x = ' + fmt.neg(u) + ' или ' + fmt.neg(w) + '; подходит только ' + fmt.neg(u) + ' > ' + fmt.neg(dom) + '.',
          [
            ['Domain: x ' + (p === 0 ? '' : fmt.neg(p) + ' ') + (p === 0 ? '> 0' : '') + (p === 0 ? '' : '') + '', 'ОДЗ: ' + ''].map((x) => x),
            ['Both arguments positive: x > ' + fmt.neg(-p) + ' and x > ' + fmt.neg(-q) + ', so x > ' + fmt.neg(dom) + '.', 'Оба аргумента положительны: x > ' + fmt.neg(-p) + ' и x > ' + fmt.neg(-q) + ', значит x > ' + fmt.neg(dom) + '.'],
            ['Sum of logs = log of product: ' + arg(p) + arg(q) + ' = ' + b + fmt.sup(n) + ' = ' + bn + ', i.e. ' + quad + '.', 'Сумма логарифмов = логарифм произведения: ' + arg(p) + arg(q) + ' = ' + b + fmt.sup(n) + ' = ' + bn + ', то есть ' + quad + '.'],
            ['Roots ' + fmt.neg(u) + ' and ' + fmt.neg(w) + ' (sum ' + fmt.neg(u + w) + ', product ' + fmt.neg(u * w) + '). ' + fmt.neg(w) + ' is not above ' + fmt.neg(dom) + ': rejected. Solution: ' + fmt.neg(u) + '.', 'Корни ' + fmt.neg(u) + ' и ' + fmt.neg(w) + ' (сумма ' + fmt.neg(u + w) + ', произведение ' + fmt.neg(u * w) + '). ' + fmt.neg(w) + ' не больше ' + fmt.neg(dom) + ': отбрасываем. Решение: ' + fmt.neg(u) + '.'],
          ].slice(1),
          [['Combining logs enlarges the set of allowed x (the product can be positive when both factors are negative), so extraneous roots appear. Always test the roots in the ORIGINAL equation.', 'Объединение логарифмов расширяет множество допустимых x (произведение положительно и когда оба множителя отрицательны), поэтому появляются посторонние корни. Всегда проверяйте корни в ИСХОДНОМ уравнении.']]
        ),
      };
    },
    check(p) {
      if (p.kind === 'sq') {
        const { b, n, two } = p, bn = Math.pow(b, n);
        const sols = []; for (let x = -bn - 2; x <= bn + 2; x++) { const ok = two ? x !== 0 && Math.abs(Math.log(x * x) / Math.log(b) - 2 * n) < 1e-9 : x > 0 && Math.abs((2 * Math.log(x)) / Math.log(b) - 2 * n) < 1e-9; if (ok) sols.push(x); }
        const ans = sols.reduce((a, x) => a + x * x, 0);
        return { answer: ans, mistakes: { exl_lost: bn * bn, exl_extra: 2 * bn * bn, exl_nosq: bn, exl_abs: 2 * bn, exl_rhs: 2 * n } };
      }
      const { b, n, p: pp, q } = p;
      let u = NaN; for (let x = -30; x <= 80; x++) if (x + pp > 0 && x + q > 0 && Math.abs((Math.log(x + pp) + Math.log(x + q)) / Math.log(b) - n) < 1e-9) u = x;
      const bn = Math.pow(b, n), sq = Math.sqrt((pp - q) * (pp - q) + 4 * bn), x1 = (-(pp + q) + sq) / 2, x2 = (-(pp + q) - sq) / 2, w = x1 === u ? x2 : x1;
      return { answer: u, mistakes: { exl_ext: w, exl_both: x1 + x2, exl_n: (-(pp + q) + Math.sqrt((pp - q) * (pp - q) + 4 * n)) / 2, exl_addarg: (bn - pp - q) / 2, exl_sign: -u } };
    },
  });

  // =====================================================================
  // 4. Exponential and logarithmic inequalities (base below 1, domain)
  // =====================================================================
  BP.mistake('exl_dir', 'got the direction of the inequality wrong (a base below 1 reverses it, a base above 1 keeps it)', 'ошиблись в направлении неравенства (основание меньше 1 его меняет, больше 1 сохраняет)');
  BP.mistake('exl_dirneg', 'got the direction wrong and also the sign of the boundary', 'ошиблись и в направлении неравенства, и в знаке границы');
  BP.mistake('exl_gamma', 'made a sign slip with the constant in the exponent', 'ошиблись в знаке константы в показателе');
  BP.mistake('exl_strict', 'confused strict and non-strict inequality at the boundary', 'перепутали строгое и нестрогое неравенство на границе');
  BP.mistake('exl_noscale', 'forgot to divide by the coefficient of x in the exponent', 'забыли поделить на коэффициент при x в показателе');
  BP.mistake('exl_negt', 'took the exponent of the right-hand side with the wrong sign', 'взяли показатель правой части с неверным знаком');
  BP.mistake('exl_dom', 'forgot the domain condition (argument of the logarithm > 0)', 'забыли условие области определения (аргумент логарифма > 0)');
  BP.mistake('exl_swappow', 'computed n^b instead of b^n when removing the logarithm', 'при снятии логарифма вычислили n^b вместо b^n');
  BP.mistake('exl_noexp', 'compared the argument with the number on the right without raising the base to it', 'сравнили аргумент с числом справа, не возводя основание в степень');

  const ray = (op, k) => (op === '<' ? [[-INF, k, false, false]] : op === '≤' ? [[-INF, k, false, true]] : op === '>' ? [[k, INF, false, false]] : [[k, INF, true, false]]);
  const okSet = (s) => s.every(([lo, hi]) => [lo, hi].every((v) => !Number.isFinite(v) || ftxt(v) !== null));
  const cmpE = (a, op, b) => { const eq = Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b)); return op === '<' ? !eq && a < b : op === '≤' ? eq || a < b : op === '>' ? !eq && a > b : eq || a > b; };

  BP.register({
    id: 'exl.ineq',
    topic: 'explog',
    type: T('Exponential and logarithmic inequalities', 'Показательные и логарифмические неравенства'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const form = r.pick(['x', 'iv']), op = r.pick(['<', '≤', '>', '≥']);
      const kind = diff === 1 ? 'exp' : diff === 2 ? r.pick(['exp', 'log']) : r.pick(['exp', 'log', 'log']);
      if (kind === 'exp') {
        const b0 = r.pick([2, 3, 5]), al = diff === 3 ? r.pick([2, 3]) : 1, gam = diff === 3 ? r.intNot(-3, 3, [0]) : 0, s = diff === 1 ? 1 : r.pick(diff === 2 ? [-1, -1, 1] : [1, -1]);
        const k = r.intNot(-5, 5, [0]), tp = al * k + gam, t = s * tp;
        if (Math.abs(t) > 4 || Math.pow(b0, Math.abs(t)) > 130) return null;
        const eop = s === 1 ? op : FLIP[op], correct = ray(eop, k);
        const ex = (al === 1 ? '' : al) + 'x' + (gam === 0 ? '' : gam < 0 ? MINUS + Math.abs(gam) : '+' + gam);
        const ineq = (s === 1 ? String(b0) : '(1/' + b0 + ')') + fmt.sup(ex) + ' ' + op + ' ' + vtxt(b0, t);
        const cands = [[ray(FLIP[eop], k), 'exl_dir'], [ray(TOG[eop], k), 'exl_strict'], [ray(FLIP[eop], -k), 'exl_dirneg'], [ray(eop, (tp + gam) / al), 'exl_gamma'], [ray(eop, tp - gam), 'exl_noscale'], [ray(eop, (-tp - gam) / al), 'exl_negt']].filter(([x]) => okSet(x));
        return {
          params: { kind, b0, s, al, gam, t, op, form },
          stem: T(r.pick(['Solve ' + ineq + '. ' + formAsk(form), 'Which values of x satisfy ' + ineq + '?' + (form === 'iv' ? ' Use interval notation.' : ''), 'The solution set of ' + ineq + ' is' + (form === 'iv' ? ' (interval notation):' : ':')])),
          choices: setChoices(r, correct, cands, form),
          hint: T('Write both sides as powers of the same base. Compare exponents; if the base is between 0 and 1, the inequality reverses.', 'Запишите обе части как степени одного основания и сравните показатели; если основание между 0 и 1, знак неравенства меняется.'),
          sol: sl(
            (s === 1 ? '' : '(1/' + b0 + ')' + ' = ' + b0 + fmt.sup('−1') + ': ') + ex + (s === 1 ? '' : ' × (−1)') + ' ' + op + ' ' + fmt.neg(t) + ' ⇒ ' + ivt(correct, 'x') + '.',
            (s === 1 ? '' : '(1/' + b0 + ')' + ' = ' + b0 + fmt.sup('−1') + ': ') + ex + (s === 1 ? '' : ' × (−1)') + ' ' + op + ' ' + fmt.neg(t) + ' ⇒ ' + ivt(correct, 'x') + '.',
            [
              ['Right side: ' + vtxt(b0, t) + ' = ' + b0 + fmt.sup(fmt.neg(t)) + (s === 1 ? '.' : '; base: 1/' + b0 + ' = ' + b0 + fmt.sup('−1') + '.'), 'Правая часть: ' + vtxt(b0, t) + ' = ' + b0 + fmt.sup(fmt.neg(t)) + (s === 1 ? '.' : '; основание: 1/' + b0 + ' = ' + b0 + fmt.sup('−1') + '.')],
              ['Exponents: ' + (s === 1 ? '' : MINUS + '(') + ex + (s === 1 ? '' : ')') + ' ' + op + ' ' + fmt.neg(t) + '; ' + (s === 1 ? 'base ' + b0 + ' > 1, direction kept.' : 'multiplying by −1 reverses the sign.'), 'Показатели: ' + (s === 1 ? '' : MINUS + '(') + ex + (s === 1 ? '' : ')') + ' ' + op + ' ' + fmt.neg(t) + '; ' + (s === 1 ? 'основание ' + b0 + ' > 1, знак сохраняется.' : 'умножение на −1 меняет знак.')],
              ['Solve for x: x ' + eop + ' ' + fmt.neg(k) + (al > 1 || gam !== 0 ? ' (move ' + fmt.neg(gam) + ', divide by ' + al + ')' : '') + '. Answer ' + ivt(correct, form) + '.', 'Решаем относительно x: x ' + eop + ' ' + fmt.neg(k) + (al > 1 || gam !== 0 ? ' (переносим ' + fmt.neg(gam) + ', делим на ' + al + ')' : '') + '. Ответ ' + ivt(correct, form) + '.'],
            ],
            [['The function bˣ is increasing for b > 1 and decreasing for 0 < b < 1. Increasing means the inequality between powers has the same direction as between exponents; decreasing reverses it.', 'Функция bˣ возрастает при b > 1 и убывает при 0 < b < 1. Возрастание сохраняет направление неравенства между показателями, убывание его меняет.']]
          ),
        };
      }
      const b0 = r.pick([2, 3, 5]), s = diff === 2 ? 1 : r.pick([1, -1]), e = r.int(1, b0 === 2 ? 5 : b0 === 3 ? 3 : 2), p = r.int(0, 3), n = s * e;
      const bound = Math.pow(b0, e), oeff = s === 1 ? op : FLIP[op];
      const pr = (o, bd, dom) => (x) => (!dom || x > p) && x - p > 0 === true ? cmp(x - p, o, bd) : (!dom ? cmp(x - p, o, bd) : false);
      const bound2 = Math.pow(e, b0), bound3 = e;
      const crit = [p, p + bound, p + bound2, p + bound3];
      const correct = setOf(pr(oeff, bound, true), crit);
      const cands = [[setOf(pr(oeff, bound, false), crit), 'exl_dom'], [setOf(pr(FLIP[oeff], bound, true), crit), 'exl_dir'], [setOf(pr(TOG[oeff], bound, true), crit), 'exl_strict'], [setOf(pr(oeff, bound2, true), crit), 'exl_swappow'], [setOf(pr(oeff, bound3, true), crit), 'exl_noexp']];
      const arg = p === 0 ? 'x' : '(x ' + MINUS + ' ' + p + ')';
      const ineq = lgb(b0, s) + ' ' + arg + ' ' + op + ' ' + fmt.neg(n);
      return {
        params: { kind, b0, s, e, p, op, form },
        stem: T(r.pick(['Solve ' + ineq + '. ' + formAsk(form), 'Which values of x satisfy ' + ineq + '?' + (form === 'iv' ? ' Use interval notation.' : ''), 'The solution set of ' + ineq + ' is' + (form === 'iv' ? ' (interval notation):' : ':')])),
        choices: setChoices(r, correct, cands, form),
        hint: T('First the domain (argument > 0), then remove the log by raising the base; for a base below 1 the inequality reverses.', 'Сначала ОДЗ (аргумент > 0), затем снимите логарифм возведением основания в степень; при основании меньше 1 знак меняется.'),
        sol: sl(
          'Domain: x > ' + p + '. ' + arg + ' ' + oeff + ' ' + bound + (p ? ' ⇒ x ' + oeff + ' ' + (p + bound) : '') + '. Together: ' + ivt(correct, 'x') + '.',
          'ОДЗ: x > ' + p + '. ' + arg + ' ' + oeff + ' ' + bound + (p ? ' ⇒ x ' + oeff + ' ' + (p + bound) : '') + '. Вместе: ' + ivt(correct, 'x') + '.',
          [
            ['Domain: the argument must be positive: x > ' + p + '.', 'ОДЗ: аргумент должен быть положительным: x > ' + p + '.'],
            [s === 1 ? 'Base ' + b0 + ' > 1: raising it to both sides keeps the direction: ' + arg + ' ' + op + ' ' + b0 + fmt.sup(fmt.neg(n)) + ' = ' + bound + '.' : 'Base 1/' + b0 + ' < 1: raising it to both sides reverses the direction: ' + arg + ' ' + oeff + ' (1/' + b0 + ')' + fmt.sup(fmt.neg(n)) + ' = ' + bound + '.', s === 1 ? 'Основание ' + b0 + ' > 1: возведение в степень сохраняет направление: ' + arg + ' ' + op + ' ' + b0 + fmt.sup(fmt.neg(n)) + ' = ' + bound + '.' : 'Основание 1/' + b0 + ' < 1: возведение в степень меняет направление: ' + arg + ' ' + oeff + ' (1/' + b0 + ')' + fmt.sup(fmt.neg(n)) + ' = ' + bound + '.'],
            ['Intersect with the domain: ' + ivt(correct, form) + '.', 'Пересекаем с ОДЗ: ' + ivt(correct, form) + '.'],
          ],
          [['Forgetting the domain is the classic trap: x < ' + (p + bound) + ' alone would include numbers for which the logarithm does not exist.', 'Классическая ловушка: забыть ОДЗ. Одно только x < ' + (p + bound) + ' включило бы числа, для которых логарифм не существует.']]
        ),
      };
    },
    check(p) {
      const t = (fn) => ivt(scanSet(fn), 'x');
      if (p.kind === 'exp') {
        const { b0, s, al, gam, t: tt, op } = p, B = Math.pow(b0, s), V = Math.pow(b0, tt);
        const set = scanSet((x) => cmpE(Math.pow(B, al * x + gam), op, V));
        const k = set[0][0] === -INF ? set[0][1] : set[0][0];
        const eop = set[0][0] === -INF ? (set[0][3] ? '≤' : '<') : (set[0][2] ? '≥' : '>');
        const tp = s * tt;
        return { answer: ivt(set, 'x'), mistakes: { exl_dir: t0(ray(FLIP[eop], k)), exl_strict: t0(ray(TOG[eop], k)), exl_dirneg: t0(ray(FLIP[eop], -k)), exl_gamma: t0(ray(eop, (tp + gam) / al)), exl_noscale: t0(ray(eop, tp - gam)), exl_negt: t0(ray(eop, (-tp - gam) / al)) } };
      }
      const { b0, s, e, p: pp, op } = p, B = Math.pow(b0, s), n = s * e;
      const set = scanSet((x) => x - pp > 0 && cmpE(Math.log(x - pp) / Math.log(B), op, n));
      const bounded = set[0][1] !== INF, bound = (bounded ? set[0][1] : set[0][0]) - pp;
      const o = bounded ? (set[0][3] ? '≤' : '<') : (set[0][2] ? '≥' : '>');
      const f = (oo, bd, dom) => (x) => (!dom || x > pp) && cmp(x - pp, oo, bd);
      return { answer: ivt(set, 'x'), mistakes: { exl_dom: t(f(o, bound, false)), exl_dir: t(f(FLIP[o], bound, true)), exl_strict: t(f(TOG[o], bound, true)), exl_swappow: t(f(o, Math.pow(e, b0), true)), exl_noexp: t(f(o, e, true)) } };
    },
  });
  function t0(set) { return ivt(set, 'x'); }

  // =====================================================================
  // 5. Growth and decay word problems
  // =====================================================================
  BP.mistake('exl_lin', 'treated the change as linear (added the same increment every period)', 'сочли изменение линейным (прибавляли одну и ту же величину за период)');
  BP.mistake('exl_mulN', 'multiplied the starting value by the factor and by the number of periods', 'умножили начальное значение на коэффициент и на число периодов');
  BP.mistake('exl_expt', 'used the time itself as the exponent instead of the number of periods', 'взяли в показателе само время, а не число периодов');
  BP.mistake('exl_pct', 'used the percentage itself as the factor (200% as ×2, 75% as ×0.75)', 'взяли сам процент как множитель (200% как ×2, 75% как ×0,75)');
  BP.mistake('exl_one', 'applied the change only once', 'применили изменение только один раз');
  BP.mistake('exl_nper', 'gave the number of periods instead of the time', 'дали число периодов вместо времени');
  BP.mistake('exl_ratio', 'multiplied the period by the ratio of the amounts', 'умножили период на отношение величин');
  BP.mistake('exl_dirflip', 'applied the factor the wrong way round (divided instead of multiplied, or vice versa)', 'применили коэффициент в обратную сторону (разделили вместо умножения или наоборот)');
  BP.mistake('exl_noffm', 'counted one period too few', 'посчитали на один период меньше');
  BP.mistake('exl_noff', 'counted one period too many', 'посчитали на один период больше');

  const UP = [
    { intro: (N) => 'A bacterial culture contains ' + fmt.int(N) + ' bacteria.', subj: 'The number of bacteria', afterQ: (t, u) => 'How many bacteria are there after ' + t + ' ' + u + '?', timeQ: (N2, u) => 'After how many ' + u + ' will the culture contain ' + fmt.int(N2) + ' bacteria?', money: false, units: [['hours', [2, 3, 4, 6]], ['minutes', [10, 15, 20, 30]]] },
    { intro: (N) => 'An investment is worth €' + fmt.int(N) + ' today.', subj: 'Its value', afterQ: (t, u) => 'What is its value after ' + t + ' ' + u + ' (in euros)?', timeQ: (N2, u) => 'After how many ' + u + ' will it be worth €' + fmt.int(N2) + '?', money: true, units: [['years', [2, 3, 5]]] },
    { intro: (N) => 'A social-media page has ' + fmt.int(N) + ' followers.', subj: 'The number of followers', afterQ: (t, u) => 'How many followers will it have after ' + t + ' ' + u + '?', timeQ: (N2, u) => 'After how many ' + u + ' will it have ' + fmt.int(N2) + ' followers?', money: false, units: [['days', [2, 3, 5]], ['weeks', [2, 3]]] },
  ];
  const DOWN = [
    { intro: (N) => 'A patient takes a dose of ' + fmt.int(N) + ' mg of a drug.', subj: 'The amount of the drug in the blood', afterQ: (t, u) => 'How many mg remain after ' + t + ' ' + u + '?', timeQ: (N2, u) => 'After how many ' + u + ' will ' + fmt.int(N2) + ' mg remain?', money: false, units: [['hours', [2, 3, 4, 6]]] },
    { intro: (N) => 'A new car costs €' + fmt.int(N) + '.', subj: 'Its value', afterQ: (t, u) => 'What is its value after ' + t + ' ' + u + ' (in euros)?', timeQ: (N2, u) => 'After how many ' + u + ' will its value be €' + fmt.int(N2) + '?', money: true, units: [['years', [1, 2, 3]]] },
    { intro: (N) => 'A pond contains ' + fmt.int(N) + ' kg of a pollutant.', subj: 'The mass of the pollutant', afterQ: (t, u) => 'How many kg remain after ' + t + ' ' + u + '?', timeQ: (N2, u) => 'After how many ' + u + ' will ' + fmt.int(N2) + ' kg remain?', money: false, units: [['days', [2, 3, 5]], ['weeks', [1, 2]]] },
  ];
  const FACT = [
    { num: 2, den: 1, up: true, p: 100, word: 'doubles' }, { num: 3, den: 1, up: true, p: 200, word: 'triples' }, { num: 4, den: 1, up: true, p: 300, word: 'quadruples' },
    { num: 1, den: 2, up: false, p: 50, word: 'halves' }, { num: 1, den: 4, up: false, p: 75, word: null }, { num: 1, den: 10, up: false, p: 90, word: null },
  ];

  BP.register({
    id: 'exl.growth',
    topic: 'explog',
    type: T('Growth and decay (powers and logarithms in context)', 'Рост и убывание (степени и логарифмы в задачах)'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const g = r.pick(diff === 1 ? [FACT[0], FACT[3]] : diff === 2 ? [FACT[0], FACT[1], FACT[3], FACT[4]] : FACT);
      const n = g.num === 4 || g.den === 10 ? r.int(2, 3) : diff === 1 ? r.int(2, 4) : r.int(2, 4);
      const ask = diff === 1 ? 'after' : r.pick(['after', 'time']);
      const ent = r.pick(g.up ? UP : DOWN), [unit, Ts] = r.pick(ent.units), T0 = r.pick(Ts);
      const usePct = g.word === null || (diff > 1 && r.chance(0.6));
      const N0 = (g.up ? r.pick([2, 3, 4, 5, 10, 20, 25, 40, 50, 100, 200]) : Math.pow(g.den, n) * r.int(1, 5)) * (ent.money ? 1000 : 1);
      const gn = Math.pow(g.num, n), gd = Math.pow(g.den, n), fin = (N0 * gn) / gd, t = n * T0;
      if (fin > 2000000 || !Number.isInteger(fin)) return null;
      const show = (v) => (ent.money ? '€' + fmt.int(v) : fmt.int(v));
      const rate = usePct ? (g.up ? 'increases by ' + g.p + '%' : 'decreases by ' + g.p + '%') : g.word;
      const gTxt = g.den === 1 ? '×' + g.num : '×' + g.num + '/' + g.den;
      const para = ent.intro(N0) + ' ' + ent.subj + ' ' + rate + ' every ' + (T0 === 1 ? unit.replace(/s$/, '') : T0 + ' ' + unit) + '.';
      const gw = g.p / 100;
      let ans, cand, q;
      if (ask === 'after') {
        ans = fin;
        q = ent.afterQ(t, unit);
        const lin = N0 * (1 + (g.num / g.den - 1) * n);
        cand = [{ v: lin, tag: 'exl_lin' }, { v: N0 * (g.num / g.den) * n, tag: 'exl_mulN' }, { v: usePct ? N0 * Math.pow(gw, n) : NaN, tag: 'exl_pct' }, { v: (N0 * g.num) / g.den, tag: 'exl_one' }, { v: N0 * Math.pow(g.num / g.den, n + 1), tag: 'exl_noff' }, { v: N0 * Math.pow(g.den / g.num, n), tag: 'exl_dirflip' }, { v: Math.pow(g.num / g.den, t) * N0 < 1e6 ? N0 * Math.pow(g.num / g.den, t) : NaN, tag: 'exl_expt' }];
        cand.forEach((c) => { if (!Number.isInteger(c.v)) c.v = NaN; });
      } else {
        ans = t;
        q = ent.timeQ(fin, unit);
        const ratio = g.up ? fin / N0 : N0 / fin;
        let m = NaN; if (usePct && gw !== 1) { let v = N0; for (let i = 1; i <= 12; i++) { v *= gw; if (g.up ? v >= fin : v <= fin) { m = i; break; } } }
        cand = [{ v: n, tag: 'exl_nper' }, { v: ratio * T0, tag: 'exl_ratio' }, { v: ((fin / N0 - 1) / (g.num / g.den - 1)) * T0, tag: 'exl_lin' }, { v: (n + 1) * T0, tag: 'exl_noff' }, { v: (n - 1) * T0, tag: 'exl_noffm' }, { v: m * T0, tag: 'exl_pct' }];
        cand.forEach((c) => { if (!Number.isInteger(c.v)) c.v = NaN; });
      }
      const nq = ask === 'after' ? show(fin) : t + ' ' + unit;
      const choices = (() => { const c = { v: ans, text: ask === 'after' ? show(ans) : String(ans) }; const ds = BP.pickDistractors(r, c, cand.filter((x) => Number.isFinite(x.v) && x.v > 0).map((x) => Object.assign(x, { text: ask === 'after' ? show(x.v) : String(x.v) })), 4, BP.nearFiller(ans, ask === 'after' ? show : String, { step: Math.max(1, T0), integer: true, min: 1 })); return [c, ...ds]; })();
      void nq;
      return {
        params: { N0, num: g.num, den: g.den, up: g.up, p: g.p, usePct, T0, n, ask },
        stem: T(para + ' ' + q),
        choices,
        hint: ask === 'after' ? T('Count the number of periods first, then multiply the start by the factor once per period.', 'Сначала найдите число периодов, затем умножайте начальное значение на коэффициент по разу за каждый период.') : T('How many times must the factor be applied to get from the start to the target? Then multiply by the length of one period.', 'Сколько раз нужно применить коэффициент, чтобы от начального значения дойти до цели? Затем умножьте на длину периода.'),
        sol: sl(
          ask === 'after' ? fmt.int(N0) + ' ' + gTxt + fmt.sup(n) + ' = ' + show(fin) + ' (' + n + ' periods).' : gTxt + fmt.sup('k') + ' = ' + fmt.int(fin) + '/' + fmt.int(N0) + ' ⇒ k = ' + n + ' periods ⇒ ' + ans + ' ' + unit + '.',
          ask === 'after' ? fmt.int(N0) + ' ' + gTxt + fmt.sup(n) + ' = ' + show(fin) + ' (периодов: ' + n + ').' : gTxt + fmt.sup('k') + ' = ' + fmt.int(fin) + '/' + fmt.int(N0) + ' ⇒ k = ' + n + ' периодов ⇒ ' + ans + ' ' + unit + '.',
          [
            ['Per period the quantity is multiplied by ' + (g.den === 1 ? g.num : g.num + '/' + g.den) + (usePct ? ' (a ' + (g.up ? 'rise' : 'fall') + ' of ' + g.p + '% means ×' + (g.den === 1 ? g.num : g.num + '/' + g.den) + ', not ×' + gw + ')' : '') + '.', 'За период величина умножается на ' + (g.den === 1 ? g.num : g.num + '/' + g.den) + (usePct ? ' (' + (g.up ? 'рост' : 'снижение') + ' на ' + g.p + '% означает ×' + (g.den === 1 ? g.num : g.num + '/' + g.den) + ', а не ×' + gw + ')' : '') + '.'],
            ask === 'after' ? ['Number of periods: ' + t + ' ÷ ' + T0 + ' = ' + n + '.', 'Число периодов: ' + t + ' ÷ ' + T0 + ' = ' + n + '.'] : ['Ratio target/start: ' + fmt.int(fin) + '/' + fmt.int(N0) + ' = ' + (g.den === 1 ? g.num : g.num + '/' + g.den) + fmt.sup(n) + ', so ' + n + ' periods.', 'Отношение цели к началу: ' + fmt.int(fin) + '/' + fmt.int(N0) + ' = ' + (g.den === 1 ? g.num : g.num + '/' + g.den) + fmt.sup(n) + ', то есть ' + n + ' периодов.'],
            ask === 'after' ? [fmt.int(N0) + ' × ' + (g.den === 1 ? g.num : g.num + '/' + g.den) + fmt.sup(n) + ' = ' + show(fin) + '.', fmt.int(N0) + ' × ' + (g.den === 1 ? g.num : g.num + '/' + g.den) + fmt.sup(n) + ' = ' + show(fin) + '.'] : [n + ' × ' + T0 + ' ' + unit + ' = ' + ans + ' ' + unit + '.', n + ' × ' + T0 + ' ' + unit + ' = ' + ans + ' ' + unit + '.'],
          ],
          [['Exponential change multiplies by the same factor every period; it is not the same as adding the same amount. Doubling three times gives ×8, not ×(1 + 3).', 'Показательное изменение умножает величину на один и тот же коэффициент каждый период; это не то же самое, что прибавлять одну и ту же величину. Три удвоения дают ×8, а не ×(1 + 3).'], ['In percentage wording, "increases by 200%" means the new value is 300% of the old one (×3); "decreases by 75%" leaves 25% (×1/4).', 'В формулировке с процентами «увеличивается на 200%» значит, что новое значение равно 300% старого (×3); «уменьшается на 75%» оставляет 25% (×1/4).']]
        ),
      };
    },
    check(p) {
      const { N0, num, den, up, p: pc, usePct, T0, n, ask } = p, gf = num / den, gw = pc / 100;
      let v = N0; for (let i = 0; i < n; i++) v *= gf;
      if (ask === 'after') {
        const t = n * T0;
        return { answer: v, mistakes: { exl_lin: N0 * (1 + (gf - 1) * n), exl_mulN: N0 * gf * n, exl_pct: usePct ? N0 * Math.pow(gw, n) : NaN, exl_one: N0 * gf, exl_noff: N0 * Math.pow(gf, n + 1), exl_dirflip: N0 * Math.pow(1 / gf, n), exl_expt: N0 * Math.pow(gf, t) } };
      }
      let w = N0, k = 0; while (up ? w < v - 1e-9 : w > v + 1e-9) { w *= gf; k++; if (k > 50) break; }
      let m = NaN; if (usePct && gw !== 1) { let x = N0; for (let i = 1; i <= 12; i++) { x *= gw; if (up ? x >= v : x <= v) { m = i; break; } } }
      return { answer: k * T0, mistakes: { exl_nper: k, exl_ratio: (up ? v / N0 : N0 / v) * T0, exl_lin: ((v / N0 - 1) / (gf - 1)) * T0, exl_noff: (n + 1) * T0, exl_noffm: (n - 1) * T0, exl_pct: m * T0 } };
    },
  });
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
