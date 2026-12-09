/* Analytic geometry templates (topic 'analytic'). Prefix an. / tags an_.
   Every distractor is a real, reproducible mistake; check() recomputes answers from the params with plain floats
   (cross-multiplication, Vieta, enumeration of lattice points) instead of the Frac arithmetic used in make(). */
(function (BP) {
  'use strict';
  const { T, fmt, S } = BP;
  const M = BP.m;
  const MN = fmt.MINUS;
  const sl = (se, sr, steps, det) => S(T(se, sr), steps.map((x) => T(x[0], x[1])), det.map((x) => T(x[0], x[1])));
  // number -> fraction text with true minus ("−3/2"); values here always have small denominators
  const fr = (v) => { for (let d = 1; d <= 72; d++) if (M.isInt(v * d)) return BP.F(Math.round(v * d), d).toString(); return fmt.num(v, 3); };
  const P = (v) => (v < 0 ? '(' + fmt.neg(v) + ')' : fr(v));
  const pt = (x, y) => '(' + fr(x) + ', ' + fr(y) + ')';
  const ct = (c) => (c === 0 ? '' : (c < 0 ? ' ' + MN + ' ' : ' + ') + fr(Math.abs(c)));
  // "y = mx + c" with m, c possibly fractional
  const eqT = (m, c) => { const t = fr(m); const mt = t === '1' ? '' : t === '−1' ? MN : /\//.test(t) ? '(' + t + ')' : t; return 'y = ' + mt + 'x' + ct(c); };
  // general form "Ax + By = C"
  const lin2 = (A, B, C) => fmt.term(A, 'x', true) + fmt.term(B, 'y', false) + ' = ' + fmt.neg(C);
  // no filler: when mistakes collide, pickDistractors throws and makeItem retries with a fresh sub-seed
  const mk = (r, ans, list, show) => {
    const c = { v: ans, text: show(ans) };
    const cands = list.filter((x) => Number.isFinite(x.v)).map((x) => Object.assign({}, x, { text: show(x.v) }));
    return [c, ...BP.pickDistractors(r, c, cands, 4, null)];
  };
  const sq = (v) => Math.round(v * v);
  // sqrt(n) in simplest form: 18 -> "3√2", 16 -> "4"
  const rad = (n) => { let a = 1, b = n; for (let f = Math.floor(Math.sqrt(n)); f > 1; f--) if (n % (f * f) === 0) { a = f; b = n / (f * f); break; } return b === 1 ? String(a) : (a === 1 ? '' : a) + '√' + b; };
  const showRad = (v) => rad(sq(v));
  const showPi = (v) => { const k = v / Math.PI; return /\//.test(fr(k)) ? fr(k).replace('/', 'π/') : (fr(k) === '1' ? '' : fr(k) === '−1' ? MN : fr(k)) + 'π'; };

  // ---------------------------------------------------------------- an.line_eq
  BP.mistake('an_inv', 'used run over rise (inverted the slope)', 'взяли отношение приращения x к приращению y (перевернули наклон)');
  BP.mistake('an_neg', 'made a sign error in the slope', 'ошиблись со знаком в наклоне');
  BP.mistake('an_perp', 'took the negative reciprocal of the slope', 'взяли наклон с обратным знаком и перевернули его (−1/m)');
  BP.mistake('an_c_for_m', 'gave the y-intercept instead of the slope', 'дали точку пересечения с осью y вместо наклона');
  BP.mistake('an_c_sign', 'took the intercept with the wrong sign', 'взяли свободный член с неверным знаком');
  BP.mistake('an_m_for_c', 'gave the slope instead of the intercept', 'дали наклон вместо свободного члена');
  BP.mistake('an_c_is_y1', 'took the y-coordinate of the first point as the intercept', 'приняли ординату первой точки за пересечение с осью y');
  BP.mistake('an_c_swap', 'swapped the slope and the intercept', 'поменяли местами наклон и свободный член');
  BP.mistake('an_x_nominus', 'forgot the minus sign when solving mx + c = 0 (gave c/m)', 'забыли минус при решении mx + c = 0 (получили c/m)');
  BP.mistake('an_x_is_c', 'gave the y-intercept instead of the x-intercept', 'дали пересечение с осью y вместо пересечения с осью x');
  BP.mistake('an_x_nodiv', 'forgot to divide by the slope (gave −c)', 'забыли разделить на наклон (дали −c)');
  BP.mistake('an_forgot_c', 'dropped the intercept and used y = mx', 'отбросили свободный член и использовали y = mx');

  BP.register({
    id: 'an.line_eq',
    topic: 'analytic',
    type: T('Line through two points (slope, intercepts, equation)', 'Прямая через две точки (наклон, пересечения, уравнение)'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['slope', 'yint'] : diff === 2 ? ['slope', 'yint', 'yat', 'eq'] : ['eq', 'xint', 'yat']);
      const q = diff === 1 ? 1 : r.pick([1, 2, 3]);
      let pn; do { pn = r.intNot(-4, 4, [0]); } while (M.gcd(pn, q) !== 1);
      const m = BP.F(pn, q);
      const c = kind === 'xint' ? pn * r.intNot(-2, 2, [0]) : r.intNot(-6, 6, [0]);
      let x1, x2, x0;
      do { x1 = q * r.intNot(-3, 3, [0]); x2 = x1 + q * r.intNot(-3, 3, [0]); x0 = q * r.intNot(-4, 4, [0]); } while (x2 === 0 || x0 === x1 || x0 === x2);
      const y = (x) => m.mul(x).add(c).val();
      const y1 = y(x1), y2 = y(x2), mv = m.val(), inv = 1 / mv;
      let ch;
      if (kind === 'eq') {
        const cc = { v: eqT(mv, c), text: eqT(mv, c) };
        const cands = [[inv, c, 'an_inv'], [-mv, c, 'an_neg'], [mv, -c, 'an_c_sign'], [c, mv, 'an_c_swap']].map(([a, b, tag]) => ({ v: eqT(a, b), text: eqT(a, b), tag }));
        ch = [cc, ...BP.pickDistractors(r, cc, cands, 4, null)];
      } else {
        const W = {
          slope: { ans: mv, list: [{ v: inv, tag: 'an_inv' }, { v: -mv, tag: 'an_neg' }, { v: c, tag: 'an_c_for_m' }, { v: -inv, tag: 'an_perp' }] },
          yint: { ans: c, list: [{ v: -c, tag: 'an_c_sign' }, { v: mv, tag: 'an_m_for_c' }, { v: y1, tag: 'an_c_is_y1' }, { v: y1 - x1 * inv, tag: 'an_inv' }] },
          xint: { ans: -c / mv, list: [{ v: c / mv, tag: 'an_x_nominus' }, { v: c, tag: 'an_x_is_c' }, { v: -c * mv, tag: 'an_inv' }, { v: -c, tag: 'an_x_nodiv' }] },
          yat: { ans: y(x0), list: [{ v: mv * x0, tag: 'an_forgot_c' }, { v: -mv * x0 + c, tag: 'an_neg' }, { v: x0 * inv + c, tag: 'an_inv' }, { v: mv * x0 - c, tag: 'an_c_sign' }] },
        }[kind];
        ch = mk(r, W.ans, W.list, fr);
      }
      const A = pt(x1, y1), B = pt(x2, y2), w = r.int(0, 2);
      const stem = {
        slope: ['What is the slope of the straight line through the points ' + A + ' and ' + B + '?', 'The graph of a linear function passes through ' + A + ' and ' + B + '. What is its slope?', 'On a map a straight road runs from ' + A + ' to ' + B + ' (coordinates in km). By how many km does y change per 1 km along x?'],
        yint: ['A straight line passes through ' + A + ' and ' + B + '. At what value of y does it cross the y-axis?', 'The linear function f satisfies f(' + fr(x1) + ') = ' + fr(y1) + ' and f(' + fr(x2) + ') = ' + fr(y2) + '. What is f(0)?', 'The line through ' + A + ' and ' + B + ' has equation y = mx + c. What is c?'],
        xint: ['At what value of x does the line through ' + A + ' and ' + B + ' cross the x-axis?', 'The linear function f satisfies f(' + fr(x1) + ') = ' + fr(y1) + ' and f(' + fr(x2) + ') = ' + fr(y2) + '. For which x is f(x) = 0?', 'The line through ' + A + ' and ' + B + ' meets the x-axis at the point (a, 0). What is a?'],
        yat: ['A line passes through ' + A + ' and ' + B + '. What is the y-coordinate of its point with x-coordinate ' + fr(x0) + '?', 'The linear function f satisfies f(' + fr(x1) + ') = ' + fr(y1) + ' and f(' + fr(x2) + ') = ' + fr(y2) + '. What is f(' + fr(x0) + ')?', 'The line through ' + A + ' and ' + B + ' also passes through the point (' + fr(x0) + ', k). What is k?'],
        eq: ['Which equation describes the line through ' + A + ' and ' + B + '?', 'Which of the following is the equation of the straight line passing through ' + A + ' and ' + B + '?', 'Write the line through ' + A + ' and ' + B + ' in the form y = mx + c. Which is correct?'],
      }[kind][w];
      const mS = fr(mv), cS = fr(c), X = x2 - x1, Yd = y2 - y1;
      const K = {
        slope: [['The slope is m = ' + mS + '.', 'Наклон равен m = ' + mS + '.'], ['Slope = rise over run: how much y changes when x increases by 1.', 'Наклон — это «подъём на пробег»: на сколько меняется y при увеличении x на 1.'], ['A frequent trap is to put the x-difference on top (run over rise) or to subtract the coordinates in different orders in numerator and denominator. Keep the same order, point 2 minus point 1, in both.', 'Типичные ловушки: поставить разность x в числитель или вычитать координаты в разном порядке. В числителе и знаменателе берите один порядок: точка 2 минус точка 1.']],
        yint: [['Intercept c = y₁ − m·x₁ = ' + cS + '.', 'Свободный член c = y₁ − m·x₁ = ' + cS + '.'], ['The y-intercept is the value of y at x = 0, which is the constant c in y = mx + c.', 'Пересечение с осью y — значение y при x = 0, то есть константа c в y = mx + c.'], ['Do not take the y-coordinate of one of the given points: it is the y-intercept only when that point has x = 0.', 'Не берите ординату одной из данных точек: она равна пересечению с осью y, только если у точки x = 0.']],
        xint: [['Solve m·x + c = 0: x = −c/m = ' + fr(-c / mv) + '.', 'Решаем m·x + c = 0: x = −c/m = ' + fr(-c / mv) + '.'], ['A point on the x-axis has y = 0, so set m·x + c = 0 and solve for x.', 'У точки на оси x значение y = 0, поэтому решаем m·x + c = 0 относительно x.'], ['Two traps: forgetting the minus sign (c/m) and forgetting to divide by the slope (−c). Check: substitute x back and see that y = 0.', 'Две ловушки: потерять минус (c/m) и забыть поделить на наклон (−c). Проверка: подставьте x обратно, должно получиться y = 0.']],
        yat: [['y = m·x + c = ' + fr(y(x0)) + ' at x = ' + fr(x0) + '.', 'y = m·x + c = ' + fr(y(x0)) + ' при x = ' + fr(x0) + '.'], ['Once m and c are known, any point of the line is found by substituting its x.', 'Когда m и c найдены, любая точка прямой получается подстановкой её x.'], ['Do not forget the constant c, and keep the sign of x (' + fr(x0) + ') inside the product.', 'Не забывайте константу c и знак x (' + fr(x0) + ') внутри произведения.']],
        eq: [['The line is ' + eqT(mv, c) + '.', 'Прямая: ' + eqT(mv, c) + '.'], ['Find m, then c, then write y = mx + c. A quick check: both given points must satisfy the equation.', 'Находим m, затем c, затем пишем y = mx + c. Быстрая проверка: обе данные точки должны удовлетворять уравнению.'], ['Wrong options come from an inverted slope, a wrong sign of the slope or of c, or swapping m and c. Substituting one point into each option removes them quickly.', 'Неверные варианты получаются из перевёрнутого или неверного по знаку наклона, неверного знака c или перестановки m и c. Подстановка одной точки в каждый вариант быстро их отсеивает.']],
      }[kind];
      const steps = [
        ['Slope m = (y₂ − y₁)/(x₂ − x₁) = (' + P(y2) + ' − ' + P(y1) + ')/(' + P(x2) + ' − ' + P(x1) + ') = ' + fr(Yd) + '/' + fr(X) + ' = ' + mS + '.', 'Наклон m = (y₂ − y₁)/(x₂ − x₁) = (' + P(y2) + ' − ' + P(y1) + ')/(' + P(x2) + ' − ' + P(x1) + ') = ' + fr(Yd) + '/' + fr(X) + ' = ' + mS + '.'],
        ['Substitute ' + A + ' into y = mx + c: ' + P(y1) + ' = ' + P(mv) + '·' + P(x1) + ' + c, so c = ' + cS + '.', 'Подставляем ' + A + ' в y = mx + c: ' + P(y1) + ' = ' + P(mv) + '·' + P(x1) + ' + c, откуда c = ' + cS + '.'],
        ['The line is ' + eqT(mv, c) + '.', 'Прямая: ' + eqT(mv, c) + '.'],
        K[0],
      ];
      return {
        params: { kind, x1, y1, x2, y2, x0 },
        stem: T(stem),
        choices: ch,
        hint: T('Find the slope first: change in y divided by change in x, subtracting in the same order.', 'Сначала найдите наклон: приращение y делим на приращение x, вычитая в одном порядке.'),
        sol: sl(K[0][0], K[0][1], steps, [K[1], K[2]]),
      };
    },
    check({ kind, x1, y1, x2, y2, x0 }) {
      const m = (y2 - y1) / (x2 - x1), c = (x2 * y1 - x1 * y2) / (x2 - x1);
      if (kind === 'slope') return { answer: m, mistakes: { an_inv: 1 / m, an_neg: -m, an_c_for_m: c, an_perp: -1 / m } };
      if (kind === 'yint') return { answer: c, mistakes: { an_c_sign: -c, an_m_for_c: m, an_c_is_y1: y1, an_inv: y1 - x1 / m } };
      if (kind === 'xint') return { answer: -c / m, mistakes: { an_x_nominus: c / m, an_x_is_c: c, an_inv: -c * m, an_x_nodiv: -c } };
      if (kind === 'yat') return { answer: m * x0 + c, mistakes: { an_forgot_c: m * x0, an_neg: -m * x0 + c, an_inv: x0 / m + c, an_c_sign: m * x0 - c } };
      return { answer: eqT(m, c), mistakes: { an_inv: eqT(1 / m, c), an_neg: eqT(-m, c), an_c_sign: eqT(m, -c), an_c_swap: eqT(c, m) } };
    },
  });

  // ---------------------------------------------------------------- an.par_perp
  BP.mistake('an_use_perp', 'used the negative reciprocal slope (the perpendicular condition) for a parallel line', 'взяли наклон перпендикулярной прямой (−1/s) для параллельной');
  BP.mistake('an_use_par', 'used equal slopes (the parallel condition) for a perpendicular line', 'взяли равные наклоны (условие параллельности) для перпендикулярной прямой');
  BP.mistake('an_neg_only', 'only changed the sign of the slope', 'лишь поменяли знак у наклона');
  BP.mistake('an_recip_only', 'only inverted the slope, without changing its sign', 'лишь перевернули наклон, не поменяв знак');
  BP.mistake('an_k_sign', 'lost the minus sign when turning −k/b into the slope', 'потеряли минус при переходе от −k/b к наклону');
  BP.mistake('an_k_copy', 'copied the x-coefficient of the other line', 'просто скопировали коэффициент при x у другой прямой');
  BP.mistake('an_c_is_y0', 'took the y-coordinate of the given point as the intercept', 'приняли ординату заданной точки за пересечение с осью y');
  BP.mistake('an_c_pt_sign', 'made a sign error when finding the intercept from the point', 'ошиблись со знаком при вычислении свободного члена по точке');

  const relS = (rel, s) => ({ par: s, perp: BP.F(-1).div(s), neg: s.neg(), recip: BP.F(1).div(s) })[rel];
  const relN = (rel, s) => ({ par: s, perp: -1 / s, neg: -s, recip: 1 / s })[rel];
  const RELN = { par: ['parallel', 'параллельны'], perp: ['perpendicular', 'перпендикулярны'] };

  BP.register({
    id: 'an.par_perp',
    topic: 'analytic',
    type: T('Parallel and perpendicular lines', 'Параллельные и перпендикулярные прямые'),
    make(r, diff) {
      const variant = diff === 1 ? 'k' : diff === 2 ? r.pick(['k', 'yint', 'yint']) : r.pick(['eq', 'bisector']);
      const rel = variant === 'bisector' ? 'perp' : diff === 1 ? 'par' : r.pick(['par', 'perp']);
      const [pn, q] = r.pick([[2, 1], [3, 1], [1, 2], [1, 3], [3, 2], [2, 3], [4, 1], [1, 4]]);
      const p = r.sign() * pn, s1 = BP.F(p, q), sg = r.sign();
      const A1 = sg * p, B1 = -sg * q, other = rel === 'par' ? ['perp', 'neg', 'recip'] : ['par', 'neg', 'recip'];
      const rn = RELN[rel];
      const pq = pn * q, base = pq * (pq <= 4 ? r.int(1, 2) : 1) * r.sign();
      let P0, stem, params, ch, solv;
      if (variant === 'k') {
        const B2 = base;
        let C1, C2; do { C1 = r.int(-6, 6); C2 = r.int(-6, 6); } while (rel === 'par' && C2 * B1 === B2 * C1);
        const kOf = (s) => -B2 * s.val(), K = kOf(relS(rel, s1));
        ch = mk(r, K, [...other.map((o, i) => ({ v: kOf(relS(o, s1)), tag: ['an_use_' + (rel === 'par' ? 'perp' : 'par'), 'an_neg_only', 'an_recip_only'][i] })), { v: -K, tag: 'an_k_sign' }, { v: A1, tag: 'an_k_copy' }], fr);
        const l2 = 'kx' + fmt.term(B2, 'y') + ' = ' + fmt.neg(C2);
        stem = [
          'For which value of k are the lines ' + lin2(A1, B1, C1) + ' and ' + l2 + ' ' + (rel === 'par' ? 'parallel' : 'perpendicular') + '?',
          'The lines ' + lin2(A1, B1, C1) + ' and ' + l2 + (rel === 'par' ? ' never meet. What is k?' : ' meet at a right angle. What is k?'),
          'Find k such that ' + l2 + ' is ' + (rel === 'par' ? 'parallel' : 'perpendicular') + ' to ' + lin2(A1, B1, C1) + '.',
        ][r.int(0, 2)];
        params = { variant, rel, p, q, A1, B1, B2 };
        solv = sl('Slope of the first line = ' + fr(s1.val()) + ', slope of the second = −k/' + fr(B2) + '; ' + (rel === 'par' ? 'equal' : 'product −1') + ' gives k = ' + fr(K) + '.', 'Наклон первой прямой = ' + fr(s1.val()) + ', второй = −k/' + fr(B2) + '; ' + (rel === 'par' ? 'равенство' : 'произведение −1') + ' даёт k = ' + fr(K) + '.', [
          ['For Ax + By = C the slope is −A/B. First line: −(' + fr(A1) + ')/(' + fr(B1) + ') = ' + fr(s1.val()) + '.', 'Для Ax + By = C наклон равен −A/B. Первая прямая: −(' + fr(A1) + ')/(' + fr(B1) + ') = ' + fr(s1.val()) + '.'],
          ['Second line: slope = −k/' + fr(B2) + '.', 'Вторая прямая: наклон = −k/' + fr(B2) + '.'],
          rel === 'par' ? ['Parallel lines have equal slopes: −k/' + fr(B2) + ' = ' + fr(s1.val()) + '.', 'У параллельных прямых наклоны равны: −k/' + fr(B2) + ' = ' + fr(s1.val()) + '.'] : ['Perpendicular lines have slopes with product −1, so the second slope is −1/(' + fr(s1.val()) + ') = ' + fr(relN('perp', s1.val())) + '.', 'У перпендикулярных прямых произведение наклонов равно −1, значит наклон второй равен −1/(' + fr(s1.val()) + ') = ' + fr(relN('perp', s1.val())) + '.'],
          ['Solve for k: k = ' + fr(K) + '.', 'Решаем относительно k: k = ' + fr(K) + '.'],
        ], [
          ['Parallel: s₂ = s₁. Perpendicular: s₂ = −1/s₁ (negative reciprocal). Changing only the sign or only inverting is not enough for perpendicularity.', 'Параллельность: s₂ = s₁. Перпендикулярность: s₂ = −1/s₁ (отрицательная обратная величина). Одной смены знака или одного переворота недостаточно.'],
          ['In Ax + By = C the slope is −A/B, with a minus: losing it turns k into −k.', 'В Ax + By = C наклон равен −A/B, с минусом: потеряв его, получим −k вместо k.'],
        ]);
      } else {
        // a point P0 and the base slope s1; the new line has slope s2 = relation(s1)
        let M0, A0, B0, mid = false;
        if (variant === 'bisector') {
          const a1 = r.int(1, 2);
          M0 = [base, r.int(-6, 6)]; A0 = [M0[0] - q * a1, M0[1] - p * a1]; B0 = [M0[0] + q * a1, M0[1] + p * a1]; mid = true;
        } else M0 = [base, r.int(-6, 6)];
        const s2 = relS(rel, s1), cOf = (s) => M0[1] - s.val() * M0[0], c2 = cOf(s2);
        const slopes = other;
        const tags = ['an_use_' + (rel === 'par' ? 'perp' : 'par'), 'an_neg_only', 'an_recip_only'];
        const t4 = { v: M0[1] + s2.val() * M0[0], tag: 'an_c_pt_sign' };
        const t5 = { v: M0[1], tag: 'an_c_is_y0' };
        const gen = r.chance(0.5), t0 = r.int(-5, 5);
        const L1 = gen ? lin2(A1, B1, r.int(-6, 6)) : eqT(s1.val(), t0);
        if (variant === 'eq') {
          const E = (s, c) => eqT(s.val(), c);
          const cc = { v: E(s2, c2), text: E(s2, c2) };
          const cands = [...slopes.map((o, i) => ({ v: E(relS(o, s1), cOf(relS(o, s1))), tag: tags[i] })), { v: E(s2, t4.v), tag: t4.tag }, { v: E(s2, t5.v), tag: t5.tag }].map((x) => Object.assign(x, { text: x.v }));
          ch = [cc, ...BP.pickDistractors(r, cc, cands, 4, null)];
        } else ch = mk(r, c2, [...slopes.map((o, i) => ({ v: cOf(relS(o, s1)), tag: tags[i] })), t4, t5], fr);
        const lineName = gen ? L1 : L1;
        if (variant === 'bisector') stem = ['The segment AB has endpoints A' + pt(...A0) + ' and B' + pt(...B0) + '. At what value of y does the perpendicular bisector of AB cross the y-axis?', 'Let A' + pt(...A0) + ' and B' + pt(...B0) + '. The line through the midpoint of AB perpendicular to AB meets the y-axis at y = ?'][r.int(0, 1)];
        else if (variant === 'yint') stem = [
          'The line ℓ passes through the point ' + pt(...M0) + ' and is ' + rn[0] + ' to the line ' + lineName + '. At what value of y does ℓ cross the y-axis?',
          'A line through ' + pt(...M0) + ' is ' + rn[0] + ' to ' + lineName + '. What is its y-intercept?',
        ][r.int(0, 1)];
        else stem = [
          'Which of the following is the equation of the line through ' + pt(...M0) + ' that is ' + rn[0] + ' to ' + lineName + '?',
          'The line ℓ is ' + rn[0] + ' to ' + lineName + ' and passes through ' + pt(...M0) + '. Which equation describes ℓ?',
        ][r.int(0, 1)];
        params = { variant, rel, p, q, M0, A0, B0, gen };
        const sL = fr(s1.val()), s2S = fr(s2.val());
        const first = mid ? ['Slope of AB = (' + P(B0[1]) + ' − ' + P(A0[1]) + ')/(' + P(B0[0]) + ' − ' + P(A0[0]) + ') = ' + sL + '. Midpoint M = ' + pt(...M0) + '.', 'Наклон AB = (' + P(B0[1]) + ' − ' + P(A0[1]) + ')/(' + P(B0[0]) + ' − ' + P(A0[0]) + ') = ' + sL + '. Середина M = ' + pt(...M0) + '.'] : ['The slope of the given line is ' + sL + (gen ? ' (for Ax + By = C it is −A/B).' : '.'), 'Наклон заданной прямой равен ' + sL + (gen ? ' (для Ax + By = C он равен −A/B).' : '.')];
        solv = sl('New slope ' + s2S + '; c = ' + fr(M0[1]) + ' − (' + s2S + ')·' + P(M0[0]) + ' = ' + fr(c2) + '.', 'Новый наклон ' + s2S + '; c = ' + fr(M0[1]) + ' − (' + s2S + ')·' + P(M0[0]) + ' = ' + fr(c2) + '.', [
          first,
          [rel === 'par' ? 'A parallel line keeps the slope: ' + s2S + '.' : 'A perpendicular line has the negative reciprocal slope: −1/(' + sL + ') = ' + s2S + '.', rel === 'par' ? 'Параллельная прямая сохраняет наклон: ' + s2S + '.' : 'У перпендикулярной прямой наклон — отрицательная обратная величина: −1/(' + sL + ') = ' + s2S + '.'],
          ['Through ' + pt(...M0) + ': c = y − s·x = ' + fr(M0[1]) + ' − (' + s2S + ')·' + P(M0[0]) + ' = ' + fr(c2) + '.', 'Через ' + pt(...M0) + ': c = y − s·x = ' + fr(M0[1]) + ' − (' + s2S + ')·' + P(M0[0]) + ' = ' + fr(c2) + '.'],
          ['The line is ' + eqT(s2.val(), c2) + '; its y-intercept is ' + fr(c2) + '.', 'Прямая: ' + eqT(s2.val(), c2) + '; её пересечение с осью y равно ' + fr(c2) + '.'],
        ], [
          ['Slope rules: parallel = same slope; perpendicular = negative reciprocal (flip AND change sign). Sign-only and flip-only slopes are the typical wrong options.', 'Правила наклонов: параллельные — одинаковые; перпендикулярные — отрицательная обратная величина (перевернуть И сменить знак). Только знак или только переворот — типичные неверные варианты.'],
          ['After the slope, c = y₀ − s·x₀. Adding instead of subtracting s·x₀ gives a wrong sign. Check by substituting the point into the final equation.', 'После наклона c = y₀ − s·x₀. Если прибавить s·x₀ вместо вычитания, знак будет неверным. Проверьте подстановкой точки в итоговое уравнение.'],
        ]);
      }
      return { params, stem: T(stem), choices: ch, hint: T('Parallel: equal slopes. Perpendicular: the slopes multiply to −1.', 'Параллельные: равные наклоны. Перпендикулярные: произведение наклонов равно −1.'), sol: solv };
    },
    check(pr) {
      const { variant, rel, p, q } = pr, s1 = p / q;
      const flip = rel === 'par' ? 'perp' : 'par';
      if (variant === 'k') {
        const { B2 } = pr, kOf = (rl) => -B2 * relN(rl, s1), K = kOf(rel);
        return { answer: K, mistakes: { ['an_use_' + flip]: kOf(flip), an_neg_only: kOf('neg'), an_recip_only: kOf('recip'), an_k_sign: -K, an_k_copy: pr.A1 } };
      }
      const [x0, y0] = pr.M0, cOf = (rl) => y0 - relN(rl, s1) * x0, s2 = relN(rel, s1);
      const fin = (c) => (variant === 'eq' ? eqT(s2, c) : c);
      const fin2 = (rl) => (variant === 'eq' ? eqT(relN(rl, s1), cOf(rl)) : cOf(rl));
      if (variant === 'bisector') return { answer: fin(cOf('perp')), mistakes: { an_use_par: cOf('par'), an_neg_only: cOf('neg'), an_recip_only: cOf('recip'), an_c_pt_sign: y0 + s2 * x0, an_c_is_y0: y0 } };
      return { answer: fin(cOf(rel)), mistakes: { ['an_use_' + flip]: fin2(flip), an_neg_only: fin2('neg'), an_recip_only: fin2('recip'), an_c_pt_sign: fin(y0 + s2 * x0), an_c_is_y0: fin(y0) } };
    },
  });

  // ---------------------------------------------------------------- an.dist_mid
  BP.mistake('an_dist_nosqrt', 'forgot the square root (gave dx² + dy²)', 'забыли извлечь корень (дали dx² + dy²)');
  BP.mistake('an_dist_manh', 'added the two differences instead of using Pythagoras', 'сложили две разности вместо теоремы Пифагора');
  BP.mistake('an_dist_sumc', 'added the coordinates instead of subtracting them', 'сложили координаты вместо вычитания');
  BP.mistake('an_dist_leg', 'used only the larger coordinate difference', 'взяли только бо́льшую из разностей координат');
  BP.mistake('an_mid_nohalf', 'forgot to divide the sums by 2', 'забыли поделить суммы пополам');
  BP.mistake('an_mid_sub', 'subtracted the coordinates instead of adding them', 'вычли координаты вместо сложения');
  BP.mistake('an_mid_swap', 'swapped the x- and y-coordinates of the answer', 'поменяли местами абсциссу и ординату в ответе');
  BP.mistake('an_mid_onehalf', 'halved only the x-coordinate', 'поделили пополам только абсциссу');
  BP.mistake('an_end_diff', 'gave the vector from the endpoint to the midpoint', 'дали вектор от конца до середины');
  BP.mistake('an_end_sum', 'added the coordinates of the endpoint and the midpoint', 'сложили координаты конца и середины');
  BP.mistake('an_end_half', 'moved only half the way from the midpoint', 'отложили от середины лишь половину пути');
  BP.mistake('an_end_swap', 'swapped the x- and y-coordinates of the answer', 'поменяли местами абсциссу и ординату в ответе');
  BP.mistake('an_eq_mid', 'used the midpoint of the x-coordinates (ignored the y-coordinates)', 'взяли середину абсцисс (не учли ординаты)');
  BP.mistake('an_eq_neg', 'made a sign error when solving the equation', 'ошиблись со знаком при решении уравнения');
  BP.mistake('an_eq_no2', 'forgot the factor 2 when cancelling squares', 'потеряли множитель 2 при сокращении квадратов');
  BP.mistake('an_eq_R', 'gave the common distance instead of the coordinate', 'дали общее расстояние вместо координаты');

  const latt = (R) => { const o = []; for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) if (a * a + b * b === R * R) o.push([a, b]); return o; };

  BP.register({
    id: 'an.dist_mid',
    topic: 'analytic',
    type: T('Distance, midpoint and equidistant points', 'Расстояние, середина отрезка и равноудалённые точки'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['dist', 'mid'] : diff === 2 ? ['dist', 'mid', 'end'] : ['equi', 'end', 'dist']);
      const sc = r.int(0, 2);
      if (kind === 'dist') {
        const [dx, dy] = diff === 3 || diff === 2 && r.chance(0.5) ? r.pick([[1, 1], [2, 2], [1, 2], [3, 3], [2, 1], [1, 3], [2, 4], [3, 1], [4, 4]]) : r.pick([[3, 4], [4, 3], [6, 8], [8, 6], [5, 12], [12, 5], [9, 12], [12, 9]]);
        const sx = r.sign(), sy = r.sign(), x1 = r.int(-5, 5), y1 = r.int(-5, 5), x2 = x1 + sx * dx, y2 = y1 + sy * dy, n = dx * dx + dy * dy;
        const ans = Math.sqrt(n), a = Math.abs(dx), b = Math.abs(dy);
        const cands = [{ v: n, tag: 'an_dist_nosqrt' }, { v: a + b, tag: 'an_dist_manh' }, { v: Math.hypot(x1 + x2, y1 + y2), tag: 'an_dist_sumc' }, { v: Math.max(a, b), tag: 'an_dist_leg' }];
        const c = { v: ans, text: rad(n) };
        const ds = BP.pickDistractors(r, c, cands.filter((x) => M.isInt(x.v * x.v)).map((x) => Object.assign(x, { text: showRad(x.v) })), 4, null);
        const A = pt(x1, y1), B = pt(x2, y2);
        const stem = ['What is the distance between the points A' + A + ' and B' + B + '?', 'What is the length of the segment joining ' + A + ' and ' + B + '?', 'A drone flies in a straight line from ' + A + ' to ' + B + ' (coordinates in km). How many km does it cover?'][sc];
        return {
          params: { kind, x1, y1, x2, y2 }, stem: T(stem), choices: [c, ...ds],
          hint: T('Draw the right triangle whose legs are the differences of the coordinates.', 'Постройте прямоугольный треугольник, катеты которого — разности координат.'),
          sol: sl('d = √(' + a + '² + ' + b + '²) = √' + n + ' = ' + rad(n) + '.', 'd = √(' + a + '² + ' + b + '²) = √' + n + ' = ' + rad(n) + '.', [
            ['Differences: Δx = ' + P(x2) + ' − ' + P(x1) + ' = ' + fmt.neg(x2 - x1) + ', Δy = ' + P(y2) + ' − ' + P(y1) + ' = ' + fmt.neg(y2 - y1) + '.', 'Разности: Δx = ' + P(x2) + ' − ' + P(x1) + ' = ' + fmt.neg(x2 - x1) + ', Δy = ' + P(y2) + ' − ' + P(y1) + ' = ' + fmt.neg(y2 - y1) + '.'],
            ['d² = Δx² + Δy² = ' + dx * dx + ' + ' + dy * dy + ' = ' + n + '.', 'd² = Δx² + Δy² = ' + dx * dx + ' + ' + dy * dy + ' = ' + n + '.'],
            ['d = √' + n + ' = ' + rad(n) + '.', 'd = √' + n + ' = ' + rad(n) + '.'],
          ], [
            ['The distance is the hypotenuse of a right triangle with legs |Δx| and |Δy|; the signs of the differences do not matter because they are squared.', 'Расстояние — гипотенуза прямоугольного треугольника с катетами |Δx| и |Δy|; знаки разностей не важны, так как они возводятся в квадрат.'],
            ['Pythagorean pairs (3,4,5), (5,12,13), (6,8,10) give whole numbers; otherwise simplify the root by taking out square factors (e.g. √18 = 3√2).', 'Пифагоровы тройки (3, 4, 5), (5, 12, 13), (6, 8, 10) дают целые числа; иначе упрощаем корень, вынося квадраты (например, √18 = 3√2).'],
          ]),
        };
      }
      if (kind === 'equi') {
        const R = r.pick([5, 5, 10]), offs = latt(R), x0 = r.intNot(-4, 4, [0]);
        let o1, o2; do { o1 = r.pick(offs); o2 = r.pick(offs); } while (o1[0] === o2[0] || o1[0] === -o2[0]);
        const a1 = x0 + o1[0], a2 = x0 + o2[0], b1 = o1[1], b2 = o2[1];
        const cands = [{ v: (a1 + a2) / 2, tag: 'an_eq_mid' }, { v: -x0, tag: 'an_eq_neg' }, { v: 2 * x0, tag: 'an_eq_no2' }, { v: R, tag: 'an_eq_R' }];
        const ch = mk(r, x0, cands, fr);
        const A = pt(a1, b1), B = pt(a2, b2);
        const stem = ['The point P lies on the x-axis and is equidistant from A' + A + ' and B' + B + '. What is the x-coordinate of P?', 'A radio mast is to be built on the x-axis so that it is equally far from the towns ' + A + ' and ' + B + '. What is its x-coordinate?'][r.int(0, 1)];
        return {
          params: { kind, a1, b1, a2, b2, R }, stem: T(stem), choices: ch,
          hint: T('Write PA² = PB² with P = (x, 0): the x² terms cancel.', 'Запишите PA² = PB² при P = (x, 0): слагаемые x² сократятся.'),
          sol: sl('PA² = PB² gives x = ' + x0 + '.', 'PA² = PB² даёт x = ' + x0 + '.', [
            ['PA² = (x − ' + P(a1) + ')² + ' + b1 * b1 + ', PB² = (x − ' + P(a2) + ')² + ' + b2 * b2 + '.', 'PA² = (x − ' + P(a1) + ')² + ' + b1 * b1 + ', PB² = (x − ' + P(a2) + ')² + ' + b2 * b2 + '.'],
            ['Set them equal and expand: −2·' + P(a1) + '·x + ' + (a1 * a1 + b1 * b1) + ' = −2·' + P(a2) + '·x + ' + (a2 * a2 + b2 * b2) + '.', 'Приравниваем и раскрываем скобки: −2·' + P(a1) + '·x + ' + (a1 * a1 + b1 * b1) + ' = −2·' + P(a2) + '·x + ' + (a2 * a2 + b2 * b2) + '.'],
            ['2(' + fmt.neg(a2 - a1) + ')·x = ' + fmt.neg(a2 * a2 + b2 * b2 - a1 * a1 - b1 * b1) + ', so x = ' + x0 + '.', '2(' + fmt.neg(a2 - a1) + ')·x = ' + fmt.neg(a2 * a2 + b2 * b2 - a1 * a1 - b1 * b1) + ', откуда x = ' + x0 + '.'],
            ['Check: PA² = PB² = ' + R * R + '.', 'Проверка: PA² = PB² = ' + R * R + '.'],
          ], [
            ['The points equidistant from A and B lie on the perpendicular bisector of AB. Here we need its intersection with the x-axis, not the midpoint of AB, unless AB is horizontal.', 'Точки, равноудалённые от A и B, лежат на серединном перпендикуляре к AB. Нужно его пересечение с осью x, а не середина AB (если AB не горизонтален).'],
            ['Squaring removes the square roots: never work with the distances themselves. The x² terms cancel and a linear equation remains.', 'Возведение в квадрат убирает корни: с самими расстояниями работать не нужно. Члены x² сокращаются, остаётся линейное уравнение.'],
          ]),
        };
      }
      // mid / end : centre built first so that everything is an integer
      let mx, my; do { mx = r.intNot(-5, 5, [0]); my = r.intNot(-5, 5, [0]); } while (mx === my);
      if (kind === 'mid') {
        const hx = r.intNot(-5, 5, [0]), hy = r.intNot(-5, 5, [0]), x1 = mx - hx, y1 = my - hy, x2 = mx + hx, y2 = my + hy;
        const T2 = (a, b) => '(' + fr(a) + ', ' + fr(b) + ')';
        const c = { v: T2(mx, my), text: T2(mx, my) };
        const cands = [[x1 + x2, y1 + y2, 'an_mid_nohalf'], [(x1 - x2) / 2, (y1 - y2) / 2, 'an_mid_sub'], [my, mx, 'an_mid_swap'], [mx, y1 + y2, 'an_mid_onehalf']].map(([a, b, tag]) => ({ v: T2(a, b), text: T2(a, b), tag }));
        const ds = BP.pickDistractors(r, c, cands, 4, null);
        const A = pt(x1, y1), B = pt(x2, y2);
        const stem = ['What are the coordinates of the midpoint of the segment with endpoints ' + A + ' and ' + B + '?', 'A circle has a diameter whose endpoints are ' + A + ' and ' + B + '. What is the centre of the circle?', 'Two towns are located at ' + A + ' and ' + B + '. A station is built exactly halfway between them. Where is it?'][sc];
        return {
          params: { kind, x1, y1, x2, y2 }, stem: T(stem), choices: [c, ...ds],
          hint: T('Average the x-coordinates and average the y-coordinates.', 'Найдите среднее абсцисс и среднее ординат.'),
          sol: sl('M = ((x₁ + x₂)/2, (y₁ + y₂)/2) = ' + T2(mx, my) + '.', 'M = ((x₁ + x₂)/2, (y₁ + y₂)/2) = ' + T2(mx, my) + '.', [
            ['x: (' + P(x1) + ' + ' + P(x2) + ')/2 = ' + fmt.neg(x1 + x2) + '/2 = ' + fr(mx) + '.', 'x: (' + P(x1) + ' + ' + P(x2) + ')/2 = ' + fmt.neg(x1 + x2) + '/2 = ' + fr(mx) + '.'],
            ['y: (' + P(y1) + ' + ' + P(y2) + ')/2 = ' + fmt.neg(y1 + y2) + '/2 = ' + fr(my) + '.', 'y: (' + P(y1) + ' + ' + P(y2) + ')/2 = ' + fmt.neg(y1 + y2) + '/2 = ' + fr(my) + '.'],
            ['The midpoint is ' + T2(mx, my) + '.', 'Середина: ' + T2(mx, my) + '.'],
          ], [
            ['The midpoint is the average of the endpoints, coordinate by coordinate. The centre of a circle is the midpoint of any diameter.', 'Середина отрезка — среднее концов по каждой координате. Центр окружности — середина любого диаметра.'],
            ['Check: the midpoint must be equally far from both endpoints; here each is ' + fmt.neg(Math.abs(hx)) + ' units away in x and ' + fmt.neg(Math.abs(hy)) + ' in y.', 'Проверка: середина равноудалена от концов; здесь каждый конец отстоит на ' + Math.abs(hx) + ' по x и на ' + Math.abs(hy) + ' по y.'],
          ]),
        };
      }
      // end: the midpoint M and the endpoint A are given, find B
      const hx = 2 * r.intNot(-3, 3, [0]), hy = 2 * r.intNot(-3, 3, [0]), x1 = mx - hx, y1 = my - hy, bx = mx + hx, by = my + hy;
      const T2 = (a, b) => '(' + fr(a) + ', ' + fr(b) + ')';
      const c = { v: T2(bx, by), text: T2(bx, by) };
      const cands = [[mx - x1, my - y1, 'an_end_diff'], [x1 + mx, y1 + my, 'an_end_sum'], [mx + hx / 2, my + hy / 2, 'an_end_half'], [by, bx, 'an_end_swap']].map(([a, b, tag]) => ({ v: T2(a, b), text: T2(a, b), tag }));
      const ds = BP.pickDistractors(r, c, cands, 4, null);
      const stem = ['The midpoint of the segment AB is M' + pt(mx, my) + ' and A is ' + pt(x1, y1) + '. What are the coordinates of B?', 'The segment PQ has midpoint ' + pt(mx, my) + ' and one endpoint P' + pt(x1, y1) + '. Find Q.', 'A circle has centre ' + pt(mx, my) + ' and one end of a diameter is ' + pt(x1, y1) + '. What is the other end of that diameter?'][sc];
      return {
        params: { kind, mx, my, x1, y1 }, stem: T(stem), choices: [c, ...ds],
        hint: T('The midpoint is the average: M = (A + B)/2, so B = 2M − A.', 'Середина — среднее: M = (A + B)/2, значит B = 2M − A.'),
        sol: sl('B = 2M − A = ' + T2(bx, by) + '.', 'B = 2M − A = ' + T2(bx, by) + '.', [
          ['From M = (A + B)/2 we get B = 2M − A.', 'Из M = (A + B)/2 получаем B = 2M − A.'],
          ['x: 2·' + P(mx) + ' − ' + P(x1) + ' = ' + fr(bx) + '.', 'x: 2·' + P(mx) + ' − ' + P(x1) + ' = ' + fr(bx) + '.'],
          ['y: 2·' + P(my) + ' − ' + P(y1) + ' = ' + fr(by) + '.', 'y: 2·' + P(my) + ' − ' + P(y1) + ' = ' + fr(by) + '.'],
          ['Check: the average of ' + pt(x1, y1) + ' and ' + T2(bx, by) + ' is ' + pt(mx, my) + '.', 'Проверка: среднее точек ' + pt(x1, y1) + ' и ' + T2(bx, by) + ' равно ' + pt(mx, my) + '.'],
        ], [
          ['Going from A to M you move by (' + fr(mx - x1) + ', ' + fr(my - y1) + '); the same step again from M leads to B. That is why B = M + (M − A).', 'От A до M вы сдвигаетесь на (' + fr(mx - x1) + ', ' + fr(my - y1) + '); тот же шаг от M приводит в B. Поэтому B = M + (M − A).'],
          ['Typical errors: stopping after one step (the vector M − A), adding the coordinates of A and M, or taking only half of the step.', 'Типичные ошибки: остановиться после одного шага (вектор M − A), сложить координаты A и M или сделать лишь полшага.'],
        ]),
      };
    },
    check(pr) {
      const { kind } = pr;
      if (kind === 'dist') {
        const { x1, y1, x2, y2 } = pr, dx = Math.abs(x2 - x1), dy = Math.abs(y2 - y1);
        return { answer: Math.hypot(x2 - x1, y2 - y1), mistakes: { an_dist_nosqrt: dx * dx + dy * dy, an_dist_manh: dx + dy, an_dist_sumc: Math.hypot(x1 + x2, y1 + y2), an_dist_leg: Math.max(dx, dy) } };
      }
      if (kind === 'equi') {
        const { a1, b1, a2, b2, R } = pr; let ans = null;
        for (let x = -60; x <= 60; x += 0.5) if (Math.abs((x - a1) ** 2 + b1 * b1 - (x - a2) ** 2 - b2 * b2) < 1e-9) ans = x;
        const num = a2 * a2 + b2 * b2 - a1 * a1 - b1 * b1;
        return { answer: ans, mistakes: { an_eq_mid: (a1 + a2) / 2, an_eq_neg: -ans, an_eq_no2: num / (a2 - a1), an_eq_R: R } };
      }
      const T2 = (a, b) => '(' + fr(a) + ', ' + fr(b) + ')';
      if (kind === 'mid') {
        const { x1, y1, x2, y2 } = pr, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
        return { answer: T2(mx, my), mistakes: { an_mid_nohalf: T2(x1 + x2, y1 + y2), an_mid_sub: T2((x1 - x2) / 2, (y1 - y2) / 2), an_mid_swap: T2(my, mx), an_mid_onehalf: T2(mx, y1 + y2) } };
      }
      const { mx, my, x1, y1 } = pr, bx = 2 * mx - x1, by = 2 * my - y1;
      return { answer: T2(bx, by), mistakes: { an_end_diff: T2(mx - x1, my - y1), an_end_sum: T2(x1 + mx, y1 + my), an_end_half: T2((bx + mx) / 2, (by + my) / 2), an_end_swap: T2(by, bx) } };
    },
  });

  // ---------------------------------------------------------------- an.circle
  BP.mistake('an_c_nosign', 'read the centre with the opposite signs', 'прочитали координаты центра с противоположными знаками');
  BP.mistake('an_c_raw', 'took the coefficients of x and y as the centre (no halving, no sign change)', 'взяли коэффициенты при x и y за координаты центра (без деления пополам и смены знака)');
  BP.mistake('an_c_nohalf', 'changed the signs but forgot to halve the coefficients', 'сменили знаки, но забыли поделить коэффициенты пополам');
  BP.mistake('an_c_xy_swap', 'swapped the two coordinates of the centre', 'поменяли местами координаты центра');
  BP.mistake('an_r_square', 'gave r² instead of r', 'дали r² вместо r');
  BP.mistake('an_r_csign', 'added the constant term instead of subtracting it when finding r²', 'при вычислении r² прибавили свободный член вместо вычитания');
  BP.mistake('an_r_noshift', 'read r² = −c without completing the squares', 'приняли r² = −c, не выделяя полные квадраты');
  BP.mistake('an_r_nohalf', 'did not halve the coefficients when completing the squares', 'не поделили коэффициенты пополам при выделении полных квадратов');
  BP.mistake('an_area_r', 'used πr instead of πr²', 'взяли πr вместо πr²');
  BP.mistake('an_area_circ', 'gave the circumference 2πr instead of the area', 'дали длину окружности 2πr вместо площади');
  BP.mistake('an_area_n2', 'squared the right-hand side again (π·N² instead of π·N)', 'возвели правую часть в квадрат ещё раз (π·N² вместо π·N)');
  BP.mistake('an_area_d', 'used the diameter as the radius', 'приняли диаметр за радиус');
  BP.mistake('an_diam_leg', 'used only the larger coordinate difference as the diameter', 'приняли за диаметр лишь бо́льшую из разностей координат');
  BP.mistake('an_circ_sign', 'used the centre with opposite signs', 'взяли центр с противоположными знаками');
  BP.mistake('an_circ_manh', 'measured |dx| + |dy| = r instead of dx² + dy² = r²', 'проверяли |dx| + |dy| = r вместо dx² + dy² = r²');
  BP.mistake('an_circ_swap', 'swapped the coordinates of the centre', 'поменяли местами координаты центра');
  BP.mistake('an_circ_origin', 'ignored the centre (distance r from the origin)', 'не учли центр (расстояние r от начала координат)');

  const stdT = (h, k, n) => '(x ' + (h > 0 ? MN + ' ' + h : '+ ' + -h) + ')² + (y ' + (k > 0 ? MN + ' ' + k : '+ ' + -k) + ')² = ' + n;
  const expT = (h, k, c) => 'x² + y²' + fmt.term(-2 * h, 'x') + fmt.term(-2 * k, 'y') + fmt.term(c, '') + ' = 0';

  BP.register({
    id: 'an.circle',
    topic: 'analytic',
    type: T('Circle: equation, centre, radius, points', 'Окружность: уравнение, центр, радиус, точки'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['area', 'onpt'] : diff === 2 ? ['centre', 'radius', 'onpt', 'diam_area'] : ['centre', 'radius', 'area', 'onpt', 'diam_area']);
      const form = kind === 'area' && diff === 1 ? 'std' : 'exp';
      const w = r.int(0, 1);
      if (kind === 'onpt') {
        const Rr = r.pick(diff === 3 ? [10, 5] : [5, 5, 10]), offs = latt(Rr), N = Rr * Rr;
        let h, k; do { h = r.intNot(-4, 4, [0]); k = r.intNot(-4, 4, [0]); } while (h === k);
        const manhs = []; for (let a = -Rr; a <= Rr; a++) for (let b = -Rr; b <= Rr; b++) if (Math.abs(a) + Math.abs(b) === Rr && a * a + b * b !== N) manhs.push([a, b]);
        const on = (x, y) => (x - h) ** 2 + (y - k) ** 2 === N;
        let o, so, mo, sw, oo, pts;
        do {
          o = r.pick(offs); so = r.pick(offs); mo = r.pick(manhs); sw = r.pick(offs); oo = r.pick(offs);
          pts = { c: [h + o[0], k + o[1]], an_circ_sign: [-h + so[0], -k + so[1]], an_circ_manh: [h + mo[0], k + mo[1]], an_circ_swap: [k + sw[0], h + sw[1]], an_circ_origin: oo };
        } while (new Set(Object.values(pts).map((q) => q.join())).size < 5 || Object.entries(pts).some(([t, q]) => t !== 'c' && on(q[0], q[1])));
        const cc = { v: pt(...pts.c), text: pt(...pts.c) };
        const cands = Object.entries(pts).filter(([t]) => t !== 'c').map(([tag, q]) => ({ v: pt(...q), text: pt(...q), tag }));
        const ds = BP.pickDistractors(r, cc, cands, 4, null);
        const stem = w === 0 ? ['Which of the following points lies on the circle ' + stdT(h, k, N) + '?', 'The circle ' + stdT(h, k, N) + ' passes through exactly one of the points below. Which one?'][r.int(0, 1)]
          : 'A circle has centre ' + pt(h, k) + ' and radius ' + Rr + '. Which of the following points lies on it?';
        return {
          params: { kind, h, k, R: Rr, o, so, mo, sw, oo }, stem: T(stem), choices: [cc, ...ds],
          hint: T('A point is on the circle if (x − h)² + (y − k)² equals r².', 'Точка лежит на окружности, если (x − h)² + (y − k)² равно r².'),
          sol: sl('Only ' + pt(...pts.c) + ' gives (x − h)² + (y − k)² = ' + N + '.', 'Только ' + pt(...pts.c) + ' даёт (x − h)² + (y − k)² = ' + N + '.', [
            ['Centre ' + pt(h, k) + ', r² = ' + N + '. Test (x − h)² + (y − k)² for each point.', 'Центр ' + pt(h, k) + ', r² = ' + N + '. Для каждой точки проверяем (x − h)² + (y − k)².'],
            ['For ' + pt(...pts.c) + ': (' + P(pts.c[0]) + ' − ' + P(h) + ')² + (' + P(pts.c[1]) + ' − ' + P(k) + ')² = ' + o[0] * o[0] + ' + ' + o[1] * o[1] + ' = ' + N + '.', 'Для ' + pt(...pts.c) + ': (' + P(pts.c[0]) + ' − ' + P(h) + ')² + (' + P(pts.c[1]) + ' − ' + P(k) + ')² = ' + o[0] * o[0] + ' + ' + o[1] * o[1] + ' = ' + N + '.'],
            ['The other points give a different sum of squares.', 'У остальных точек сумма квадратов другая.'],
          ], [
            ['In (x − h)² the centre enters with the opposite sign: (x + 2)² means h = −2. Mixing this up produces the option with the mirrored centre.', 'В (x − h)² координата центра входит с противоположным знаком: (x + 2)² означает h = −2. Путаница со знаком даёт вариант с зеркальным центром.'],
            ['Use Pythagorean offsets (3, 4), (4, 3), (0, 5) from the centre for r = 5 (and (6, 8), (8, 6) for r = 10). Offsets with |dx| + |dy| = r do NOT lie on the circle.', 'Используйте пифагоровы смещения (3, 4), (4, 3), (0, 5) от центра при r = 5 (и (6, 8), (8, 6) при r = 10). Смещения с |dx| + |dy| = r на окружности НЕ лежат.'],
          ]),
        };
      }
      if (kind === 'diam_area') {
        const [dx, dy] = r.pick([[6, 8], [8, 6], [12, 16], [16, 12]]), Rr = Math.hypot(dx, dy) / 2, sx = r.sign(), sy = r.sign();
        const x1 = r.int(-5, 5), y1 = r.int(-5, 5), x2 = x1 + sx * dx, y2 = y1 + sy * dy;
        const ds = mk(r, Rr * Rr * Math.PI, [{ v: 4 * Rr * Rr * Math.PI, tag: 'an_area_d' }, { v: Rr * Math.PI, tag: 'an_area_r' }, { v: 2 * Rr * Math.PI, tag: 'an_area_circ' }, { v: (Math.max(dx, dy) / 2) ** 2 * Math.PI, tag: 'an_diam_leg' }], showPi);
        const stem = ['The segment with endpoints ' + pt(x1, y1) + ' and ' + pt(x2, y2) + ' is a diameter of a circle. What is the area of the circle?', 'A circular pond has a diameter running from ' + pt(x1, y1) + ' to ' + pt(x2, y2) + ' (units: metres). What is its area in square metres?'][w];
        const dd = 2 * Rr;
        return {
          params: { kind, x1, y1, x2, y2 }, stem: T(stem), choices: ds,
          hint: T('Diameter = distance between the endpoints; the radius is half of it.', 'Диаметр — расстояние между концами; радиус — его половина.'),
          sol: sl('d = ' + dd + ', r = ' + Rr + ', area = π·' + Rr + '² = ' + showPi(Rr * Rr * Math.PI) + '.', 'd = ' + dd + ', r = ' + Rr + ', площадь = π·' + Rr + '² = ' + showPi(Rr * Rr * Math.PI) + '.', [
            ['d = √(' + dx + '² + ' + dy + '²) = √' + (dx * dx + dy * dy) + ' = ' + dd + '.', 'd = √(' + dx + '² + ' + dy + '²) = √' + (dx * dx + dy * dy) + ' = ' + dd + '.'],
            ['r = d/2 = ' + Rr + '.', 'r = d/2 = ' + Rr + '.'],
            ['Area = πr² = π·' + Rr * Rr + ' = ' + showPi(Rr * Rr * Math.PI) + '.', 'Площадь = πr² = π·' + Rr * Rr + ' = ' + showPi(Rr * Rr * Math.PI) + '.'],
          ], [
            ['The coordinates only serve to measure the diameter. Using the diameter as the radius multiplies the area by 4.', 'Координаты нужны лишь для измерения диаметра. Если принять диаметр за радиус, площадь увеличится в 4 раза.'],
            ['Taking only the larger difference as the diameter forgets Pythagoras: here the legs are ' + dx + ' and ' + dy + ', the diameter is the hypotenuse ' + dd + '.', 'Если взять за диаметр лишь бо́льшую разность, забывается теорема Пифагора: катеты ' + dx + ' и ' + dy + ', диаметр — гипотенуза ' + dd + '.'],
          ]),
        };
      }
      // centre / radius / area: choose centre and radius with r² close to the centre distance
      let h, k, N, c;
      do { h = r.intNot(-4, 4, [0]); k = r.intNot(-4, 4, [0]); N = kind === 'radius' ? r.pick([4, 8, 9, 12, 13, 16, 18, 20]) : r.pick(kind === 'area' && form === 'std' ? [4, 9, 16, 25, 36, 49] : [4, 9, 16]); c = h * h + k * k - N; } while (!(c < 0 && h * h + k * k > N / 2) || (kind === 'centre' && h === k));
      const Rr = Math.sqrt(N), a = -2 * h, b = -2 * k, nc = (n) => Math.sqrt(n);
      let ch, ask, key, detail = [];
      if (kind === 'centre') {
        const cc = { v: pt(h, k), text: pt(h, k) };
        const cands = [[-h, -k, 'an_c_nosign'], [a, b, 'an_c_raw'], [-a, -b, 'an_c_nohalf'], [k, h, 'an_c_xy_swap']].map(([x, y, tag]) => ({ v: pt(x, y), text: pt(x, y), tag }));
        ch = [cc, ...BP.pickDistractors(r, cc, cands, 4, null)];
        ask = ['What is the centre of the circle ' + expT(h, k, c) + '?', 'The circle ' + expT(h, k, c) + ' has its centre at'][w];
        key = 'centre';
      } else if (kind === 'radius') {
        const cands = [[N, 'an_r_square'], [h * h + k * k + c, 'an_r_csign'], [-c, 'an_r_noshift'], [a * a + b * b - c, 'an_r_nohalf']].filter((x) => x[0] > 0).map(([n, tag]) => ({ v: nc(n), tag, text: rad(n) }));
        const cc = { v: Rr, text: rad(N) };
        const cs = cands.map((x) => (x.tag === 'an_r_square' ? { v: N, tag: x.tag, text: String(N) } : x));
        ch = [cc, ...BP.pickDistractors(r, cc, cs, 4, null)];
        ask = ['What is the radius of the circle ' + expT(h, k, c) + '?', 'The equation ' + expT(h, k, c) + ' describes a circle. Its radius is'][w];
        key = 'radius';
      } else {
        const src = form === 'std' ? stdT(h, k, N) : expT(h, k, c);
        const csg = form === 'std' ? null : [-c, h * h + k * k + c];
        const list = form === 'std' ? [{ v: Rr * Math.PI, tag: 'an_area_r' }, { v: 2 * Rr * Math.PI, tag: 'an_area_circ' }, { v: N * N * Math.PI, tag: 'an_area_n2' }, { v: 4 * N * Math.PI, tag: 'an_area_d' }]
          : [{ v: Rr * Math.PI, tag: 'an_area_r' }, { v: 2 * Rr * Math.PI, tag: 'an_area_circ' }, { v: csg[0] * Math.PI, tag: 'an_r_noshift' }, { v: csg[1] * Math.PI, tag: 'an_r_csign' }];
        ch = mk(r, N * Math.PI, list, showPi);
        ask = ['What is the area of the disc bounded by the circle ' + src + '?', 'A circular fountain has the boundary ' + src + ' (units: metres). What is its area in square metres?'][w];
        key = 'area';
      }
      const rtxt = rad(N);
      const sx = (x) => (x < 0 ? ' + ' + -x : ' ' + MN + ' ' + x);
      const common = form === 'std' ? [['The equation is already of the form (x − h)² + (y − k)² = r², so r² = ' + N + '.', 'Уравнение уже имеет вид (x − h)² + (y − k)² = r², поэтому r² = ' + N + '.']] : [
        ['Complete the squares: x²' + fmt.term(a, 'x') + ' = (x' + sx(h) + ')² ' + MN + ' ' + h * h + ', similarly for y.', 'Выделяем полные квадраты: x²' + fmt.term(a, 'x') + ' = (x' + sx(h) + ')² ' + MN + ' ' + h * h + ', аналогично для y.'],
        ['Centre ' + pt(h, k) + ' (half of each coefficient, with the sign changed).', 'Центр ' + pt(h, k) + ' (половины коэффициентов со сменой знака).'],
        ['r² = h² + k² − c = ' + h * h + ' + ' + k * k + ' − (' + fmt.neg(c) + ') = ' + N + ', so r = ' + rtxt + '.', 'r² = h² + k² − c = ' + h * h + ' + ' + k * k + ' − (' + fmt.neg(c) + ') = ' + N + ', значит r = ' + rtxt + '.'],
      ];
      const fin = key === 'centre' ? [['The centre is ' + pt(h, k) + '.', 'Центр: ' + pt(h, k) + '.']] : key === 'radius' ? [['The radius is ' + rtxt + '.', 'Радиус равен ' + rtxt + '.']] : [['Area = πr² = π·' + N + ' = ' + showPi(N * Math.PI) + '.', 'Площадь = πr² = π·' + N + ' = ' + showPi(N * Math.PI) + '.']];
      const shortS = key === 'centre' ? 'Centre (−A/2, −B/2) = ' + pt(h, k) + '.' : key === 'radius' ? 'r² = h² + k² − c = ' + N + ', r = ' + rtxt + '.' : 'r² = ' + N + ', area = πr² = ' + showPi(N * Math.PI) + '.';
      const shortR = key === 'centre' ? 'Центр (−A/2, −B/2) = ' + pt(h, k) + '.' : key === 'radius' ? 'r² = h² + k² − c = ' + N + ', r = ' + rtxt + '.' : 'r² = ' + N + ', площадь = πr² = ' + showPi(N * Math.PI) + '.';
      return {
        params: { kind, form, h, k, N }, stem: T(ask), choices: ch,
        hint: T(form === 'std' ? 'Read r² from the right-hand side; the area is π·r².' : 'Complete the squares in x and in y.', form === 'std' ? 'r² стоит справа; площадь равна π·r².' : 'Выделите полные квадраты по x и по y.'),
        sol: sl(shortS, shortR, [...common, ...fin], [
          ['Completing the square is the only safe way: x² + Ax = (x + A/2)² − A²/4. The centre has the sign opposite to the bracket and the coefficient is halved.', 'Выделение полного квадрата — самый надёжный путь: x² + Ax = (x + A/2)² − A²/4. Центр имеет знак, противоположный знаку в скобке, и коэффициент делится пополам.'],
          ['r² is NOT the constant term: moving the completed squares to the other side adds h² and k² to −c. Also remember that the area uses r², not r.', 'r² — это НЕ свободный член: после выделения квадратов в правую часть добавляются h² и k² к −c. И помните: в площади стоит r², а не r.'],
        ]),
      };
    },
    check(pr) {
      const { kind } = pr;
      if (kind === 'onpt') {
        const { h, k, R, o, so, mo, sw, oo } = pr;
        return { answer: pt(h + o[0], k + o[1]), mistakes: { an_circ_sign: pt(-h + so[0], -k + so[1]), an_circ_manh: pt(h + mo[0], k + mo[1]), an_circ_swap: pt(k + sw[0], h + sw[1]), an_circ_origin: pt(oo[0], oo[1]) } };
      }
      if (kind === 'diam_area') {
        const { x1, y1, x2, y2 } = pr, d = Math.hypot(x2 - x1, y2 - y1), R = d / 2;
        return { answer: Math.PI * R * R, mistakes: { an_area_d: Math.PI * d * d, an_area_r: Math.PI * R, an_area_circ: 2 * Math.PI * R, an_diam_leg: Math.PI * (Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)) / 2) ** 2 } };
      }
      const { h, k, N: N0, form } = pr, a = -2 * h, b = -2 * k, c = h * h + k * k - N0;
      if (kind === 'centre') return { answer: pt(-a / 2, -b / 2), mistakes: { an_c_nosign: pt(a / 2, b / 2), an_c_raw: pt(a, b), an_c_nohalf: pt(-a, -b), an_c_xy_swap: pt(-b / 2, -a / 2) } };
      if (kind === 'radius') return { answer: Math.sqrt((a / 2) ** 2 + (b / 2) ** 2 - c), mistakes: { an_r_square: (a / 2) ** 2 + (b / 2) ** 2 - c, an_r_csign: Math.sqrt((a / 2) ** 2 + (b / 2) ** 2 + c), an_r_noshift: Math.sqrt(-c), an_r_nohalf: Math.sqrt(a * a + b * b - c) } };
      const N = (a / 2) ** 2 + (b / 2) ** 2 - c, rr = Math.sqrt(N);
      return { answer: Math.PI * N, mistakes: form === 'std' ? { an_area_r: Math.PI * rr, an_area_circ: 2 * Math.PI * rr, an_area_n2: Math.PI * N * N, an_area_d: Math.PI * 4 * N } : { an_area_r: Math.PI * rr, an_area_circ: 2 * Math.PI * rr, an_r_noshift: Math.PI * -c, an_r_csign: Math.PI * ((a / 2) ** 2 + (b / 2) ** 2 + c) } };
    },
  });

  // ---------------------------------------------------------------- an.parabola
  BP.mistake('an_v_sign', 'used x = b/(2a) instead of x = −b/(2a)', 'взяли x = b/(2a) вместо x = −b/(2a)');
  BP.mistake('an_v_no2', 'used x = −b/a (forgot the 2 in the denominator)', 'взяли x = −b/a (потеряли двойку в знаменателе)');
  BP.mistake('an_v_noa', 'used x = −b/2 (forgot to divide by a)', 'взяли x = −b/2 (забыли поделить на a)');
  BP.mistake('an_v_negval', 'gave the value with the opposite sign', 'дали значение с противоположным знаком');
  BP.mistake('an_v_swap', 'gave the other coordinate of the vertex', 'дали другую координату вершины');
  BP.mistake('an_v_c', 'gave the constant term c (the y-intercept) as the vertex value', 'дали свободный член c (пересечение с осью y) как значение в вершине');
  BP.mistake('an_i_sign', 'made a sign error in b − m', 'ошиблись со знаком в b − m');
  BP.mistake('an_i_noline', 'ignored the line (used only the parabola)', 'проигнорировали прямую (использовали только параболу)');
  BP.mistake('an_i_addm', 'added the slope of the line instead of subtracting it', 'прибавили наклон прямой вместо вычитания');
  BP.mistake('an_i_prod', 'gave the product of the roots', 'дали произведение корней');
  BP.mistake('an_i_other', 'gave the smaller root', 'дали меньший корень');
  BP.mistake('an_i_neg', 'gave the root with the opposite sign (x = r instead of x = −r from the bracket)', 'дали корень с противоположным знаком');
  BP.mistake('an_i_diff', 'gave the difference of the roots', 'дали разность корней');
  BP.mistake('an_i_ycoord', 'gave the y-coordinate of the intersection point instead of the x-coordinate', 'дали ординату точки пересечения вместо абсциссы');
  BP.mistake('an_i_sum', 'gave the sum of the roots', 'дали сумму корней');
  BP.mistake('an_pv_nosq', 'forgot to square (x₁ − h)', 'забыли возвести (x₁ − h) в квадрат');
  BP.mistake('an_pv_hsign', 'used (x₁ + h)² instead of (x₁ − h)²', 'взяли (x₁ + h)² вместо (x₁ − h)²');
  BP.mistake('an_pv_ksign', 'added k to y₁ instead of subtracting it', 'прибавили k к y₁ вместо вычитания');
  BP.mistake('an_pv_neg', 'made a sign error and gave −a', 'ошиблись со знаком и дали −a');
  BP.mistake('an_pv_dx', 'gave the horizontal distance x₁ − h instead of a', 'дали горизонтальное расстояние x₁ − h вместо a');
  BP.mistake('an_pv_noden', 'forgot to divide by (x₁ − h)²', 'забыли поделить на (x₁ − h)²');

  BP.register({
    id: 'an.parabola',
    topic: 'analytic',
    type: T('Parabola: vertex, parameter, intersection with a line', 'Парабола: вершина, параметр, пересечение с прямой'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['vx', 'vy'] : diff === 2 ? ['vx', 'vy', 'afrom', 'isum'] : ['vy', 'afrom', 'isum', 'ilarge', 'ilarge']);
      const w = r.int(0, 2);
      if (kind === 'vx' || kind === 'vy') {
        const a = diff === 1 ? r.sign() : r.pick([1, -1, 2, -2, 3, -3]), h = r.intNot(-4, 4, [0]), k0 = r.intNot(-8, 8, [0]), b = -2 * a * h, c = k0 + a * h * h;
        const f = (x) => a * x * x + b * x + c, eq = fmt.poly([a, b, c]);
        let ans, list, ask;
        if (kind === 'vx') {
          ans = h; list = [{ v: -h, tag: 'an_v_sign' }, { v: 2 * h, tag: 'an_v_no2' }, { v: k0, tag: 'an_v_swap' }, { v: c, tag: 'an_v_c' }];
          ask = ['What is the x-coordinate of the vertex of the parabola y = ' + eq + '?', 'The function f(x) = ' + eq + ' ' + (a > 0 ? 'attains its minimum' : 'attains its maximum') + ' at x = ?', 'The axis of symmetry of the parabola y = ' + eq + ' is the line x = ?'][w];
        } else {
          ans = k0; list = [{ v: c, tag: 'an_v_c' }, { v: f(-h), tag: 'an_v_sign' }, { v: h, tag: 'an_v_swap' }, { v: f(a * h), tag: 'an_v_noa' }, { v: -k0, tag: 'an_v_negval' }];
          ask = [
            'What is the ' + (a > 0 ? 'minimum' : 'maximum') + ' value of f(x) = ' + eq + '?',
            'The horizontal line y = t touches the parabola y = ' + eq + ' at exactly one point. What is t?',
            'The height of a ball is given by h(x) = ' + eq + '. What is its ' + (a > 0 ? 'lowest' : 'highest') + ' value?',
          ][w];
          if (w === 2 && a > 0) ask = 'What is the minimum value of f(x) = ' + eq + '?';
        }
        const ch = mk(r, ans, list, fr);
        const xv = fr(-b / (2 * a));
        return {
          params: { kind, a, b, c }, stem: T(ask), choices: ch,
          hint: T('The vertex is at x = −b/(2a); then substitute to get y.', 'Вершина находится при x = −b/(2a); затем подставьте, чтобы найти y.'),
          sol: sl(kind === 'vx' ? 'x = −b/(2a) = ' + xv + '.' : 'x_v = ' + xv + ', y_v = f(x_v) = ' + k0 + '.', kind === 'vx' ? 'x = −b/(2a) = ' + xv + '.' : 'x_v = ' + xv + ', y_v = f(x_v) = ' + k0 + '.', [
            ['Here a = ' + fmt.neg(a) + ', b = ' + fmt.neg(b) + ', c = ' + fmt.neg(c) + '.', 'Здесь a = ' + fmt.neg(a) + ', b = ' + fmt.neg(b) + ', c = ' + fmt.neg(c) + '.'],
            ['x_v = −b/(2a) = ' + fmt.neg(-b) + '/' + fmt.neg(2 * a) + ' = ' + xv + '.', 'x_v = −b/(2a) = ' + fmt.neg(-b) + '/' + fmt.neg(2 * a) + ' = ' + xv + '.'],
            ['y_v = f(' + xv + ') = ' + P(a) + '·' + P(h) + '² + ' + P(b) + '·' + P(h) + ' + ' + P(c) + ' = ' + fr(k0) + '.', 'y_v = f(' + xv + ') = ' + P(a) + '·' + P(h) + '² + ' + P(b) + '·' + P(h) + ' + ' + P(c) + ' = ' + fr(k0) + '.'],
            [kind === 'vx' ? 'The vertex is at x = ' + xv + '.' : 'The ' + (a > 0 ? 'minimum' : 'maximum') + ' value is ' + fr(k0) + '.', kind === 'vx' ? 'Вершина при x = ' + xv + '.' : (a > 0 ? 'Минимум' : 'Максимум') + ' равен ' + fr(k0) + '.'],
          ], [
            ['The parabola is symmetric about x = −b/(2a): that is where the extreme value is reached. The sign of a tells whether it is a minimum (a > 0) or a maximum (a < 0).', 'Парабола симметрична относительно x = −b/(2a): там достигается экстремум. Знак a показывает, минимум это (a > 0) или максимум (a < 0).'],
            ['The constant c is only the value at x = 0, not at the vertex. A horizontal line touches the parabola exactly at the vertex height.', 'Константа c — это значение лишь при x = 0, а не в вершине. Горизонтальная прямая касается параболы ровно на высоте вершины.'],
          ]),
        };
      }
      if (kind === 'afrom') {
        const a = r.pick([1, -1, 2, -2, 3]), h = r.intNot(-4, 4, [0]), k0 = r.int(-6, 6);
        let x1; do { x1 = h + r.intNot(-3, 3, [-1, 0, 1]); } while (x1 === 0);
        const y1 = a * (x1 - h) ** 2 + k0, d = x1 - h;
        const ch = mk(r, a, [{ v: (y1 - k0) / d, tag: 'an_pv_nosq' }, { v: y1 - k0, tag: 'an_pv_noden' }, { v: -a, tag: 'an_pv_neg' }, { v: d, tag: 'an_pv_dx' }, { v: (y1 - k0) / (x1 + h) ** 2, tag: 'an_pv_hsign' }, { v: (y1 + k0) / d ** 2, tag: 'an_pv_ksign' }], fr);
        const stem = ['A parabola with equation y = a(x ' + (h > 0 ? MN + ' ' + h : '+ ' + -h) + ')² ' + (k0 < 0 ? MN + ' ' + -k0 : '+ ' + k0) + ' passes through the point ' + pt(x1, y1) + '. What is a?', 'The parabola y = a(x − h)² + k has vertex ' + pt(h, k0) + ' and contains the point ' + pt(x1, y1) + '. What is a?', 'A parabolic arch has its vertex at ' + pt(h, k0) + ' and passes through ' + pt(x1, y1) + '. Its equation is y = a(x − h)² + k. Find a.'][w];
        return {
          params: { kind, h, k0, x1, y1 }, stem: T(stem), choices: ch,
          hint: T('Substitute the point into y = a(x − h)² + k and solve for a.', 'Подставьте точку в y = a(x − h)² + k и найдите a.'),
          sol: sl('a = (y₁ − k)/(x₁ − h)² = ' + fr(y1 - k0) + '/' + d * d + ' = ' + a + '.', 'a = (y₁ − k)/(x₁ − h)² = ' + fr(y1 - k0) + '/' + d * d + ' = ' + a + '.', [
            ['Vertex form: y = a(x − ' + P(h) + ')² + ' + P(k0) + '.', 'Вершинная форма: y = a(x − ' + P(h) + ')² + ' + P(k0) + '.'],
            [fr(y1) + ' = a(' + P(x1) + ' − ' + P(h) + ')² + ' + P(k0) + ' = ' + d * d + 'a + ' + P(k0) + '.', fr(y1) + ' = a(' + P(x1) + ' − ' + P(h) + ')² + ' + P(k0) + ' = ' + d * d + 'a + ' + P(k0) + '.'],
            [d * d + 'a = ' + fr(y1 - k0) + ', so a = ' + a + '.', d * d + 'a = ' + fr(y1 - k0) + ', откуда a = ' + a + '.'],
          ], [
            ['The vertex (h, k) fixes the shape up to the single number a; one more point determines it. Square the difference x₁ − h BEFORE dividing.', 'Вершина (h, k) определяет форму с точностью до числа a; одной дополнительной точки достаточно. Разность x₁ − h нужно возвести в квадрат ДО деления.'],
            ['Watch the signs: the bracket is (x − h), so a vertex at x = ' + h + ' gives ' + (h > 0 ? '(x − ' + h + ')' : '(x + ' + -h + ')') + '; and k is subtracted from y₁ when it is moved to the left side.', 'Следите за знаками: в скобке (x − h), поэтому вершина при x = ' + h + ' даёт ' + (h > 0 ? '(x − ' + h + ')' : '(x + ' + -h + ')') + '; а k при переносе влево вычитается из y₁.'],
          ]),
        };
      }
      // intersections of y = x² + bx + c with y = mx + n: roots r1 < r2
      let r1, r2; do { r1 = r.int(-4, 5); r2 = r.int(-4, 5); } while (r1 >= r2 || r1 + r2 === 0);
      const bb = r.int(-4, 4), mm = bb + r1 + r2, cc = r.int(-5, 5), nn = cc - r1 * r2;
      const par = 'y = ' + fmt.poly([1, bb, cc]), lin = 'y = ' + fmt.poly([mm, nn]);
      let ans, list, ask;
      if (kind === 'isum') {
        ans = r1 + r2; list = [{ v: bb - mm, tag: 'an_i_sign' }, { v: -bb, tag: 'an_i_noline' }, { v: -bb - mm, tag: 'an_i_addm' }, { v: r1 * r2, tag: 'an_i_prod' }, { v: r2 - r1, tag: 'an_i_diff' }];
        ask = ['The parabola ' + par + ' and the line ' + lin + ' intersect at two points. What is the sum of their x-coordinates?', 'The line ' + lin + ' cuts the parabola ' + par + ' at A and B. What is x_A + x_B?'][w % 2];
      } else {
        ans = r2; list = [{ v: r1, tag: 'an_i_other' }, { v: -r2, tag: 'an_i_neg' }, { v: r1 + r2, tag: 'an_i_sum' }, { v: r1 * r2, tag: 'an_i_prod' }, { v: mm * r2 + nn, tag: 'an_i_ycoord' }];
        ask = ['The parabola ' + par + ' and the line ' + lin + ' intersect at two points. What is the larger x-coordinate of the intersection points?', 'The line ' + lin + ' cuts the parabola ' + par + ' at A and B. What is the greater of the two x-coordinates?'][w % 2];
      }
      const ch = mk(r, ans, list, fr);
      const quad = fmt.poly([1, bb - mm, cc - nn]);
      return {
        params: { kind, bb, mm, cc, nn }, stem: T(ask), choices: ch,
        hint: T('Set the two expressions equal: x² + bx + c = mx + n, and move everything to one side.', 'Приравняйте выражения: x² + bx + c = mx + n, и перенесите всё в одну часть.'),
        sol: sl('x²' + fmt.term(bb - mm, 'x') + fmt.term(cc - nn, '') + ' = 0 has roots ' + r1 + ' and ' + r2 + '.', 'x²' + fmt.term(bb - mm, 'x') + fmt.term(cc - nn, '') + ' = 0 имеет корни ' + r1 + ' и ' + r2 + '.', [
          ['Equate: ' + fmt.poly([1, bb, cc]) + ' = ' + fmt.poly([mm, nn]) + '.', 'Приравниваем: ' + fmt.poly([1, bb, cc]) + ' = ' + fmt.poly([mm, nn]) + '.'],
          ['Move everything to the left: ' + quad + ' = 0.', 'Переносим всё влево: ' + quad + ' = 0.'],
          ['Roots: x = ' + r1 + ' and x = ' + r2 + ' (sum ' + (r1 + r2) + ', product ' + r1 * r2 + ').', 'Корни: x = ' + r1 + ' и x = ' + r2 + ' (сумма ' + (r1 + r2) + ', произведение ' + r1 * r2 + ').'],
          [kind === 'isum' ? 'The sum is ' + (r1 + r2) + ' (also −(b − m) by Vieta).' : 'The larger x-coordinate is ' + r2 + '.', kind === 'isum' ? 'Сумма равна ' + (r1 + r2) + ' (то же самое −(b − m) по Виету).' : 'Большая абсцисса равна ' + r2 + '.'],
        ], [
          ['Intersection points satisfy both equations, so their x-coordinates solve the equation obtained by equating the two right-hand sides.', 'Точки пересечения удовлетворяют обоим уравнениям, поэтому их абсциссы — решения уравнения, полученного приравниванием правых частей.'],
          ['Vieta saves time for the sum: for x² + px + q = 0 the sum of the roots is −p and the product is q. Be careful with p = b − m (the slope of the line is subtracted).', 'Виет экономит время для суммы: у x² + px + q = 0 сумма корней равна −p, произведение q. Осторожнее с p = b − m (наклон прямой вычитается).'],
        ]),
      };
    },
    check(pr) {
      const { kind } = pr;
      if (kind === 'vx' || kind === 'vy') {
        const { a, b, c } = pr, f = (x) => a * x * x + b * x + c;
        // brute-force the extreme value over a grid
        let best = 0; for (let x = -30; x <= 30; x += 0.5) if (a > 0 ? f(x) < f(best) : f(x) > f(best)) best = x;
        const xv = -b / (2 * a);
        return kind === 'vx' ? { answer: best, mistakes: { an_v_sign: b / (2 * a), an_v_no2: -b / a, an_v_swap: f(best), an_v_c: c } }
          : { answer: f(best), mistakes: { an_v_c: c, an_v_sign: f(b / (2 * a)), an_v_swap: xv, an_v_noa: f(-b / 2), an_v_negval: -f(best) } };
      }
      if (kind === 'afrom') {
        const { h, k0, x1, y1 } = pr; let ans = null;
        for (let a = -10; a <= 10; a += 0.5) if (a !== 0 && Math.abs(a * (x1 - h) ** 2 + k0 - y1) < 1e-9) ans = a;
        return { answer: ans, mistakes: { an_pv_nosq: (y1 - k0) / (x1 - h), an_pv_hsign: (y1 - k0) / (x1 + h) ** 2, an_pv_ksign: (y1 + k0) / (x1 - h) ** 2, an_pv_noden: y1 - k0, an_pv_neg: -ans, an_pv_dx: x1 - h } };
      }
      const { bb, mm, cc, nn } = pr; const roots = [];
      for (let x = -20; x <= 20; x++) if (x * x + bb * x + cc === mm * x + nn) roots.push(x);
      const s = roots[0] + roots[1], p = roots[0] * roots[1];
      return kind === 'isum' ? { answer: s, mistakes: { an_i_sign: bb - mm, an_i_noline: -bb, an_i_addm: -bb - mm, an_i_prod: p, an_i_diff: roots[1] - roots[0] } }
        : { answer: roots[1], mistakes: { an_i_other: roots[0], an_i_neg: -roots[1], an_i_sum: s, an_i_prod: p, an_i_ycoord: mm * roots[1] + nn } };
    },
  });

  // ---------------------------------------------------------------- an.area_lines
  BP.mistake('an_area_nohalf', 'forgot the factor ½ (gave base × height)', 'забыли множитель ½ (дали произведение основания на высоту)');
  BP.mistake('an_area_coef', 'used the coefficients A and B of Ax + By = C as the legs', 'взяли коэффициенты A и B из Ax + By = C за катеты');
  BP.mistake('an_area_add', 'added the two intercepts instead of multiplying them', 'сложили отрезки на осях вместо умножения');
  BP.mistake('an_area_iso', 'treated the triangle as isosceles (used one intercept twice)', 'приняли треугольник за равнобедренный (дважды взяли один отрезок)');
  BP.mistake('an_area_ys', 'used the y-coordinate of the intersection point as the height', 'взяли ординату точки пересечения в качестве высоты');
  BP.mistake('an_area_tsum', 'added the y-intercepts instead of subtracting them', 'сложили отрезки на оси y вместо вычитания');
  BP.mistake('an_area_dm', 'used the difference of the slopes as the base', 'взяли за основание разность наклонов');
  BP.mistake('an_area_max', 'used the larger height for the whole width (rectangle)', 'взяли бо́льшую высоту для всей ширины (прямоугольник)');
  BP.mistake('an_area_min', 'used the smaller height for the whole width (rectangle)', 'взяли меньшую высоту для всей ширины (прямоугольник)');
  BP.mistake('an_area_tri', 'treated the region as a triangle with the larger height', 'приняли область за треугольник с бо́льшей высотой');

  BP.register({
    id: 'an.area_lines',
    topic: 'analytic',
    type: T('Area bounded by lines and the axes', 'Площадь фигуры, ограниченной прямыми и осями'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['axes'] : diff === 2 ? ['axes', 'trap'] : ['twolines', 'trap', 'twolines']);
      const showFig = r.chance(0.7), w = r.int(0, 2);
      if (kind === 'axes') {
        let a, b; do { a = r.int(2, 10); b = r.int(2, 10); } while ((a * b) % 2 !== 0 || M.gcd(a, b) < 2 || a === b || a === 2 * b || b === 2 * a || (diff === 1 && (a % 2 || b % 2)) || (M.lcm(a, b) ** 2 / (a * b)) % 2 !== 0 || (Math.max(a, b) ** 2) % 2 !== 0);
        const C = M.lcm(a, b), A = C / a, B = C / b, area = (a * b) / 2;
        const ch = mk(r, area, [{ v: a * b, tag: 'an_area_nohalf' }, { v: (A * B) / 2, tag: 'an_area_coef' }, { v: a + b, tag: 'an_area_add' }, { v: (Math.max(a, b) ** 2) / 2, tag: 'an_area_iso' }], fr);
        const eq = lin2(A, B, C);
        const fig = showFig ? BP.chart.figure('Figure 1. The line ' + eq, BP.chart.plot([{ f: (x) => (C - A * x) / B, name: eq }], { x0: -1, x1: a + 1, y0: -1, y1: b + 1 }, { points: [{ x: a, y: 0 }, { x: 0, y: b }], width: 300, height: 270 })) : null;
        const stem = ['The line ' + eq + ' and the two coordinate axes enclose a triangle. What is its area?', 'The line ' + eq + ' meets the x-axis at P and the y-axis at Q. What is the area of triangle OPQ, where O is the origin?', 'A triangular flower bed is bounded by the axes and the line ' + eq + ' (units: metres). What is its area in square metres?'][w];
        return {
          params: { kind, A, B, C }, stem: T(stem), fig, choices: ch,
          hint: T('Find the intercepts: set y = 0, then x = 0. They are the legs of a right triangle.', 'Найдите точки пересечения с осями: y = 0, затем x = 0. Это катеты прямоугольного треугольника.'),
          sol: sl('Intercepts ' + a + ' and ' + b + '; area = ½·' + a + '·' + b + ' = ' + fr(area) + '.', 'Отрезки на осях ' + a + ' и ' + b + '; площадь = ½·' + a + '·' + b + ' = ' + fr(area) + '.', [
            ['y = 0: ' + A + 'x = ' + C + ', x = ' + a + '.', 'y = 0: ' + A + 'x = ' + C + ', x = ' + a + '.'],
            ['x = 0: ' + B + 'y = ' + C + ', y = ' + b + '.', 'x = 0: ' + B + 'y = ' + C + ', y = ' + b + '.'],
            ['The legs are ' + a + ' and ' + b + ' (right angle at the origin).', 'Катеты равны ' + a + ' и ' + b + ' (прямой угол в начале координат).'],
            ['Area = ½·' + a + '·' + b + ' = ' + fr(area) + '.', 'Площадь = ½·' + a + '·' + b + ' = ' + fr(area) + '.'],
          ], [
            ['The axes are perpendicular, so the triangle is right-angled at the origin and the intercepts are its legs.', 'Оси перпендикулярны, поэтому треугольник прямоугольный с прямым углом в начале координат, а отрезки на осях — его катеты.'],
            ['The coefficients A and B of Ax + By = C are not the legs; the legs are C/A and C/B. Do not forget the ½.', 'Коэффициенты A и B в Ax + By = C — не катеты; катеты равны C/A и C/B. Не забудьте ½.'],
          ]),
        };
      }
      if (kind === 'twolines') {
        let m1, m2, xs, ys, t1, t2; do { m1 = r.intNot(-3, 3, [0]); m2 = r.intNot(-3, 3, [0]); xs = r.int(2, 5); ys = r.int(-2, 6); t1 = ys - m1 * xs; t2 = ys - m2 * xs; } while (m1 === m2 || ys === 0 || Math.abs(ys) === xs || (Math.abs(t1 - t2) * xs) % 2 !== 0 || Math.abs(t1) > 9 || Math.abs(t2) > 9 || t1 + t2 === 0 || Math.abs(t1 - t2) < 4);
        const area = (Math.abs(t1 - t2) * xs) / 2;
        const ch = mk(r, area, [{ v: Math.abs(t1 - t2) * xs, tag: 'an_area_nohalf' }, { v: (Math.abs(t1 - t2) * Math.abs(ys)) / 2, tag: 'an_area_ys' }, { v: (Math.abs(t1 + t2) * xs) / 2, tag: 'an_area_tsum' }, { v: (Math.abs(m1 - m2) * xs) / 2, tag: 'an_area_dm' }], fr);
        const l1 = 'y = ' + fmt.poly([m1, t1]), l2 = 'y = ' + fmt.poly([m2, t2]);
        const lo = Math.min(t1, t2, ys, 0) - 1, hi = Math.max(t1, t2, ys, 0) + 1;
        const fig = showFig ? BP.chart.figure('Figure 1. The lines ' + l1 + ' and ' + l2, BP.chart.plot([{ f: (x) => m1 * x + t1, name: l1 }, { f: (x) => m2 * x + t2, name: l2 }], { x0: -1, x1: xs + 2, y0: lo, y1: hi }, { points: [{ x: 0, y: t1 }, { x: 0, y: t2 }, { x: xs, y: ys }], width: 300, height: 280 })) : null;
        const stem = ['The lines ' + l1 + ' and ' + l2 + ' meet at a point P. The two lines and the y-axis enclose a triangle. What is its area?', 'The lines ' + l1 + ' and ' + l2 + ' cross the y-axis at A and B and intersect each other at P. What is the area of triangle ABP?'][w % 2];
        const base = Math.abs(t1 - t2);
        return {
          params: { kind, m1, t1, m2, t2 }, stem: T(stem), fig, choices: ch,
          hint: T('Take the segment on the y-axis as the base; the height is the x-coordinate of the intersection point.', 'Возьмите отрезок на оси y за основание; высота — абсцисса точки пересечения.'),
          sol: sl('Base ' + base + ', height ' + xs + ', area = ½·' + base + '·' + xs + ' = ' + fr(area) + '.', 'Основание ' + base + ', высота ' + xs + ', площадь = ½·' + base + '·' + xs + ' = ' + fr(area) + '.', [
            ['Intercepts: ' + P(t1) + ' and ' + P(t2) + ', so the base on the y-axis is |' + fmt.neg(t1) + ' − ' + P(t2) + '| = ' + base + '.', 'Отрезки на оси y: ' + P(t1) + ' и ' + P(t2) + ', значит основание на оси y равно |' + fmt.neg(t1) + ' − ' + P(t2) + '| = ' + base + '.'],
            ['Intersection: ' + fmt.poly([m1, t1]) + ' = ' + fmt.poly([m2, t2]) + ' gives x = ' + xs + ' (and y = ' + ys + ').', 'Пересечение: ' + fmt.poly([m1, t1]) + ' = ' + fmt.poly([m2, t2]) + ' даёт x = ' + xs + ' (и y = ' + ys + ').'],
            ['The height is the distance from P to the y-axis, i.e. ' + xs + '.', 'Высота — расстояние от P до оси y, то есть ' + xs + '.'],
            ['Area = ½·' + base + '·' + xs + ' = ' + fr(area) + '.', 'Площадь = ½·' + base + '·' + xs + ' = ' + fr(area) + '.'],
          ], [
            ['Choosing the base on the y-axis makes the height a simple x-coordinate, so no distance formula is needed.', 'Если взять основание на оси y, то высота — просто абсцисса, и формула расстояния не нужна.'],
            ['The height is measured perpendicular to the base: with a base on the y-axis it is the x-coordinate (not the y-coordinate) of P.', 'Высота измеряется перпендикулярно основанию: при основании на оси y это абсцисса (а не ордината) точки P.'],
          ]),
        };
      }
      // trap: region under y = mx + n between x = 0 and x = b, above the x-axis
      let n, m, bb, yb; do { n = r.int(2, 8); m = r.intNot(-3, 3, [0]); bb = r.int(2, 6); yb = n + m * bb; } while (yb <= 0 || (bb * (n + yb)) % 2 !== 0);
      const area = (bb * (n + yb)) / 2, hmax = Math.max(n, yb), hmin = Math.min(n, yb);
      const ch = mk(r, area, [{ v: bb * (n + yb), tag: 'an_area_nohalf' }, { v: bb * hmax, tag: 'an_area_max' }, { v: bb * hmin, tag: 'an_area_min' }, { v: (bb * hmax) / 2, tag: 'an_area_tri' }], fr);
      const ln = 'y = ' + fmt.poly([m, n]);
      const fig = showFig ? BP.chart.figure('Figure 1. The line ' + ln, BP.chart.plot([{ f: (x) => m * x + n, name: ln }], { x0: -1, x1: bb + 1, y0: -1, y1: Math.max(n, yb) + 1 }, { points: [{ x: 0, y: n, label: '(0, ' + n + ')' }, { x: bb, y: yb }], width: 300, height: 260 })) : null;
      const stem = ['The region is bounded by the line ' + ln + ', the x-axis, the y-axis and the vertical line x = ' + bb + '. What is its area?', 'A plot of land is bounded by the road ' + ln + ', the axes and the line x = ' + bb + ' (units: metres). What is its area in square metres?', 'Find the area of the quadrilateral with sides on the x-axis, the y-axis, the line x = ' + bb + ' and the line ' + ln + '.'][w];
      return {
        params: { kind, n, m, b: bb }, stem: T(stem), fig, choices: ch,
        hint: T('The region is a trapezoid: its parallel sides are the heights at x = 0 and x = b.', 'Область — трапеция: её параллельные стороны — высоты при x = 0 и x = b.'),
        sol: sl('Heights ' + n + ' and ' + yb + ', width ' + bb + ': area = ' + bb + '·(' + n + ' + ' + yb + ')/2 = ' + fr(area) + '.', 'Высоты ' + n + ' и ' + yb + ', ширина ' + bb + ': площадь = ' + bb + '·(' + n + ' + ' + yb + ')/2 = ' + fr(area) + '.', [
          ['At x = 0 the height is y = ' + n + '.', 'При x = 0 высота y = ' + n + '.'],
          ['At x = ' + bb + ' the height is y = ' + fmt.poly([m, n]).replace('x', '·' + bb) + ' = ' + yb + '.', 'При x = ' + bb + ' высота y = ' + P(m) + '·' + bb + ' + ' + n + ' = ' + yb + '.'],
          ['The region is a trapezoid with parallel sides ' + n + ' and ' + yb + ' and distance ' + bb + ' between them.', 'Область — трапеция с параллельными сторонами ' + n + ' и ' + yb + ' и расстоянием ' + bb + ' между ними.'],
          ['Area = (' + n + ' + ' + yb + ')/2·' + bb + ' = ' + fr(area) + '.', 'Площадь = (' + n + ' + ' + yb + ')/2·' + bb + ' = ' + fr(area) + '.'],
        ], [
          ['The sides at x = 0 and x = b are both vertical, so they are parallel: the shape is a trapezoid, and its area is the average height times the width.', 'Стороны при x = 0 и x = b вертикальны, значит параллельны: фигура — трапеция, а её площадь равна средней высоте, умноженной на ширину.'],
          ['Using only the larger or the smaller height gives a rectangle that is too big or too small; the correct value lies between the two.', 'Если взять только бо́льшую или меньшую высоту, получится прямоугольник, который больше или меньше нужного; верное значение лежит между ними.'],
        ]),
      };
    },
    check(pr) {
      const { kind } = pr;
      const shoelace = (pts) => { let s = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; s += p[0] * q[1] - q[0] * p[1]; }); return Math.abs(s) / 2; };
      if (kind === 'axes') {
        const { A, B, C } = pr, a = C / A, b = C / B;
        return { answer: shoelace([[0, 0], [a, 0], [0, b]]), mistakes: { an_area_nohalf: a * b, an_area_coef: (A * B) / 2, an_area_add: a + b, an_area_iso: (Math.max(a, b) ** 2) / 2 } };
      }
      if (kind === 'twolines') {
        const { m1, t1, m2, t2 } = pr, xs = (t2 - t1) / (m1 - m2), ys = m1 * xs + t1;
        return { answer: shoelace([[0, t1], [0, t2], [xs, ys]]), mistakes: { an_area_nohalf: Math.abs(t1 - t2) * xs, an_area_ys: (Math.abs(t1 - t2) * Math.abs(ys)) / 2, an_area_tsum: (Math.abs(t1 + t2) * xs) / 2, an_area_dm: (Math.abs(m1 - m2) * xs) / 2 } };
      }
      const { n, m, b } = pr, yb = m * b + n, hi = Math.max(n, yb), lo = Math.min(n, yb);
      return { answer: shoelace([[0, 0], [b, 0], [b, yb], [0, n]]), mistakes: { an_area_nohalf: b * (n + yb), an_area_max: b * hi, an_area_min: b * lo, an_area_tri: (b * hi) / 2 } };
    },
  });
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
