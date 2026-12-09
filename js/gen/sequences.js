/* Sequences templates (topic 'sequences'). Prefix seq. / tags seq_.
   check() always rebuilds the sequence term by term (loops / brute force). */
(function (BP) {
  'use strict';
  const { T, fmt, S } = BP;
  const M = fmt.MINUS;
  const C = (v, text, tag) => ({ v, text, tag });
  const L = (pairs) => pairs.map(([a, b]) => T(a, b));
  const sol = (se, sr, steps, detail) => S(T(se, sr), L(steps), L(detail));
  const pick4 = (r, c, cands, filler) => [c, ...BP.pickDistractors(r, c, cands, 4, filler)];
  const N = (x) => fmt.num(x, 2);
  const ord = (n) => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10 < 4 ? n % 10 : 0]);
  const aN = (n) => 'a' + fmt.sub(String(n));
  const withText = (cands) => cands.map((x) => Object.assign(x, { text: N(x.v) }));
  const finish = (r, ans, cands, step) => { const c0 = C(ans, N(ans)); return pick4(r, c0, withText(cands).filter((x) => isFinite(x.v)), BP.nearFiller(ans, N, { step: step || Math.max(1, Math.round(Math.abs(ans) * 0.05)) })); };
  const termsAr = (a1, d, n) => { const t = []; let x = a1; for (let i = 0; i < n; i++) { t.push(x); x += d; } return t; };
  const termsGe = (a1, q, n) => { const t = []; let x = a1; for (let i = 0; i < n; i++) { t.push(x); x *= q; } return t; };
  const total = (arr) => arr.reduce((s, x) => s + x, 0);
  const list4 = (t) => t.slice(0, 4).map((x) => fmt.neg(x)).join(', ');

  // ---------------------------------------------------------------- seq.arith
  BP.mistake('seq_off1', 'used n instead of n − 1 as the number of steps', 'взяли n шагов вместо n − 1');
  BP.mistake('seq_offm', 'used n − 2 steps instead of n − 1', 'взяли n − 2 шага вместо n − 1');
  BP.mistake('seq_nd', 'multiplied the difference by n and forgot the first term', 'умножили разность на n и забыли первый член');
  BP.mistake('seq_sumasterm', 'gave the sum of the terms instead of the term', 'назвали сумму членов вместо самого члена');
  BP.mistake('seq_nohalf', 'forgot to divide by 2 in the sum formula', 'забыли разделить на 2 в формуле суммы');
  BP.mistake('seq_mean', 'gave only the average of the first and last term', 'назвали лишь среднее первого и последнего членов');
  BP.mistake('seq_lastonly', 'multiplied the last term by n/2 instead of the average of both ends', 'умножили последний член на n/2 вместо среднего двух крайних');
  BP.mistake('seq_plus1', 'added one term too many', 'добавили лишний член');
  BP.mistake('seq_count', 'counted the terms as (last − first)/d, forgetting the first term', 'посчитали число членов как (последний − первый)/d, забыв первый член');
  BP.mistake('seq_ends', 'added only the first and the last term', 'сложили только первый и последний члены');
  BP.mistake('seq_dcount', 'divided the difference of the two terms by one step too many', 'разделили разность двух членов на лишний шаг');
  BP.mistake('seq_wrongbase', 'counted the steps from the wrong given term', 'считали шаги от неверного из данных членов');
  BP.mistake('seq_donly', 'gave the common difference instead of the term', 'назвали разность вместо члена');
  BP.mistake('seq_nplus1', 'forgot to add 1 when converting the gap into a position', 'забыли прибавить 1 при переходе от разности к номеру');
  BP.mistake('seq_nov', 'divided the value by d without subtracting the first term', 'разделили значение на d, не вычтя первый член');
  BP.mistake('seq_plusc', 'counted one position too far', 'ушли на одну позицию дальше');

  BP.register({
    id: 'seq.arith',
    topic: 'sequences',
    type: T('Arithmetic sequences', 'Арифметическая прогрессия'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['nth', 'nth', 'sum'] : diff === 2 ? ['nth', 'sum', 'two_terms', 'which_term'] : ['two_terms', 'sum_list', 'which_term', 'sum']);
      let P, stem, ans, cands, hint, sh, steps, detail, step;
      if (kind === 'nth') {
        const a1 = r.int(-6, 14), d = r.intNot(diff === 1 ? 2 : -7, 9, [0, 1, -1]), n = r.int(8, 30);
        ans = a1 + (n - 1) * d; P = { kind, a1, d, n };
        const t = termsAr(a1, d, 4);
        stem = r.pick(['The sequence ' + list4(t) + ', … is arithmetic. What is its ' + ord(n) + ' term?', 'In an arithmetic sequence the first term is ' + fmt.neg(a1) + ' and the common difference is ' + fmt.neg(d) + '. What is the ' + ord(n) + ' term?', 'An arithmetic sequence starts ' + fmt.neg(a1) + ', ' + fmt.neg(a1 + d) + '. Find ' + aN(n) + '.']);
        cands = [C(a1 + n * d, null, 'seq_off1'), C(a1 + (n - 2) * d, null, 'seq_offm'), C(n * d, null, 'seq_nd'), C((n * (2 * a1 + (n - 1) * d)) / 2, null, 'seq_sumasterm')];
        hint = T('To reach the n-th term from the first you make n − 1 steps.', 'Чтобы дойти от первого члена до n-го, нужно сделать n − 1 шагов.');
        sh = [aN(n) + ' = ' + fmt.neg(a1) + ' + ' + (n - 1) + '·' + fmt.neg(d) + ' = ' + N(ans) + '.', aN(n) + ' = ' + fmt.neg(a1) + ' + ' + (n - 1) + '·' + fmt.neg(d) + ' = ' + N(ans) + '.'];
        steps = [['Common difference d = ' + fmt.neg(d) + ', first term ' + fmt.neg(a1) + '.', 'Разность d = ' + fmt.neg(d) + ', первый член ' + fmt.neg(a1) + '.'], ['Formula: ' + aN('n') + ' = a₁ + (n − 1)d.', 'Формула: ' + aN('n') + ' = a₁ + (n − 1)d.'], [aN(n) + ' = ' + fmt.neg(a1) + ' + ' + (n - 1) + '·' + fmt.neg(d) + ' = ' + N(ans) + '.', aN(n) + ' = ' + fmt.neg(a1) + ' + ' + (n - 1) + '·' + fmt.neg(d) + ' = ' + N(ans) + '.']];
        detail = [['The first term is reached with 0 steps, the second with 1 step, so the ' + ord(n) + ' term needs ' + (n - 1) + ' steps. This "fence-post" idea explains the n − 1 in the formula.', 'Первый член достигается за 0 шагов, второй — за 1, значит, до ' + n + '-го нужно ' + (n - 1) + ' шагов. Эта «идея забора» объясняет n − 1 в формуле.']];
      } else if (kind === 'sum') {
        const a1 = r.int(1, 9), d = r.int(2, 6), n = r.pick([10, 12, 15, 16, 20, 24, 30]);
        const an = a1 + (n - 1) * d; ans = (n * (a1 + an)) / 2; P = { kind, a1, d, n };
        stem = r.pick(['An arithmetic sequence has first term ' + a1 + ' and common difference ' + d + '. What is the sum of its first ' + n + ' terms?', 'What is the value of ' + termsAr(a1, d, 4).join(' + ') + ' + … (' + n + ' terms in total)?', 'The ' + ord(n) + ' term of the arithmetic sequence ' + termsAr(a1, d, 3).join(', ') + ', … is ' + an + '. What is the sum of its first ' + n + ' terms?']);
        cands = [C(n * (a1 + an), null, 'seq_nohalf'), C((a1 + an) / 2, null, 'seq_mean'), C((n * an) / 2, null, 'seq_lastonly'), C(((n + 1) * (2 * a1 + n * d)) / 2, null, 'seq_plus1')];
        hint = T('Pair the first and last terms: each pair has the same sum.', 'Объедините первый и последний члены в пары: у каждой пары одна и та же сумма.');
        sh = ['S = n(a₁ + aₙ)/2 = ' + n + '·(' + a1 + ' + ' + an + ')/2 = ' + N(ans) + '.', 'S = n(a₁ + aₙ)/2 = ' + n + '·(' + a1 + ' + ' + an + ')/2 = ' + N(ans) + '.'];
        steps = [['Last term: ' + aN(n) + ' = ' + a1 + ' + ' + (n - 1) + '·' + d + ' = ' + an + '.', 'Последний член: ' + aN(n) + ' = ' + a1 + ' + ' + (n - 1) + '·' + d + ' = ' + an + '.'], ['Average of the ends: (' + a1 + ' + ' + an + ')/2 = ' + N((a1 + an) / 2) + '.', 'Среднее крайних: (' + a1 + ' + ' + an + ')/2 = ' + N((a1 + an) / 2) + '.'], ['Sum = number of terms × average = ' + n + ' × ' + N((a1 + an) / 2) + ' = ' + N(ans) + '.', 'Сумма = число членов × среднее = ' + n + ' × ' + N((a1 + an) / 2) + ' = ' + N(ans) + '.']];
        detail = [['Gauss trick: write the sum forwards and backwards; every column adds up to a₁ + aₙ, there are n columns, and the double sum is counted twice, hence the division by 2.', 'Приём Гаусса: запишите сумму в прямом и обратном порядке; каждый столбец даёт a₁ + aₙ, столбцов n, а суммируем дважды — отсюда деление на 2.']];
      } else if (kind === 'sum_list') {
        const a1 = r.int(1, 8), d = r.int(2, 7), m = r.int(8, 25), last = a1 + (m - 1) * d;
        ans = (m * (a1 + last)) / 2; P = { kind, a1, d, m };
        stem = 'What is the value of ' + termsAr(a1, d, 3).join(' + ') + ' + … + ' + last + ' (each term is ' + d + ' more than the previous one)?';
        cands = [C(((m - 1) * (a1 + last)) / 2, null, 'seq_count'), C(m * (a1 + last), null, 'seq_nohalf'), C(a1 + last, null, 'seq_ends'), C(((m + 1) * (a1 + last)) / 2, null, 'seq_plus1')];
        hint = T('First find how many terms there are: (last − first)/d + 1.', 'Сначала найдите число членов: (последний − первый)/d + 1.');
        sh = ['Terms: (' + last + ' − ' + a1 + ')/' + d + ' + 1 = ' + m + '; sum = ' + m + '·(' + a1 + ' + ' + last + ')/2 = ' + N(ans) + '.', 'Число членов: (' + last + ' − ' + a1 + ')/' + d + ' + 1 = ' + m + '; сумма = ' + m + '·(' + a1 + ' + ' + last + ')/2 = ' + N(ans) + '.'];
        steps = [['Number of steps from ' + a1 + ' to ' + last + ': (' + last + ' − ' + a1 + ')/' + d + ' = ' + (m - 1) + '.', 'Число шагов от ' + a1 + ' до ' + last + ': (' + last + ' − ' + a1 + ')/' + d + ' = ' + (m - 1) + '.'], ['Number of terms = steps + 1 = ' + m + '.', 'Число членов = шаги + 1 = ' + m + '.'], ['Sum = ' + m + '·(' + a1 + ' + ' + last + ')/2 = ' + N(ans) + '.', 'Сумма = ' + m + '·(' + a1 + ' + ' + last + ')/2 = ' + N(ans) + '.']];
        detail = [['The classic trap is the count: from 1 to 10 there are 10 numbers, not 9. Always add 1 to the number of steps.', 'Классическая ловушка — подсчёт: от 1 до 10 есть 10 чисел, а не 9. К числу шагов всегда прибавляйте 1.']];
      } else if (kind === 'two_terms') {
        const d = r.intNot(-6, 8, [0]), a1 = r.int(-8, 12), p = r.int(2, 5), q = p + r.int(2, 5), rr = r.pick([1, 10, 12, 15, 20, 25].filter((x) => x !== p && x !== q));
        const x = a1 + (p - 1) * d, y = a1 + (q - 1) * d; ans = a1 + (rr - 1) * d; P = { kind, p, q, x, y, r: rr };
        const dd = (y - x) / (q - p + 1);
        stem = 'In an arithmetic sequence the ' + ord(p) + ' term is ' + fmt.neg(x) + ' and the ' + ord(q) + ' term is ' + fmt.neg(y) + '. What is the ' + ord(rr) + ' term?';
        cands = [C(y + (rr - q) * dd, null, 'seq_dcount'), C(x + (rr - q) * d, null, 'seq_wrongbase'), C(y + (rr - q + 1) * d, null, 'seq_plusc'), C(d, null, 'seq_donly')];
        hint = T('Between the two given terms there are q − p steps; the difference of the values is that many common differences.', 'Между двумя данными членами q − p шагов; разность значений равна стольким разностям прогрессии.');
        sh = ['d = (' + fmt.neg(y) + ' − ' + fmt.neg(x) + ')/' + (q - p) + ' = ' + fmt.neg(d) + '; ' + aN(rr) + ' = ' + fmt.neg(y) + ' + ' + (rr - q) + '·' + fmt.neg(d) + ' = ' + N(ans) + '.', 'd = (' + fmt.neg(y) + ' − ' + fmt.neg(x) + ')/' + (q - p) + ' = ' + fmt.neg(d) + '; ' + aN(rr) + ' = ' + fmt.neg(y) + ' + ' + (rr - q) + '·' + fmt.neg(d) + ' = ' + N(ans) + '.'];
        steps = [['From the ' + ord(p) + ' to the ' + ord(q) + ' term there are ' + q + ' − ' + p + ' = ' + (q - p) + ' steps.', 'От ' + p + '-го до ' + q + '-го члена ' + q + ' − ' + p + ' = ' + (q - p) + ' шагов.'], ['d = (' + fmt.neg(y) + ' − ' + fmt.neg(x) + ')/' + (q - p) + ' = ' + fmt.neg(d) + '.', 'd = (' + fmt.neg(y) + ' − ' + fmt.neg(x) + ')/' + (q - p) + ' = ' + fmt.neg(d) + '.'], ['From the ' + ord(q) + ' term to the ' + ord(rr) + ' term: ' + (rr - q) + ' steps, so ' + aN(rr) + ' = ' + fmt.neg(y) + ' + (' + (rr - q) + ')·' + fmt.neg(d) + ' = ' + N(ans) + '.', 'От ' + q + '-го до ' + rr + '-го члена: ' + (rr - q) + ' шагов, значит ' + aN(rr) + ' = ' + fmt.neg(y) + ' + (' + (rr - q) + ')·' + fmt.neg(d) + ' = ' + N(ans) + '.']];
        detail = [['You never need a₁: the difference of two terms equals (number of steps) × d. Count steps by subtracting positions, not by counting the positions themselves (' + q + ' − ' + p + ' = ' + (q - p) + ', not ' + (q - p + 1) + ').', 'Первый член не нужен: разность двух членов равна (число шагов) × d. Шаги считаются вычитанием номеров, а не числом самих позиций (' + q + ' − ' + p + ' = ' + (q - p) + ', а не ' + (q - p + 1) + ').']];
      } else {
        const d = r.int(2, 9), a1 = r.int(-5, 10), m = r.int(8, 40), val = a1 + (m - 1) * d;
        ans = m; P = { kind, a1, d, val };
        stem = 'The arithmetic sequence ' + termsAr(a1, d, 3).map(fmt.neg).join(', ') + ', … contains the number ' + fmt.neg(val) + '. Which term of the sequence is it?';
        cands = [C(m - 1, null, 'seq_nplus1'), C(val / d, null, 'seq_nov'), C(m + 1, null, 'seq_plusc')];
        cands.push(C((val + a1) / d, null, 'seq_mean'));
        hint = T('Solve a₁ + (n − 1)d = value for n.', 'Решите a₁ + (n − 1)d = значение относительно n.');
        sh = ['(' + fmt.neg(val) + ' − ' + fmt.neg(a1) + ')/' + d + ' + 1 = ' + m + ', so it is the ' + ord(m) + ' term.', '(' + fmt.neg(val) + ' − ' + fmt.neg(a1) + ')/' + d + ' + 1 = ' + m + ', значит, это ' + m + '-й член.'];
        steps = [['Set ' + fmt.neg(a1) + ' + (n − 1)·' + d + ' = ' + fmt.neg(val) + '.', 'Запишем ' + fmt.neg(a1) + ' + (n − 1)·' + d + ' = ' + fmt.neg(val) + '.'], ['(n − 1)·' + d + ' = ' + fmt.neg(val - a1) + ', so n − 1 = ' + (m - 1) + '.', '(n − 1)·' + d + ' = ' + fmt.neg(val - a1) + ', значит n − 1 = ' + (m - 1) + '.'], ['n = ' + m + '.', 'n = ' + m + '.']];
        detail = [['Distance from the first term = (n − 1) steps. After finding the number of steps, add 1 to get the position.', 'Расстояние от первого члена — это (n − 1) шагов. Найдя число шагов, прибавьте 1, чтобы получить номер.']];
      }
      return { params: P, stem: T(stem), choices: finish(r, ans, cands, step), hint, sol: sol(sh[0], sh[1], steps, detail) };
    },
    check(P) {
      if (P.kind === 'nth') {
        const t = termsAr(P.a1, P.d, P.n), { a1, d, n } = P;
        return { answer: t[n - 1], mistakes: { seq_off1: a1 + n * d, seq_offm: a1 + (n - 2) * d, seq_nd: n * d, seq_sumasterm: total(t) } };
      }
      if (P.kind === 'sum') {
        const t = termsAr(P.a1, P.d, P.n), { a1, d, n } = P, an = t[n - 1];
        return { answer: total(t), mistakes: { seq_nohalf: 2 * total(t), seq_mean: (a1 + an) / 2, seq_lastonly: (n * an) / 2, seq_plus1: total(termsAr(a1, d, n + 1)) } };
      }
      if (P.kind === 'sum_list') {
        const t = termsAr(P.a1, P.d, P.m), { a1, d, m } = P, last = t[m - 1];
        return { answer: total(t), mistakes: { seq_count: ((m - 1) * (a1 + last)) / 2, seq_nohalf: 2 * total(t), seq_ends: a1 + last, seq_plus1: ((m + 1) * (a1 + last)) / 2 } };
      }
      if (P.kind === 'two_terms') {
        let found = null;
        for (let d = -40; d <= 40; d++) for (let a1 = -100; a1 <= 100; a1++) { const t = termsAr(a1, d, Math.max(P.q, P.r)); if (t[P.p - 1] === P.x && t[P.q - 1] === P.y) found = { a1, d, t }; }
        const dd = (P.y - P.x) / (P.q - P.p + 1);
        return { answer: found.t[P.r - 1], mistakes: { seq_dcount: P.y + (P.r - P.q) * dd, seq_wrongbase: P.x + (P.r - P.q) * found.d, seq_plusc: P.y + (P.r - P.q + 1) * found.d, seq_donly: found.d } };
      }
      const t = termsAr(P.a1, P.d, 100); const m = t.indexOf(P.val) + 1;
      return { answer: m, mistakes: { seq_nplus1: m - 1, seq_nov: P.val / P.d, seq_plusc: m + 1, seq_mean: (P.val + P.a1) / P.d } };
    },
  });

  // ---------------------------------------------------------------- seq.geom
  BP.mistake('seq_exp', 'used the exponent n instead of n − 1', 'взяли показатель n вместо n − 1');
  BP.mistake('seq_arith', 'treated the sequence as arithmetic (added instead of multiplied)', 'считали последовательность арифметической (складывали вместо умножения)');
  BP.mistake('seq_noa1', 'forgot to multiply by the first term', 'забыли умножить на первый член');
  BP.mistake('seq_rn', 'multiplied the first term by r and by n−1 instead of using a power', 'умножили первый член на r и на n − 1 вместо степени');
  BP.mistake('seq_noroot', 'forgot to take the root of the quotient of the terms', 'забыли извлечь корень из отношения членов');
  BP.mistake('seq_divk', 'divided the quotient by the number of steps instead of taking a root', 'разделили отношение на число шагов вместо извлечения корня');
  BP.mistake('seq_diffonly', 'took the difference of the terms instead of their ratio', 'взяли разность членов вместо их отношения');
  BP.mistake('seq_gnodiv', 'forgot to divide by r − 1', 'забыли разделить на r − 1');
  BP.mistake('seq_glast', 'gave only the last term', 'назвали только последний член');
  BP.mistake('seq_signinf', 'used 1 + r instead of 1 − r in the denominator', 'взяли 1 + r вместо 1 − r в знаменателе');
  BP.mistake('seq_multinf', 'multiplied by 1 − r instead of dividing', 'умножили на 1 − r вместо деления');
  BP.mistake('seq_invinf', 'divided by r instead of by 1 − r', 'разделили на r вместо 1 − r');
  BP.mistake('seq_skipfirst', 'left out the first term', 'не учли первый член');
  BP.mistake('seq_n1', 'summed one term too few', 'сложили на один член меньше');
  BP.mistake('seq_n1p', 'summed one term too many', 'сложили на один член больше');

  BP.register({
    id: 'seq.geom',
    topic: 'sequences',
    type: T('Geometric sequences', 'Геометрическая прогрессия'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['nth', 'nth', 'ratio'] : diff === 2 ? ['nth', 'ratio', 'sum'] : ['sum', 'infinite', 'ratio', 'infinite']);
      let P, stem, ans, cands, hint, sh, steps, detail;
      if (kind === 'nth') {
        const half = diff === 3 && r.chance(0.5);
        const q = half ? 0.5 : r.pick(diff === 1 ? [2, 3] : [2, 3, -2, 4]), n = r.int(4, 7), a1 = half ? 64 : r.pick([1, 2, 3, 5]);
        ans = a1 * Math.pow(q, n - 1); P = { kind, a1, q, n };
        const t = termsGe(a1, q, 4);
        stem = r.pick(['The sequence ' + t.map((x) => fmt.neg(x)).join(', ') + ', … is geometric. What is its ' + ord(n) + ' term?', 'In a geometric sequence the first term is ' + a1 + ' and the common ratio is ' + fmt.neg(q) + '. What is ' + aN(n) + '?']);
        cands = [C(a1 * Math.pow(q, n), null, 'seq_exp'), C(a1 + (n - 1) * q, null, 'seq_arith'), C(Math.pow(q, n - 1), null, 'seq_noa1'), C(a1 * q * (n - 1), null, 'seq_rn')];
        hint = T('Each step multiplies by r; reaching the n-th term takes n − 1 multiplications.', 'Каждый шаг умножает на r; до n-го члена нужно n − 1 умножений.');
        sh = [aN(n) + ' = ' + a1 + '·' + fmt.neg(q) + fmt.sup(n - 1) + ' = ' + N(ans) + '.', aN(n) + ' = ' + a1 + '·' + fmt.neg(q) + fmt.sup(n - 1) + ' = ' + N(ans) + '.'];
        steps = [['First term ' + a1 + ', ratio ' + fmt.neg(q) + '.', 'Первый член ' + a1 + ', знаменатель ' + fmt.neg(q) + '.'], ['aₙ = a₁·rⁿ⁻¹, with n − 1 = ' + (n - 1) + '.', 'aₙ = a₁·rⁿ⁻¹, где n − 1 = ' + (n - 1) + '.'], [aN(n) + ' = ' + a1 + '·(' + fmt.neg(q) + ')' + fmt.sup(n - 1) + ' = ' + N(ans) + '.', aN(n) + ' = ' + a1 + '·(' + fmt.neg(q) + ')' + fmt.sup(n - 1) + ' = ' + N(ans) + '.']];
        detail = [['As in the arithmetic case, the first term uses 0 multiplications. Writing out the terms (' + t.map((x) => fmt.neg(x)).join(', ') + ', …) until the ' + ord(n) + ' is a safe alternative when n is small.', 'Как и в арифметическом случае, первый член получается без умножений. Если n мал, можно просто выписать члены (' + t.map((x) => fmt.neg(x)).join(', ') + ', …) до ' + n + '-го.']];
      } else if (kind === 'ratio') {
        const q = r.pick([2, 3, 4, 5]), k = r.pick([2, 3]), p = r.int(1, 4), a = r.pick([1, 2, 3, 5]) * 1, ap = a, aq = ap * Math.pow(q, k);
        ans = q; P = { kind, p, k, ap, aq };
        stem = 'In a geometric sequence with positive common ratio the ' + ord(p) + ' term is ' + ap + ' and the ' + ord(p + k) + ' term is ' + aq + '. What is the common ratio?';
        cands = [C(aq / ap, null, 'seq_noroot'), C((aq - ap) / k, null, 'seq_arith'), C(aq / ap / k, null, 'seq_divk'), C(aq - ap, null, 'seq_diffonly')];
        hint = T('Going from the ' + ord(p) + ' to the ' + ord(p + k) + ' term multiplies by r exactly ' + k + ' times.', 'От ' + p + '-го к ' + (p + k) + '-му члену мы умножаем на r ровно ' + k + ' раз(а).');
        sh = ['r' + fmt.sup(k) + ' = ' + aq + '/' + ap + ' = ' + aq / ap + ', so r = ' + q + '.', 'r' + fmt.sup(k) + ' = ' + aq + '/' + ap + ' = ' + aq / ap + ', значит r = ' + q + '.'];
        steps = [['Number of steps: ' + (p + k) + ' − ' + p + ' = ' + k + '.', 'Число шагов: ' + (p + k) + ' − ' + p + ' = ' + k + '.'], ['rᵏ = ' + aq + '/' + ap + ' = ' + aq / ap + ' with k = ' + k + '.', 'rᵏ = ' + aq + '/' + ap + ' = ' + aq / ap + ' при k = ' + k + '.'], ['r = ' + (k === 2 ? '√' : '∛') + (aq / ap) + ' = ' + q + ' (positive).', 'r = ' + (k === 2 ? '√' : '∛') + (aq / ap) + ' = ' + q + ' (положительное).']];
        detail = [['In an arithmetic sequence differences matter; in a geometric one quotients matter. The quotient of two terms ' + k + ' steps apart is r raised to the power ' + k + ', so you must take the ' + (k === 2 ? 'square' : 'cube') + ' root. The condition "positive ratio" removes the second root of the square-root case.', 'В арифметической прогрессии важны разности, в геометрической — частные. Отношение членов, отстоящих на ' + k + ' шага, равно r в степени ' + k + ', поэтому нужно извлечь корень ' + (k === 2 ? 'квадратный' : 'кубический') + '. Условие «положительный знаменатель» убирает второй корень.']];
      } else if (kind === 'sum') {
        const neg = diff === 3 && r.chance(0.4), q = neg ? -2 : r.pick([2, 3]), n = r.int(4, 7), a1 = r.pick([1, 2, 3, 4]);
        const t = termsGe(a1, q, n); ans = total(t); P = { kind, a1, q, n };
        stem = r.pick(['What is the sum of the first ' + n + ' terms of the geometric sequence ' + t.slice(0, 3).map((x) => fmt.neg(x)).join(', ') + ', …?', 'A geometric sequence has first term ' + a1 + ' and ratio ' + fmt.neg(q) + '. Find the sum of its first ' + n + ' terms.']);
        const Sf = (m) => (a1 * (Math.pow(q, m) - 1)) / (q - 1);
        cands = [C(Sf(n - 1), null, 'seq_n1'), C(a1 * (Math.pow(q, n) - 1), null, 'seq_gnodiv'), C(Sf(n + 1), null, 'seq_n1p'), C(t[n - 1], null, 'seq_glast')];
        hint = T('Use S = a₁(rⁿ − 1)/(r − 1), or add the terms one by one.', 'Используйте S = a₁(rⁿ − 1)/(r − 1) или просто складывайте члены.');
        sh = ['S = ' + a1 + '·(' + fmt.neg(q) + fmt.sup(n) + ' − 1)/(' + fmt.neg(q) + ' − 1) = ' + N(ans) + '.', 'S = ' + a1 + '·(' + fmt.neg(q) + fmt.sup(n) + ' − 1)/(' + fmt.neg(q) + ' − 1) = ' + N(ans) + '.'];
        steps = [['Terms: ' + t.map((x) => fmt.neg(x)).join(', ') + '.', 'Члены: ' + t.map((x) => fmt.neg(x)).join(', ') + '.'], ['Add them: ' + t.map((x) => fmt.neg(x)).join(' + ').replace(/\+ −/g, '− ') + ' = ' + N(ans) + '.', 'Складываем: ' + t.map((x) => fmt.neg(x)).join(' + ').replace(/\+ −/g, '− ') + ' = ' + N(ans) + '.'], ['Check with the formula: ' + a1 + '·(' + N(Math.pow(q, n)) + ' − 1)/' + fmt.neg(q - 1) + ' = ' + N(ans) + '.', 'Проверка по формуле: ' + a1 + '·(' + N(Math.pow(q, n)) + ' − 1)/' + fmt.neg(q - 1) + ' = ' + N(ans) + '.']];
        detail = [['With only ' + n + ' terms, adding by hand is as fast as the formula and cannot be mis-remembered. The formula comes from S − rS = a₁ − a₁rⁿ.', 'При ' + n + ' членах складывать вручную так же быстро, как применять формулу, и не нужно её помнить. Формула следует из S − rS = a₁ − a₁rⁿ.']];
      } else {
        const fr = r.pick([[1, 2], [1, 3], [2, 3], [3, 4], [-1, 2]]), q = fr[0] / fr[1], mult = fr[1] === 2 ? 2 : fr[1] === 3 ? 3 : 4;
        const a1 = mult * r.int(1, 4) * (fr[1] === 2 && fr[0] < 0 ? 3 : 1);
        ans = a1 / (1 - q); P = { kind, a1, num: fr[0], den: fr[1] };
        const rs = BP.F(fr[0], fr[1]).toString();
        stem = 'A geometric series has first term ' + a1 + ' and common ratio ' + rs + '. What is the sum of all its (infinitely many) terms?';
        cands = [C(a1 / (1 + q), null, 'seq_signinf'), C(a1 * (1 - q), null, 'seq_multinf'), C(a1 / q, null, 'seq_invinf'), C(a1 / (1 - q) - a1, null, 'seq_skipfirst')];
        hint = T('Since |r| < 1 the sum converges to a₁/(1 − r).', 'Так как |r| < 1, сумма сходится к a₁/(1 − r).');
        sh = ['S = a₁/(1 − r) = ' + a1 + '/(1 − ' + (fr[0] < 0 ? '(' + rs + ')' : rs) + ') = ' + N(ans) + '.', 'S = a₁/(1 − r) = ' + a1 + '/(1 − ' + (fr[0] < 0 ? '(' + rs + ')' : rs) + ') = ' + N(ans) + '.'];
        steps = [['|r| = ' + BP.F(Math.abs(fr[0]), fr[1]).toString() + ' < 1, so the series converges.', '|r| = ' + BP.F(Math.abs(fr[0]), fr[1]).toString() + ' < 1, поэтому ряд сходится.'], ['1 − r = ' + BP.F(fr[1] - fr[0], fr[1]).toString() + '.', '1 − r = ' + BP.F(fr[1] - fr[0], fr[1]).toString() + '.'], ['S = ' + a1 + ' ÷ ' + BP.F(fr[1] - fr[0], fr[1]).toString() + ' = ' + N(ans) + '.', 'S = ' + a1 + ' ÷ ' + BP.F(fr[1] - fr[0], fr[1]).toString() + ' = ' + N(ans) + '.']];
        detail = [['Sanity check: the partial sums ' + a1 + ', ' + N(a1 + a1 * q) + ', ' + N(a1 + a1 * q + a1 * q * q) + ', … approach ' + N(ans) + '. The sum must be near the first terms, never smaller than a₁ when r > 0.', 'Проверка здравым смыслом: частичные суммы ' + a1 + ', ' + N(a1 + a1 * q) + ', ' + N(a1 + a1 * q + a1 * q * q) + ', … приближаются к ' + N(ans) + '. При r > 0 сумма не может быть меньше a₁.']];
      }
      return { params: P, stem: T(stem), choices: finish(r, ans, cands), hint, sol: sol(sh[0], sh[1], steps, detail) };
    },
    check(P) {
      if (P.kind === 'nth') {
        const t = termsGe(P.a1, P.q, P.n), { a1, q, n } = P;
        return { answer: t[n - 1], mistakes: { seq_exp: a1 * Math.pow(q, n), seq_arith: a1 + (n - 1) * q, seq_noa1: Math.pow(q, n - 1), seq_rn: a1 * q * (n - 1) } };
      }
      if (P.kind === 'ratio') {
        let q = null; for (let c = 1; c <= 50; c++) if (P.ap * Math.pow(c, P.k) === P.aq) q = c;
        return { answer: q, mistakes: { seq_noroot: P.aq / P.ap, seq_arith: (P.aq - P.ap) / P.k, seq_divk: P.aq / P.ap / P.k, seq_diffonly: P.aq - P.ap } };
      }
      if (P.kind === 'sum') {
        const { a1, q, n } = P, t = termsGe(a1, q, n + 1);
        return { answer: total(t.slice(0, n)), mistakes: { seq_n1: total(t.slice(0, n - 1)), seq_gnodiv: a1 * (Math.pow(q, n) - 1), seq_n1p: total(t), seq_glast: t[n - 1] } };
      }
      const q = P.num / P.den, t = termsGe(P.a1, q, 400), s = total(t);
      return { answer: s, mistakes: { seq_signinf: P.a1 / (1 + q), seq_multinf: P.a1 * (1 - q), seq_invinf: P.a1 / q, seq_skipfirst: s - P.a1 } };
    },
  });

  // ---------------------------------------------------------------- seq.recursive
  BP.mistake('seq_early', 'stopped one step early', 'остановились на шаг раньше');
  BP.mistake('seq_late', 'went one step too far', 'сделали на шаг больше');
  BP.mistake('seq_noc', 'forgot to add the constant at each step', 'забыли прибавлять константу на каждом шаге');
  BP.mistake('seq_cn', 'multiplied only the first term and added the constants at the end', 'умножали только первый член, а константы прибавили в конце');
  BP.mistake('seq_shift', 'added n + 1 instead of n at each step (index shift)', 'прибавляли n + 1 вместо n на каждом шаге (сдвиг индекса)');
  BP.mistake('seq_ndiff', 'assumed a constant difference equal to the last increment', 'приняли разность постоянной, равной последнему приращению');
  BP.mistake('seq_fibsum', 'summed all terms instead of taking the last one', 'сложили все члены вместо последнего');
  BP.mistake('seq_dbl', 'doubled the previous term', 'удвоили предыдущий член');
  BP.mistake('seq_prev', 'gave the term just before the first one that exceeds the bound', 'назвали номер члена, стоящего перед первым превысившим границу');
  BP.mistake('seq_next', 'gave the position after the first term that exceeds the bound', 'назвали номер, следующий за первым членом, превысившим границу');
  BP.mistake('seq_val', 'gave the value of the term instead of its position', 'назвали значение члена вместо его номера');
  BP.mistake('seq_prevval', 'gave the value of the last term that is still too small', 'назвали значение последнего члена, который ещё слишком мал');

  BP.register({
    id: 'seq.recursive',
    topic: 'sequences',
    type: T('Recursively defined sequences', 'Рекуррентные последовательности'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['affine', 'add_n'] : diff === 2 ? ['affine', 'add_n', 'fib'] : ['affine', 'fib', 'add_n', 'exceed']);
      let P, stem, ans, cands, hint, sh, steps, detail;
      const rec = (rhs) => 'a' + fmt.sub('n+1') + ' = ' + rhs;
      if (kind === 'affine') {
        const a1 = r.int(1, 5), q = r.pick(diff === 1 ? [2, 3] : [2, 3, -2]), c = r.intNot(-3, 5, [0]), n = r.int(4, 6);
        let x = a1; const tr = [a1]; for (let i = 1; i < n + 1; i++) { x = q * x + c; tr.push(x); }
        ans = tr[n - 1]; P = { kind, a1, q, c, n };
        const rhs = fmt.neg(q) + 'a' + fmt.sub('n') + ' ' + (c < 0 ? M + ' ' + (-c) : '+ ' + c);
        stem = 'A sequence is defined by a' + fmt.sub('1') + ' = ' + a1 + ' and ' + rec(rhs) + ' for n ≥ 1. What is ' + aN(n) + '?';
        const early = tr[n - 2], late = tr[n];
        cands = [C(early, null, 'seq_early'), C(late, null, 'seq_late'), C(a1 * Math.pow(q, n - 1), null, 'seq_noc'), C(a1 * Math.pow(q, n - 1) + c * (n - 1), null, 'seq_cn')];
        hint = T('Compute the terms one by one and keep a list: a₂ from a₁, then a₃ from a₂, …', 'Вычисляйте члены по очереди и ведите список: a₂ из a₁, затем a₃ из a₂, …');
        sh = ['Terms: ' + tr.slice(0, n).map((v) => fmt.neg(v)).join(', ') + ' → ' + aN(n) + ' = ' + N(ans) + '.', 'Члены: ' + tr.slice(0, n).map((v) => fmt.neg(v)).join(', ') + ' → ' + aN(n) + ' = ' + N(ans) + '.'];
        steps = tr.slice(0, n).map((v, i) => i === 0 ? [aN(1) + ' = ' + a1 + '.', aN(1) + ' = ' + a1 + '.'] : [aN(i + 1) + ' = ' + fmt.neg(q) + '·' + fmt.neg(tr[i - 1]) + ' ' + (c < 0 ? M + ' ' + (-c) : '+ ' + c) + ' = ' + fmt.neg(v) + '.', aN(i + 1) + ' = ' + fmt.neg(q) + '·' + fmt.neg(tr[i - 1]) + ' ' + (c < 0 ? M + ' ' + (-c) : '+ ' + c) + ' = ' + fmt.neg(v) + '.']);
        detail = [['The rule is applied ' + (n - 1) + ' times to get ' + aN(n) + ' from a₁: count the applications, not the terms listed.', 'Правило применяется ' + (n - 1) + ' раз(а), чтобы получить ' + aN(n) + ' из a₁: считайте применения правила, а не выписанные члены.'], ['Do not try a closed formula: with small n the table of terms is faster and safer.', 'Не ищите явную формулу: при малом n таблица членов быстрее и надёжнее.']];
      } else if (kind === 'add_n') {
        const a1 = r.int(1, 6), k = r.pick([1, 2]), m = r.int(6, 9);
        let x = a1; const tr = [a1]; for (let i = 1; i < m + 1; i++) { x += k * i; tr.push(x); }
        ans = tr[m - 1]; P = { kind, a1, k, m };
        stem = 'A sequence is defined by a' + fmt.sub('1') + ' = ' + a1 + ' and ' + rec('a' + fmt.sub('n') + ' + ' + (k === 1 ? '' : k) + 'n') + ' for n ≥ 1. What is ' + aN(m) + '?';
        const shiftv = a1 + k * ((m * (m + 1)) / 2 - 1);
        cands = [C(tr[m - 2], null, 'seq_early'), C(tr[m], null, 'seq_late'), C(shiftv, null, 'seq_shift'), C(a1 + (m - 1) * k * (m - 1), null, 'seq_ndiff')];
        hint = T('The increment changes with n: the step from a₁ to a₂ adds ' + k + '·1, from a₂ to a₃ adds ' + k + '·2, …', 'Приращение зависит от n: от a₁ к a₂ прибавляется ' + k + '·1, от a₂ к a₃ — ' + k + '·2, …');
        sh = ['Terms: ' + tr.slice(0, m).join(', ') + ' → ' + aN(m) + ' = ' + ans + '.', 'Члены: ' + tr.slice(0, m).join(', ') + ' → ' + aN(m) + ' = ' + ans + '.'];
        steps = tr.slice(0, m).map((v, i) => i === 0 ? [aN(1) + ' = ' + a1 + '.', aN(1) + ' = ' + a1 + '.'] : [aN(i + 1) + ' = ' + aN(i) + ' + ' + k * i + ' = ' + v + '.', aN(i + 1) + ' = ' + aN(i) + ' + ' + k * i + ' = ' + v + '.']);
        detail = [['Closed form: ' + aN('m') + ' = a₁ + ' + (k === 1 ? '' : k + '·') + '(1 + 2 + … + (m − 1)) = ' + a1 + ' + ' + (k === 1 ? '' : k + '·') + (m * (m - 1)) / 2 + ' = ' + ans + '. The sum stops at m − 1, not m.', 'Явная формула: ' + aN('m') + ' = a₁ + ' + (k === 1 ? '' : k + '·') + '(1 + 2 + … + (m − 1)) = ' + a1 + ' + ' + (k === 1 ? '' : k + '·') + (m * (m - 1)) / 2 + ' = ' + ans + '. Сумма заканчивается на m − 1, а не на m.']];
      } else if (kind === 'fib') {
        const a1 = r.int(1, 4), a2 = r.int(1, 4), n = r.int(6, 9);
        const tr = [a1, a2]; for (let i = 2; i < n + 1; i++) tr.push(tr[i - 1] + tr[i - 2]);
        ans = tr[n - 1]; P = { kind, a1, a2, n };
        stem = 'A sequence satisfies a' + fmt.sub('1') + ' = ' + a1 + ', a' + fmt.sub('2') + ' = ' + a2 + ' and a' + fmt.sub('n+2') + ' = a' + fmt.sub('n+1') + ' + a' + fmt.sub('n') + '. What is ' + aN(n) + '?';
        cands = [C(tr[n - 2], null, 'seq_early'), C(tr[n], null, 'seq_late'), C(total(tr.slice(0, n)), null, 'seq_fibsum'), C(2 * tr[n - 2], null, 'seq_dbl')];
        hint = T('Each term is the sum of the previous two. List them.', 'Каждый член — сумма двух предыдущих. Выпишите их.');
        sh = ['Terms: ' + tr.slice(0, n).join(', ') + ' → ' + aN(n) + ' = ' + ans + '.', 'Члены: ' + tr.slice(0, n).join(', ') + ' → ' + aN(n) + ' = ' + ans + '.'];
        steps = tr.slice(0, n).map((v, i) => i < 2 ? [aN(i + 1) + ' = ' + v + '.', aN(i + 1) + ' = ' + v + '.'] : [aN(i + 1) + ' = ' + tr[i - 1] + ' + ' + tr[i - 2] + ' = ' + v + '.', aN(i + 1) + ' = ' + tr[i - 1] + ' + ' + tr[i - 2] + ' = ' + v + '.']);
        detail = [['Fibonacci-type sequences have no simple closed form that is worth using by hand; the list is the method. Number the terms as you write them to avoid stopping one step early or late.', 'У последовательностей типа Фибоначчи нет простой явной формулы, удобной вручную; метод — список. Нумеруйте члены по мере записи, чтобы не остановиться на шаг раньше или позже.']];
      } else {
        const a1 = r.pick([2, 3, 4]), c = r.pick([-1, 1, 2]), bound = r.pick([100, 200, 500]);
        const tr = [a1]; while (tr[tr.length - 1] <= bound) tr.push(2 * tr[tr.length - 1] + c);
        const idx = tr.length; ans = idx; P = { kind, a1, c, bound };
        stem = 'A sequence is defined by a' + fmt.sub('1') + ' = ' + a1 + ' and ' + rec('2a' + fmt.sub('n') + ' ' + (c < 0 ? M + ' ' + (-c) : '+ ' + c)) + '. What is the position n of the first term that is greater than ' + bound + '?';
        cands = [C(idx - 1, null, 'seq_prev'), C(idx + 1, null, 'seq_next'), C(tr[idx - 1], null, 'seq_val'), C(tr[idx - 2], null, 'seq_prevval')];
        hint = T('Generate terms until one exceeds the bound, and count their positions.', 'Выписывайте члены, пока один не превысит границу, и считайте номера.');
        sh = ['Terms: ' + tr.join(', ') + '. The first above ' + bound + ' is ' + aN(idx) + ' = ' + tr[idx - 1] + '.', 'Члены: ' + tr.join(', ') + '. Первый больше ' + bound + ' — это ' + aN(idx) + ' = ' + tr[idx - 1] + '.'];
        steps = [['Compute the terms: ' + tr.join(', ') + '.', 'Вычислим члены: ' + tr.join(', ') + '.'], ['Which is the first greater than ' + bound + '? The value ' + tr[idx - 1] + '.', 'Какой первый больше ' + bound + '? Значение ' + tr[idx - 1] + '.'], ['Its position is ' + idx + '.', 'Его номер — ' + idx + '.']];
        detail = [['Read the question carefully: it asks for the position, not for the value of the term. Because the terms roughly double, only a few steps are needed.', 'Внимательно читайте вопрос: нужен номер, а не значение члена. Так как члены почти удваиваются, шагов нужно немного.']];
      }
      return { params: P, stem: T(stem), choices: finish(r, ans, cands, 1), hint, sol: sol(sh[0], sh[1], steps, detail) };
    },
    check(P) {
      if (P.kind === 'affine') {
        const { a1, q, c, n } = P, k = c / (q - 1), cl = (m) => Math.pow(q, m - 1) * (a1 + k) - k;
        return { answer: cl(n), mistakes: { seq_early: cl(n - 1), seq_late: cl(n + 1), seq_noc: a1 * Math.pow(q, n - 1), seq_cn: a1 * Math.pow(q, n - 1) + c * (n - 1) } };
      }
      if (P.kind === 'add_n') {
        const { a1, k, m } = P, cl = (z) => a1 + (k * z * (z - 1)) / 2;
        return { answer: cl(m), mistakes: { seq_early: cl(m - 1), seq_late: cl(m + 1), seq_shift: a1 + k * ((m * (m + 1)) / 2 - 1), seq_ndiff: a1 + (m - 1) * k * (m - 1) } };
      }
      if (P.kind === 'fib') {
        const { a1, a2, n } = P, f = (m) => { let x = a1, y = a2; for (let i = 1; i < m; i++) { [x, y] = [y, x + y]; } return x; };
        let s = 0; for (let i = 1; i <= n; i++) s += f(i);
        return { answer: f(n), mistakes: { seq_early: f(n - 1), seq_late: f(n + 1), seq_fibsum: s, seq_dbl: 2 * f(n - 1) } };
      }
      const g = (m) => { let x = P.a1; for (let i = 1; i < m; i++) x = 2 * x + P.c; return x; };
      let n = 1; while (g(n) <= P.bound) n++;
      return { answer: n, mistakes: { seq_prev: n - 1, seq_next: n + 1, seq_val: g(n), seq_prevval: g(n - 1) } };
    },
  });

  // ---------------------------------------------------------------- seq.schedule
  BP.mistake('seq_fence', 'forgot to count the first event (fence-post error)', 'забыли посчитать первое событие (ошибка «забора»)');
  BP.mistake('seq_plus2', 'counted one event too many', 'посчитали на одно событие больше');
  BP.mistake('seq_hours', 'used whole hours only and ignored the leftover minutes', 'учли только целые часы и отбросили оставшиеся минуты');
  BP.mistake('seq_exclast', 'excluded both the first and the last event', 'исключили и первое, и последнее событие');
  BP.mistake('seq_slots', 'counted full hours on the clock face times events per hour', 'умножили число часов по циферблату на число событий в час');
  BP.mistake('seq_tlate', 'counted n steps from the first event instead of n − 1', 'отсчитали n шагов от первого события вместо n − 1');
  BP.mistake('seq_tearly', 'counted n − 2 steps instead of n − 1', 'отсчитали n − 2 шага вместо n − 1');
  BP.mistake('seq_tcarry_up', 'made a mistake of one hour when carrying the minutes (too late)', 'ошиблись на час при переносе минут (слишком поздно)');
  BP.mistake('seq_tcarry_dn', 'made a mistake of one hour when carrying the minutes (too early)', 'ошиблись на час при переносе минут (слишком рано)');
  const pad2 = (n) => (n < 10 ? '0' + n : String(n));
  const clock = (mins) => { const m = ((mins % 1440) + 1440) % 1440; return Math.floor(m / 60) + ':' + pad2(m % 60); };
  const clockP = (mins) => { const m = ((mins % 1440) + 1440) % 1440; return pad2(Math.floor(m / 60)) + ':' + pad2(m % 60); };
  const SCEN = [
    (st, step, en) => 'A cinema starts a film every ' + step + ' minutes. The first film starts at ' + st + ' and the last one must start no later than ' + en + '. How many films start in this period?',
    (st, step, en) => 'Buses on line 12 leave the terminal every ' + step + ' minutes, the first at ' + st + ' and the last at or before ' + en + '. How many buses leave the terminal?',
    (st, step, en) => 'A museum starts a guided tour every ' + step + ' minutes from ' + st + ' on. The last tour may start at ' + en + ' at the latest. How many tours start during the day?',
  ];
  BP.register({
    id: 'seq.schedule',
    topic: 'sequences',
    type: T('Schedules and counting events (fence-post)', 'Расписания и подсчёт событий («забор»)'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['shows'] : ['shows', 'shows', 'nth_time']);
      const step = r.pick([10, 12, 15, 20, 25, 30, 45]);
      const h0 = r.int(6, 10), m0 = r.pick([0, 5, 10, 15, 30, 45]), st = h0 * 60 + m0;
      if (kind === 'shows') {
        const k = r.int(14, 44), rem = diff === 1 ? 0 : r.int(1, step - 1);
        const en = st + k * step + rem; if (en >= 1440) throw new Error('late');
        const count = k + 1, T0 = en - st, x = T0 / step;
        const P = { kind, st, step, en };
        const per = 60 / step;
        const cands = [C(Math.floor(x), null, 'seq_fence'), C(Math.floor(x) + 2, null, 'seq_plus2'), C(Math.floor(Math.floor(T0 / 60) * per) + 1, null, 'seq_hours'), C((Math.floor(en / 60) - Math.floor(st / 60) + 1) * per, null, 'seq_slots'), C(Math.floor(x) - 1, null, 'seq_exclast')];
        const sc = r.pick(SCEN)(clock(st), step, clock(en));
        return {
          params: P, stem: T(sc), choices: finish(r, count, cands, 1),
          hint: T('Find how many steps fit between the first and last time, then remember that the first event is an extra one.', 'Найдите, сколько шагов умещается между первым и последним временем, и не забудьте, что первое событие — дополнительное.'),
          sol: sol('Time span ' + Math.floor(T0 / 60) + ' h ' + T0 % 60 + ' min = ' + T0 + ' min; ' + Math.floor(x) + ' full steps; ' + Math.floor(x) + ' + 1 = ' + count + '.', 'Промежуток ' + Math.floor(T0 / 60) + ' ч ' + T0 % 60 + ' мин = ' + T0 + ' мин; полных шагов ' + Math.floor(x) + '; ' + Math.floor(x) + ' + 1 = ' + count + '.',
            [['From ' + clock(st) + ' to ' + clock(en) + ' is ' + T0 + ' minutes.', 'От ' + clock(st) + ' до ' + clock(en) + ' — ' + T0 + ' минут.'], [T0 + ' ÷ ' + step + ' = ' + N(x) + ', so ' + Math.floor(x) + ' complete intervals fit.', T0 + ' ÷ ' + step + ' = ' + N(x) + ', значит, умещается ' + Math.floor(x) + ' полных интервала(ов).'], ['Number of events = intervals + 1 = ' + count + ' (the first event starts the count).', 'Число событий = интервалы + 1 = ' + count + ' (первое событие открывает счёт).']],
            [['Fence-post principle: n events have n − 1 gaps between them. Here the gaps are known, so add 1 to get the events.', 'Принцип забора: у n событий между ними n − 1 промежутков. Здесь известны промежутки, поэтому прибавляем 1, чтобы получить число событий.'], ['If the span is not an exact multiple of the step, round down: the last event cannot start after the deadline.', 'Если промежуток не кратен шагу, округляйте вниз: последнее событие не может начаться после крайнего срока.']]),
        };
      }
      const n = r.int(8, 22), t0 = st, tn = t0 + (n - 1) * step;
      if (tn >= 1380) throw new Error('late');
      const P = { kind, st, step, n };
      const ans = C(clockP(tn), clockP(tn));
      const cs = [C(clockP(t0 + n * step), null, 'seq_tlate'), C(clockP(t0 + (n - 2) * step), null, 'seq_tearly'), C(clockP(tn + 60), null, 'seq_tcarry_up'), C(clockP(tn - 60), null, 'seq_tcarry_dn')];
      cs.forEach((x) => { x.text = x.v; });
      return {
        params: P, stem: T('A bus leaves the depot every ' + step + ' minutes, the first at ' + clockP(st) + '. At what time does the ' + ord(n) + ' bus leave?'), choices: pick4(r, ans, cs, null),
        hint: T('Before the ' + ord(n) + ' bus there are ' + (n - 1) + ' intervals.', 'Перед ' + n + '-м автобусом ' + (n - 1) + ' интервалов.'),
        sol: sol(clockP(st) + ' + ' + (n - 1) + '·' + step + ' min = ' + clockP(tn) + '.', clockP(st) + ' + ' + (n - 1) + '·' + step + ' мин = ' + clockP(tn) + '.',
          [['Intervals before the ' + ord(n) + ' bus: ' + n + ' − 1 = ' + (n - 1) + '.', 'Интервалов до ' + n + '-го автобуса: ' + n + ' − 1 = ' + (n - 1) + '.'], [(n - 1) + '·' + step + ' = ' + (n - 1) * step + ' min = ' + Math.floor(((n - 1) * step) / 60) + ' h ' + ((n - 1) * step) % 60 + ' min.', (n - 1) + '·' + step + ' = ' + (n - 1) * step + ' мин = ' + Math.floor(((n - 1) * step) / 60) + ' ч ' + ((n - 1) * step) % 60 + ' мин.'], [clockP(st) + ' + ' + Math.floor(((n - 1) * step) / 60) + ' h ' + ((n - 1) * step) % 60 + ' min = ' + clockP(tn) + '.', clockP(st) + ' + ' + Math.floor(((n - 1) * step) / 60) + ' ч ' + ((n - 1) * step) % 60 + ' мин = ' + clockP(tn) + '.']],
          [['The arithmetic sequence of departure times has first term ' + clockP(st) + ' and difference ' + step + ' minutes. The n-th term needs n − 1 differences.', 'Времена отправления образуют арифметическую прогрессию с первым членом ' + clockP(st) + ' и разностью ' + step + ' минут. Для n-го члена нужно n − 1 разностей.'], ['Convert minutes to hours carefully (60, not 100): this is where one-hour slips come from.', 'Переводите минуты в часы аккуратно (60, а не 100): именно здесь возникают ошибки на час.']]),
      };
    },
    check(P) {
      if (P.kind === 'shows') {
        let c = 0; for (let t = P.st; t <= P.en; t += P.step) c++;
        const x = (P.en - P.st) / P.step, per = 60 / P.step;
        return { answer: c, mistakes: { seq_fence: Math.floor(x), seq_plus2: Math.floor(x) + 2, seq_hours: Math.floor(Math.floor((P.en - P.st) / 60) * per) + 1, seq_slots: (Math.floor(P.en / 60) - Math.floor(P.st / 60) + 1) * per, seq_exclast: Math.floor(x) - 1 } };
      }
      const times = []; for (let i = 0, t = P.st; i < P.n + 1; i++, t += P.step) times.push(t);
      const tn = times[P.n - 1];
      return { answer: clockP(tn), mistakes: { seq_tlate: clockP(times[P.n]), seq_tearly: clockP(times[P.n - 2]), seq_tcarry_up: clockP(tn + 60), seq_tcarry_dn: clockP(tn - 60) } };
    },
  });

  // ---------------------------------------------------------------- seq.real_life
  BP.mistake('seq_rl_term', 'gave the amount in the last period instead of the total', 'назвали величину в последнем периоде вместо общей суммы');
  BP.mistake('seq_rl_shift', 'started adding the increase already in the first period', 'начали прибавлять прирост уже с первого периода');
  BP.mistake('seq_rl_flat', 'multiplied the starting amount by the number of periods', 'умножили начальную величину на число периодов');
  BP.mistake('seq_rl_plus1', 'counted one period too many', 'посчитали на один период больше');
  BP.mistake('seq_rl_lin', 'added a fixed amount per period instead of doubling', 'добавляли фиксированную величину за период вместо удвоения');
  BP.mistake('seq_rl_period', 'forgot that doubling happens once per period, not once per hour', 'забыли, что удвоение происходит раз в период, а не раз в час');
  BP.mistake('seq_rl_times2', 'multiplied by 2 once per period instead of raising 2 to a power', 'умножали на 2 один раз за период вместо возведения 2 в степень');
  BP.mistake('seq_rl_simple', 'used simple growth (the same amount every year) instead of compounding', 'считали простой рост (одинаковая прибавка каждый год) вместо сложного');
  BP.mistake('seq_rl_minus1', 'counted one period too few', 'посчитали на один период меньше');
  BP.mistake('seq_rl_gain', 'gave only the gain instead of the final value', 'назвали только прирост вместо итогового значения');
  BP.mistake('seq_rl_goal', 'divided the target by the monthly amount without taking the start into account', 'разделили цель на ежемесячный взнос, не учтя начальную сумму');
  BP.mistake('seq_rl_gap', 'forgot to subtract the starting amount before dividing', 'не вычли начальную сумму перед делением');
  BP.mistake('seq_rl_oneextra', 'added one extra period after reaching the goal', 'добавили лишний период после достижения цели');

  const SC = [
    { k: 'seats', f: (a, d, n) => 'The first row of a theatre has ' + a + ' seats and each row has ' + d + ' more seats than the row in front of it. How many seats are there in the first ' + n + ' rows?' },
    { k: 'savings', f: (a, d, n) => 'Anna saves €' + a + ' in the first month and €' + d + ' more each month than in the previous month. How many euros has she saved in total after ' + n + ' months?' },
    { k: 'pages', f: (a, d, n) => 'A student reads ' + a + ' pages on the first day and ' + d + ' more pages each day than on the day before. How many pages does the student read in total in ' + n + ' days?' },
    { k: 'run', f: (a, d, n) => 'In week 1 Marco runs ' + a + ' km, and every following week he runs ' + d + ' km more than the week before. How many kilometres does he run in total over ' + n + ' weeks?' },
  ];
  BP.register({
    id: 'seq.real_life',
    topic: 'sequences',
    type: T('Sequences in real life', 'Последовательности в жизненных задачах'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['arith_sum', 'months_to_goal', 'doubling'] : diff === 2 ? ['arith_sum', 'months_to_goal', 'doubling', 'compound'] : ['arith_sum', 'compound', 'doubling', 'months_to_goal']);
      let P, stem, ans, cands, hint, sh, steps, detail;
      if (kind === 'arith_sum') {
        const a = r.int(8, 40), d = r.int(2, 8), n = r.pick([8, 10, 12, 15, 20]), sc = r.pick(SC);
        const t = termsAr(a, d, n); ans = total(t); P = { kind, a, d, n };
        stem = sc.f(a, d, n);
        cands = [C(t[n - 1], null, 'seq_rl_term'), C(n * a + (d * n * (n + 1)) / 2, null, 'seq_rl_shift'), C(n * a, null, 'seq_rl_flat'), C(total(termsAr(a, d, n + 1)), null, 'seq_rl_plus1')];
        hint = T('The amounts form an arithmetic sequence; the total is the sum of its first n terms.', 'Величины образуют арифметическую прогрессию; ответ — сумма первых n членов.');
        sh = ['Last term ' + t[n - 1] + '; sum = ' + n + '·(' + a + ' + ' + t[n - 1] + ')/2 = ' + N(ans) + '.', 'Последний член ' + t[n - 1] + '; сумма = ' + n + '·(' + a + ' + ' + t[n - 1] + ')/2 = ' + N(ans) + '.'];
        steps = [['First term ' + a + ', difference ' + d + ', ' + n + ' terms.', 'Первый член ' + a + ', разность ' + d + ', ' + n + ' членов.'], ['Last term = ' + a + ' + ' + (n - 1) + '·' + d + ' = ' + t[n - 1] + '.', 'Последний член = ' + a + ' + ' + (n - 1) + '·' + d + ' = ' + t[n - 1] + '.'], ['Sum = ' + n + '·(' + a + ' + ' + t[n - 1] + ')/2 = ' + N(ans) + '.', 'Сумма = ' + n + '·(' + a + ' + ' + t[n - 1] + ')/2 = ' + N(ans) + '.']];
        detail = [['The increase starts in the SECOND period: the first period is just ' + a + '. That is why the last term has n − 1 increases, not n.', 'Прирост начинается со ВТОРОГО периода: первый период равен просто ' + a + '. Поэтому в последнем члене n − 1 приростов, а не n.']];
      } else if (kind === 'months_to_goal') {
        const A = r.pick([100, 150, 200, 250, 300]), m = r.pick([25, 30, 40, 50, 60]), k = r.int(6, 24), goal = A + k * m;
        ans = k; P = { kind, A, m, goal };
        stem = 'Luca has €' + A + ' and saves €' + m + ' more every month. After how many months will he have exactly €' + fmt.int(goal) + '?';
        cands = [C(goal / m, null, 'seq_rl_goal'), C(k + 1, null, 'seq_rl_oneextra'), C((goal + A) / m, null, 'seq_rl_gap'), C(k - 1, null, 'seq_rl_minus1')];
        hint = T('First remove what he already has, then divide the rest by the monthly amount.', 'Сначала вычтите то, что у него уже есть, затем разделите остаток на ежемесячный взнос.');
        sh = ['(' + fmt.int(goal) + ' − ' + A + ')/' + m + ' = ' + k + ' months.', '(' + fmt.int(goal) + ' − ' + A + ')/' + m + ' = ' + k + ' мес.'];
        steps = [['Still to save: ' + fmt.int(goal) + ' − ' + A + ' = ' + fmt.int(goal - A) + '.', 'Осталось накопить: ' + fmt.int(goal) + ' − ' + A + ' = ' + fmt.int(goal - A) + '.'], ['Months: ' + fmt.int(goal - A) + ' ÷ ' + m + ' = ' + k + '.', 'Месяцев: ' + fmt.int(goal - A) + ' ÷ ' + m + ' = ' + k + '.'], ['Check: ' + A + ' + ' + k + '·' + m + ' = ' + fmt.int(goal) + '.', 'Проверка: ' + A + ' + ' + k + '·' + m + ' = ' + fmt.int(goal) + '.']];
        detail = [['The balance after k months is A + k·m (not A + (k + 1)·m): the starting amount counts as month 0. Setting up the equation A + k·m = goal avoids any fence-post doubt.', 'Баланс через k месяцев равен A + k·m (а не A + (k + 1)·m): начальная сумма — это нулевой месяц. Уравнение A + k·m = цель снимает любые сомнения насчёт «забора».']];
      } else if (kind === 'doubling') {
        const a = r.pick([3, 5, 10, 20]), h = r.pick([2, 3, 4]), k = r.int(3, 6), t = h * k;
        ans = a * Math.pow(2, k); P = { kind, a, h, t };
        stem = 'A culture contains ' + a + ' bacteria at 8:00 and the number doubles every ' + h + ' hours. How many bacteria are there ' + t + ' hours later?';
        cands = [C(a + a * k, null, 'seq_rl_lin'), C(a * Math.pow(2, t), null, 'seq_rl_period'), C(a * 2 * k, null, 'seq_rl_times2'), C(a * Math.pow(2, k + 1), null, 'seq_rl_plus1')];
        hint = T('How many doubling periods are there in ' + t + ' hours?', 'Сколько периодов удвоения содержится в ' + t + ' часах?');
        sh = [t + '/' + h + ' = ' + k + ' doublings: ' + a + '·2' + fmt.sup(k) + ' = ' + N(ans) + '.', t + '/' + h + ' = ' + k + ' удвоений: ' + a + '·2' + fmt.sup(k) + ' = ' + N(ans) + '.'];
        steps = [['Number of doublings: ' + t + ' ÷ ' + h + ' = ' + k + '.', 'Число удвоений: ' + t + ' ÷ ' + h + ' = ' + k + '.'], ['This is a geometric sequence with ratio 2.', 'Это геометрическая прогрессия со знаменателем 2.'], [a + '·2' + fmt.sup(k) + ' = ' + a + '·' + Math.pow(2, k) + ' = ' + N(ans) + '.', a + '·2' + fmt.sup(k) + ' = ' + a + '·' + Math.pow(2, k) + ' = ' + N(ans) + '.']];
        detail = [['Doubling is repeated multiplication, which grows far faster than adding the same amount each period. The exponent counts periods (here ' + k + '), not hours (' + t + ').', 'Удвоение — это повторное умножение, оно растёт гораздо быстрее, чем прибавление одной и той же величины. Показатель считает периоды (здесь ' + k + '), а не часы (' + t + ').']];
      } else {
        const pc = r.pick([10, 20]), n = r.pick(pc === 10 ? [2, 3, 4] : [2, 3]), a = r.pick([1000, 2000, 5000, 10000]) * (pc === 10 && n === 4 ? 10 : 1);
        const val = a * Math.pow(1 + pc / 100, n); if (!BP.m.isInt(val)) throw new Error('retry');
        ans = Math.round(val); P = { kind, a, pc, n };
        stem = 'A deposit of €' + fmt.int(a) + ' earns ' + pc + '% interest per year, and the interest is added to the deposit every year (compound interest). What is the value of the deposit after ' + n + ' years?';
        cands = [C(a * (1 + (pc * n) / 100), null, 'seq_rl_simple'), C(a * Math.pow(1 + pc / 100, n + 1), null, 'seq_rl_plus1'), C(a * Math.pow(1 + pc / 100, n - 1), null, 'seq_rl_minus1'), C(a * Math.pow(1 + pc / 100, n) - a, null, 'seq_rl_gain')];
        const tr = termsGe(a, 1 + pc / 100, n + 1);
        hint = T('Each year multiplies the amount by ' + (1 + pc / 100) + '.', 'Каждый год сумма умножается на ' + (1 + pc / 100) + '.');
        sh = ['€' + fmt.int(a) + '·' + (1 + pc / 100) + fmt.sup(n) + ' = €' + N(ans) + '.', '€' + fmt.int(a) + '·' + (1 + pc / 100) + fmt.sup(n) + ' = €' + N(ans) + '.'];
        steps = tr.map((v, i) => i === 0 ? ['Start: €' + fmt.int(a) + '.', 'Начало: €' + fmt.int(a) + '.'] : ['After year ' + i + ': €' + N(v) + '.', 'После ' + i + '-го года: €' + N(v) + '.']);
        detail = [['Compound growth is a geometric sequence with ratio ' + (1 + pc / 100) + '. After n years you multiply n times, so the exponent is n, not n + 1 or n − 1.', 'Сложный рост — геометрическая прогрессия со знаменателем ' + (1 + pc / 100) + '. За n лет вы умножаете n раз, поэтому показатель равен n, а не n + 1 или n − 1.'], ['Simple interest would add the same ' + fmt.int((a * pc) / 100) + ' every year; compounding adds interest on the interest too.', 'Простые проценты прибавляли бы одни и те же ' + fmt.int((a * pc) / 100) + ' каждый год; при сложных проценты начисляются и на проценты.']];
      }
      return { params: P, stem: T(stem), choices: finish(r, ans, cands, Math.max(1, Math.round(Math.abs(ans) * 0.05))), hint, sol: sol(sh[0], sh[1], steps, detail) };
    },
    check(P) {
      if (P.kind === 'arith_sum') {
        const t = termsAr(P.a, P.d, P.n), { a, d, n } = P;
        return { answer: total(t), mistakes: { seq_rl_term: t[n - 1], seq_rl_shift: total(termsAr(a + d, d, n)), seq_rl_flat: n * a, seq_rl_plus1: total(termsAr(a, d, n + 1)) } };
      }
      if (P.kind === 'months_to_goal') {
        let b = P.A, k = 0; while (b < P.goal) { b += P.m; k++; }
        return { answer: k, mistakes: { seq_rl_goal: P.goal / P.m, seq_rl_oneextra: k + 1, seq_rl_gap: (P.goal + P.A) / P.m, seq_rl_minus1: k - 1 } };
      }
      if (P.kind === 'doubling') {
        let x = P.a; for (let h = P.h; h <= P.t; h += P.h) x *= 2;
        const k = P.t / P.h;
        return { answer: x, mistakes: { seq_rl_lin: P.a + P.a * k, seq_rl_period: P.a * Math.pow(2, P.t), seq_rl_times2: P.a * 2 * k, seq_rl_plus1: x * 2 } };
      }
      let x = P.a; for (let i = 0; i < P.n; i++) x = x * (100 + P.pc) / 100;
      return { answer: Math.round(x), mistakes: { seq_rl_simple: P.a * (1 + (P.pc * P.n) / 100), seq_rl_plus1: (x * (100 + P.pc)) / 100, seq_rl_minus1: (x * 100) / (100 + P.pc), seq_rl_gain: x - P.a } };
    },
  });
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
