/* Functions & graphs templates (topic 'functions'). Prefix fn. / tags fn_.
   Every distractor is a real, reproducible mistake; check() recomputes answers by a different route
   (polynomial composition, grid scans, sampling the plotted curve). */
(function (BP) {
  'use strict';
  const { T, fmt, S } = BP;
  const M = fmt.MINUS;
  const C = (v, text, tag) => ({ v, text, tag });
  const L = (pairs) => pairs.map(([a, b]) => T(a, b));
  const sol = (se, sr, steps, detail) => S(T(se, sr), L(steps), L(detail));
  const pick4 = (r, c, cands, filler) => [c, ...BP.pickDistractors(r, c, cands, 4, filler)];
  const N = (x) => fmt.num(x, 2);
  const horner = (co, x) => co.reduce((s, c) => s * x + c, 0);
  const fS = (co, n) => (n || 'f') + '(x) = ' + fmt.poly(co);
  const par = (x) => (x < 0 ? '(' + fmt.neg(x) + ')' : String(x));
  // substitution text: p x^2 + q x + s at x = a  ->  "1·(−3)² + 2·(−3) − 1"
  const subst = (co, a) => {
    const n = co.length - 1; let out = '';
    co.forEach((c, i) => {
      const p = n - i; if (c === 0) return;
      const xs = p === 0 ? '' : p === 1 ? par(a) : par(a) + fmt.sup(p);
      const ac = Math.abs(c), body = p === 0 ? String(ac) : (ac === 1 ? '' : ac + '·') + xs;
      out += out === '' ? (c < 0 ? M : '') + body : (c < 0 ? ' ' + M + ' ' : ' + ') + body;
    });
    return out;
  };

  // ---------------------------------------------------------------- fn.eval
  BP.mistake('fn_negsq', 'treated the square of a negative number as negative (−a² instead of (−a)²)', 'считали квадрат отрицательного числа отрицательным (−a² вместо (−a)²)');
  BP.mistake('fn_qsign', 'made a sign error in the linear term', 'ошиблись со знаком в линейном слагаемом');
  BP.mistake('fn_sqdouble', 'doubled the number instead of squaring it', 'умножили число на 2 вместо возведения в квадрат');
  BP.mistake('fn_nosq', 'forgot to square', 'забыли возвести в квадрат');
  BP.mistake('fn_sum', 'added the two function values instead of composing them', 'сложили значения функций вместо композиции');
  BP.mistake('fn_hvsign', 'moved the graph the wrong way in both directions', 'сдвинули график не в ту сторону по обоим направлениям');
  BP.mistake('fn_dropc', 'forgot the constant term', 'забыли свободный член');
  BP.mistake('fn_order', 'applied the two functions in the wrong order', 'применили функции в обратном порядке');
  BP.mistake('fn_prod', 'multiplied the two function values instead of composing them', 'перемножили значения функций вместо композиции');
  BP.mistake('fn_inner', 'stopped after the inner function', 'остановились после внутренней функции');
  BP.mistake('fn_outer', 'applied the outer function directly to the number', 'применили внешнюю функцию прямо к числу');
  BP.mistake('fn_noshift', 'substituted the number directly without undoing the shift', 'подставили число напрямую, не учтя сдвиг');
  BP.mistake('fn_shiftdir', 'shifted the argument in the wrong direction', 'сдвинули аргумент не в ту сторону');
  BP.mistake('fn_revshift', 'subtracted in the wrong order (k − a instead of a − k)', 'вычитали в обратном порядке (k − a вместо a − k)');
  BP.mistake('fn_outshift', 'shifted the output instead of the input', 'сдвинули значение функции вместо аргумента');
  BP.mistake('fn_hdir', 'moved the graph left instead of right (or vice versa)', 'сдвинули график влево вместо вправо (или наоборот)');
  BP.mistake('fn_vdir', 'moved the graph down instead of up (or vice versa)', 'сдвинули график вниз вместо вверх (или наоборот)');
  BP.mistake('fn_hvswap', 'swapped the horizontal and the vertical shift', 'перепутали горизонтальный и вертикальный сдвиги');
  BP.mistake('fn_nohshift', 'ignored the horizontal shift', 'проигнорировали горизонтальный сдвиг');

  function polyMul(a, b) { const o = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { o[i + j] += x * y; })); return o; }
  function polyAdd(a, b) { const n = Math.max(a.length, b.length), o = Array(n).fill(0); a.forEach((x, i) => { o[n - a.length + i] += x; }); b.forEach((x, i) => { o[n - b.length + i] += x; }); return o; }
  // f(g(x)) as polynomial, coefficients highest first
  function compose(f, g) { let res = [0]; f.forEach((c) => { res = polyAdd(polyMul(res, g), [c]); }); return res; }
  const powEv = (co, x) => co.reduce((s, c, i) => s + c * Math.pow(x, co.length - 1 - i), 0);

  BP.register({
    id: 'fn.eval',
    topic: 'functions',
    type: T('Evaluating and composing functions', 'Значение функции и композиция'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['direct', 'direct', 'comp'] : diff === 2 ? ['direct', 'comp', 'comp', 'shift_def', 'hshift'] : ['comp', 'shift_def', 'hshift']);
      let P, stem, ans, cands, hint, steps, short, detail;
      if (kind === 'direct') {
        const neg = diff > 1;
        const p = diff === 1 ? 1 : r.int(1, 3), q = r.intNot(-5, 5, [0]), s = r.int(-6, 6);
        const a = neg ? r.int(-5, -1) : r.int(1, 4);
        const f = [p, q, s];
        ans = horner(f, a);
        P = { kind, f, a };
        stem = r.pick(['Let ' + fS(f) + '. What is f(' + fmt.neg(a) + ')?', 'The function f is defined by ' + fS(f) + '. Find f(' + fmt.neg(a) + ').', 'If ' + fS(f) + ', then f(' + fmt.neg(a) + ') equals']);
        cands = [C(-p * a * a + q * a + s, null, 'fn_negsq'), C(p * a * a - q * a + s, null, 'fn_qsign'), C(2 * p * a + q * a + s, null, 'fn_sqdouble'), C(p * a * a + q * a, null, 'fn_dropc'), C(p * a + q * a + s, null, 'fn_nosq')];
        hint = T('Put the number in brackets: a negative number squared is positive.', 'Подставляйте число в скобках: квадрат отрицательного числа положителен.');
        short = ['f(' + fmt.neg(a) + ') = ' + subst(f, a) + ' = ' + N(ans) + '.', 'f(' + fmt.neg(a) + ') = ' + subst(f, a) + ' = ' + N(ans) + '.'];
        steps = [['Replace every x by ' + par(a) + '.', 'Заменим каждый x на ' + par(a) + '.'], ['f(' + fmt.neg(a) + ') = ' + subst(f, a) + '.', 'f(' + fmt.neg(a) + ') = ' + subst(f, a) + '.'], ['Evaluate: ' + N(ans) + '.', 'Считаем: ' + N(ans) + '.']];
        detail = [['Substituting is mechanical, so the traps are all about signs. Always write the substituted number in brackets: (' + fmt.neg(a) + ')² = ' + a * a + ', not ' + M + a * a + '.', 'Подстановка механическая, ловушки только в знаках. Подставляемое число всегда пишите в скобках: (' + fmt.neg(a) + ')² = ' + a * a + ', а не ' + M + a * a + '.']];
      } else if (kind === 'comp') {
        const f = [diff === 3 ? r.pick([1, 2]) : 1, r.intNot(-3, 3, [0]), r.int(-4, 4)];
        const g = [r.intNot(-3, 3, [0]), r.int(-4, 4)];
        const a = r.int(-3, 3), fg = r.chance(0.5);
        const ga = horner(g, a), fa = horner(f, a);
        ans = fg ? horner(f, ga) : horner(g, fa);
        const other = fg ? horner(g, fa) : horner(f, ga);
        P = { kind, f, g, a, fg };
        const gs = fS(g, 'g');
        const q = fg ? r.pick(['f(g(' + fmt.neg(a) + '))', '(f ∘ g)(' + fmt.neg(a) + ')']) : r.pick(['g(f(' + fmt.neg(a) + '))', '(g ∘ f)(' + fmt.neg(a) + ')']);
        stem = 'Let ' + fS(f) + ' and ' + gs + '. What is ' + q + '?';
        cands = [C(other, null, 'fn_order'), C(fa * ga, null, 'fn_prod'), C(fg ? ga : fa, null, 'fn_inner'), C(fg ? fa : ga, null, 'fn_outer'), C(fa + ga, null, 'fn_sum')];
        const inner = fg ? 'g' : 'f', outer = fg ? 'f' : 'g', iv = fg ? ga : fa;
        hint = T('Work from the inside out: first the function written inside the brackets.', 'Идите изнутри наружу: сначала функция, стоящая в скобках.');
        short = [inner + '(' + fmt.neg(a) + ') = ' + N(iv) + ', then ' + outer + '(' + N(iv) + ') = ' + N(ans) + '.', inner + '(' + fmt.neg(a) + ') = ' + N(iv) + ', затем ' + outer + '(' + N(iv) + ') = ' + N(ans) + '.'];
        steps = [['Inner function: ' + inner + '(' + fmt.neg(a) + ') = ' + subst(fg ? g : f, a) + ' = ' + N(iv) + '.', 'Внутренняя функция: ' + inner + '(' + fmt.neg(a) + ') = ' + subst(fg ? g : f, a) + ' = ' + N(iv) + '.'], ['Outer function: ' + outer + '(' + N(iv) + ') = ' + subst(fg ? f : g, iv) + ' = ' + N(ans) + '.', 'Внешняя функция: ' + outer + '(' + N(iv) + ') = ' + subst(fg ? f : g, iv) + ' = ' + N(ans) + '.'], ['The other order gives ' + N(other) + ', which is a different number.', 'Обратный порядок даёт ' + N(other) + ', то есть другое число.']];
        detail = [['In ' + (fg ? 'f(g(x))' : 'g(f(x))') + ' the function nearest to the variable acts first. Composition is not commutative: swapping the order generally changes the result.', 'В записи ' + (fg ? 'f(g(x))' : 'g(f(x))') + ' первой действует функция, стоящая ближе к переменной. Композиция не коммутативна: смена порядка обычно меняет результат.'], ['Tip: write the intermediate value on paper, otherwise it is easy to plug the original number into the outer function.', 'Совет: выписывайте промежуточное значение, иначе легко подставить исходное число во внешнюю функцию.']];
      } else if (kind === 'shift_def') {
        const k = r.int(1, 3), b = r.int(-4, 4), s0 = r.int(-5, 5), a = r.int(k + 1, k + 4);
        const Pp = [1, b, s0];
        ans = horner(Pp, a - k);
        P = { kind, Pp, k, a };
        stem = 'The function f satisfies f(x + ' + k + ') = ' + fmt.poly(Pp) + ' for every x. What is f(' + a + ')?';
        cands = [C(horner(Pp, a), null, 'fn_noshift'), C(horner(Pp, a + k), null, 'fn_shiftdir'), C(horner(Pp, k - a), null, 'fn_revshift'), C(horner(Pp, a) + k, null, 'fn_outshift')];
        hint = T('Write ' + a + ' as (something) + ' + k + ' and use the rule for that something.', 'Запишите ' + a + ' как (что-то) + ' + k + ' и примените правило к этому «что-то».');
        short = ['f(' + a + ') = f(' + (a - k) + ' + ' + k + ') = ' + subst(Pp, a - k) + ' = ' + N(ans) + '.', 'f(' + a + ') = f(' + (a - k) + ' + ' + k + ') = ' + subst(Pp, a - k) + ' = ' + N(ans) + '.'];
        steps = [['Write ' + a + ' = ' + (a - k) + ' + ' + k + '.', 'Запишем ' + a + ' = ' + (a - k) + ' + ' + k + '.'], ['So f(' + a + ') = f(' + (a - k) + ' + ' + k + ') and the rule applies with x = ' + (a - k) + '.', 'Значит, f(' + a + ') = f(' + (a - k) + ' + ' + k + '), и правило работает при x = ' + (a - k) + '.'], ['Compute ' + subst(Pp, a - k) + ' = ' + N(ans) + '.', 'Считаем ' + subst(Pp, a - k) + ' = ' + N(ans) + '.']];
        detail = [['The given formula is for f(x + ' + k + '), not for f(x). The argument of f is x + ' + k + ', so to get f(' + a + ') we need x + ' + k + ' = ' + a + ', i.e. x = ' + (a - k) + '.', 'Формула дана для f(x + ' + k + '), а не для f(x). Аргумент f равен x + ' + k + ', поэтому для f(' + a + ') нужно x + ' + k + ' = ' + a + ', то есть x = ' + (a - k) + '.']];
      } else {
        const f = [1, r.intNot(-3, 3, [0]), r.int(-3, 3)];
        const k = r.int(1, 3), c = r.intNot(-3, 3, [0, k, -k]), a = r.int(-2, 4);
        ans = horner(f, a - k) + c;
        P = { kind, f, k, c, a };
        stem = 'Let ' + fS(f) + '. The graph of h is obtained from the graph of f by moving it ' + k + ' unit' + (k > 1 ? 's' : '') + ' to the right and ' + Math.abs(c) + ' unit' + (Math.abs(c) > 1 ? 's' : '') + (c > 0 ? ' up' : ' down') + '. What is h(' + fmt.neg(a) + ')?';
        cands = [C(horner(f, a + k) + c, null, 'fn_hdir'), C(horner(f, a - k) - c, null, 'fn_vdir'), C(horner(f, a - Math.abs(c)) + Math.sign(c) * k, null, 'fn_hvswap'), C(horner(f, a) + c, null, 'fn_nohshift'), C(horner(f, a + k) - c, null, 'fn_hvsign')];
        hint = T('Moving right by k replaces x by x − k inside f; moving up by c adds c outside.', 'Сдвиг вправо на k заменяет x на x − k внутри f; сдвиг вверх на c прибавляет c снаружи.');
        short = ['h(x) = f(x − ' + k + ') ' + (c > 0 ? '+ ' : M + ' ') + Math.abs(c) + ', so h(' + fmt.neg(a) + ') = f(' + fmt.neg(a - k) + ') ' + (c > 0 ? '+ ' : M + ' ') + Math.abs(c) + ' = ' + N(ans) + '.', 'h(x) = f(x − ' + k + ') ' + (c > 0 ? '+ ' : M + ' ') + Math.abs(c) + ', значит h(' + fmt.neg(a) + ') = f(' + fmt.neg(a - k) + ') ' + (c > 0 ? '+ ' : M + ' ') + Math.abs(c) + ' = ' + N(ans) + '.'];
        steps = [['Right by ' + k + ': h(x) = f(x − ' + k + ') + (' + fmt.neg(c) + ').', 'Вправо на ' + k + ': h(x) = f(x − ' + k + ') + (' + fmt.neg(c) + ').'], ['h(' + fmt.neg(a) + ') = f(' + fmt.neg(a - k) + ') + (' + fmt.neg(c) + ').', 'h(' + fmt.neg(a) + ') = f(' + fmt.neg(a - k) + ') + (' + fmt.neg(c) + ').'], ['f(' + fmt.neg(a - k) + ') = ' + subst(f, a - k) + ' = ' + N(horner(f, a - k)) + ', so h = ' + N(ans) + '.', 'f(' + fmt.neg(a - k) + ') = ' + subst(f, a - k) + ' = ' + N(horner(f, a - k)) + ', значит h = ' + N(ans) + '.']];
        detail = [['A point (u, v) of the graph of f moves to (u + ' + k + ', v + ' + fmt.neg(c) + '). So h(u + ' + k + ') = f(u) + ' + fmt.neg(c) + ', i.e. h(x) = f(x − ' + k + ') + ' + fmt.neg(c) + '.', 'Точка (u, v) графика f переходит в (u + ' + k + ', v + ' + fmt.neg(c) + '). Значит h(u + ' + k + ') = f(u) + ' + fmt.neg(c) + ', то есть h(x) = f(x − ' + k + ') + ' + fmt.neg(c) + '.'], ['The horizontal shift acts "backwards" inside the brackets; the vertical shift acts directly on the output.', 'Горизонтальный сдвиг действует «наоборот» внутри скобок; вертикальный действует прямо на значение.']];
      }
      const c0 = C(ans, N(ans));
      cands.forEach((x) => { x.text = N(x.v); });
      const ds = pick4(r, c0, cands.filter((x) => isFinite(x.v)), BP.nearFiller(ans, N, { step: Math.max(1, Math.round(Math.abs(ans) * 0.1)), integer: true }));
      return { params: P, stem: T(stem), choices: ds, hint, sol: sol(short[0], short[1], steps, detail) };
    },
    check(P) {
      const e = powEv;
      if (P.kind === 'direct') {
        const [p, q, s] = P.f, a = P.a;
        return { answer: e(P.f, a), mistakes: { fn_negsq: -p * a * a + q * a + s, fn_qsign: p * a * a - q * a + s, fn_sqdouble: 2 * p * a + q * a + s, fn_dropc: p * a * a + q * a, fn_nosq: p * a + q * a + s } };
      }
      if (P.kind === 'comp') {
        const fog = compose(P.f, P.g), gof = compose(P.g, P.f);
        const ga = e(P.g, P.a), fa = e(P.f, P.a);
        return { answer: e(P.fg ? fog : gof, P.a), mistakes: { fn_order: e(P.fg ? gof : fog, P.a), fn_prod: fa * ga, fn_inner: P.fg ? ga : fa, fn_outer: P.fg ? fa : ga, fn_sum: fa + ga } };
      }
      if (P.kind === 'shift_def') {
        const { Pp, k, a } = P;
        // f(t) = Pp(t − k): build f as polynomial by composition with (t − k)
        const fpoly = compose(Pp, [1, -k]);
        return { answer: e(fpoly, a), mistakes: { fn_noshift: e(Pp, a), fn_shiftdir: e(Pp, a + k), fn_revshift: e(Pp, k - a), fn_outshift: e(Pp, a) + k } };
      }
      const { f, k, c, a } = P;
      const h = polyAdd(compose(f, [1, -k]), [c]);
      return { answer: e(h, a), mistakes: { fn_hdir: e(f, a + k) + c, fn_vdir: e(f, a - k) - c, fn_hvswap: e(f, a - Math.abs(c)) + Math.sign(c) * k, fn_nohshift: e(f, a) + c, fn_hvsign: e(f, a + k) - c } };
    },
  });

  // ---------------------------------------------------------------- fn.inverse
  BP.mistake('fn_inv_sign', 'added the constant instead of subtracting it when undoing the function', 'прибавили константу вместо вычитания при обращении функции');
  BP.mistake('fn_inv_f', 'evaluated f at the number instead of the inverse', 'вычислили f от числа вместо обратной функции');
  BP.mistake('fn_inv_mult', 'multiplied by the coefficient instead of dividing', 'умножили на коэффициент вместо деления');
  BP.mistake('fn_inv_div', 'undid the operations in the wrong order', 'выполнили обратные действия в неверном порядке');
  BP.mistake('fn_inv_recip', 'took the reciprocal of f instead of the inverse function', 'взяли обратное число 1/f вместо обратной функции');
  BP.mistake('fn_inv_nocbrt', 'forgot to take the cube root', 'забыли извлечь кубический корень');
  BP.mistake('fn_inv_negroot', 'took the root with the opposite sign', 'взяли корень с противоположным знаком');
  BP.mistake('fn_inv_dom', 'ignored the restriction x ≥ 0 and took the negative root', 'не учли ограничение x ≥ 0 и взяли отрицательный корень');
  BP.mistake('fn_inv_nosqrt', 'forgot to take the square root', 'забыли извлечь квадратный корень');
  BP.mistake('fn_inv_noh', 'forgot to add the shift h back', 'забыли прибавить сдвиг h');
  BP.mistake('fn_inv_hsign', 'added the shift with the wrong sign', 'прибавили сдвиг с неверным знаком');

  const invStr = (a, b) => 'f⁻¹(x) = (x ' + (b < 0 ? '+ ' + (-b) : '− ' + b) + ')/' + a;

  BP.register({
    id: 'fn.inverse',
    topic: 'functions',
    type: T('Inverse function', 'Обратная функция'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['lin_val', 'lin_val', 'lin_formula'] : diff === 2 ? ['lin_val', 'lin_formula', 'cube_val', 'hyp_val'] : ['lin_formula', 'cube_val', 'sqdom_val', 'hyp_val']);
      let P, stem, ans, cands, choices, hint, sh, steps, detail;
      if (kind === 'lin_val') {
        const a = r.pick([2, 3, 4, 5, -2, -3]), b = r.intNot(-9, 9, [0]), x0 = r.int(-5, 6), c = a * x0 + b;
        P = { kind, a, b, c };
        ans = x0;
        stem = r.pick(['Let f(x) = ' + fmt.poly([a, b]) + '. What is f⁻¹(' + fmt.neg(c) + ')?', 'The function f is given by f(x) = ' + fmt.poly([a, b]) + '. Find the number whose image under f is ' + fmt.neg(c) + '.']);
        cands = [C((c + b) / a, null, 'fn_inv_sign'), C(c * a + b, null, 'fn_inv_f'), C((c - b) * a, null, 'fn_inv_mult'), C(c / a - b, null, 'fn_inv_div')];
        hint = T('f⁻¹(c) is the x for which f(x) = c. Solve the equation.', 'f⁻¹(c) — это такой x, что f(x) = c. Решите уравнение.');
        sh = ['Solve ' + fmt.poly([a, b]) + ' = ' + fmt.neg(c) + ': x = ' + N(ans) + '.', 'Решаем ' + fmt.poly([a, b]) + ' = ' + fmt.neg(c) + ': x = ' + N(ans) + '.'];
        steps = [['f⁻¹(' + fmt.neg(c) + ') = x means f(x) = ' + fmt.neg(c) + '.', 'f⁻¹(' + fmt.neg(c) + ') = x означает f(x) = ' + fmt.neg(c) + '.'], [fmt.poly([a, b]) + ' = ' + fmt.neg(c) + ' gives ' + fmt.poly([a, 0]) + ' = ' + fmt.neg(c - b) + '.', fmt.poly([a, b]) + ' = ' + fmt.neg(c) + ' даёт ' + fmt.poly([a, 0]) + ' = ' + fmt.neg(c - b) + '.'], ['x = ' + N(ans) + '. Check: f(' + N(ans) + ') = ' + fmt.neg(c) + '.', 'x = ' + N(ans) + '. Проверка: f(' + N(ans) + ') = ' + fmt.neg(c) + '.']];
        detail = [['You do not need the formula of the inverse: an inverse value is just the solution of f(x) = c. Reading "f⁻¹(c)" as "1/f(c)" is a very common confusion; the −1 is not a power here.', 'Формула обратной функции не нужна: значение обратной функции — просто решение уравнения f(x) = c. Читать «f⁻¹(c)» как «1/f(c)» — частая путаница; −1 здесь не степень.']];
        choices = (rr, c0) => pick4(rr, c0, cands.map((x) => Object.assign(x, { text: N(x.v) })), BP.nearFiller(c0.v, N, { integer: true }));
        ans = { v: ans, text: N(ans) };
      } else if (kind === 'lin_formula') {
        const a = r.pick([2, 3, 4, 5]), b = r.intNot(-9, 9, [0]);
        P = { kind, a, b };
        const cor = invStr(a, b), sbs = b < 0 ? '+ ' + (-b) : '− ' + b;
        stem = r.pick(['Let f(x) = ' + fmt.poly([a, b]) + '. Which of the following is the inverse function f⁻¹?', 'The function f is defined by f(x) = ' + fmt.poly([a, b]) + '. What is its inverse?']);
        ans = { v: cor, text: cor };
        cands = [
          C('f⁻¹(x) = (x ' + (b < 0 ? '− ' + (-b) : '+ ' + b) + ')/' + a, null, 'fn_inv_sign'),
          C('f⁻¹(x) = x/' + a + ' ' + (b < 0 ? '+ ' + (-b) : '− ' + b), null, 'fn_inv_div'),
          C('f⁻¹(x) = ' + a + '(x ' + sbs + ')', null, 'fn_inv_mult'),
          C('f⁻¹(x) = 1/(' + fmt.poly([a, b]) + ')', null, 'fn_inv_recip'),
        ];
        cands.forEach((x) => { x.text = x.v; });
        hint = T('Write y = f(x), then solve for x and rename y as x.', 'Запишите y = f(x), выразите x и переименуйте y в x.');
        sh = ['y = ' + fmt.poly([a, b]) + ' gives x = (y ' + sbs + ')/' + a + ', so ' + cor + '.', 'y = ' + fmt.poly([a, b]) + ' даёт x = (y ' + sbs + ')/' + a + ', то есть ' + cor + '.'];
        steps = [['Set y = ' + fmt.poly([a, b]) + '.', 'Положим y = ' + fmt.poly([a, b]) + '.'], ['Undo the added constant: y ' + sbs + ' = ' + a + 'x.', 'Уберём константу: y ' + sbs + ' = ' + a + 'x.'], ['Divide by ' + a + ': x = (y ' + sbs + ')/' + a + '.', 'Разделим на ' + a + ': x = (y ' + sbs + ')/' + a + '.'], ['Swap the names: ' + cor + '.', 'Поменяем обозначения: ' + cor + '.']];
        detail = [['f first multiplies by ' + a + ' and then adds ' + fmt.neg(b) + '. The inverse undoes the steps in reverse order: first subtract ' + fmt.neg(b) + ', then divide by ' + a + '. The subtraction must be inside the brackets before the division.', 'f сначала умножает на ' + a + ', затем прибавляет ' + fmt.neg(b) + '. Обратная функция отменяет шаги в обратном порядке: сначала вычитаем ' + fmt.neg(b) + ', потом делим на ' + a + '. Вычитание должно стоять в скобках до деления.'], ['Check with a number: f(1) = ' + (a + b) + ' and the formula must return 1 at x = ' + (a + b) + '.', 'Проверка числом: f(1) = ' + (a + b) + ', и формула должна давать 1 при x = ' + (a + b) + '.']];
        choices = (rr, c0) => pick4(rr, c0, cands, null);
      } else if (kind === 'cube_val') {
        const a = r.pick([1, 2]), b = r.intNot(-8, 8, [0]), x0 = r.pick([-3, -2, 2, 3]), c = a * x0 * x0 * x0 + b;
        P = { kind, a, b, c };
        stem = 'Let f(x) = ' + fmt.poly([a, 0, 0, b]) + '. What is f⁻¹(' + fmt.neg(c) + ')?';
        ans = { v: x0, text: N(x0) };
        cands = [C((c - b) / a, null, 'fn_inv_nocbrt'), C(Math.cbrt((c + b) / a), null, 'fn_inv_sign'), C(a * c * c * c + b, null, 'fn_inv_f'), C(-x0, null, 'fn_inv_negroot')];
        cands.forEach((x) => { x.text = N(x.v); });
        hint = T('Solve f(x) = c: isolate x³ and take the cube root.', 'Решите f(x) = c: выразите x³ и извлеките кубический корень.');
        sh = [fmt.poly([a, 0, 0, b]) + ' = ' + fmt.neg(c) + ' gives x³ = ' + N((c - b) / a) + ', so x = ' + N(x0) + '.', fmt.poly([a, 0, 0, b]) + ' = ' + fmt.neg(c) + ' даёт x³ = ' + N((c - b) / a) + ', то есть x = ' + N(x0) + '.'];
        steps = [['f⁻¹(' + fmt.neg(c) + ') = x means ' + fmt.poly([a, 0, 0, b]) + ' = ' + fmt.neg(c) + '.', 'f⁻¹(' + fmt.neg(c) + ') = x означает ' + fmt.poly([a, 0, 0, b]) + ' = ' + fmt.neg(c) + '.'], ['Isolate: x³ = ' + N((c - b) / a) + '.', 'Выразим: x³ = ' + N((c - b) / a) + '.'], ['Cube root: x = ' + N(x0) + '.', 'Кубический корень: x = ' + N(x0) + '.']];
        detail = [['A cube root exists for negative numbers too (' + M + '27 → ' + M + '3), so there is no sign ambiguity here, unlike with square roots.', 'Кубический корень существует и для отрицательных чисел (' + M + '27 → ' + M + '3), поэтому, в отличие от квадратного корня, здесь нет неоднозначности знака.']];
        choices = (rr, c0) => pick4(rr, c0, cands.filter((x) => isFinite(x.v)), BP.nearFiller(c0.v, N, { integer: true }));
      } else if (kind === 'sqdom_val') {
        const k = r.int(1, 9), x0 = r.int(2, 7), c = x0 * x0 - k;
        P = { kind, k, c };
        stem = 'The function f is defined for x ≥ 0 by f(x) = x² ' + M + ' ' + k + '. What is f⁻¹(' + fmt.neg(c) + ')?';
        ans = { v: x0, text: N(x0) };
        cands = [C(-x0, null, 'fn_inv_dom'), C(c + k, null, 'fn_inv_nosqrt'), C(Math.sqrt(c - k), null, 'fn_inv_sign'), C(c * c - k, null, 'fn_inv_f')];
        cands.forEach((x) => { x.text = N(x.v); });
        hint = T('Solve x² − ' + k + ' = ' + fmt.neg(c) + ' and remember the domain x ≥ 0.', 'Решите x² − ' + k + ' = ' + fmt.neg(c) + ' и помните об области x ≥ 0.');
        sh = ['x² = ' + (c + k) + ', so x = ' + x0 + ' (only the positive root is in the domain).', 'x² = ' + (c + k) + ', значит x = ' + x0 + ' (в область входит только положительный корень).'];
        steps = [['f⁻¹(' + fmt.neg(c) + ') = x with x ≥ 0 and x² ' + M + ' ' + k + ' = ' + fmt.neg(c) + '.', 'f⁻¹(' + fmt.neg(c) + ') = x при x ≥ 0 и x² ' + M + ' ' + k + ' = ' + fmt.neg(c) + '.'], ['x² = ' + (c + k) + '.', 'x² = ' + (c + k) + '.'], ['x = ±' + x0 + ', and x ≥ 0 leaves x = ' + x0 + '.', 'x = ±' + x0 + ', а условие x ≥ 0 оставляет x = ' + x0 + '.']];
        detail = [['x² has no inverse on all of ℝ because two numbers share the same square. Restricting the domain to x ≥ 0 makes f one-to-one, and the restriction tells you which root to keep.', 'У x² нет обратной на всём ℝ: два числа имеют один квадрат. Ограничение x ≥ 0 делает f взаимно однозначной и подсказывает, какой корень оставить.']];
        choices = (rr, c0) => pick4(rr, c0, cands.filter((x) => isFinite(x.v)), BP.nearFiller(c0.v, N, { integer: true }));
      } else {
        const h = r.intNot(-4, 4, [0]), y = r.pick([1, 2, 3, -1, -2, -3, 4, 6]), a = y * r.pick([1, 2, 3]) * r.pick([1, -1]);
        if (Math.abs(a) > 12 || a === 0) throw new Error('retry');
        const cc = y;
        if (cc === h) throw new Error('retry');
        const x0 = h + a / cc;
        P = { kind, h, a, c: cc };
        const den = fmt.poly([1, -h]);
        stem = 'Let f(x) = ' + a + '/(' + den + ') for x ≠ ' + h + '. What is f⁻¹(' + fmt.neg(cc) + ')?';
        ans = { v: x0, text: N(x0) };
        cands = [C(a / cc, null, 'fn_inv_noh'), C(-h + a / cc, null, 'fn_inv_hsign'), C(a / (cc - h), null, 'fn_inv_f'), C(1 / (a / (cc - h)), null, 'fn_inv_recip')];
        cands.forEach((x) => { x.text = N(x.v); });
        hint = T('Solve ' + a + '/(x ' + (h < 0 ? '+ ' + (-h) : '− ' + h) + ') = ' + fmt.neg(cc) + ' for x.', 'Решите ' + a + '/(x ' + (h < 0 ? '+ ' + (-h) : '− ' + h) + ') = ' + fmt.neg(cc) + ' относительно x.');
        sh = ['x ' + (h < 0 ? '+ ' + (-h) : '− ' + h) + ' = ' + a + '/' + fmt.neg(cc) + ' = ' + N(a / cc) + ', so x = ' + N(x0) + '.', 'x ' + (h < 0 ? '+ ' + (-h) : '− ' + h) + ' = ' + a + '/' + fmt.neg(cc) + ' = ' + N(a / cc) + ', значит x = ' + N(x0) + '.'];
        steps = [['f⁻¹(' + fmt.neg(cc) + ') = x means ' + a + '/(' + den + ') = ' + fmt.neg(cc) + '.', 'f⁻¹(' + fmt.neg(cc) + ') = x означает ' + a + '/(' + den + ') = ' + fmt.neg(cc) + '.'], ['Then ' + den + ' = ' + a + '/' + fmt.neg(cc) + ' = ' + N(a / cc) + '.', 'Тогда ' + den + ' = ' + a + '/' + fmt.neg(cc) + ' = ' + N(a / cc) + '.'], ['x = ' + N(a / cc) + ' ' + (h < 0 ? M + ' ' + (-h) : '+ ' + h) + ' = ' + N(x0) + '.', 'x = ' + N(a / cc) + ' ' + (h < 0 ? M + ' ' + (-h) : '+ ' + h) + ' = ' + N(x0) + '.']];
        detail = [['The shift h is part of the denominator, so after inverting the fraction you must put it back with the correct sign: x = h + a/c.', 'Сдвиг h входит в знаменатель, поэтому после переворота дроби его надо вернуть с правильным знаком: x = h + a/c.']];
        choices = (rr, c0) => pick4(rr, c0, cands.filter((x) => isFinite(x.v)), BP.nearFiller(c0.v, N, { step: 1 }));
      }
      return { params: P, stem: T(stem), choices: choices(r, ans), hint, sol: sol(sh[0], sh[1], steps, detail) };
    },
    check(P) {
      if (P.kind === 'lin_formula') {
        const f = (x) => P.a * x + P.b;
        const A = f(1) - f(0), B = f(0); // recovered from samples
        const a = P.a, b = P.b;
        return { answer: invStr(A, B), mistakes: { fn_inv_sign: 'f⁻¹(x) = (x ' + (b < 0 ? '− ' + (-b) : '+ ' + b) + ')/' + a, fn_inv_div: 'f⁻¹(x) = x/' + a + ' ' + (b < 0 ? '+ ' + (-b) : '− ' + b), fn_inv_mult: 'f⁻¹(x) = ' + a + '(x ' + (b < 0 ? '+ ' + (-b) : '− ' + b) + ')', fn_inv_recip: 'f⁻¹(x) = 1/(' + fmt.poly([a, b]) + ')' } };
      }
      let f, dom = () => true, c = P.c, m = {};
      const scan = () => { const hits = []; for (let x = -80; x <= 80; x += 0.5) if (dom(x) && isFinite(f(x)) && Math.abs(f(x) - c) < 1e-9) hits.push(x); if (hits.length !== 1) throw new Error('inverse not unique ' + hits); return hits[0]; };
      if (P.kind === 'lin_val') {
        const { a, b } = P; f = (x) => a * x + b;
        m = { fn_inv_sign: (c + b) / a, fn_inv_f: c * a + b, fn_inv_mult: (c - b) * a, fn_inv_div: c / a - b };
      } else if (P.kind === 'cube_val') {
        const { a, b } = P; f = (x) => a * x * x * x + b;
        m = { fn_inv_nocbrt: (c - b) / a, fn_inv_sign: Math.cbrt((c + b) / a), fn_inv_f: a * c * c * c + b, fn_inv_negroot: -scan() };
      } else if (P.kind === 'sqdom_val') {
        const { k } = P; f = (x) => x * x - k; dom = (x) => x >= 0;
        const ans0 = scan();
        m = { fn_inv_dom: -ans0, fn_inv_nosqrt: c + k, fn_inv_sign: Math.sqrt(c - k), fn_inv_f: c * c - k };
      } else {
        const { h, a } = P; f = (x) => (x === h ? NaN : a / (x - h)); dom = (x) => x !== h;
        m = { fn_inv_noh: a / c, fn_inv_hsign: -h + a / c, fn_inv_f: a / (c - h), fn_inv_recip: 1 / (a / (c - h)) };
      }
      return { answer: scan(), mistakes: m };
    },
  });

  // ---------------------------------------------------------------- fn.domain
  BP.mistake('fn_dom_strict', 'used a strict inequality where equality is allowed (or the other way round)', 'поставили строгое неравенство там, где допустимо равенство (или наоборот)');
  BP.mistake('fn_dom_closed', 'allowed equality although the expression is undefined at the boundary', 'допустили равенство, хотя в граничной точке выражение не определено');
  BP.mistake('fn_dom_dir', 'got the direction of the inequality wrong', 'перепутали направление неравенства');
  BP.mistake('fn_dom_sign', 'gave the boundary value with the wrong sign', 'записали граничное значение с неверным знаком');
  BP.mistake('fn_dom_all', 'thought there is no restriction at all', 'решили, что ограничений нет');
  BP.mistake('fn_dom_one', 'found only one of the two excluded or boundary values', 'нашли только одно из двух исключённых или граничных значений');
  BP.mistake('fn_dom_sqr', 'forgot to take the square root of the constant', 'забыли извлечь квадратный корень из константы');
  BP.mistake('fn_dom_pos', 'required the wrong sign condition (positive denominator, or x > 0)', 'потребовали неверное условие на знак (положительный знаменатель или x > 0)');
  BP.mistake('fn_dom_num', 'excluded the zero of the numerator instead of the denominator', 'исключили ноль числителя вместо знаменателя');
  BP.mistake('fn_dom_noden', 'forgot the condition from the denominator', 'забыли условие от знаменателя');
  BP.mistake('fn_dom_noroot', 'forgot the condition from the square root', 'забыли условие от квадратного корня');
  BP.mistake('fn_dom_ne', 'wrote "not equal" for an inequality condition', 'записали «не равно» вместо неравенства');
  BP.mistake('fn_dom_swap', 'chose the wrong region (between the roots instead of outside, or vice versa)', 'выбрали не ту область (между корнями вместо внешней или наоборот)');

  const gt = (op, t) => 'x ' + op + ' ' + fmt.neg(t);
  function domCands(P) {
    const k = P.kind, o = (s, p) => ({ tag: 'ok', s, p }), t = (tag, s, p) => ({ tag, s, p });
    const ALL = t('fn_dom_all', 'all real numbers', () => true);
    if (k === 'sqrt') {
      const { a, t: x0 } = P, up = a > 0;
      return [
        o(gt(up ? '≥' : '≤', x0), (x) => (up ? x >= x0 : x <= x0)),
        t('fn_dom_strict', gt(up ? '>' : '<', x0), (x) => (up ? x > x0 : x < x0)),
        t('fn_dom_dir', gt(up ? '≤' : '≥', x0), (x) => (up ? x <= x0 : x >= x0)),
        t('fn_dom_sign', gt(up ? '≥' : '≤', -x0), (x) => (up ? x >= -x0 : x <= -x0)),
        ALL];
    }
    if (k === 'frac2') {
      const q = P.k;
      return [o('x ≠ ' + M + q + ' and x ≠ ' + q, (x) => x !== q && x !== -q), t('fn_dom_one', 'x ≠ ' + q, (x) => x !== q), t('fn_dom_sqr', 'x ≠ ' + M + q * q + ' and x ≠ ' + q * q, (x) => x !== q * q && x !== -q * q), t('fn_dom_pos', 'x < ' + M + q + ' or x > ' + q, (x) => x < -q || x > q), ALL];
    }
    if (k === 'frac1') {
      const { t: x0, c } = P;
      return [o(gt('≠', x0), (x) => x !== x0), t('fn_dom_sign', gt('≠', -x0), (x) => x !== -x0), t('fn_dom_pos', gt('>', x0), (x) => x > x0), t('fn_dom_num', gt('≠', -c), (x) => x !== -c), ALL];
    }
    if (k === 'sqrtfrac') {
      const { a, b } = P;
      return [o(gt('≥', a) + ' and ' + gt('≠', b), (x) => x >= a && x !== b), t('fn_dom_noden', gt('≥', a), (x) => x >= a), t('fn_dom_noroot', gt('≠', b), (x) => x !== b), t('fn_dom_strict', gt('>', a) + ' and ' + gt('≠', b), (x) => x > a && x !== b), t('fn_dom_sign', gt('≥', a) + ' and ' + gt('≠', -b), (x) => x >= a && x !== -b)];
    }
    if (k === 'invsqrt') {
      const a = P.a;
      return [o(gt('>', a), (x) => x > a), t('fn_dom_closed', gt('≥', a), (x) => x >= a), t('fn_dom_dir', gt('<', a), (x) => x < a), t('fn_dom_ne', gt('≠', a), (x) => x !== a), t('fn_dom_sign', gt('>', -a), (x) => x > -a)];
    }
    if (k === 'log') {
      const { c, t: x0 } = P, up = c > 0;
      return [o(gt(up ? '>' : '<', x0), (x) => (up ? x > x0 : x < x0)), t('fn_dom_closed', gt(up ? '≥' : '≤', x0), (x) => (up ? x >= x0 : x <= x0)), t('fn_dom_dir', gt(up ? '<' : '>', x0), (x) => (up ? x < x0 : x > x0)), t('fn_dom_sign', gt(up ? '>' : '<', -x0), (x) => (up ? x > -x0 : x < -x0)), t('fn_dom_pos', 'x > 0', (x) => x > 0)];
    }
    const q = P.k; // sqrtquad
    const outer = 'x ≤ ' + M + q + ' or x ≥ ' + q, inner = M + q + ' ≤ x ≤ ' + q;
    if (P.out) return [o(outer, (x) => x <= -q || x >= q), t('fn_dom_swap', inner, (x) => x >= -q && x <= q), t('fn_dom_one', 'x ≥ ' + q, (x) => x >= q), t('fn_dom_sqr', 'x ≤ ' + M + q * q + ' or x ≥ ' + q * q, (x) => x <= -q * q || x >= q * q), t('fn_dom_strict', 'x < ' + M + q + ' or x > ' + q, (x) => x < -q || x > q)];
    return [o(inner, (x) => x >= -q && x <= q), t('fn_dom_swap', outer, (x) => x <= -q || x >= q), t('fn_dom_one', 'x ≤ ' + q, (x) => x <= q), t('fn_dom_sqr', M + q * q + ' ≤ x ≤ ' + q * q, (x) => x >= -q * q && x <= q * q), t('fn_dom_strict', M + q + ' < x < ' + q, (x) => x > -q && x < q)];
  }
  function validAt(P, x) {
    switch (P.kind) {
      case 'sqrt': return P.a * x - P.a * P.t >= 0;
      case 'frac2': return x * x - P.k * P.k !== 0;
      case 'frac1': return x - P.t !== 0;
      case 'sqrtfrac': return x - P.a >= 0 && x - P.b !== 0;
      case 'invsqrt': return x - P.a > 0;
      case 'log': return P.c * x + P.d > 0;
      default: return P.out ? x * x - P.k * P.k >= 0 : P.k * P.k - x * x >= 0;
    }
  }

  BP.register({
    id: 'fn.domain',
    topic: 'functions',
    type: T('Domain of a function', 'Область определения'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['sqrt', 'frac1', 'log'] : diff === 2 ? ['sqrt', 'frac2', 'invsqrt', 'log', 'frac1'] : ['sqrtfrac', 'sqrtquad', 'frac2', 'log', 'sqrt']);
      let P, expr, why;
      if (kind === 'sqrt') {
        const a = r.pick(diff === 1 ? [1, 2, 3] : [-1, -2, -3, 2, 3]), t = r.intNot(-5, 6, [0]);
        P = { kind, a, t }; expr = '√(' + fmt.poly([a, -a * t]) + ')'; why = 'the quantity under the root must be ≥ 0';
      } else if (kind === 'frac2') {
        const k = r.int(2, 6); P = { kind, k }; expr = r.pick(['1/(x² ' + M + ' ' + k * k + ')', '5/(x² ' + M + ' ' + k * k + ')']); why = 'the denominator must not be 0';
      } else if (kind === 'frac1') {
        const t = r.intNot(-6, 6, [0]), c = r.intNot(-6, 6, [0, -t]); P = { kind, t, c };
        expr = '(' + fmt.poly([1, c]) + ')/(' + fmt.poly([1, -t]) + ')'; why = 'the denominator must not be 0';
      } else if (kind === 'sqrtfrac') {
        const a = r.int(-4, 3), b = a + r.int(1, 5); P = { kind, a, b };
        expr = '√(' + fmt.poly([1, -a]) + ')/(' + fmt.poly([1, -b]) + ')'; why = 'the root needs a non-negative radicand and the denominator must not be 0';
      } else if (kind === 'invsqrt') {
        const a = r.intNot(-5, 6, [0]); P = { kind, a }; expr = '1/√(' + fmt.poly([1, -a]) + ')'; why = 'the radicand must be strictly positive (it is in the denominator)';
      } else if (kind === 'log') {
        const c = r.pick(diff === 1 ? [1] : [1, 2, -1, -2]), t = r.intNot(-5, 6, [0]); P = { kind, c, t, d: -c * t };
        expr = 'ln(' + fmt.poly([c, -c * t]) + ')'; why = 'the argument of a logarithm must be strictly positive';
      } else {
        const k = r.int(2, 6), out = r.chance(0.5); P = { kind, k, out };
        expr = out ? '√(x² ' + M + ' ' + k * k + ')' : '√(' + k * k + ' ' + M + ' x²)'; why = 'the radicand must be ≥ 0';
      }
      const cs = domCands(P);
      const ans = C(cs[0].s, cs[0].s);
      const ds = pick4(r, ans, cs.slice(1).map((x) => C(x.s, x.s, x.tag)), null);
      const stem = r.pick(['What is the domain of f(x) = ' + expr + '?', 'For which real numbers x is the expression ' + expr + ' defined?', 'Find the largest set of real numbers on which f(x) = ' + expr + ' is defined.']);
      return {
        params: P, stem: T(stem), choices: ds,
        hint: T('List the conditions: ' + why + '.', 'Выпишите условия: ' + (kind === 'log' ? 'аргумент логарифма строго положителен' : kind === 'invsqrt' ? 'подкоренное выражение строго положительно (оно в знаменателе)' : kind === 'sqrtfrac' ? 'корень требует неотрицательного подкоренного, знаменатель не равен 0' : kind === 'frac1' || kind === 'frac2' ? 'знаменатель не равен 0' : 'подкоренное выражение неотрицательно') + '.'),
        sol: sol('Condition: ' + why + '. Domain: ' + ans.text + '.', 'Условие: ' + (kind === 'log' ? 'аргумент логарифма > 0' : kind === 'invsqrt' ? 'подкоренное > 0' : kind === 'sqrtfrac' ? 'подкоренное ≥ 0 и знаменатель ≠ 0' : kind === 'frac1' || kind === 'frac2' ? 'знаменатель ≠ 0' : 'подкоренное ≥ 0') + '. Область: ' + ans.text + '.',
          [['Identify what can go wrong for ' + expr + ': ' + why + '.', 'Определим, что может «сломаться» в ' + expr + ': ' + (kind === 'log' ? 'аргумент логарифма должен быть положительным' : kind === 'frac1' || kind === 'frac2' ? 'знаменатель не должен быть нулём' : 'подкоренное выражение должно быть неотрицательным (или положительным)') + '.'], ['Write it as an inequality or an equation and solve it.', 'Запишем это как неравенство или уравнение и решим его.'], ['Domain: ' + ans.text + '.', 'Область определения: ' + ans.text + '.']],
          [['Common traps: strict vs non-strict inequalities (a root allows 0, a logarithm or a denominator does not), and the sign of the boundary after moving numbers across. Dividing by a negative coefficient reverses the inequality.', 'Типичные ловушки: строгое и нестрогое неравенство (корень допускает 0, логарифм и знаменатель — нет) и знак границы при переносе чисел. Деление на отрицательный коэффициент меняет знак неравенства.'], ['Quick test: pick a number inside the claimed domain and one outside and check that the expression works or fails there.', 'Быстрая проверка: возьмите число внутри предполагаемой области и число вне её и убедитесь, что выражение там определено или нет.']]),
      };
    },
    check(P) {
      const cs = domCands(P);
      const match = [];
      cs.forEach((c) => { let ok = true; for (let i = -80; i <= 80; i++) { const x = i / 4; if (c.p(x) !== validAt(P, x)) { ok = false; break; } } if (ok) match.push(c); });
      if (match.length !== 1 || match[0].tag !== 'ok') throw new Error('domain candidates ambiguous: ' + match.map((m) => m.s));
      const m = {}; cs.forEach((c) => { if (c.tag !== 'ok') m[c.tag] = c.s; });
      return { answer: match[0].s, mistakes: m };
    },
  });

  // ---------------------------------------------------------------- fn.quad_extreme
  BP.mistake('fn_q_c', 'gave the constant term (the value at x = 0)', 'взяли свободный член (значение при x = 0)');
  BP.mistake('fn_q_x', 'gave the x of the vertex instead of the value', 'назвали абсциссу вершины вместо значения');
  BP.mistake('fn_q_b2', 'used x = −b/a instead of x = −b/(2a) for the vertex', 'использовали x = −b/a вместо x = −b/(2a)');
  BP.mistake('fn_q_sign', 'used the wrong sign of the vertex position (x = b/(2a))', 'взяли неверный знак абсциссы вершины (x = b/(2a))');
  BP.mistake('fn_q_ksign', 'changed the sign of the extreme value', 'изменили знак экстремального значения');
  BP.mistake('fn_q_val', 'gave the extreme value instead of its position', 'назвали значение вместо точки, в которой оно достигается');
  BP.mistake('fn_q_b', 'used −b instead of −b/(2a)', 'взяли −b вместо −b/(2a)');
  BP.mistake('fn_q_half', 'used −b/a, forgetting the factor 2 in the denominator', 'взяли −b/a, потеряв множитель 2 в знаменателе');

  const quadAt = (a, b, c, x) => a * x * x + b * x + c;
  BP.register({
    id: 'fn.quad_extreme',
    topic: 'functions',
    type: T('Maximum / minimum of a quadratic', 'Максимум / минимум квадратичной функции'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['plain', 'plain', 'proj'] : diff === 2 ? ['plain', 'proj', 'rev', 'plain'] : ['plain', 'rev', 'proj', 'half']);
      let a, b, c, ask = r.chance(diff === 1 ? 0.25 : 0.4) ? 'x' : 'val', stem, fexpr, unitV = '', unitX = '';
      if (kind === 'plain' || kind === 'half') {
        let h = r.int(1, 5) * (kind === 'half' ? 1 : r.pick([1, -1]));
        a = r.pick(diff === 1 ? [-1, 1] : [-1, 1, 2, -2, 3]);
        if (kind === 'half') { a = r.pick([1, -1]); b = -2 * a * h + r.pick([1, -1]); c = r.int(-5, 8); } else { b = -2 * a * h; c = diff === 1 ? 0 : r.int(-6, 9); }
        if (kind === 'plain' && diff === 1) { a = -1; h = Math.abs(h); b = 2 * h; }
        fexpr = fmt.poly([a, b, c]);
        const mx = a < 0;
        stem = r.pick(['What is the ' + (mx ? 'maximum' : 'minimum') + ' value of f(x) = ' + fexpr + '?', 'Let f(x) = ' + fexpr + '. For which value of x does f attain its ' + (mx ? 'largest' : 'smallest') + ' value, and what is that value?'.replace(/.*/, ask === 'x' ? 'Let f(x) = ' + fexpr + '. At which x does f attain its ' + (mx ? 'largest' : 'smallest') + ' value?' : 'Find the ' + (mx ? 'largest' : 'smallest') + ' value taken by f(x) = ' + fexpr + '.')]);
        if (ask === 'x') stem = 'Let f(x) = ' + fexpr + '. At which value of x does f attain its ' + (mx ? 'largest' : 'smallest') + ' value?'; else stem = r.pick(['What is the ' + (mx ? 'maximum' : 'minimum') + ' value of f(x) = ' + fexpr + '?', 'Find the ' + (mx ? 'largest' : 'smallest') + ' value taken by f(x) = ' + fexpr + '.']);
      } else if (kind === 'proj') {
        const v = r.pick([10, 20, 30, 40]); a = -5; b = v; c = r.pick([0, 0, 5, 10]);
        fexpr = fmt.poly([a, b, c], 't');
        stem = 'A ball is thrown upwards and its height in metres after t seconds is h(t) = ' + fexpr + '. ' + (ask === 'x' ? 'After how many seconds is the ball at its highest point?' : 'What is the maximum height reached by the ball, in metres?');
      } else {
        const B = r.pick([1, 2, 4]), A = B * 2 * r.int(5, 15); a = -B; b = A; c = 0;
        stem = 'A shop sells ' + (A - B * 0) + ' items per day at price 0, and every €1 added to the price p reduces the daily sales by ' + B + ' items, so sales are ' + A + ' ' + M + ' ' + B + 'p. Revenue is R(p) = p(' + A + ' ' + M + ' ' + B + 'p) euros. ' + (ask === 'x' ? 'Which price p maximises the revenue?' : 'What is the maximum daily revenue in euros?');
        stem = 'A shop expects to sell ' + A + ' ' + M + ' ' + B + 'p items per day at price p euros, so the daily revenue is R(p) = p(' + A + ' ' + M + ' ' + B + 'p) euros. ' + (ask === 'x' ? 'Which price p maximises the revenue?' : 'What is the maximum daily revenue, in euros?');
      }
      const xv = -b / (2 * a), kv = quadAt(a, b, c, xv);
      const ans = ask === 'x' ? xv : kv;
      let cands;
      if (ask === 'val') cands = [C(c, null, 'fn_q_c'), C(xv, null, 'fn_q_x'), C(quadAt(a, b, c, -b / a), null, 'fn_q_b2'), C(quadAt(a, b, c, b / (2 * a)), null, 'fn_q_sign'), C(-kv, null, 'fn_q_ksign')];
      else cands = [C(kv, null, 'fn_q_val'), C(-b / a, null, 'fn_q_half'), C(b / (2 * a), null, 'fn_q_sign'), C(-b, null, 'fn_q_b')];
      cands.forEach((x) => { x.text = N(x.v); });
      const c0 = C(ans, N(ans));
      const ds = pick4(r, c0, cands, BP.nearFiller(ans, N, { step: Math.max(1, Math.round(Math.abs(ans) * 0.1)) }));
      const vv = N(kv), xx = N(xv);
      return {
        params: { a, b, c, ask }, stem: T(stem), choices: ds,
        hint: T('The extreme value of a x² + b x + c is at x = −b/(2a); then substitute back.', 'Экстремум a x² + b x + c достигается при x = −b/(2a); затем подставьте это значение обратно.'),
        sol: sol(ask === 'x' ? 'Vertex at x = −b/(2a) = ' + xx + '.' : 'Vertex at x = ' + xx + ', value = ' + vv + '.', ask === 'x' ? 'Вершина при x = −b/(2a) = ' + xx + '.' : 'Вершина при x = ' + xx + ', значение = ' + vv + '.',
          [['Read a = ' + a + ', b = ' + b + ', c = ' + c + '.', 'Берём a = ' + a + ', b = ' + b + ', c = ' + c + '.'], ['x = −b/(2a) = ' + fmt.neg(-b) + '/' + fmt.neg(2 * a) + ' = ' + xx + '.', 'x = −b/(2a) = ' + fmt.neg(-b) + '/' + fmt.neg(2 * a) + ' = ' + xx + '.'], ['Value there: ' + subst([a, b, c], xv) + ' = ' + vv + '.', 'Значение там: ' + subst([a, b, c], xv) + ' = ' + vv + '.'], [a < 0 ? 'a < 0: the parabola opens downwards, so this is a maximum.' : 'a > 0: the parabola opens upwards, so this is a minimum.', a < 0 ? 'a < 0: ветви вниз, значит это максимум.' : 'a > 0: ветви вверх, значит это минимум.']],
          [['The sign of a decides between maximum (a < 0) and minimum (a > 0). The axis of symmetry is exactly halfway between the two roots, which is why x = −b/(2a).', 'Знак a определяет, максимум (a < 0) или минимум (a > 0). Ось симметрии проходит ровно посередине между корнями, отсюда x = −b/(2a).'], ['Be careful what is asked: the position of the vertex and the value at the vertex are different numbers.', 'Следите за вопросом: положение вершины и значение в вершине — разные числа.']]),
      };
    },
    check({ a, b, c, ask }) {
      let bestX = 0, bestV = quadAt(a, b, c, 0);
      for (let i = -240; i <= 240; i++) { const x = i / 4, v = quadAt(a, b, c, x); if (a < 0 ? v > bestV : v < bestV) { bestV = v; bestX = x; } }
      const m = ask === 'val'
        ? { fn_q_c: c, fn_q_x: bestX, fn_q_b2: quadAt(a, b, c, -b / a), fn_q_sign: quadAt(a, b, c, b / (2 * a)), fn_q_ksign: -bestV }
        : { fn_q_val: bestV, fn_q_half: -b / a, fn_q_sign: b / (2 * a), fn_q_b: -b };
      return { answer: ask === 'x' ? bestX : bestV, mistakes: m };
    },
  });

  // ---------------------------------------------------------------- fn.graph_formula
  BP.mistake('fn_g_hsign', 'read the horizontal position with the wrong sign (x + h instead of x − h)', 'перепутали знак горизонтального сдвига (x + h вместо x − h)');
  BP.mistake('fn_g_ksign', 'read the vertical shift with the wrong sign', 'перепутали знак вертикального сдвига');
  BP.mistake('fn_g_aflip', 'turned the curve upside down (wrong sign of the leading coefficient)', 'перевернули кривую (неверный знак при старшем коэффициенте)');
  BP.mistake('fn_g_hkswap', 'swapped the horizontal and vertical coordinates of the key point', 'поменяли местами горизонтальную и вертикальную координаты характерной точки');
  BP.mistake('fn_g_swap', 'swapped slope and intercept', 'поменяли местами наклон и свободный член');
  BP.mistake('fn_g_signa', 'took the opposite slope', 'взяли противоположный наклон');
  BP.mistake('fn_g_signk', 'took the opposite intercept', 'взяли противоположный свободный член');
  BP.mistake('fn_g_both', 'changed the sign of both slope and intercept', 'поменяли знаки и у наклона, и у свободного члена');

  const specStr = (s) => {
    if (s.kind === 'line') return 'y = ' + fmt.poly([s.a, s.k]);
    const inner = s.h === 0 ? 'x' : 'x ' + (s.h < 0 ? '+ ' + (-s.h) : '− ' + s.h);
    const body = s.kind === 'parab' ? '(' + inner + ')²' : '|' + inner + '|';
    const lead = s.a === 1 ? '' : s.a === -1 ? M : String(s.a);
    return 'y = ' + lead + body + (s.k === 0 ? '' : s.k < 0 ? ' ' + M + ' ' + (-s.k) : ' + ' + s.k);
  };
  const specFn = (s) => (x) => (s.kind === 'line' ? s.a * x + s.k : s.kind === 'parab' ? s.a * Math.pow(x - s.h, 2) + s.k : s.a * Math.abs(x - s.h) + s.k);
  function graphCands(P) {
    const s = P.spec, o = (x) => Object.assign({}, s, x);
    if (s.kind === 'line') return [{ tag: 'ok', spec: s }, { tag: 'fn_g_swap', spec: o({ a: s.k, k: s.a }) }, { tag: 'fn_g_signa', spec: o({ a: -s.a }) }, { tag: 'fn_g_signk', spec: o({ k: -s.k }) }, { tag: 'fn_g_both', spec: o({ a: -s.a, k: -s.k }) }];
    return [{ tag: 'ok', spec: s }, { tag: 'fn_g_hsign', spec: o({ h: -s.h }) }, { tag: 'fn_g_ksign', spec: o({ k: -s.k }) }, { tag: 'fn_g_aflip', spec: o({ a: -s.a }) }, { tag: 'fn_g_hkswap', spec: o({ h: s.k, k: s.h }) }];
  }
  BP.register({
    id: 'fn.graph_formula',
    topic: 'functions',
    type: T('Reading a graph: which formula?', 'Чтение графика: какая формула?'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['line', 'line', 'parab'] : diff === 2 ? ['line', 'parab', 'abs'] : ['parab', 'abs', 'parab']);
      let s;
      if (kind === 'line') {
        let a, k; do { a = r.pick(diff === 1 ? [1, -1, 2, -2] : [-3, -2, -1, 1, 2, 3]); k = r.intNot(-3, 3, [0]); } while (Math.abs(a) === Math.abs(k));
        s = { kind, a, k };
      } else {
        let h, k; do { h = r.intNot(-3, 3, [0]); k = r.intNot(-3, 3, [0]); } while (Math.abs(h) === Math.abs(k));
        s = { kind, a: diff === 1 ? 1 : r.pick([1, -1]), h, k };
      }
      const P = { spec: s };
      const cs = graphCands(P);
      const ans = C(specStr(cs[0].spec), specStr(cs[0].spec));
      const ds = pick4(r, ans, cs.slice(1).map((c) => C(specStr(c.spec), specStr(c.spec), c.tag)), null);
      const pts = diff === 1 ? (s.kind === 'line' ? [{ x: 0, y: s.k, label: '(0, ' + fmt.neg(s.k) + ')' }] : [{ x: s.h, y: s.k, label: '(' + fmt.neg(s.h) + ', ' + fmt.neg(s.k) + ')' }]) : [];
      const svg = BP.chart.plot([{ f: specFn(s) }], { x0: -6, x1: 6, y0: -6, y1: 6 }, { points: pts, width: 320, height: 300 });
      const what = s.kind === 'line' ? 'line' : s.kind === 'parab' ? 'parabola' : 'V-shaped curve';
      const hv = s.kind === 'line' ? 'intercept ' + fmt.neg(s.k) + ' and slope ' + fmt.neg(s.a) : 'turning point (' + fmt.neg(s.h) + ', ' + fmt.neg(s.k) + ')' + (s.a < 0 ? ', opening downwards' : ', opening upwards');
      const hvr = s.kind === 'line' ? 'пересечение с осью y в ' + fmt.neg(s.k) + ', наклон ' + fmt.neg(s.a) : 'вершина (' + fmt.neg(s.h) + ', ' + fmt.neg(s.k) + ')' + (s.a < 0 ? ', ветви вниз' : ', ветви вверх');
      return {
        params: P,
        stem: T(r.pick(['The figure shows the graph of a function. Which of the following is its equation?', 'Which equation describes the ' + what + ' drawn in the figure?'])),
        fig: { title: 'Figure 1. Graph of y = f(x)', html: svg },
        choices: ds,
        hint: T(s.kind === 'line' ? 'Read the y-intercept and the change in y for one step in x.' : 'Find the turning point: its coordinates give the numbers in the formula, the horizontal one with the opposite sign.', s.kind === 'line' ? 'Считайте пересечение с осью y и изменение y на один шаг по x.' : 'Найдите вершину: её координаты дают числа в формуле, причём горизонтальная — с противоположным знаком.'),
        sol: sol('Key features: ' + hv + ' → ' + ans.text + '.', 'Ключевые признаки: ' + hvr + ' → ' + ans.text + '.',
          s.kind === 'line'
            ? [['Where the line crosses the y-axis: ' + fmt.neg(s.k) + '.', 'Где прямая пересекает ось y: ' + fmt.neg(s.k) + '.'], ['One step to the right changes y by ' + fmt.neg(s.a) + ', so the slope is ' + fmt.neg(s.a) + '.', 'Шаг вправо меняет y на ' + fmt.neg(s.a) + ', значит наклон равен ' + fmt.neg(s.a) + '.'], ['Equation: ' + ans.text + '.', 'Уравнение: ' + ans.text + '.']]
            : [['The turning point is (' + fmt.neg(s.h) + ', ' + fmt.neg(s.k) + ').', 'Вершина графика — (' + fmt.neg(s.h) + ', ' + fmt.neg(s.k) + ').'], ['Form: y = a·' + (s.kind === 'parab' ? '(x − h)²' : '|x − h|') + ' + k with h = ' + fmt.neg(s.h) + ', k = ' + fmt.neg(s.k) + '.', 'Вид: y = a·' + (s.kind === 'parab' ? '(x − h)²' : '|x − h|') + ' + k, где h = ' + fmt.neg(s.h) + ', k = ' + fmt.neg(s.k) + '.'], [s.a < 0 ? 'It opens downwards, so a = −1.' : 'It opens upwards, so a = 1.', s.a < 0 ? 'Ветви вниз, значит a = −1.' : 'Ветви вверх, значит a = 1.'], ['Equation: ' + ans.text + '.', 'Уравнение: ' + ans.text + '.']],
          [['Check by plugging a point read from the graph into each option. A single point on the curve already eliminates most distractors.', 'Проверьте, подставив в каждый вариант точку, снятую с графика. Одна точка кривой уже отсекает большинство неверных вариантов.'], (s.kind === 'line' ? ['Slope = rise over run; the intercept is where the line meets the y-axis. Swapping them gives a different line.', 'Наклон — отношение подъёма к пробегу; свободный член — точка пересечения с осью y. Если их поменять местами, получится другая прямая.'] : ['In (x − h)² the number h is the x-coordinate of the vertex, so a vertex at x = ' + fmt.neg(s.h) + ' looks like (x ' + (s.h < 0 ? '+ ' + (-s.h) : '− ' + s.h) + ') in the formula.', 'В (x − h)² число h — это абсцисса вершины, поэтому вершина при x = ' + fmt.neg(s.h) + ' записывается как (x ' + (s.h < 0 ? '+ ' + (-s.h) : '− ' + s.h) + ').'])]),
      };
    },
    check(P) {
      const cs = graphCands(P), target = specFn(P.spec);
      const match = cs.filter((c) => { const g = specFn(c.spec); for (let i = -12; i <= 12; i++) { if (Math.abs(g(i / 2) - target(i / 2)) > 1e-9) return false; } return true; });
      if (match.length !== 1) throw new Error('ambiguous graph');
      const m = {}; cs.forEach((c) => { if (c.tag !== 'ok') m[c.tag] = specStr(c.spec); });
      return { answer: specStr(match[0].spec), mistakes: m };
    },
  });

  // ---------------------------------------------------------------- fn.graph_transform
  BP.mistake('fn_t_hdir', 'moved the curve the wrong way horizontally', 'сдвинули кривую не в ту сторону по горизонтали');
  BP.mistake('fn_t_vdir', 'moved the curve the wrong way vertically', 'сдвинули кривую не в ту сторону по вертикали');
  BP.mistake('fn_t_refl', 'added or forgot the reflection in the x-axis', 'добавили или забыли отражение относительно оси x');
  BP.mistake('fn_t_swap', 'swapped the horizontal and vertical shifts', 'перепутали горизонтальный и вертикальный сдвиги');
  const unitsW = (n) => Math.abs(n) + ' unit' + (Math.abs(n) > 1 ? 's' : '');
  const describe = (d) => (d.refl ? 'reflected in the x-axis, then ' : '') + 'shifted ' + unitsW(d.h) + (d.h > 0 ? ' right' : ' left') + ' and ' + unitsW(d.k) + (d.k > 0 ? ' up' : ' down');
  const describeRu = (d) => (d.refl ? 'отражена относительно оси x, затем ' : '') + 'сдвинута на ' + Math.abs(d.h) + (d.h > 0 ? ' вправо' : ' влево') + ' и на ' + Math.abs(d.k) + (d.k > 0 ? ' вверх' : ' вниз');
  const trFn = (base, d) => (x) => (d.refl ? -1 : 1) * base(x - d.h) + d.k;
  const BASES = { sq: { f: (x) => x * x, n: 'y = x²' }, abs: { f: (x) => Math.abs(x), n: 'y = |x|' } };
  function trCands(P) {
    const d = P.d;
    return [{ tag: 'ok', d }, { tag: 'fn_t_hdir', d: Object.assign({}, d, { h: -d.h }) }, { tag: 'fn_t_vdir', d: Object.assign({}, d, { k: -d.k }) }, { tag: 'fn_t_refl', d: Object.assign({}, d, { refl: !d.refl }) }, { tag: 'fn_t_swap', d: Object.assign({}, d, { h: d.k, k: d.h }) }];
  }
  BP.register({
    id: 'fn.graph_transform',
    topic: 'functions',
    type: T('Shifts and reflections of a graph', 'Сдвиги и отражения графика'),
    make(r, diff) {
      const base = r.pick(['sq', 'abs']);
      let h, k; do { h = r.intNot(-3, 3, [0]); k = r.intNot(-3, 3, [0]); } while (Math.abs(h) === Math.abs(k));
      const refl = diff === 1 ? false : r.chance(0.5);
      if (diff === 1 && r.chance(0.5)) k = 0;
      const d = { h, k, refl };
      if (k === 0) { d.k = 0; }
      const P = { base, d };
      let cs = trCands(P);
      if (k === 0) cs = [cs[0], cs[1], cs[3], { tag: 'fn_t_swap', d: { h: 0, k: h, refl } }, { tag: 'fn_t_vdir', d: { h: -h, k: 0, refl: !refl } }];
      const txt = (x) => (x.k === 0 ? (x.refl ? 'reflected in the x-axis, then ' : '') + 'shifted ' + unitsW(x.h) + (x.h > 0 ? ' right' : ' left') : x.h === 0 ? (x.refl ? 'reflected in the x-axis, then ' : '') + 'shifted ' + unitsW(x.k) + (x.k > 0 ? ' up' : ' down') : describe(x));
      const ans = C(txt(cs[0].d), txt(cs[0].d));
      const ds = pick4(r, ans, cs.slice(1).map((c) => C(txt(c.d), txt(c.d), c.tag)), null);
      const B = BASES[base];
      const svg = BP.chart.plot([{ f: B.f, name: B.n + ' (dashed)', dash: true }, { f: trFn(B.f, d), name: 'y = g(x)' }], { x0: -6, x1: 6, y0: -6, y1: 6 }, { width: 320, height: 300 });
      return {
        params: P,
        stem: T('The dashed curve is the graph of ' + B.n + '. The solid curve is the graph of g. Which description transforms the dashed curve into the solid one?'),
        fig: { title: 'Figure 1. A graph and its image', html: svg },
        choices: ds,
        hint: T('Follow the turning point of the dashed curve: where does it go? Then check whether the curve is upside down.', 'Проследите за вершиной пунктирной кривой: куда она переехала? Затем проверьте, не перевёрнута ли кривая.'),
        sol: sol('The turning point moves from (0, 0) to (' + fmt.neg(h) + ', ' + fmt.neg(d.k) + ')' + (refl ? ' and the curve is upside down' : '') + ': ' + ans.text + '.', 'Вершина переходит из (0, 0) в (' + fmt.neg(h) + ', ' + fmt.neg(d.k) + ')' + (refl ? ', и кривая перевёрнута' : '') + ': ' + ans.text + '.',
          [['Locate the turning point of the solid curve: (' + fmt.neg(h) + ', ' + fmt.neg(d.k) + ').', 'Найдём вершину сплошной кривой: (' + fmt.neg(h) + ', ' + fmt.neg(d.k) + ').'], [refl ? 'The solid curve opens downwards, so there is a reflection in the x-axis.' : 'The solid curve opens upwards, so there is no reflection.', refl ? 'Сплошная кривая направлена вниз, значит есть отражение относительно оси x.' : 'Сплошная кривая направлена вверх, значит отражения нет.'], ['Horizontal move ' + fmt.neg(h) + ', vertical move ' + fmt.neg(d.k) + ' from (0, 0).', 'Горизонтальный сдвиг ' + fmt.neg(h) + ', вертикальный ' + fmt.neg(d.k) + ' от точки (0, 0).'], ['Answer: ' + ans.text + '.', 'Ответ: ' + ans.text + '.']],
          [['In formulas g(x) = ' + (refl ? '−' : '') + B.n.slice(4).replace('x', '(x ' + (h < 0 ? '+ ' + (-h) : '− ' + h) + ')') + (d.k === 0 ? '' : d.k < 0 ? ' ' + M + ' ' + (-d.k) : ' + ' + d.k) + '. The sign inside the brackets is opposite to the direction of the shift; the number outside moves the curve in its own direction.', 'В формулах g(x) = ' + (refl ? '−' : '') + B.n.slice(4).replace('x', '(x ' + (h < 0 ? '+ ' + (-h) : '− ' + h) + ')') + (d.k === 0 ? '' : d.k < 0 ? ' ' + M + ' ' + (-d.k) : ' + ' + d.k) + '. Знак внутри скобок противоположен направлению сдвига; число снаружи двигает кривую в своём направлении.'], ['Reflection and shifts do not commute: here the reflection is applied first, then the shift.', 'Отражение и сдвиги не коммутируют: здесь сначала отражение, затем сдвиг.']]),
      };
    },
    check(P) {
      const B = BASES[P.base], target = trFn(B.f, P.d);
      let cs = trCands(P);
      const d0 = P.d;
      if (d0.k === 0) cs = [cs[0], cs[1], cs[3], { tag: 'fn_t_swap', d: { h: 0, k: d0.h, refl: d0.refl } }, { tag: 'fn_t_vdir', d: { h: -d0.h, k: 0, refl: !d0.refl } }];
      const txt = (x) => (x.k === 0 ? (x.refl ? 'reflected in the x-axis, then ' : '') + 'shifted ' + unitsW(x.h) + (x.h > 0 ? ' right' : ' left') : x.h === 0 ? (x.refl ? 'reflected in the x-axis, then ' : '') + 'shifted ' + unitsW(x.k) + (x.k > 0 ? ' up' : ' down') : describe(x));
      const match = cs.filter((c) => { const g = trFn(B.f, c.d); for (let i = -12; i <= 12; i++) if (Math.abs(g(i / 2) - target(i / 2)) > 1e-9) return false; return true; });
      if (match.length !== 1) throw new Error('ambiguous transform');
      const m = {}; cs.forEach((c) => { if (c.tag !== 'ok') m[c.tag] = txt(c.d); });
      return { answer: txt(match[0].d), mistakes: m };
    },
  });

  // ---------------------------------------------------------------- fn.asymptote
  BP.mistake('fn_as_swap', 'swapped the vertical and the horizontal asymptote', 'перепутали вертикальную и горизонтальную асимптоты');
  BP.mistake('fn_as_vsign', 'gave the vertical asymptote with the wrong sign', 'записали вертикальную асимптоту с неверным знаком');
  BP.mistake('fn_as_hnum', 'took the numerator coefficient as the horizontal asymptote without dividing', 'взяли коэффициент числителя за горизонтальную асимптоту, не разделив');
  BP.mistake('fn_as_hsign', 'gave the horizontal asymptote with the wrong sign', 'записали горизонтальную асимптоту с неверным знаком');
  BP.mistake('fn_as_both', 'changed the sign of both asymptotes', 'поменяли знак у обеих асимптот');
  BP.mistake('fn_as_numer', 'used the numerator constant as the horizontal asymptote', 'приняли числитель за горизонтальную асимптоту');
  BP.mistake('fn_as_nohole', 'counted the cancelled factor as an asymptote', 'посчитали асимптотой сокращённый множитель');
  BP.mistake('fn_as_numroots', 'counted the zeros of the numerator', 'посчитали нули числителя');
  BP.mistake('fn_as_zero', 'thought that cancelling removes all asymptotes', 'решили, что сокращение убирает все асимптоты');
  BP.mistake('fn_as_holes', 'counted only the cancelled factor', 'посчитали только сокращённый множитель');
  BP.mistake('fn_as_allroots', 'counted every distinct zero of numerator and denominator', 'посчитали все различные нули числителя и знаменателя');

  const asStr = (x, y) => 'x = ' + fmt.neg(x) + ', y = ' + fmt.neg(y);
  BP.register({
    id: 'fn.asymptote',
    topic: 'functions',
    type: T('Asymptotes of rational functions', 'Асимптоты рациональных функций'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['shifted', 'mobius'] : diff === 2 ? ['shifted', 'mobius', 'mobius'] : ['mobius', 'count', 'count']);
      if (kind === 'count') {
        const ps = r.sample([-4, -3, -2, -1, 1, 2, 3, 4, 5], 4), [p, q, s, t] = ps;
        const P = { kind, p, q, s, t };
        const lin = (z) => '(' + fmt.poly([1, -z]) + ')';
        const ans = C(2, '2');
        const cands = [C(3, '3', 'fn_as_nohole'), C(0, '0', 'fn_as_zero'), C(1, '1', 'fn_as_holes'), C(4, '4', 'fn_as_allroots')];
        const ds = pick4(r, ans, cands, null);
        return {
          params: P, stem: T('How many vertical asymptotes does the graph of f(x) = ' + lin(p) + lin(q) + '/(' + lin(p) + lin(s) + lin(t) + ') have?'), choices: ds,
          hint: T('A vertical asymptote needs a zero of the denominator that is not cancelled by the numerator.', 'Для вертикальной асимптоты нужен нуль знаменателя, который не сокращается с числителем.'),
          sol: sol('The factor ' + lin(p) + ' cancels (a hole at x = ' + fmt.neg(p) + '); the other two zeros ' + fmt.neg(s) + ' and ' + fmt.neg(t) + ' stay: 2 asymptotes.', 'Множитель ' + lin(p) + ' сокращается (выколотая точка x = ' + fmt.neg(p) + '); остаются нули ' + fmt.neg(s) + ' и ' + fmt.neg(t) + ': 2 асимптоты.',
            [['Zeros of the denominator: ' + fmt.neg(p) + ', ' + fmt.neg(s) + ', ' + fmt.neg(t) + '.', 'Нули знаменателя: ' + fmt.neg(p) + ', ' + fmt.neg(s) + ', ' + fmt.neg(t) + '.'], ['Zeros of the numerator: ' + fmt.neg(p) + ' and ' + fmt.neg(q) + '.', 'Нули числителя: ' + fmt.neg(p) + ' и ' + fmt.neg(q) + '.'], ['x = ' + fmt.neg(p) + ' cancels: it is a hole, not an asymptote.', 'x = ' + fmt.neg(p) + ' сокращается: это выколотая точка, а не асимптота.'], ['Remaining zeros ' + fmt.neg(s) + ' and ' + fmt.neg(t) + ' give 2 vertical asymptotes.', 'Оставшиеся нули ' + fmt.neg(s) + ' и ' + fmt.neg(t) + ' дают 2 вертикальные асимптоты.']],
            [['Near a cancelled factor the function behaves like a normal function (it just has a missing point), while near a surviving zero of the denominator it blows up to ±∞.', 'Возле сокращённого множителя функция ведёт себя обычно (просто нет одной точки), а возле оставшегося нуля знаменателя уходит в ±∞.']]),
        };
      }
      let a, b, c, d, x0, y0, expr;
      if (kind === 'shifted') {
        x0 = r.intNot(-4, 4, [0]); y0 = r.intNot(-4, 4, [0]); const kk = r.intNot(-4, 4, [0, x0, y0]);
        expr = kk + '/(' + fmt.poly([1, -x0]) + ') ' + (y0 < 0 ? M + ' ' + (-y0) : '+ ' + y0);
        const P = { kind, x0, y0, kk };
        const ans = C(asStr(x0, y0), asStr(x0, y0));
        const ds = pick4(r, ans, [C(asStr(y0, x0), asStr(y0, x0), 'fn_as_swap'), C(asStr(-x0, y0), asStr(-x0, y0), 'fn_as_vsign'), C(asStr(x0, kk), asStr(x0, kk), 'fn_as_numer'), C(asStr(-x0, -y0), asStr(-x0, -y0), 'fn_as_both')], null);
        return { params: P, stem: T('What are the asymptotes of the graph of f(x) = ' + expr + '?'), choices: ds, hint: T('Vertical: where the denominator is 0. Horizontal: what f approaches for very large |x|.', 'Вертикальная: где знаменатель равен 0. Горизонтальная: к чему стремится f при очень большом |x|.'),
          sol: sol('Vertical asymptote x = ' + fmt.neg(x0) + ', horizontal asymptote y = ' + fmt.neg(y0) + '.', 'Вертикальная асимптота x = ' + fmt.neg(x0) + ', горизонтальная y = ' + fmt.neg(y0) + '.',
            [['The denominator ' + fmt.poly([1, -x0]) + ' is 0 at x = ' + fmt.neg(x0) + ': vertical asymptote.', 'Знаменатель ' + fmt.poly([1, -x0]) + ' равен 0 при x = ' + fmt.neg(x0) + ': вертикальная асимптота.'], ['For large |x| the fraction ' + kk + '/(…) tends to 0, so f tends to ' + fmt.neg(y0) + ': horizontal asymptote.', 'При большом |x| дробь ' + kk + '/(…) стремится к 0, поэтому f стремится к ' + fmt.neg(y0) + ': горизонтальная асимптота.']],
            [['The graph is the basic hyperbola ' + kk + '/x moved ' + Math.abs(x0) + (x0 > 0 ? ' right' : ' left') + ' and ' + Math.abs(y0) + (y0 > 0 ? ' up' : ' down') + '. Its asymptotes move with it.', 'График — это гипербола ' + kk + '/x, сдвинутая на ' + Math.abs(x0) + (x0 > 0 ? ' вправо' : ' влево') + ' и на ' + Math.abs(y0) + (y0 > 0 ? ' вверх' : ' вниз') + '. Асимптоты двигаются вместе с ней.'], ['The numerator constant ' + kk + ' only stretches the hyperbola and never gives an asymptote.', 'Константа ' + kk + ' в числителе лишь растягивает гиперболу и не даёт асимптоты.']]) };
      }
      const cc = r.pick(diff === 1 ? [1] : [1, 2, 3]); x0 = r.intNot(-4, 4, [0]); y0 = r.intNot(-3, 3, [0]);
      a = cc * y0; d = -cc * x0; c = cc;
      do { b = r.intNot(-6, 6, [0]); } while (a * d - b * c === 0 || b === a * x0 * -1 && false);
      if (a * d - b * c === 0) throw new Error('degenerate');
      expr = '(' + fmt.poly([a, b]) + ')/(' + fmt.poly([c, d]) + ')';
      const P = { kind, a, b, c, d };
      const ans = C(asStr(x0, y0), asStr(x0, y0));
      const cs = [C(asStr(y0, x0), null, 'fn_as_swap'), C(asStr(-x0, y0), null, 'fn_as_vsign'), C(asStr(x0, a), null, 'fn_as_hnum'), C(asStr(x0, -y0), null, 'fn_as_hsign'), C(asStr(-x0, -y0), null, 'fn_as_both')];
      cs.forEach((x) => { x.text = x.v; });
      const ds = pick4(r, ans, cs, null);
      return { params: P, stem: T('What are the vertical and horizontal asymptotes of f(x) = ' + expr + '?'), choices: ds, hint: T('Vertical: zero of the denominator. Horizontal: ratio of the x-coefficients.', 'Вертикальная: нуль знаменателя. Горизонтальная: отношение коэффициентов при x.'),
        sol: sol('Vertical: ' + fmt.poly([c, d]) + ' = 0 → x = ' + fmt.neg(x0) + '. Horizontal: ' + a + '/' + c + ' = ' + fmt.neg(y0) + '.', 'Вертикальная: ' + fmt.poly([c, d]) + ' = 0 → x = ' + fmt.neg(x0) + '. Горизонтальная: ' + a + '/' + c + ' = ' + fmt.neg(y0) + '.',
          [['Set the denominator to 0: ' + fmt.poly([c, d]) + ' = 0, so x = ' + fmt.neg(x0) + '.', 'Приравняем знаменатель к нулю: ' + fmt.poly([c, d]) + ' = 0, откуда x = ' + fmt.neg(x0) + '.'], ['For large |x| the constants are negligible: f ≈ ' + a + 'x/' + (c === 1 ? '' : c) + 'x = ' + fmt.neg(y0) + '.', 'При большом |x| константы несущественны: f ≈ ' + a + 'x/' + (c === 1 ? '' : c) + 'x = ' + fmt.neg(y0) + '.'], ['Asymptotes: x = ' + fmt.neg(x0) + ' and y = ' + fmt.neg(y0) + '.', 'Асимптоты: x = ' + fmt.neg(x0) + ' и y = ' + fmt.neg(y0) + '.']],
          [['The horizontal asymptote is the ratio of the leading coefficients (' + a + ' and ' + c + '), not just the numerator coefficient. The vertical asymptote has the opposite sign of the constant in the denominator when the coefficient of x is 1.', 'Горизонтальная асимптота — отношение старших коэффициентов (' + a + ' и ' + c + '), а не просто коэффициент числителя. Вертикальная асимптота получается решением уравнения «знаменатель = 0», и знак константы при этом меняется.']]) };
    },
    check(P) {
      if (P.kind === 'count') {
        const { p, q, s, t } = P;
        const num = (x) => (x - p) * (x - q), den = (x) => (x - p) * (x - s) * (x - t);
        let va = 0; for (let x = -10; x <= 10; x++) if (den(x) === 0 && num(x) !== 0) va++;
        return { answer: va, mistakes: { fn_as_nohole: new Set([p, s, t]).size, fn_as_zero: 0, fn_as_holes: 1, fn_as_allroots: new Set([p, q, s, t]).size } };
      }
      let x0, y0, f;
      if (P.kind === 'shifted') { const { kk } = P; f = (x) => kk / (x - P.x0) + P.y0; } else { f = (x) => (P.a * x + P.b) / (P.c * x + P.d); }
      // vertical asymptote: grid point where |f| explodes on both sides of an integer; horizontal: value at huge x
      const big = 1e7; y0 = Math.round(f(big) * 1000) / 1000;
      let found = null; for (let x = -10; x <= 10; x++) { const e = 1e-6; if (Math.abs(f(x + e)) > 1e4 && Math.abs(f(x - e)) > 1e4) found = x; }
      x0 = found;
      if (P.kind === 'shifted') return { answer: asStr(x0, y0), mistakes: { fn_as_swap: asStr(y0, x0), fn_as_vsign: asStr(-x0, y0), fn_as_numer: asStr(x0, P.kk), fn_as_both: asStr(-x0, -y0) } };
      return { answer: asStr(x0, y0), mistakes: { fn_as_swap: asStr(y0, x0), fn_as_vsign: asStr(-x0, y0), fn_as_hnum: asStr(x0, P.a), fn_as_hsign: asStr(x0, -y0), fn_as_both: asStr(-x0, -y0) } };
    },
  });

  // ---------------------------------------------------------------- fn.properties
  BP.mistake('fn_prop_odd', 'confused an odd function with an even one', 'спутали нечётную функцию с чётной');
  BP.mistake('fn_prop_even', 'confused an even function with an odd one', 'спутали чётную функцию с нечётной');
  BP.mistake('fn_prop_shift', 'forgot that a horizontal shift destroys the symmetry', 'забыли, что сдвиг по горизонтали нарушает симметрию');
  BP.mistake('fn_prop_mixed', 'forgot that mixing even and odd terms gives neither', 'забыли, что смесь чётных и нечётных слагаемых не даёт ни чётной, ни нечётной функции');
  BP.mistake('fn_prop_line', 'thought a line with a constant term is symmetric', 'решили, что прямая со свободным членом симметрична');
  BP.mistake('fn_prop_const', 'forgot that an added constant breaks the oddness', 'забыли, что добавленная константа нарушает нечётность');
  BP.mistake('fn_prop_dec', 'chose a decreasing function', 'выбрали убывающую функцию');
  BP.mistake('fn_prop_nonmono', 'chose a function that increases only on part of the line', 'выбрали функцию, возрастающую лишь на части прямой');
  BP.mistake('fn_prop_cubic', 'assumed every cubic is increasing', 'решили, что любая кубическая функция возрастает');
  BP.mistake('fn_prop_abs', 'forgot that |x| decreases for negative x', 'забыли, что |x| убывает при отрицательных x');

  // spec: {t:'poly', co} | {t:'pw', a, h, n, c} (a(x-h)^n + c) | {t:'abs', a, h, c}
  const sEv = (s, x) => (s.t === 'poly' ? powEv(s.co, x) : s.t === 'pw' ? s.a * Math.pow(x - s.h, s.n) + s.c : s.a * Math.abs(x - s.h) + s.c);
  const sTx = (s) => {
    const tail = (c) => (c === 0 ? '' : c < 0 ? ' ' + M + ' ' + (-c) : ' + ' + c);
    if (s.t === 'poly') return 'f(x) = ' + fmt.poly(s.co);
    const lead = s.a === 1 ? '' : s.a === -1 ? M : String(s.a), inner = s.h === 0 ? 'x' : 'x ' + (s.h < 0 ? '+ ' + (-s.h) : '− ' + s.h);
    if (s.t === 'abs') return 'f(x) = ' + lead + '|' + inner + '|' + tail(s.c);
    return 'f(x) = ' + lead + (s.h === 0 ? 'x' : '(' + inner + ')') + fmt.sup(s.n) + tail(s.c);
  };
  const isEven = (s) => { for (let i = 1; i <= 12; i++) if (Math.abs(sEv(s, i / 2) - sEv(s, -i / 2)) > 1e-9) return false; return true; };
  const isOdd = (s) => { for (let i = 0; i <= 12; i++) if (Math.abs(sEv(s, i / 2) + sEv(s, -i / 2)) > 1e-9) return false; return true; };
  const isInc = (s) => { for (let i = -12; i < 12; i++) if (!(sEv(s, (i + 1) / 2) > sEv(s, i / 2) + 1e-12)) return false; return true; };
  const PROP = { even: isEven, odd: isOdd, inc: isInc };
  BP.register({
    id: 'fn.properties',
    topic: 'functions',
    type: T('Even, odd and increasing functions', 'Чётные, нечётные и возрастающие функции'),
    make(r, diff) {
      const ask = r.pick(['even', 'odd', 'inc']);
      const k = r.int(2, 5), c = r.intNot(-5, 5, [0]), h = r.intNot(-3, 3, [0]);
      const ev = () => r.pick([{ t: 'pw', a: 1, h: 0, n: 2, c }, { t: 'abs', a: 1, h: 0, c }, { t: 'poly', co: [1, 0, 0, 0, c] }, { t: 'poly', co: [k, 0, c] }]);
      const od = () => r.pick([{ t: 'pw', a: 1, h: 0, n: 3, c: 0 }, { t: 'poly', co: [1, 0, 1, 0] }, { t: 'poly', co: [k, 0, 0, 0] }, { t: 'poly', co: [k, 0] }]);
      const inc = () => r.pick([{ t: 'pw', a: 1, h: 0, n: 3, c }, { t: 'poly', co: [k, c] }, { t: 'poly', co: [1, 0, 1, c] }]);
      let ans, ds;
      if (ask === 'even') {
        ans = ev();
        ds = [[od(), 'fn_prop_odd'], [{ t: 'pw', a: 1, h, n: 2, c: 0 }, 'fn_prop_shift'], [{ t: 'poly', co: [1, 1, c] }, 'fn_prop_mixed'], [{ t: 'poly', co: [k, c] }, 'fn_prop_line']];
      } else if (ask === 'odd') {
        ans = od();
        ds = [[ev(), 'fn_prop_even'], [{ t: 'pw', a: 1, h, n: 3, c: 0 }, 'fn_prop_shift'], [{ t: 'poly', co: [1, 0, 0, c] }, 'fn_prop_const'], [{ t: 'poly', co: [1, 1, 0] }, 'fn_prop_mixed']];
      } else {
        ans = inc();
        ds = [[{ t: 'poly', co: [-k, c] }, 'fn_prop_dec'], [{ t: 'pw', a: 1, h: 0, n: 2, c }, 'fn_prop_nonmono'], [{ t: 'poly', co: [1, 0, -k, 0] }, 'fn_prop_cubic'], [{ t: 'abs', a: 1, h: 0, c }, 'fn_prop_abs']];
      }
      // make sure distractors do not accidentally share the target property
      if (ds.some(([s]) => PROP[ask](s)) || !PROP[ask](ans)) throw new Error('retry');
      const opts = [{ s: ans, tag: 'ok' }, ...ds.map(([s, tag]) => ({ s, tag }))];
      if (new Set(opts.map((o) => sTx(o.s))).size < 5) throw new Error('retry');
      const A = C(sTx(ans), sTx(ans));
      const chs = pick4(r, A, ds.map(([s, tag]) => C(sTx(s), sTx(s), tag)), null);
      const q = { even: 'Which of the following functions is even?', odd: 'Which of the following functions is odd?', inc: 'Which of the following functions is strictly increasing for all real x?' }[ask];
      const defs = { even: ['f(−x) = f(x) for all x', 'f(−x) = f(x) для всех x'], odd: ['f(−x) = −f(x) for all x', 'f(−x) = −f(x) для всех x'], inc: ['larger x always gives a larger f(x)', 'бóльшему x всегда соответствует бóльшее f(x)'] }[ask];
      return {
        params: { ask, opts: opts.map((o) => ({ s: o.s, tag: o.tag, text: sTx(o.s) })) }, stem: T(q), choices: chs,
        hint: T('Test with a pair of numbers such as 2 and −2 (or x = 1 and x = −1).', 'Проверьте на паре чисел, например 2 и −2 (или x = 1 и x = −1).'),
        sol: sol('Property: ' + defs[0] + '. Only ' + A.text.slice(7) + ' satisfies it.', 'Свойство: ' + defs[1] + '. Ему удовлетворяет только ' + A.text.slice(7) + '.',
          [['Recall the property: ' + defs[0] + '.', 'Вспомним свойство: ' + defs[1] + '.'], ['Test each option with x = 2 and x = −2 (or two increasing values).', 'Проверим каждый вариант при x = 2 и x = −2 (или на двух возрастающих значениях).'], ['Only ' + A.text + ' works for every test.', 'Только ' + A.text + ' проходит все проверки.']],
          [['Even functions are mirror-symmetric about the y-axis, odd functions are symmetric about the origin. Shifting a graph sideways or adding a constant to an odd function usually destroys the symmetry.', 'Чётные функции симметричны относительно оси y, нечётные — относительно начала координат. Сдвиг графика в сторону или добавление константы к нечётной функции обычно ломает симметрию.'], ['A sum of an even and an odd term (like x² + x) is neither even nor odd.', 'Сумма чётного и нечётного слагаемых (как x² + x) не является ни чётной, ни нечётной.']]),
      };
    },
    check({ ask, opts }) {
      const good = opts.filter((o) => PROP[ask](o.s));
      if (good.length !== 1) throw new Error('not unique property');
      const m = {}; opts.forEach((o) => { if (o.tag !== 'ok') m[o.tag] = sTx(o.s); });
      return { answer: sTx(good[0].s), mistakes: m };
    },
  });

  // ---------------------------------------------------------------- fn.piecewise
  BP.mistake('fn_pw_swap', 'used each rule on the wrong side of the break point', 'применили правила по разные стороны от точки разрыва наоборот');
  BP.mistake('fn_pw_second', 'used the second rule for both numbers', 'применили второе правило к обоим числам');
  BP.mistake('fn_pw_first', 'used the first rule for both numbers', 'применили первое правило к обоим числам');
  BP.mistake('fn_pw_diff', 'subtracted the two values instead of adding them', 'вычли значения вместо сложения');
  BP.mistake('fn_pw_prod', 'multiplied the two values instead of adding them', 'перемножили значения вместо сложения');
  BP.register({
    id: 'fn.piecewise',
    topic: 'functions',
    type: T('Piecewise-defined function', 'Кусочно заданная функция'),
    make(r, diff) {
      const t = r.int(0, 2), m1 = r.intNot(-3, 3, [0]), n1 = r.int(-4, 4), n2 = r.int(-4, 4), mq = r.pick([1, 1, 2]);
      const u = t - r.int(1, 3), v = t + (diff === 1 ? r.int(0, 2) : r.int(0, 3));
      const A = (x) => m1 * x + n1, B = (x) => mq * x * x + n2;
      const ans = A(u) + B(v);
      const strict = r.chance(0.5);
      const cond1 = strict ? 'x < ' + t : 'x ≤ ' + t, cond2 = strict ? 'x ≥ ' + t : 'x > ' + t;
      const useA = (x) => (strict ? x < t : x <= t);
      const Aa = (x) => (useA(x) ? A(x) : B(x));
      const exact = Aa(u) + Aa(v);
      const cands = [C(Aa(v) + Aa(u) === exact ? A(v) + B(u) : A(v) + B(u), null, 'fn_pw_swap'), C(B(u) + B(v), null, 'fn_pw_second'), C(A(u) + A(v), null, 'fn_pw_first'), C(Aa(u) * Aa(v), null, 'fn_pw_prod'), C(Aa(u) - Aa(v), null, 'fn_pw_diff')];
      cands.forEach((x) => { x.text = N(x.v); });
      const c0 = C(exact, N(exact));
      const ds = pick4(r, c0, cands, BP.nearFiller(exact, N, { step: 2 }));
      const P = { m1, n1, mq, n2, t, u, v, strict };
      const fm = fmt.poly([m1, n1]), fq = fmt.poly([mq, 0, n2]);
      return {
        params: P, stem: T('A function f is defined by f(x) = ' + fm + ' if ' + cond1 + ', and f(x) = ' + fq + ' if ' + cond2 + '. What is f(' + fmt.neg(u) + ') + f(' + fmt.neg(v) + ')?'), choices: ds,
        hint: T('For each number first decide which condition it satisfies, then use that rule.', 'Для каждого числа сначала определите, какому условию оно удовлетворяет, затем используйте это правило.'),
        sol: sol('f(' + fmt.neg(u) + ') = ' + N(Aa(u)) + ', f(' + fmt.neg(v) + ') = ' + N(Aa(v)) + ', sum ' + N(exact) + '.', 'f(' + fmt.neg(u) + ') = ' + N(Aa(u)) + ', f(' + fmt.neg(v) + ') = ' + N(Aa(v)) + ', сумма ' + N(exact) + '.',
          [[fmt.neg(u) + ' satisfies ' + (useA(u) ? cond1 : cond2) + ', so use ' + (useA(u) ? fm : fq) + ': ' + N(Aa(u)) + '.', fmt.neg(u) + ' удовлетворяет ' + (useA(u) ? cond1 : cond2) + ', берём ' + (useA(u) ? fm : fq) + ': ' + N(Aa(u)) + '.'], [fmt.neg(v) + ' satisfies ' + (useA(v) ? cond1 : cond2) + ', so use ' + (useA(v) ? fm : fq) + ': ' + N(Aa(v)) + '.', fmt.neg(v) + ' удовлетворяет ' + (useA(v) ? cond1 : cond2) + ', берём ' + (useA(v) ? fm : fq) + ': ' + N(Aa(v)) + '.'], ['Add: ' + N(Aa(u)) + ' + ' + N(Aa(v)) + ' = ' + N(exact) + '.', 'Складываем: ' + N(Aa(u)) + ' + ' + N(Aa(v)) + ' = ' + N(exact) + '.']],
          [['The boundary point x = ' + t + ' belongs to exactly one rule: look at which inequality contains the equality sign.', 'Граничная точка x = ' + t + ' принадлежит ровно одному правилу: смотрите, в каком неравенстве есть знак равенства.']]),
      };
    },
    check(P) {
      const { m1, n1, mq, n2, t, u, v, strict } = P;
      const f = (x) => { if (strict ? x < t : x <= t) return m1 * x + n1; return mq * x * x + n2; };
      const A = (x) => m1 * x + n1, B = (x) => mq * x * x + n2;
      return { answer: f(u) + f(v), mistakes: { fn_pw_swap: A(v) + B(u), fn_pw_second: B(u) + B(v), fn_pw_first: A(u) + A(v), fn_pw_prod: f(u) * f(v), fn_pw_diff: f(u) - f(v) } };
    },
  });
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
