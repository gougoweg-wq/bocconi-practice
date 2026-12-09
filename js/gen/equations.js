/* Equations & inequalities templates (topic 'equations', prefix eq. / eq_).
   Interval answers are strings: 'x≥3', '−2<x≤3', 'x<−1 or x>3' (or '[−2, 3)' in interval notation, same canonical v). */
(function (BP) {
  'use strict';
  const { T, fmt, S } = BP;
  const M = BP.m, MINUS = fmt.MINUS, INF = Infinity;
  const sl = (se, sr, steps, det) => S(T(se, sr), steps.map((x) => T(x[0], x[1])), det.map((x) => T(x[0], x[1])));
  const nb = (x) => fmt.num(x, 2);

  // ---------- numbers as small fractions ----------
  const toF = (x) => { if (!Number.isFinite(x)) return null; for (let d = 1; d <= 24; d++) { const n = Math.round(x * d); if (Math.abs(x * d - n) < 1e-9) return BP.F(n, d); } return null; };
  const ftxt = (x) => { const f = toF(x); return f ? f.toString() : null; };
  const nch = (r, ans, list) => {
    const c = { v: ans, text: ftxt(ans) };
    const cands = list.filter((x) => Number.isFinite(x.v) && ftxt(x.v) !== null).map((x) => Object.assign({}, x, { text: ftxt(x.v) }));
    return [c, ...BP.pickDistractors(r, c, cands, 4, BP.nearFiller(ans, ftxt, { step: 1 }))];
  };

  // ---------- sets of reals as [lo, hi, loIncluded, hiIncluded] ----------
  const FLIP = { '<': '>', '≤': '≥', '>': '<', '≥': '≤' }, TOG = { '<': '≤', '≤': '<', '>': '≥', '≥': '>' };
  const cmp = (a, op, b) => (op === '<' ? a < b : op === '≤' ? a <= b : op === '>' ? a > b : a >= b);
  const ray = (op, k) => (op === '<' ? [[-INF, k, false, false]] : op === '≤' ? [[-INF, k, false, true]] : op === '>' ? [[k, INF, false, false]] : [[k, INF, true, false]]);
  function ivt(set, form) {
    if (!set.length) return form === 'iv' ? '∅' : 'no solution';
    if (set.length === 1 && set[0][0] === -INF && set[0][1] === INF) return form === 'iv' ? '(' + MINUS + '∞, ∞)' : 'all real x';
    return set.map(([lo, hi, li, hinc]) => {
      if (lo === hi) return form === 'iv' ? '{' + nb(lo) + '}' : 'x=' + nb(lo);
      if (form === 'iv') return (li ? '[' : '(') + (lo === -INF ? MINUS + '∞' : nb(lo)) + ', ' + (hi === INF ? '∞' : nb(hi)) + (hinc ? ']' : ')');
      if (lo === -INF) return 'x' + (hinc ? '≤' : '<') + nb(hi);
      if (hi === INF) return 'x' + (li ? '≥' : '>') + nb(lo);
      return nb(lo) + (li ? '≤' : '<') + 'x' + (hinc ? '≤' : '<') + nb(hi);
    }).join(form === 'iv' ? ' ∪ ' : ' or ');
  }
  // set where pred holds, from sign analysis at the critical points and between them (used by make)
  function setOf(pred, crit) {
    const c = [...new Set(crit)].sort((a, b) => a - b);
    const el = [];
    for (let i = 0; i <= c.length; i++) {
      el.push(pred(i === 0 ? c[0] - 1 : i === c.length ? c[i - 1] + 1 : (c[i - 1] + c[i]) / 2));
      if (i < c.length) el.push(pred(c[i]));
    }
    const out = [];
    for (let s = 0; s < el.length; s++) {
      if (!el[s]) continue;
      let e = s; while (e + 1 < el.length && el[e + 1]) e++;
      const lo = s % 2 === 0 ? (s === 0 ? -INF : c[s / 2 - 1]) : c[(s - 1) / 2];
      const hi = e % 2 === 0 ? (e === el.length - 1 ? INF : c[e / 2]) : c[(e - 1) / 2];
      out.push([lo, hi, s % 2 === 1, e % 2 === 1]);
      s = e;
    }
    return out;
  }
  // set where f holds, by brute-force scan of a half-integer grid (used by check; boundaries must be integers)
  function scanSet(f) {
    const xs = []; for (let i = -60; i <= 60; i++) xs.push(i / 2);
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
  const setCh = (set, form, tag) => ({ v: ivt(set, 'x'), text: ivt(set, form), tag });
  const setChoices = (r, correct, list, form) => {
    const c = setCh(correct, form);
    return [c, ...BP.pickDistractors(r, c, list.map(([s, tag]) => setCh(s, form, tag)), 4)];
  };
  const formAsk = (form) => (form === 'iv' ? 'Give the solution set in interval notation.' : 'Which values of x satisfy it?');
  const formAskRu = (form) => (form === 'iv' ? 'Запишите множество решений в виде промежутка.' : 'При каких x оно выполняется?');
  const two = (r, lo, hi) => { let a, b; do { a = r.intNot(lo, hi, [0]); b = r.intNot(lo, hi, [0]); } while (a === b); return [a, b]; };

  // =====================================================================
  // 1. Linear inequality with a sign flip
  // =====================================================================
  BP.mistake('eq_lin_noflip', 'did not reverse the inequality sign when dividing by a negative number', 'не поменяли знак неравенства при делении на отрицательное число');
  BP.mistake('eq_lin_sign', 'made a sign error when moving terms across the inequality sign', 'ошиблись в знаке при переносе слагаемых через знак неравенства');
  BP.mistake('eq_lin_both', 'made both errors: a sign slip when moving terms and no reversal of the sign', 'допустили обе ошибки: знак при переносе и не поменяли знак неравенства');
  BP.mistake('eq_lin_strict', 'confused strict and non-strict inequality at the end point', 'перепутали строгое и нестрогое неравенство в граничной точке');

  BP.register({
    id: 'eq.linear_ineq',
    topic: 'equations',
    type: T('Linear inequality (sign reversal)', 'Линейное неравенство (смена знака)'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const op = r.pick(['<', '≤', '>', '≥']), k = r.intNot(-7, 7, [0]), form = r.pick(['x', 'iv']);
      let a, b = r.intNot(-9, 9, [0]), c = 0, d, q = 1, left, right;
      if (diff === 1) { a = -r.int(2, 5); d = a * k + b; left = fmt.poly([a, b]); right = fmt.neg(d); }
      else if (diff === 2) { a = r.int(-3, 4); c = a + r.int(1, 4); d = (a - c) * k + b; left = fmt.poly([a, b]); right = fmt.poly([c, d]); }
      else { a = -r.int(2, 4); q = r.int(2, 5); d = r.int(-5, 5); b = q * d - a * k; if (b === 0) return null; left = '(' + fmt.neg(b) + fmt.term(a, 'x') + ')/' + q; right = fmt.neg(d); }
      const m = a - q * c, n = q * d - b; // m x op n, m < 0
      const eop = FLIP[op];
      const correct = ray(eop, k);
      const choices = setChoices(r, correct, [[ray(op, k), 'eq_lin_noflip'], [ray(eop, -k), 'eq_lin_sign'], [ray(op, -k), 'eq_lin_both'], [ray(TOG[eop], k), 'eq_lin_strict']], form);
      const ineq = left + ' ' + op + ' ' + right;
      const stem = r.pick([
        'Solve the inequality ' + ineq + '. ' + formAsk(form),
        'The inequality ' + ineq + ' holds for exactly the following values of x. ' + (form === 'iv' ? 'Choose the interval.' : 'Which?'),
        'Consider ' + ineq + '. ' + formAsk(form),
        'Find the solution set of ' + ineq + '.' + (form === 'iv' ? ' Use interval notation.' : ''),
      ]);
      const stemRu = stem + '';
      return {
        params: { a, b, c, d, q, op, form },
        stem: T(stem, stemRu),
        choices,
        hint: T('Collect the x-terms on one side. What happens to an inequality when you divide by a negative number?', 'Соберите слагаемые с x в одной части. Что происходит с неравенством при делении на отрицательное число?'),
        sol: sl(
          'Reduce to ' + fmt.poly([m, 0]) + ' ' + op + ' ' + fmt.neg(n) + ', divide by ' + fmt.neg(m) + ' (reverse the sign): ' + ivt(correct, 'x') + '.',
          'Приводим к ' + fmt.poly([m, 0]) + ' ' + op + ' ' + fmt.neg(n) + ', делим на ' + fmt.neg(m) + ' (знак меняется): ' + ivt(correct, 'x') + '.',
          [
            ['Clear the denominator if there is one and move the x-terms to the left, the numbers to the right: ' + fmt.poly([m, 0]) + ' ' + op + ' ' + fmt.neg(n) + '.', 'Если есть знаменатель, избавляемся от него, переносим x влево, числа вправо: ' + fmt.poly([m, 0]) + ' ' + op + ' ' + fmt.neg(n) + '.'],
            ['The coefficient ' + fmt.neg(m) + ' is negative, so dividing by it reverses the sign: ' + op + ' becomes ' + eop + '.', 'Коэффициент ' + fmt.neg(m) + ' отрицателен, поэтому при делении знак ' + op + ' меняется на ' + eop + '.'],
            ['x ' + eop + ' ' + fmt.neg(k) + ', i.e. ' + ivt(correct, form) + '.', 'x ' + eop + ' ' + fmt.neg(k) + ', то есть ' + ivt(correct, form) + '.'],
            ['Check with one number: take x = ' + fmt.neg(eop === '<' || eop === '≤' ? k - 1 : k + 1) + ' (inside the set) and substitute into the original inequality.', 'Проверка: возьмите x = ' + fmt.neg(eop === '<' || eop === '≤' ? k - 1 : k + 1) + ' (из найденного множества) и подставьте в исходное неравенство.'],
          ],
          [
            ['Multiplying or dividing both sides by a negative number mirrors the number line: larger becomes smaller. That is why the sign must be reversed. Example: 2 < 3 but −2 > −3.', 'Умножение или деление обеих частей на отрицательное число зеркально отражает числовую ось: большее становится меньшим. Поэтому знак меняется. Пример: 2 < 3, но −2 > −3.'],
            ['The strictness of the sign (< or ≤) is kept: only its direction changes. The end point ' + fmt.neg(k) + ' is included exactly when the original sign was non-strict.', 'Строгость знака (< или ≤) сохраняется, меняется только направление. Граничная точка ' + fmt.neg(k) + ' входит в ответ ровно тогда, когда исходный знак был нестрогим.'],
          ]
        ),
      };
    },
    check({ a, b, c, d, q, op, form }) {
      const set = scanSet((x) => cmp((a * x + b) / q, op, c * x + d));
      const s = set[0], k = s[0] === -INF ? s[1] : s[0];
      const eop = s[0] === -INF ? (s[3] ? '≤' : '<') : (s[2] ? '≥' : '>');
      const t = (st) => ivt(st, 'x');
      return { answer: t(set), mistakes: { eq_lin_noflip: t(ray(op, k)), eq_lin_sign: t(ray(eop, -k)), eq_lin_both: t(ray(op, -k)), eq_lin_strict: t(ray(TOG[eop], k)) } };
    },
  });

  // =====================================================================
  // 2. Quadratic: Vieta (sum, product, sum of squares, reciprocals, difference)
  // =====================================================================
  BP.mistake('eq_vi_sign', 'took the sign of the sum (or product) the wrong way round', 'перепутали знак суммы (или произведения) корней');
  BP.mistake('eq_vi_noa', 'forgot to divide by the leading coefficient a', 'забыли поделить на старший коэффициент a');
  BP.mistake('eq_vi_swap', 'swapped the sum and the product of the roots', 'перепутали сумму и произведение корней');
  BP.mistake('eq_vi_swapsign', 'swapped sum and product and also changed the sign', 'перепутали сумму с произведением и ещё и поменяли знак');
  BP.mistake('eq_vi_plus', 'used x₁² + x₂² = S² + 2P instead of S² − 2P', 'взяли x₁² + x₂² = S² + 2P вместо S² − 2P');
  BP.mistake('eq_vi_once', 'used x₁² + x₂² = S² − P (forgot the factor 2)', 'взяли x₁² + x₂² = S² − P (забыли множитель 2)');
  BP.mistake('eq_vi_sqsum', 'gave (x₁ + x₂)² instead of x₁² + x₂²', 'нашли (x₁ + x₂)² вместо x₁² + x₂²');
  BP.mistake('eq_vi_nosq', 'used S − 2P without squaring the sum', 'взяли S − 2P, не возведя сумму в квадрат');
  BP.mistake('eq_vi_inv', 'inverted the fraction: P/S instead of S/P', 'перевернули дробь: P/S вместо S/P');
  BP.mistake('eq_vi_recsum', 'gave the sum of the roots instead of the sum of their reciprocals', 'дали сумму корней вместо суммы обратных величин');
  BP.mistake('eq_vi_recrec', 'took the reciprocal of the sum of the roots', 'взяли число, обратное сумме корней');
  BP.mistake('eq_vi_disc', 'stopped at (x₁ − x₂)² and did not take the square root', 'остановились на (x₁ − x₂)² и не извлекли корень');
  BP.mistake('eq_vi_diffsum', 'gave the sum of the roots instead of their difference', 'дали сумму корней вместо их разности');
  BP.mistake('eq_vi_diffsumsq', 'gave the sum of the squares of the roots instead of their difference', 'дали сумму квадратов корней вместо разности');
  BP.mistake('eq_vi_diffprod', 'gave the product of the roots instead of their difference', 'дали произведение корней вместо разности');

  BP.register({
    id: 'eq.quad_vieta',
    topic: 'equations',
    type: T('Quadratic: sum and product of roots (Vieta)', 'Квадратное уравнение: сумма и произведение корней (Виета)'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const ask = diff === 1 ? r.pick(['sum', 'prod']) : diff === 2 ? r.pick(['sum', 'prod', 'sumsq', 'recip']) : r.pick(['sumsq', 'recip', 'diff']);
      const a = diff === 1 ? r.pick([1, 2, 3]) : diff === 2 ? r.pick([1, 1, 2, 3]) : r.pick([1, 2, 3, -2]);
      let r1, r2;
      do { [r1, r2] = two(r, -6, 6); } while (r1 + r2 === 0);
      const s = r1 + r2, p = r1 * r2, b = -a * s, c = a * p;
      const eq = fmt.poly([a, b, c]) + ' = 0';
      const qs = {
        sum: ['What is the sum of the two roots of ' + eq + '?', 'The equation ' + eq + ' has two real roots x₁ and x₂. Find x₁ + x₂.', 'Without solving it, find the sum of the solutions of ' + eq + '.'],
        prod: ['What is the product of the two roots of ' + eq + '?', 'The equation ' + eq + ' has two real roots x₁ and x₂. Find x₁ · x₂.', 'Without solving it, find the product of the solutions of ' + eq + '.'],
        sumsq: ['Let x₁ and x₂ be the roots of ' + eq + '. What is x₁² + x₂²?', 'What is the sum of the squares of the roots of ' + eq + '?'],
        recip: ['Let x₁ and x₂ be the roots of ' + eq + '. What is 1/x₁ + 1/x₂?', 'What is the sum of the reciprocals of the roots of ' + eq + '?'],
        diff: ['The roots of ' + eq + ' are x₁ and x₂ with x₁ > x₂. What is x₁ − x₂?', 'What is the distance between the two roots of ' + eq + '?'],
      }[ask];
      const ans = { sum: s, prod: p, sumsq: s * s - 2 * p, recip: s / p, diff: Math.abs(r1 - r2) }[ask];
      const cand = {
        sum: [[-s, 'eq_vi_sign'], [-b, 'eq_vi_noa'], [p, 'eq_vi_swap'], [-p, 'eq_vi_swapsign']],
        prod: [[-p, 'eq_vi_sign'], [c, 'eq_vi_noa'], [s, 'eq_vi_swap'], [-s, 'eq_vi_swapsign']],
        sumsq: [[s * s + 2 * p, 'eq_vi_plus'], [s * s - p, 'eq_vi_once'], [s * s, 'eq_vi_sqsum'], [s - 2 * p, 'eq_vi_nosq']],
        recip: [[p / s, 'eq_vi_inv'], [-s / p, 'eq_vi_sign'], [s, 'eq_vi_recsum'], [1 / s, 'eq_vi_recrec']],
        diff: [[s * s - 4 * p, 'eq_vi_disc'], [s, 'eq_vi_diffsum'], [s * s - 2 * p, 'eq_vi_diffsumsq'], [p, 'eq_vi_diffprod']],
      }[ask].map(([v, tag]) => ({ v, tag }));
      const sS = fmt.neg(s), sP = fmt.neg(p);
      const formula = { sum: 'S = −b/a', prod: 'P = c/a', sumsq: 'x₁² + x₂² = S² − 2P', recip: '1/x₁ + 1/x₂ = (x₁ + x₂)/(x₁x₂) = S/P', diff: '(x₁ − x₂)² = S² − 4P' }[ask];
      return {
        params: { a, b, c, ask },
        stem: T(r.pick(qs)),
        choices: nch(r, ans, cand),
        hint: T('For ax² + bx + c = 0: the sum of the roots is −b/a and the product is c/a. Express what is asked through them.', 'Для ax² + bx + c = 0: сумма корней равна −b/a, произведение c/a. Выразите искомое через них.'),
        sol: sl(
          'S = ' + sS + ', P = ' + sP + ' ⇒ ' + { sum: 'sum', prod: 'product', sumsq: 'S² − 2P', recip: 'S/P', diff: '√(S² − 4P)' }[ask] + ' = ' + ftxt(ans) + '.',
          'S = ' + sS + ', P = ' + sP + ' ⇒ ' + { sum: 'сумма', prod: 'произведение', sumsq: 'S² − 2P', recip: 'S/P', diff: '√(S² − 4P)' }[ask] + ' = ' + ftxt(ans) + '.',
          [
            ['Vieta: S = x₁ + x₂ = −b/a = ' + fmt.neg(-b) + '/' + a + ' = ' + sS + '.', 'Виета: S = x₁ + x₂ = −b/a = ' + fmt.neg(-b) + '/' + a + ' = ' + sS + '.'],
            ['Vieta: P = x₁x₂ = c/a = ' + fmt.neg(c) + '/' + a + ' = ' + sP + '.', 'Виета: P = x₁x₂ = c/a = ' + fmt.neg(c) + '/' + a + ' = ' + sP + '.'],
            ['Express the quantity: ' + formula + '.', 'Выражаем искомое: ' + formula + '.'],
            ['Result: ' + ftxt(ans) + '.', 'Итог: ' + ftxt(ans) + '.'],
          ],
          [
            ['Vieta formulas let you answer without finding the roots (here they are ' + fmt.neg(r1) + ' and ' + fmt.neg(r2) + ', a good check). Watch the signs: the sum is −b/a, the product is +c/a.', 'Формулы Виета позволяют обойтись без поиска корней (здесь они равны ' + fmt.neg(r1) + ' и ' + fmt.neg(r2) + ', это хорошая проверка). Следите за знаками: сумма равна −b/a, произведение +c/a.'],
            ['If a ≠ 1 divide b and c by a first: the equation is equivalent to x² + (b/a)x + c/a = 0.', 'Если a ≠ 1, сначала поделите b и c на a: уравнение равносильно x² + (b/a)x + c/a = 0.'],
          ]
        ),
      };
    },
    check({ a, b, c, ask }) {
      const D = b * b - 4 * a * c, x1 = (-b + Math.sqrt(D)) / (2 * a), x2 = (-b - Math.sqrt(D)) / (2 * a);
      const S1 = x1 + x2, P1 = x1 * x2;
      const answer = { sum: S1, prod: P1, sumsq: x1 * x1 + x2 * x2, recip: 1 / x1 + 1 / x2, diff: Math.abs(x1 - x2) }[ask];
      const sg = -b / a, pr = c / a;
      return {
        answer,
        mistakes: {
          eq_vi_sign: ask === 'recip' ? -sg / pr : ask === 'sum' ? b / a : -pr, eq_vi_noa: ask === 'sum' ? -b : c, eq_vi_swap: ask === 'sum' ? pr : sg, eq_vi_swapsign: ask === 'sum' ? -pr : -sg,
          eq_vi_plus: sg * sg + 2 * pr, eq_vi_once: sg * sg - pr, eq_vi_sqsum: sg * sg, eq_vi_nosq: sg - 2 * pr,
          eq_vi_inv: pr / sg, eq_vi_recsum: sg, eq_vi_recrec: 1 / sg,
          eq_vi_disc: sg * sg - 4 * pr, eq_vi_diffsum: sg, eq_vi_diffsumsq: sg * sg - 2 * pr, eq_vi_diffprod: pr,
        },
      };
    },
  });

  // =====================================================================
  // 3. Quadratic with a parameter (given root, double root, discriminant condition)
  // =====================================================================
  BP.mistake('eq_qp_sign', 'forgot the minus sign: took k = r + s instead of k = −(r + s)', 'забыли минус: взяли k = r + s вместо k = −(r + s)');
  BP.mistake('eq_qp_other', 'gave the other root instead of the value of k', 'дали второй корень вместо значения k');
  BP.mistake('eq_qp_minusr', 'gave minus the known root', 'дали число, противоположное известному корню');
  BP.mistake('eq_qp_c', 'gave the constant term instead of k', 'дали свободный член вместо k');
  BP.mistake('eq_qp_negother', 'got the sign of the other root wrong', 'ошиблись в знаке второго корня');
  BP.mistake('eq_qp_gavek', 'gave the coefficient k instead of the other root', 'дали коэффициент k вместо второго корня');
  BP.mistake('eq_qp_samer', 'repeated the known root', 'повторили уже известный корень');
  BP.mistake('eq_qp_gavesum', 'gave the sum of the roots instead of the other root', 'дали сумму корней вместо второго корня');
  BP.mistake('eq_qp_sqrtc', 'used k² = c instead of k² = 4c', 'использовали k² = c вместо k² = 4c');
  BP.mistake('eq_qp_nosqrt', 'wrote k = 4c instead of k² = 4c', 'написали k = 4c вместо k² = 4c');
  BP.mistake('eq_qp_kc', 'took k equal to the constant term', 'приняли k равным свободному члену');
  BP.mistake('eq_qp_extreme', 'chose the wrong one of the two values ±2√c (largest vs smallest)', 'выбрали не то из двух значений ±2√c (наибольшее вместо наименьшего или наоборот)');
  BP.mistake('eq_qp_dir', 'reversed the direction of the inequality for the discriminant', 'перевернули знак неравенства для дискриминанта');
  BP.mistake('eq_qp_strict', 'confused strict and non-strict inequality (D < 0 vs D ≤ 0, D > 0 vs D ≥ 0)', 'перепутали строгое и нестрогое неравенство (D < 0 и D ≤ 0, D > 0 и D ≥ 0)');
  BP.mistake('eq_qp_nofour', 'used D = b² − k, forgetting the factor 4', 'считали D = b² − k, забыв множитель 4');
  BP.mistake('eq_qp_two', 'used D = b² − 2k', 'считали D = b² − 2k');

  BP.register({
    id: 'eq.quad_param',
    topic: 'equations',
    type: T('Quadratic with a parameter (root, discriminant)', 'Квадратное уравнение с параметром (корень, дискриминант)'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const kind = diff === 1 ? 'root' : diff === 2 ? r.pick(['root', 'double', 'cond']) : r.pick(['double', 'cond', 'cond']);
      if (kind === 'root') {
        const [rr, ss] = two(r, -7, 7);
        if (rr + ss === 0) return null;
        const k = -(rr + ss), c = rr * ss, askK = r.chance(0.5);
        const ans = askK ? k : ss;
        const eqk = 'x² + kx' + fmt.term(c, '') + ' = 0';
        const eqn = fmt.poly([1, k, c]) + ' = 0';
        const cand = askK ? [[rr + ss, 'eq_qp_sign'], [ss, 'eq_qp_other'], [-rr, 'eq_qp_minusr'], [c, 'eq_qp_c']] : [[-ss, 'eq_qp_negother'], [k, 'eq_qp_gavek'], [rr, 'eq_qp_samer'], [rr + ss, 'eq_qp_gavesum']];
        const stem = askK
          ? r.pick(['The equation ' + eqk + ' has x = ' + fmt.neg(rr) + ' as a solution. What is k?', 'x = ' + fmt.neg(rr) + ' is a root of ' + eqk + '. Find the value of k.'])
          : r.pick(['One solution of ' + eqn + ' is x = ' + fmt.neg(rr) + '. What is the other solution?', 'x = ' + fmt.neg(rr) + ' is a root of ' + eqn + '. Find the other root.']);
        return {
          params: { kind, rr, c, k, askK },
          stem: T(stem),
          choices: nch(r, ans, cand.map(([v, tag]) => ({ v, tag }))),
          hint: askK ? T('A root satisfies the equation: substitute x = ' + fmt.neg(rr) + ' and solve for k.', 'Корень удовлетворяет уравнению: подставьте x = ' + fmt.neg(rr) + ' и найдите k.') : T('The product of the roots is c (for x² + kx + c = 0).', 'Произведение корней равно c (для x² + kx + c = 0).'),
          sol: sl(
            askK ? 'Substitute x = ' + fmt.neg(rr) + ': ' + fmt.neg(rr * rr) + ' + k·(' + fmt.neg(rr) + ')' + fmt.term(c, '') + ' = 0 ⇒ k = ' + fmt.neg(k) + '.' : 'Product of roots = ' + fmt.neg(c) + ', so the other root is ' + fmt.neg(c) + ' ÷ ' + fmt.neg(rr) + ' = ' + fmt.neg(ss) + '.',
            askK ? 'Подставляем x = ' + fmt.neg(rr) + ': ' + fmt.neg(rr * rr) + ' + k·(' + fmt.neg(rr) + ')' + fmt.term(c, '') + ' = 0 ⇒ k = ' + fmt.neg(k) + '.' : 'Произведение корней равно ' + fmt.neg(c) + ', значит второй корень ' + fmt.neg(c) + ' ÷ ' + fmt.neg(rr) + ' = ' + fmt.neg(ss) + '.',
            askK
              ? [['Put x = ' + fmt.neg(rr) + ' into the equation.', 'Подставляем x = ' + fmt.neg(rr) + ' в уравнение.'], ['Get ' + fmt.neg(rr * rr + c) + ' ' + (rr > 0 ? '+' : MINUS) + ' ' + Math.abs(rr) + 'k = 0.', 'Получаем ' + fmt.neg(rr * rr + c) + ' ' + (rr > 0 ? '+' : MINUS) + ' ' + Math.abs(rr) + 'k = 0.'], ['So k = ' + fmt.neg(k) + '. Check: the roots are ' + fmt.neg(rr) + ' and ' + fmt.neg(ss) + ', their sum is ' + fmt.neg(rr + ss) + ' = −k.', 'Значит k = ' + fmt.neg(k) + '. Проверка: корни ' + fmt.neg(rr) + ' и ' + fmt.neg(ss) + ', их сумма ' + fmt.neg(rr + ss) + ' = −k.']]
              : [['In x² + kx + c = 0 the product of the roots is c = ' + fmt.neg(c) + '.', 'В x² + kx + c = 0 произведение корней равно c = ' + fmt.neg(c) + '.'], ['The other root is ' + fmt.neg(c) + ' ÷ ' + fmt.neg(rr) + ' = ' + fmt.neg(ss) + '.', 'Второй корень: ' + fmt.neg(c) + ' ÷ ' + fmt.neg(rr) + ' = ' + fmt.neg(ss) + '.'], ['Check: sum of roots ' + fmt.neg(rr + ss) + ' = −k = ' + fmt.neg(-k) + '.', 'Проверка: сумма корней ' + fmt.neg(rr + ss) + ' = −k = ' + fmt.neg(-k) + '.']],
            [['Two ways: substitute the known root, or use Vieta (sum = −k, product = c). Vieta is faster when the other root is asked.', 'Два пути: подставить известный корень или использовать Виета (сумма = −k, произведение = c). Виета быстрее, если спрашивают второй корень.'], ['The common slip is the sign: the sum of the roots equals −k, not +k.', 'Типичная ошибка со знаком: сумма корней равна −k, а не +k.']]
          ),
        };
      }
      if (kind === 'double') {
        const m = r.int(2, 7), c = m * m, largest = r.chance(0.5);
        const ans = largest ? 2 * m : -2 * m;
        const eq = 'x² + kx + ' + c + ' = 0';
        const cond = r.pick(['has exactly one real solution', 'has two equal roots', 'has a double root']);
        const stem = 'The equation ' + eq + ' ' + cond + '. What is the ' + (largest ? 'largest' : 'smallest') + ' possible value of k?';
        return {
          params: { kind, c, largest },
          stem: T(stem),
          choices: nch(r, ans, [{ v: m, tag: 'eq_qp_sqrtc' }, { v: 4 * c, tag: 'eq_qp_nosqrt' }, { v: c, tag: 'eq_qp_kc' }, { v: -ans, tag: 'eq_qp_extreme' }]),
          hint: T('One solution means the discriminant is zero: k² − 4c = 0.', 'Одно решение означает, что дискриминант равен нулю: k² − 4c = 0.'),
          sol: sl(
            'D = k² − ' + 4 * c + ' = 0 ⇒ k² = ' + 4 * c + ' ⇒ k = ±' + 2 * m + '; ' + (largest ? 'largest' : 'smallest') + ' = ' + fmt.neg(ans) + '.',
            'D = k² − ' + 4 * c + ' = 0 ⇒ k² = ' + 4 * c + ' ⇒ k = ±' + 2 * m + '; ' + (largest ? 'наибольшее' : 'наименьшее') + ' = ' + fmt.neg(ans) + '.',
            [['Exactly one solution ⇔ D = 0.', 'Ровно одно решение ⇔ D = 0.'], ['D = k² − 4·1·' + c + ' = k² − ' + 4 * c + ' = 0.', 'D = k² − 4·1·' + c + ' = k² − ' + 4 * c + ' = 0.'], ['k² = ' + 4 * c + ' gives k = ' + 2 * m + ' or k = ' + MINUS + 2 * m + '. Pick the ' + (largest ? 'larger' : 'smaller') + ' one: ' + fmt.neg(ans) + '.', 'k² = ' + 4 * c + ' даёт k = ' + 2 * m + ' или k = ' + MINUS + 2 * m + '. Берём ' + (largest ? 'большее' : 'меньшее') + ': ' + fmt.neg(ans) + '.']],
            [['Check: for k = ' + 2 * m + ' the left side is (x + ' + m + ')², a perfect square, with the single root x = ' + MINUS + m + '.', 'Проверка: при k = ' + 2 * m + ' левая часть равна (x + ' + m + ')², полному квадрату, с единственным корнем x = ' + MINUS + m + '.'], ['There are two values of k, so read carefully whether the question asks for the largest or the smallest.', 'Значений k два, поэтому внимательно читайте, просят наибольшее или наименьшее.']]
          ),
        };
      }
      // cond: x² + bx + k = 0
      const b = r.pick([2, 4, 6, 8, -2, -4, -6, -8]), t = b * b / 4;
      const which = r.pick(['none', 'two', 'atleast']);
      const op = { none: '>', two: '<', atleast: '≤' }[which];
      const phr = { none: 'has no real solutions', two: 'has two distinct real solutions', atleast: 'has at least one real solution' }[which];
      const eq = fmt.poly([1, b]) + ' + k = 0';
      const kt = (o, v) => 'k' + o + ftxt(v);
      const ans = kt(op, t);
      const choices = [{ v: ans, text: ans }, ...BP.pickDistractors(r, { v: ans, text: ans }, [[FLIP[op], t, 'eq_qp_dir'], [TOG[op], t, 'eq_qp_strict'], [op, b * b, 'eq_qp_nofour'], [op, b * b / 2, 'eq_qp_two']].map(([o, v, tag]) => ({ v: kt(o, v), text: kt(o, v), tag })), 4)];
      return {
        params: { kind, b, which },
        stem: T('For which values of k does the equation ' + eq + ' ' + phr + '?'),
        choices,
        hint: T('Compute the discriminant D = b² − 4k and decide the sign of D that the question needs.', 'Вычислите дискриминант D = b² − 4k и определите, какой знак D нужен по условию.'),
        sol: sl(
          'D = ' + b * b + ' − 4k ' + ({ none: '< 0', two: '> 0', atleast: '≥ 0' }[which]) + ' ⇒ ' + ans + '.',
          'D = ' + b * b + ' − 4k ' + ({ none: '< 0', two: '> 0', atleast: '≥ 0' }[which]) + ' ⇒ ' + ans + '.',
          [['D = b² − 4ac = ' + b * b + ' − 4k.', 'D = b² − 4ac = ' + b * b + ' − 4k.'], [({ none: 'No real solutions ⇔ D < 0.', two: 'Two distinct real solutions ⇔ D > 0.', atleast: 'At least one real solution ⇔ D ≥ 0.' }[which]), ({ none: 'Нет вещественных решений ⇔ D < 0.', two: 'Два различных вещественных решения ⇔ D > 0.', atleast: 'Хотя бы одно вещественное решение ⇔ D ≥ 0.' }[which])], ['Solve for k (dividing by −4 reverses the sign): ' + ans + '.', 'Решаем относительно k (деление на −4 меняет знак): ' + ans + '.']],
          [['The number of real solutions depends only on the sign of D: D > 0 two, D = 0 one, D < 0 none.', 'Число вещественных решений зависит только от знака D: D > 0 два, D = 0 одно, D < 0 нет.'], ['Check with one value: k = ' + ftxt(t) + ' gives D = 0 (one solution), so this is the end point; test a value on each side.', 'Проверка: при k = ' + ftxt(t) + ' получаем D = 0 (одно решение), значит это граница; проверьте значение по каждую сторону.']]
        ),
      };
    },
    check(p) {
      if (p.kind === 'root') {
        const { rr, c, k, askK } = p;
        const kk = -(rr * rr + c) / rr, other = c / rr;
        return askK ? { answer: kk, mistakes: { eq_qp_sign: -kk, eq_qp_other: other, eq_qp_minusr: -rr, eq_qp_c: c } }
          : { answer: other, mistakes: { eq_qp_negother: -other, eq_qp_gavek: kk, eq_qp_samer: rr, eq_qp_gavesum: kk * -1 } };
      }
      if (p.kind === 'double') {
        const ks = []; for (let k = -40; k <= 40; k++) if (k * k - 4 * p.c === 0) ks.push(k);
        const ans = p.largest ? Math.max(...ks) : Math.min(...ks);
        return { answer: ans, mistakes: { eq_qp_sqrtc: Math.sqrt(p.c), eq_qp_nosqrt: 4 * p.c, eq_qp_kc: p.c, eq_qp_extreme: -ans } };
      }
      const { b, which } = p;
      const D = (k) => b * b - 4 * k;
      const set = scanSet((k) => (which === 'none' ? D(k) < 0 : which === 'two' ? D(k) > 0 : D(k) >= 0));
      const t = set[0][0] === -INF ? set[0][1] : set[0][0];
      const op = set[0][0] === -INF ? (set[0][3] ? '≤' : '<') : (set[0][2] ? '≥' : '>');
      const kt = (o, v) => 'k' + o + ftxt(v);
      return { answer: kt(op, t), mistakes: { eq_qp_dir: kt(FLIP[op], t), eq_qp_strict: kt(TOG[op], t), eq_qp_nofour: kt(op, b * b), eq_qp_two: kt(op, b * b / 2) } };
    },
  });

  // =====================================================================
  // 4. Solving quadratics that are not in standard form
  // =====================================================================
  BP.mistake('eq_qs_sign', 'took the root with the wrong sign (read x − r as x + r)', 'взяли корень с неверным знаком (прочитали x − r как x + r)');
  BP.mistake('eq_qs_other', 'gave the other root (smaller instead of larger or vice versa)', 'дали другой корень (меньший вместо большего или наоборот)');
  BP.mistake('eq_qs_sum', 'gave the sum of the roots', 'дали сумму корней');
  BP.mistake('eq_qs_zp', 'applied the zero-product rule although the right side is not zero (set each factor equal to the number)', 'применили правило нулевого произведения, хотя справа не ноль (приравняли каждый множитель к числу)');
  BP.mistake('eq_qs_rhs', 'moved the right-hand side across with the wrong sign', 'перенесли правую часть с неверным знаком');
  BP.mistake('eq_qs_prod', 'gave the product of the roots', 'дали произведение корней');
  BP.mistake('eq_qs_signother', 'gave the other root with the wrong sign', 'дали второй корень с неверным знаком');
  BP.mistake('eq_qs_noa', 'ignored the leading coefficient a', 'проигнорировали старший коэффициент a');

  BP.register({
    id: 'eq.quad_solve',
    topic: 'equations',
    type: T('Quadratic equation not in standard form', 'Квадратное уравнение не в стандартном виде'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const st = diff === 1 ? 'A' : diff === 2 ? r.pick(['A', 'B', 'C']) : r.pick(['B', 'C', 'D']);
      const [r1, r2] = two(r, -8, 8);
      const L = Math.max(r1, r2), Sm = Math.min(r1, r2), larger = r.chance(0.5);
      const ans = larger ? L : Sm;
      let eq, co, wrong = null, zp = null, a = 1;
      if (st === 'A' || st === 'D') {
        a = st === 'D' ? r.pick([2, 3]) : 1;
        co = [a, -a * (r1 + r2), a * r1 * r2];
        eq = fmt.poly(co) + ' = 0';
        if (a > 1) wrong = [1, co[1], co[2]];
      } else if (st === 'B') {
        const p = -(r1 + r2), q = -r1 * r2;
        if (p === 0) return null;
        co = [1, p, -q]; eq = 'x(' + fmt.lin(1, p) + ') = ' + fmt.neg(q); wrong = [1, p, q]; zp = [q, q - p];
      } else {
        const bb = r1 + r2, cc = -r1 * r2;
        if (bb === 0 || cc === 0) return null;
        co = [1, -bb, -cc]; eq = 'x² = ' + fmt.poly([bb, cc]); wrong = [1, bb, cc];
      }
      const roots = (c3) => { const D = c3[1] * c3[1] - 4 * c3[0] * c3[2]; if (D < 0) return [NaN, NaN]; return [(-c3[1] + Math.sqrt(D)) / (2 * c3[0]), (-c3[1] - Math.sqrt(D)) / (2 * c3[0])]; };
      const pickR = (arr) => (larger ? Math.max(...arr) : Math.min(...arr));
      const cand = [];
      if (zp) cand.push({ v: pickR(zp), tag: 'eq_qs_zp' });
      if (wrong) cand.push({ v: pickR(roots(wrong)), tag: a > 1 ? 'eq_qs_noa' : 'eq_qs_rhs' });
      cand.push({ v: -ans, tag: 'eq_qs_sign' }, { v: larger ? Sm : L, tag: 'eq_qs_other' }, { v: r1 + r2, tag: 'eq_qs_sum' }, { v: r1 * r2, tag: 'eq_qs_prod' }, { v: larger ? -Sm : -L, tag: 'eq_qs_signother' });
      const word = larger ? ['larger', 'greater', 'larger', 'большее'] : ['smaller', 'smaller', 'smaller', 'меньшее'];
      const stem = r.pick([
        'What is the ' + word[0] + ' solution of ' + eq + '?',
        'The equation ' + eq + ' has two real solutions. What is the ' + word[1] + ' one?',
        'Let α and β be the roots of ' + eq + ', with α ' + (larger ? '>' : '<') + ' β. Find α.',
      ]);
      const std = fmt.poly(co) + ' = 0';
      return {
        params: { co, larger, a, wrong, zp },
        stem: T(stem),
        choices: nch(r, ans, cand),
        hint: T(st === 'B' ? 'The zero-product rule works only when one side is 0. Move everything to the left first.' : 'Bring the equation to the form ax² + bx + c = 0 and factor it (or use sum and product of the roots).', st === 'B' ? 'Правило нулевого произведения работает только когда одна часть равна 0. Сначала перенесите всё влево.' : 'Приведите к виду ax² + bx + c = 0 и разложите на множители (или используйте сумму и произведение корней).'),
        sol: sl(
          'Standard form ' + std + ' ⇒ roots ' + fmt.neg(r1) + ' and ' + fmt.neg(r2) + '; the ' + word[0] + ' is ' + fmt.neg(ans) + '.',
          'Стандартный вид ' + std + ' ⇒ корни ' + fmt.neg(r1) + ' и ' + fmt.neg(r2) + '; ' + word[3] + ' равно ' + fmt.neg(ans) + '.',
          [
            ['Move everything to one side: ' + std + '.', 'Переносим всё в одну часть: ' + std + '.'],
            ['Find two numbers with sum ' + fmt.neg(r1 + r2) + ' and product ' + fmt.neg(r1 * r2) + ': ' + fmt.neg(r1) + ' and ' + fmt.neg(r2) + '.', 'Ищем два числа с суммой ' + fmt.neg(r1 + r2) + ' и произведением ' + fmt.neg(r1 * r2) + ': ' + fmt.neg(r1) + ' и ' + fmt.neg(r2) + '.'],
            ['So ' + fmt.lin(1, -r1) + ' = 0 or ' + fmt.lin(1, -r2) + ' = 0; the ' + word[0] + ' root is ' + fmt.neg(ans) + '.', 'Значит ' + fmt.lin(1, -r1) + ' = 0 или ' + fmt.lin(1, -r2) + ' = 0; ' + word[3] + ' корень равен ' + fmt.neg(ans) + '.'],
          ],
          [
            ['A product equals zero only if a factor is zero. If the product equals another number, nothing can be said about the single factors: expand and move the number to the other side.', 'Произведение равно нулю только если нулю равен один из множителей. Если произведение равно другому числу, про отдельные множители ничего сказать нельзя: раскройте скобки и перенесите число.'],
            ['Check by substitution of ' + fmt.neg(ans) + ' into the original equation.', 'Проверьте подстановкой ' + fmt.neg(ans) + ' в исходное уравнение.'],
          ]
        ),
      };
    },
    check({ co, larger, a, wrong, zp }) {
      const hits = []; for (let x = -40; x <= 40; x++) if (co[0] * x * x + co[1] * x + co[2] === 0) hits.push(x);
      const pk = larger ? Math.max : Math.min;
      const ans = pk(...hits), oth = (larger ? Math.min : Math.max)(...hits);
      const rt = (c3) => { const D = c3[1] * c3[1] - 4 * c3[0] * c3[2]; return D < 0 ? NaN : pk((-c3[1] + Math.sqrt(D)) / (2 * c3[0]), (-c3[1] - Math.sqrt(D)) / (2 * c3[0])); };
      return {
        answer: ans,
        mistakes: { eq_qs_sign: -ans, eq_qs_other: oth, eq_qs_sum: hits[0] + hits[1], eq_qs_prod: hits[0] * hits[1], eq_qs_signother: -oth, eq_qs_zp: zp ? pk(...zp) : NaN, eq_qs_rhs: wrong && a === 1 ? rt(wrong) : NaN, eq_qs_noa: wrong && a > 1 ? rt(wrong) : NaN },
      };
    },
  });

  // =====================================================================
  // 5. Absolute value
  // =====================================================================
  BP.mistake('eq_abs_one', 'found only one of the two solutions (dropped the negative case)', 'нашли только одно из двух решений (потеряли отрицательный случай)');
  BP.mistake('eq_abs_sym', 'assumed the solutions are symmetric about 0, so they cancel', 'решили, что решения симметричны относительно нуля и их сумма равна нулю');
  BP.mistake('eq_abs_twob', 'gave 2b instead of 2a (confused the centre with the radius)', 'дали 2b вместо 2a (перепутали центр и радиус)');
  BP.mistake('eq_abs_shift', 'shifted the centre the wrong way (read |x − a| as |x + a|)', 'сдвинули центр не в ту сторону (прочитали |x − a| как |x + a|)');
  BP.mistake('eq_abs_other', 'gave the smaller solution instead of the larger', 'дали меньшее решение вместо большего');
  BP.mistake('eq_abs_b', 'gave the right-hand side b as the solution', 'дали правую часть b как решение');
  BP.mistake('eq_abs_neg', 'gave the negative of the correct value', 'дали значение с противоположным знаком');
  BP.mistake('eq_abs_swap', 'swapped "between the roots" and "outside the roots"', 'перепутали «между корнями» и «вне корней»');
  BP.mistake('eq_abs_oneside', 'dropped the absolute value and kept only the positive case', 'убрали модуль и оставили только положительный случай');
  BP.mistake('eq_abs_strict', 'confused strict and non-strict inequality at the end points', 'перепутали строгое и нестрогое неравенство в граничных точках');
  BP.mistake('eq_abs_noscale', 'forgot to divide by the coefficient of x', 'забыли поделить на коэффициент при x');
  BP.mistake('eq_abs_ext', 'kept the extraneous root (did not check that the right-hand side is non-negative)', 'оставили посторонний корень (не проверили, что правая часть неотрицательна)');
  BP.mistake('eq_abs_wrong', 'gave the rejected root instead of the valid one', 'дали отброшенный корень вместо подходящего');
  BP.mistake('eq_abs_prod', 'gave the product of the two candidate roots', 'дали произведение двух кандидатов в корни');

  BP.register({
    id: 'eq.abs',
    topic: 'equations',
    type: T('Absolute-value equations and inequalities', 'Уравнения и неравенства с модулем'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const kind = diff === 1 ? 'eq' : diff === 2 ? 'ineq' : r.pick(['ineq', 'ext']);
      if (kind === 'eq') {
        const a = r.intNot(-6, 6, [0]), b = r.int(1, 7), ask = r.pick(['sum', 'larger']);
        const ans = ask === 'sum' ? 2 * a : a + b;
        const cand = ask === 'sum' ? [[a + b, 'eq_abs_one'], [0, 'eq_abs_sym'], [2 * b, 'eq_abs_twob'], [-2 * a, 'eq_abs_shift']] : [[b - a, 'eq_abs_shift'], [a - b, 'eq_abs_other'], [b, 'eq_abs_b'], [-a - b, 'eq_abs_neg']];
        const eq = '|' + fmt.lin(1, -a) + '| = ' + b;
        const stem = ask === 'sum' ? r.pick(['What is the sum of all solutions of ' + eq + '?', 'Find the sum of the real solutions of ' + eq + '.']) : r.pick(['What is the larger solution of ' + eq + '?', 'The equation ' + eq + ' has two solutions. Which is the greater?']);
        return {
          params: { kind, a, b, ask },
          stem: T(stem),
          choices: nch(r, ans, cand.map(([v, tag]) => ({ v, tag }))),
          hint: T('|u| = b means u = b or u = −b. Solve both cases.', '|u| = b означает u = b или u = −b. Решите оба случая.'),
          sol: sl(
            'x − ' + fmt.neg(a) + ' = ±' + b + ' ⇒ x = ' + fmt.neg(a + b) + ' or x = ' + fmt.neg(a - b) + '; ' + (ask === 'sum' ? 'sum = ' : 'larger = ') + fmt.neg(ans) + '.',
            'x − ' + fmt.neg(a) + ' = ±' + b + ' ⇒ x = ' + fmt.neg(a + b) + ' или x = ' + fmt.neg(a - b) + '; ' + (ask === 'sum' ? 'сумма = ' : 'большее = ') + fmt.neg(ans) + '.',
            [['Split: ' + fmt.lin(1, -a) + ' = ' + b + ' or ' + fmt.lin(1, -a) + ' = ' + MINUS + b + '.', 'Разбиваем: ' + fmt.lin(1, -a) + ' = ' + b + ' или ' + fmt.lin(1, -a) + ' = ' + MINUS + b + '.'], ['Solutions: x = ' + fmt.neg(a + b) + ' and x = ' + fmt.neg(a - b) + '.', 'Решения: x = ' + fmt.neg(a + b) + ' и x = ' + fmt.neg(a - b) + '.'], [(ask === 'sum' ? 'Sum: ' : 'Larger: ') + fmt.neg(ans) + '.', (ask === 'sum' ? 'Сумма: ' : 'Большее: ') + fmt.neg(ans) + '.']],
            [['Geometrically |x − a| is the distance from x to a, so the solutions are the two points at distance b from a: a ± b. Their midpoint is a, so the sum is 2a.', 'Геометрически |x − a| это расстояние от x до a, поэтому решения это две точки на расстоянии b от a: a ± b. Их середина a, значит сумма равна 2a.']]
          ),
        };
      }
      if (kind === 'ineq') {
        const form = r.pick(['x', 'iv']), op = r.pick(['<', '≤', '>', '≥']);
        let A = 1, B, C, cc, w, a = r.int(-5, 5);
        if (diff === 2) { w = r.int(1, 6); B = -a; C = w; cc = a; } else { A = r.pick([2, 3]); cc = r.int(-4, 4); w = r.int(1, 4); B = -A * cc; C = A * w; }
        const preds = (o, mode) => (x) => cmp(Math.abs(mode === 'noscale' ? x + B : mode === 'shift' ? A * x - B : A * x + B), o, C);
        const crit = [(-C - B) / A, (C - B) / A, (-C + B) / A, (C + B) / A, -C - B, C - B];
        const sets = {
          ok: setOf(preds(op), crit), swap: setOf(preds(FLIP[op]), crit), shift: setOf(preds(op, 'shift'), crit), strict: setOf(preds(TOG[op]), crit),
          one: setOf((x) => cmp(A * x + B, op, C), crit), noscale: setOf(preds(op, 'noscale'), crit),
        };
        const list = [[sets.swap, 'eq_abs_swap'], [sets.shift, 'eq_abs_shift'], [sets.one, 'eq_abs_oneside'], [sets.strict, 'eq_abs_strict']];
        if (A > 1) list.push([sets.noscale, 'eq_abs_noscale']);
        const ex = '|' + fmt.poly([A, B]) + '| ' + op + ' ' + C;
        const inside = op === '<' || op === '≤';
        const lo = cc - w, hi = cc + w;
        return {
          params: { kind, A, B, C, op, form },
          stem: T(r.pick(['Solve ' + ex + '. ' + formAsk(form), 'Which values of x satisfy ' + ex + '?' + (form === 'iv' ? ' Use interval notation.' : ''), 'The solution set of ' + ex + ' is' + (form === 'iv' ? ' (interval notation):' : ':')])),
          choices: setChoices(r, sets.ok, list, form),
          hint: T('|u| < c means −c < u < c (between); |u| > c means u < −c or u > c (outside).', '|u| < c означает −c < u < c (между); |u| > c означает u < −c или u > c (вне).'),
          sol: sl(
            (inside ? '−' + C + ' ' + op + ' ' + fmt.poly([A, B]) + ' ' + op + ' ' + C : fmt.poly([A, B]) + ' ' + op + ' ' + C + ' or ' + fmt.poly([A, B]) + ' ' + FLIP[op] + ' ' + MINUS + C) + ' ⇒ ' + ivt(sets.ok, form) + '.',
            (inside ? '−' + C + ' ' + op + ' ' + fmt.poly([A, B]) + ' ' + op + ' ' + C : fmt.poly([A, B]) + ' ' + op + ' ' + C + ' или ' + fmt.poly([A, B]) + ' ' + FLIP[op] + ' ' + MINUS + C) + ' ⇒ ' + ivt(sets.ok, form) + '.',
            [
              [inside ? 'Less than: the expression lies between −' + C + ' and ' + C + '.' : 'Greater than: the expression lies outside the interval from −' + C + ' to ' + C + '.', inside ? '«Меньше»: выражение лежит между −' + C + ' и ' + C + '.' : '«Больше»: выражение лежит вне промежутка от −' + C + ' до ' + C + '.'],
              ['Boundary points: ' + fmt.poly([A, B]) + ' = ±' + C + ' gives x = ' + fmt.neg(lo) + ' and x = ' + fmt.neg(hi) + (A > 1 ? ' (divide by ' + A + ')' : '') + '.', 'Граничные точки: ' + fmt.poly([A, B]) + ' = ±' + C + ' даёт x = ' + fmt.neg(lo) + ' и x = ' + fmt.neg(hi) + (A > 1 ? ' (делим на ' + A + ')' : '') + '.'],
              ['Answer: ' + ivt(sets.ok, form) + '.', 'Ответ: ' + ivt(sets.ok, form) + '.'],
            ],
            [['Distance view: |x − ' + fmt.neg(cc) + '| ' + op + ' ' + w + ' says x is ' + (inside ? 'within ' : 'more than ') + w + ' units of ' + fmt.neg(cc) + '.', 'Через расстояние: |x − ' + fmt.neg(cc) + '| ' + op + ' ' + w + ' означает, что x ' + (inside ? 'не дальше ' : 'дальше ') + w + ' от ' + fmt.neg(cc) + '.'], ['End points are included only for ≤ and ≥.', 'Граничные точки входят в ответ только при ≤ и ≥.']]
          ),
        };
      }
      // extraneous root: |x − p| = 2x + q
      let p, q, x1, x2;
      for (let i = 0; i < 400; i++) {
        p = r.int(-8, 8); q = r.int(-8, 8);
        if ((p - q) % 3 !== 0) continue;
        x1 = -(p + q); x2 = (p - q) / 3;
        if (x1 !== x2 && (2 * x1 + q >= 0) !== (2 * x2 + q >= 0)) break;
        x1 = null;
      }
      if (x1 == null) return null;
      const u = 2 * x1 + q >= 0 ? x1 : x2, w2 = u === x1 ? x2 : x1;
      const eq = '|' + fmt.lin(1, -p) + '| = ' + fmt.poly([2, q]);
      return {
        params: { kind, p, q },
        stem: T(r.pick(['What is the sum of all real solutions of ' + eq + '?', 'Find the sum of the real solutions of ' + eq + '.'])),
        choices: nch(r, u, [{ v: x1 + x2, tag: 'eq_abs_ext' }, { v: w2, tag: 'eq_abs_wrong' }, { v: -u, tag: 'eq_abs_neg' }, { v: x1 * x2, tag: 'eq_abs_prod' }]),
        hint: T('Solve both cases, then substitute each result: the right-hand side of an absolute-value equation cannot be negative.', 'Решите оба случая и подставьте результаты: правая часть уравнения с модулем не может быть отрицательной.'),
        sol: sl(
          'Cases give x = ' + fmt.neg(x1) + ' and x = ' + fmt.neg(x2) + '; only x = ' + fmt.neg(u) + ' has ' + fmt.poly([2, q]) + ' ≥ 0, so the sum is ' + fmt.neg(u) + '.',
          'Случаи дают x = ' + fmt.neg(x1) + ' и x = ' + fmt.neg(x2) + '; только при x = ' + fmt.neg(u) + ' выражение ' + fmt.poly([2, q]) + ' ≥ 0, значит сумма равна ' + fmt.neg(u) + '.',
          [
            [fmt.lin(1, -p) + ' = ' + fmt.poly([2, q]) + ' ⇒ x = ' + fmt.neg(x1) + '.', fmt.lin(1, -p) + ' = ' + fmt.poly([2, q]) + ' ⇒ x = ' + fmt.neg(x1) + '.'],
            [fmt.lin(1, -p) + ' = ' + MINUS + '(' + fmt.poly([2, q]) + ') ⇒ x = ' + fmt.neg(x2) + '.', fmt.lin(1, -p) + ' = ' + MINUS + '(' + fmt.poly([2, q]) + ') ⇒ x = ' + fmt.neg(x2) + '.'],
            ['Check the sign of the right side: at x = ' + fmt.neg(w2) + ' it is ' + fmt.neg(2 * w2 + q) + ' < 0, impossible for an absolute value; at x = ' + fmt.neg(u) + ' it is ' + fmt.neg(2 * u + q) + ' ≥ 0, fine.', 'Проверяем знак правой части: при x = ' + fmt.neg(w2) + ' она равна ' + fmt.neg(2 * w2 + q) + ' < 0, это невозможно для модуля; при x = ' + fmt.neg(u) + ' она равна ' + fmt.neg(2 * u + q) + ' ≥ 0, подходит.'],
          ],
          [['Squaring or splitting into cases can create extraneous roots. Whenever the right-hand side contains x, substitute the candidates back (it takes ten seconds).', 'При возведении в квадрат или разбиении на случаи появляются посторонние корни. Если справа есть x, подставьте кандидатов обратно (это десять секунд).']]
        ),
      };
    },
    check(p) {
      if (p.kind === 'eq') {
        const { a, b, ask } = p;
        const sols = []; for (let x = -40; x <= 40; x++) if (Math.abs(x - a) === b) sols.push(x);
        const ans = ask === 'sum' ? sols[0] + sols[1] : Math.max(...sols);
        return { answer: ans, mistakes: { eq_abs_one: a + b, eq_abs_sym: 0, eq_abs_twob: 2 * b, eq_abs_shift: ask === 'sum' ? -2 * a : b - a, eq_abs_other: Math.min(...sols), eq_abs_b: b, eq_abs_neg: -ans } };
      }
      if (p.kind === 'ineq') {
        const { A, B, C, op, form } = p;
        const f = (o, g) => (x) => cmp(g(x), o, C);
        const t = (fn) => ivt(scanSet(fn), 'x');
        return {
          answer: t(f(op, (x) => Math.abs(A * x + B))),
          mistakes: {
            eq_abs_swap: t(f(FLIP[op], (x) => Math.abs(A * x + B))), eq_abs_shift: t(f(op, (x) => Math.abs(A * x - B))), eq_abs_oneside: t(f(op, (x) => A * x + B)),
            eq_abs_strict: t(f(TOG[op], (x) => Math.abs(A * x + B))), eq_abs_noscale: t(f(op, (x) => Math.abs(x + B))),
          },
          form,
        };
      }
      const { p: pp, q } = p;
      const sols = []; for (let x = -60; x <= 60; x++) if (Math.abs(x - pp) === 2 * x + q) sols.push(x);
      const cands = [-(pp + q), (pp - q) / 3];
      const wrong = cands.find((c) => !sols.includes(c));
      return { answer: sols.reduce((a, b) => a + b, 0), mistakes: { eq_abs_ext: cands[0] + cands[1], eq_abs_wrong: wrong, eq_abs_neg: -sols[0], eq_abs_prod: cands[0] * cands[1] } };
    },
  });

  // =====================================================================
  // 6. Rational equations and inequalities (domain, sign chart)
  // =====================================================================
  BP.mistake('eq_rat_excl', 'gave the excluded value (it makes the denominator zero)', 'дали исключённое значение (при нём знаменатель равен нулю)');
  BP.mistake('eq_rat_both', 'counted the excluded value as a solution as well', 'посчитали решением и исключённое значение');
  BP.mistake('eq_rat_sign', 'made a sign error in the solution', 'ошиблись в знаке решения');
  BP.mistake('eq_rat_prod', 'gave the product of the two candidate values', 'дали произведение двух кандидатов');
  BP.mistake('eq_rat_opposite', 'solved the opposite inequality (wrong sign of the expression)', 'решили противоположное неравенство (неверный знак выражения)');
  BP.mistake('eq_rat_dom', 'included the point where the denominator is zero', 'включили точку, где знаменатель равен нулю');
  BP.mistake('eq_rat_nonstrict', 'confused strict and non-strict at the zeros of the numerator', 'перепутали строгое и нестрогое неравенство в нулях числителя');
  BP.mistake('eq_rat_cancel', 'multiplied by the denominator as if it were always positive (ignored its sign)', 'умножили на знаменатель, как будто он всегда положителен (не учли его знак)');


  BP.register({
    id: 'eq.rational',
    topic: 'equations',
    type: T('Rational equations and inequalities (domain, sign chart)', 'Рациональные уравнения и неравенства (ОДЗ, знаки)'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const kind = diff === 1 ? 'eq' : diff === 2 ? r.pick(['eq', 'chart']) : 'chart';
      if (kind === 'eq') {
        const s = r.intNot(-6, 6, [0]), u = r.intNot(-6, 6, [0, s]);
        const pc = r.int(-3, 3), q = pc + s + u, rr = -s * u;
        if (q === 0) return null;
        const den = '(' + fmt.lin(1, -s) + ')';
        const eq = '(' + fmt.poly([1, pc, 0]) + ')/' + den + ' = (' + fmt.poly([q, rr]) + ')/' + den;
        const ask = r.pick(['sum', 'sol']);
        const stem = ask === 'sum' ? r.pick(['What is the sum of all real solutions of ' + eq + '?', 'Find the sum of the real solutions of ' + eq + '.']) : r.pick(['Which value of x solves ' + eq + '?', 'The equation ' + eq + ' has exactly one solution. What is it?']);
        const quad = fmt.poly([1, pc - q, -rr]) + ' = 0';
        return {
          params: { kind, s, pc, q, rr },
          stem: T(stem),
          choices: nch(r, u, [{ v: s, tag: 'eq_rat_excl' }, { v: s + u, tag: 'eq_rat_both' }, { v: -u, tag: 'eq_rat_sign' }, { v: s * u, tag: 'eq_rat_prod' }]),
          hint: T('The denominators are equal: first note which x is forbidden, then compare the numerators.', 'Знаменатели одинаковы: сначала отметьте запрещённое x, затем сравните числители.'),
          sol: sl(
            'x ≠ ' + fmt.neg(s) + '; the numerators must be equal: ' + quad + ' ⇒ x = ' + fmt.neg(s) + ' (excluded) or x = ' + fmt.neg(u) + '.',
            'x ≠ ' + fmt.neg(s) + '; числители должны совпасть: ' + quad + ' ⇒ x = ' + fmt.neg(s) + ' (исключено) или x = ' + fmt.neg(u) + '.',
            [
              ['The denominator ' + fmt.lin(1, -s) + ' vanishes at x = ' + fmt.neg(s) + ', so this value is not allowed.', 'Знаменатель ' + fmt.lin(1, -s) + ' обращается в ноль при x = ' + fmt.neg(s) + ', это значение недопустимо.'],
              ['Equal fractions with the same denominator have equal numerators: ' + fmt.poly([1, pc, 0]) + ' = ' + fmt.poly([q, rr]) + ', i.e. ' + quad + '.', 'Равные дроби с одинаковым знаменателем имеют равные числители: ' + fmt.poly([1, pc, 0]) + ' = ' + fmt.poly([q, rr]) + ', то есть ' + quad + '.'],
              ['Roots: ' + fmt.neg(s) + ' and ' + fmt.neg(u) + ' (sum ' + fmt.neg(s + u) + ', product ' + fmt.neg(s * u) + '). Reject ' + fmt.neg(s) + ': the only solution is ' + fmt.neg(u) + '.', 'Корни: ' + fmt.neg(s) + ' и ' + fmt.neg(u) + ' (сумма ' + fmt.neg(s + u) + ', произведение ' + fmt.neg(s * u) + '). Отбрасываем ' + fmt.neg(s) + ': единственное решение ' + fmt.neg(u) + '.'],
            ],
            [['Clearing denominators can create a root that the original equation does not allow. Always compare the roots with the domain before answering.', 'При избавлении от знаменателей может появиться корень, недопустимый для исходного уравнения. Всегда сравнивайте корни с ОДЗ.']]
          ),
        };
      }
      const pool = [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6];
      const nn = diff === 3 && r.chance(0.5) ? 2 : 1;
      const pts = r.sample(pool, nn + 1), nr = pts.slice(0, nn).sort((x, y) => x - y), d = pts[nn];
      const dsign = r.pick([1, -1]), op = r.pick(['≥', '>', '≤', '<']), form = r.pick(['x', 'iv']);
      const num = (x) => nr.reduce((p, n) => p * (x - n), 1), den = (x) => dsign * (x - d);
      const pr = (o, mode) => (x) => (mode === 'dom' ? cmp(num(x) * den(x), o, 0) : mode === 'cancel' ? cmp(num(x), o, 0) : den(x) !== 0 && cmp(num(x) / den(x), o, 0));
      const crit = nr.concat([d]);
      const ok = setOf(pr(op), crit);
      const list = [[setOf(pr(FLIP[op]), crit), 'eq_rat_opposite'], [setOf(pr(op, 'dom'), crit), 'eq_rat_dom'], [setOf(pr(TOG[op]), crit), 'eq_rat_nonstrict'], [setOf(pr(op, 'cancel'), crit), 'eq_rat_cancel']];
      const numT = nr.length === 1 ? fmt.lin(1, -nr[0]) : nr.map((n) => '(' + fmt.lin(1, -n) + ')').join('');
      const denT = dsign === 1 ? fmt.lin(1, -d) : fmt.neg(d) + fmt.term(-1, 'x');
      const ex = '(' + numT + ')/(' + denT + ') ' + op + ' 0';
      const cs = [...crit].sort((x, y) => x - y);
      const sgn = (x) => (num(x) / den(x) > 0 ? '+' : '−');
      const table = [sgn(cs[0] - 1)].concat(cs.map((c, i) => sgn(i + 1 < cs.length ? (c + cs[i + 1]) / 2 : c + 1))).join(' | ');
      return {
        params: { nr, d, dsign, op, form },
        stem: T(r.pick(['Solve ' + ex + '. ' + formAsk(form), 'Which values of x satisfy ' + ex + '?' + (form === 'iv' ? ' Use interval notation.' : ''), 'Find the solution set of ' + ex + '.' + (form === 'iv' ? ' Give it as an interval.' : '')])),
        choices: setChoices(r, ok, list, form),
        hint: T('Mark the zero of each factor on a number line, find the sign of the fraction in every piece, and remember that the denominator can never be zero.', 'Отметьте нули множителей на числовой оси, найдите знак дроби на каждом участке и помните, что знаменатель не может быть нулём.'),
        sol: sl(
          'Critical points ' + cs.map(fmt.neg).join(', ') + '; signs of the fraction (left to right): ' + table + ' ⇒ ' + ivt(ok, form) + '.',
          'Критические точки ' + cs.map(fmt.neg).join(', ') + '; знаки дроби (слева направо): ' + table + ' ⇒ ' + ivt(ok, form) + '.',
          [
            ['Zeros of the numerator: ' + nr.map(fmt.neg).join(', ') + '; zero of the denominator: ' + fmt.neg(d) + ' (never allowed).', 'Нули числителя: ' + nr.map(fmt.neg).join(', ') + '; нуль знаменателя: ' + fmt.neg(d) + ' (никогда не допускается).'],
            ['Signs on the pieces from left to right: ' + table + '.', 'Знаки на участках слева направо: ' + table + '.'],
            ['Keep the pieces where the fraction is ' + (op === '>' || op === '≥' ? 'positive' : 'negative') + (op === '≥' || op === '≤' ? ', and add the zeros of the numerator' : '') + '; the point ' + fmt.neg(d) + ' is always excluded: ' + ivt(ok, form) + '.', 'Берём участки, где дробь ' + (op === '>' || op === '≥' ? 'положительна' : 'отрицательна') + (op === '≥' || op === '≤' ? ', и добавляем нули числителя' : '') + '; точка ' + fmt.neg(d) + ' всегда исключена: ' + ivt(ok, form) + '.'],
          ],
          [['Do not multiply by the denominator: its sign depends on x, so the direction of the inequality would depend on x. The sign chart avoids this.', 'Не умножайте на знаменатель: его знак зависит от x, а значит, от x зависело бы и направление неравенства. Метод интервалов этого избегает.'], ['A simple factor (power 1) changes the sign of the fraction at its zero.', 'Простой множитель (степень 1) меняет знак дроби в своём нуле.']]
        ),
      };
    },
    check(p) {
      if (p.kind === 'eq') {
        const { s, pc, q, rr } = p;
        const sols = []; for (let x = -60; x <= 60; x++) if (x !== s && x * x + pc * x === q * x + rr) sols.push(x);
        const u = sols[0];
        return { answer: u, mistakes: { eq_rat_excl: s, eq_rat_both: s + u, eq_rat_sign: -u, eq_rat_prod: s * u } };
      }
      const { nr, d, dsign, op } = p;
      const f = (x) => nr.reduce((a, n) => a * (x - n), 1) / (dsign * (x - d));
      const t = (fn) => ivt(scanSet(fn), 'x');
      const N = (x) => nr.reduce((a, n) => a * (x - n), 1);
      return {
        answer: t((x) => x !== d && cmp(f(x), op, 0)),
        mistakes: {
          eq_rat_opposite: t((x) => x !== d && cmp(f(x), FLIP[op], 0)), eq_rat_dom: t((x) => cmp(N(x) * dsign * (x - d), op, 0)),
          eq_rat_nonstrict: t((x) => x !== d && cmp(f(x), TOG[op], 0)), eq_rat_cancel: t((x) => cmp(N(x), op, 0)),
        },
      };
    },
  });

  // =====================================================================
  // 7. Systems of inequalities and double inequalities
  // =====================================================================
  BP.mistake('eq_sys_noflip', 'did not reverse the sign when dividing by a negative coefficient', 'не поменяли знак при делении на отрицательный коэффициент');
  BP.mistake('eq_sys_incl', 'confused strict and non-strict signs (included or excluded the end points wrongly)', 'перепутали строгие и нестрогие знаки (неверно включили или исключили границы)');
  BP.mistake('eq_sys_union', 'took the union of the two solution sets instead of the intersection', 'взяли объединение множеств решений вместо пересечения');
  BP.mistake('eq_sys_sign', 'made a sign error when moving the constants', 'ошиблись в знаке при переносе констант');
  BP.mistake('eq_sys_one', 'used only one of the two conditions (the right part of a double inequality)', 'использовали только одно из двух условий (правую часть двойного неравенства)');
  BP.mistake('eq_sys_oneleft', 'used only the left part of the double inequality', 'использовали только левую часть двойного неравенства');
  BP.mistake('eq_sys_nodiv', 'subtracted the constant but forgot to divide by the coefficient of x', 'вычли константу, но забыли поделить на коэффициент при x');
  BP.mistake('eq_sys_noswap', 'reversed the bounds but left the strict / non-strict signs on the old sides', 'поменяли границы местами, но оставили строгость знаков на прежних местах');

  BP.register({
    id: 'eq.ineq_system',
    topic: 'equations',
    type: T('Systems of inequalities and double inequalities', 'Системы неравенств и двойные неравенства'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const kind = diff === 1 ? 'pair' : diff === 2 ? r.pick(['pair', 'chain']) : r.pick(['chain', 'chain', 'pair']);
      const form = r.pick(['x', 'iv']);
      if (kind === 'pair') {
        const I = [0, 1].map(() => { const m = r.pick([-4, -3, -2, -1, 1, 2, 3, 4]), b = r.intNot(-8, 8, [0]), k = r.int(-6, 6), op = r.pick(['<', '≤', '>', '≥']); return { m, b, k, op, d: m * k + b }; });
        if (I[0].k === I[1].k || (I[0].m > 0 && I[1].m > 0)) return null;
        const sat = (i, o) => (x) => cmp(i.m * x + i.b, o || i.op, i.d);
        const crit = [I[0].k, I[1].k, -I[0].k, -I[1].k];
        const both = (f1, f2) => setOf((x) => f1(x) && f2(x), crit);
        const ok = both(sat(I[0]), sat(I[1]));
        const eop = (i) => (i.m < 0 ? FLIP[i.op] : i.op);
        const one = [setOf(sat(I[0]), crit), setOf(sat(I[1]), crit)].find((s) => ivt(s, 'x') !== ivt(ok, 'x'));
        const list = [
          [both((x) => cmp(x, I[0].op, I[0].k), (x) => cmp(x, I[1].op, I[1].k)), 'eq_sys_noflip'],
          [both(sat(I[0], TOG[I[0].op]), sat(I[1], TOG[I[1].op])), 'eq_sys_incl'],
          [setOf((x) => sat(I[0])(x) || sat(I[1])(x), crit), 'eq_sys_union'],
          [both((x) => cmp(x, eop(I[0]), -I[0].k), (x) => cmp(x, eop(I[1]), -I[1].k)), 'eq_sys_sign'],
          [one, 'eq_sys_one'],
        ].filter((x) => x[0]);
        const e = (i) => fmt.poly([i.m, i.b]) + ' ' + i.op + ' ' + fmt.neg(i.d);
        const sol1 = (i) => 'x ' + eop(i) + ' ' + fmt.neg(i.k);
        return {
          params: { kind, I, form },
          stem: T(r.pick(['Which values of x satisfy both ' + e(I[0]) + ' and ' + e(I[1]) + '? ' + (form === 'iv' ? 'Use interval notation.' : ''), 'Solve the system of inequalities: ' + e(I[0]) + ' and ' + e(I[1]) + '. ' + (form === 'iv' ? 'Give the answer as an interval.' : ''), 'Find all x for which both ' + e(I[0]) + ' and ' + e(I[1]) + ' hold.' + (form === 'iv' ? ' Use interval notation.' : '')]).trim()),
          choices: setChoices(r, ok, list, form),
          hint: T('Solve each inequality separately (reverse the sign when dividing by a negative number), then keep the x that satisfy BOTH.', 'Решите каждое неравенство отдельно (при делении на отрицательное число меняйте знак), затем оставьте x, удовлетворяющие ОБОИМ.'),
          sol: sl(
            sol1(I[0]) + ' and ' + sol1(I[1]) + ' ⇒ ' + ivt(ok, form) + '.',
            sol1(I[0]) + ' и ' + sol1(I[1]) + ' ⇒ ' + ivt(ok, form) + '.',
            [['First: ' + fmt.poly([I[0].m, 0]) + ' ' + I[0].op + ' ' + fmt.neg(I[0].d - I[0].b) + ' ⇒ ' + sol1(I[0]) + (I[0].m < 0 ? ' (sign reversed)' : '') + '.', 'Первое: ' + fmt.poly([I[0].m, 0]) + ' ' + I[0].op + ' ' + fmt.neg(I[0].d - I[0].b) + ' ⇒ ' + sol1(I[0]) + (I[0].m < 0 ? ' (знак изменён)' : '') + '.'], ['Second: ' + fmt.poly([I[1].m, 0]) + ' ' + I[1].op + ' ' + fmt.neg(I[1].d - I[1].b) + ' ⇒ ' + sol1(I[1]) + (I[1].m < 0 ? ' (sign reversed)' : '') + '.', 'Второе: ' + fmt.poly([I[1].m, 0]) + ' ' + I[1].op + ' ' + fmt.neg(I[1].d - I[1].b) + ' ⇒ ' + sol1(I[1]) + (I[1].m < 0 ? ' (знак изменён)' : '') + '.'], ['Intersect on a number line: ' + ivt(ok, form) + '.', 'Пересекаем на числовой оси: ' + ivt(ok, form) + '.']],
            [['"Both" means intersection (and). Draw the two rays on one line and shade only the overlap; if they do not overlap, there is no solution.', '«Оба» означает пересечение (и). Нарисуйте два луча на одной оси и закрасьте только общую часть; если общей части нет, решений нет.'], ['An end point belongs to the answer only if both conditions contain it.', 'Граничная точка входит в ответ, только если её содержат оба условия.']]
          ),
        };
      }
      const m = -r.int(1, 4), b = r.intNot(-6, 6, [0]), L = r.int(-6, 4), H = L + r.int(1, 6);
      const s1 = r.pick(['<', '≤']), s2 = r.pick(['<', '≤']), A = m * H + b, C = m * L + b;
      const inc = (s) => s === '≤';
      const ok = [[L, H, inc(s2), inc(s1)]];
      const cands = [
        [[[(C + b) / m, (A + b) / m, inc(s2), inc(s1)]], 'eq_sys_sign'], [[[A - b, C - b, inc(s1), inc(s2)]], 'eq_sys_nodiv'],
        [[[L, H, !inc(s2), !inc(s1)]], 'eq_sys_incl'], [[[L, H, inc(s1), inc(s2)]], 'eq_sys_noswap'], [ray(FLIP[s2], L), 'eq_sys_one'], [ray(s1, H), 'eq_sys_oneleft'],
      ].filter(([s]) => s[0].slice(0, 2).every((x) => !Number.isFinite(x) || M.isInt(2 * x)));
      const ex = fmt.neg(A) + ' ' + s1 + ' ' + fmt.poly([m, b]) + ' ' + s2 + ' ' + fmt.neg(C);
      return {
        params: { kind, m, b, A, C, s1, s2, form },
        stem: T(r.pick(['Solve the double inequality ' + ex + '. ' + formAsk(form), 'Which values of x satisfy ' + ex + '?' + (form === 'iv' ? ' Use interval notation.' : ''), 'The solution set of ' + ex + ' is' + (form === 'iv' ? ' (interval notation):' : ':')])),
        choices: setChoices(r, ok, cands, form),
        hint: T('Do the same operation on all three parts. Dividing by a negative number reverses both signs and swaps the bounds.', 'Выполняйте одно и то же действие над всеми тремя частями. Деление на отрицательное число меняет оба знака и переставляет границы.'),
        sol: sl(
          'Subtract ' + fmt.neg(b) + ': ' + fmt.neg(A - b) + ' ' + s1 + ' ' + fmt.poly([m, 0]) + ' ' + s2 + ' ' + fmt.neg(C - b) + '; divide by ' + fmt.neg(m) + ' (reverse): ' + ivt(ok, form) + '.',
          'Вычитаем ' + fmt.neg(b) + ': ' + fmt.neg(A - b) + ' ' + s1 + ' ' + fmt.poly([m, 0]) + ' ' + s2 + ' ' + fmt.neg(C - b) + '; делим на ' + fmt.neg(m) + ' (знаки меняются): ' + ivt(ok, form) + '.',
          [
            ['Subtract ' + fmt.neg(b) + ' from all three parts: ' + fmt.neg(A - b) + ' ' + s1 + ' ' + fmt.poly([m, 0]) + ' ' + s2 + ' ' + fmt.neg(C - b) + '.', 'Вычитаем ' + fmt.neg(b) + ' из всех трёх частей: ' + fmt.neg(A - b) + ' ' + s1 + ' ' + fmt.poly([m, 0]) + ' ' + s2 + ' ' + fmt.neg(C - b) + '.'],
            ['Divide all parts by ' + fmt.neg(m) + ' (negative): the order reverses, ' + fmt.neg((C - b) / m) + ' and ' + fmt.neg((A - b) / m) + ' swap places.', 'Делим все части на ' + fmt.neg(m) + ' (отрицательное): порядок меняется, ' + fmt.neg((C - b) / m) + ' и ' + fmt.neg((A - b) / m) + ' меняются местами.'],
            ['Each strict / non-strict sign moves together with its bound: ' + ivt(ok, 'x') + '.', 'Строгость каждого знака переходит вместе со своей границей: ' + ivt(ok, 'x') + '.'],
          ],
          [['The sign next to the old upper bound ' + fmt.neg(C) + ' (' + s2 + ') now stands next to the new lower bound ' + fmt.neg(L) + '.', 'Знак у старой верхней границы ' + fmt.neg(C) + ' (' + s2 + ') теперь стоит у новой нижней границы ' + fmt.neg(L) + '.'], ['Check: take x = ' + fmt.neg(L + (H - L) / 2) + '; the middle expression is ' + fmt.neg(m * (L + (H - L) / 2) + b) + ', which lies between ' + fmt.neg(A) + ' and ' + fmt.neg(C) + '.', 'Проверка: x = ' + fmt.neg(L + (H - L) / 2) + ' даёт среднее выражение ' + fmt.neg(m * (L + (H - L) / 2) + b) + ', оно лежит между ' + fmt.neg(A) + ' и ' + fmt.neg(C) + '.']]
        ),
      };
    },
    check(p) {
      const t = (fn) => ivt(scanSet(fn), 'x');
      if (p.kind === 'pair') {
        const [i0, i1] = p.I;
        const sat = (i, o) => (x) => cmp(i.m * x + i.b, o || i.op, i.d);
        const k = (i) => (i.d - i.b) / i.m, eop = (i) => (i.m < 0 ? FLIP[i.op] : i.op);
        const ok = t((x) => sat(i0)(x) && sat(i1)(x));
        const one = [t(sat(i0)), t(sat(i1))].find((s) => s !== ok);
        return {
          answer: ok,
          mistakes: {
            eq_sys_noflip: t((x) => cmp(x, i0.op, k(i0)) && cmp(x, i1.op, k(i1))), eq_sys_incl: t((x) => sat(i0, TOG[i0.op])(x) && sat(i1, TOG[i1.op])(x)),
            eq_sys_union: t((x) => sat(i0)(x) || sat(i1)(x)), eq_sys_sign: t((x) => cmp(x, eop(i0), -k(i0)) && cmp(x, eop(i1), -k(i1))), eq_sys_one: one,
          },
        };
      }
      const { m, b, A, C, s1, s2 } = p;
      const set = scanSet((x) => cmp(A, s1, m * x + b) && cmp(m * x + b, s2, C));
      const [L, H, li, hi] = set[0];
      const u = (a, c, x, y) => ivt([[a, c, x, y]], 'x'), inc = (s) => s === '≤';
      return { answer: ivt(set, 'x'), mistakes: { eq_sys_sign: u((C + b) / m, (A + b) / m, inc(s2), inc(s1)), eq_sys_nodiv: u(A - b, C - b, inc(s1), inc(s2)), eq_sys_incl: u(L, H, !li, !hi), eq_sys_noswap: u(L, H, hi, li), eq_sys_one: ivt(ray(FLIP[s2], L), 'x'), eq_sys_oneleft: ivt(ray(s1, H), 'x') } };
    },
  });
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
