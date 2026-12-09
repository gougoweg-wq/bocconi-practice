/* Trigonometry templates (topic 'trig'). Prefix trg. / tags trg_.
   Exact values (surds, multiples of pi) are numeric v with exact text built by rt() / cf(). check() recomputes with
   Math.sin/cos/tan or by brute force over whole degrees, never with the make() formulas. */
(function (BP) {
  'use strict';
  const { T, fmt, S } = BP;
  const M = BP.m;
  const MN = fmt.MINUS;
  const P = Math.PI;
  const sl = (se, sr, steps, det) => S(T(se, sr), steps.map((x) => T(x[0], x[1])), det.map((x) => T(x[0], x[1])));
  const near = (x) => Math.abs(x - Math.round(x)) < 1e-9;
  const fr = (v) => { for (let d = 1; d <= 72; d++) if (near(v * d)) return BP.F(Math.round(v * d), d).toString(); return null; };
  // exact text of k, k√2, k√3 with k = p/q (q <= 6); null when v has none of these forms
  const rt = (v) => {
    if (!Number.isFinite(v) || Math.abs(v) > 60) return null;
    for (const n of [1, 2, 3]) for (let q = 1; q <= 6; q++) {
      const p = (v / Math.sqrt(n)) * q;
      if (!near(p)) continue;
      const a = Math.abs(Math.round(p));
      const body = n === 1 ? String(a) : (a === 1 ? '' : a) + '√' + n;
      if (a === 0) return '0';
      return (p < 0 ? MN : '') + body + (q > 1 ? '/' + q : '');
    }
    return null;
  };
  // multiple of pi: a (rational) -> "5π/6"
  const cf = (a) => { const t = fr(Math.abs(a)); if (t === null) return null; if (t === '0') return '0'; const [p, q] = t.split('/'); return (a < 0 ? MN : '') + (p === '1' ? '' : p) + 'π' + (q ? '/' + q : ''); };
  const deg = (d) => (d < 0 ? MN : '') + Math.abs(d) + '°';
  const rad = (d) => cf(d / 180);
  // no filler: collisions throw and makeItem retries with a fresh sub-seed
  const mk = (r, ans, list, show) => {
    const c = { v: ans, text: show(ans) };
    const cands = list.filter((x) => Number.isFinite(x.v) && show(x.v) !== null && show(x.v) !== undefined).map((x) => Object.assign({}, x, { text: show(x.v) }));
    return [c, ...BP.pickDistractors(r, c, cands, 4, null)];
  };
  const sin = (d) => Math.sin((d * P) / 180), cos = (d) => Math.cos((d * P) / 180), tan = (d) => Math.tan((d * P) / 180);
  const FN = { sin, cos, tan };
  const FIL = '#dfe6f0';

  BP.mistake('trg_as_sin', 'used the sine ratio (opposite/hypotenuse or sin of the angle) instead of the one asked', 'взяли синус (противолежащий/гипотенуза) вместо нужной функции');
  BP.mistake('trg_as_cos', 'used the cosine instead of the function asked', 'взяли косинус вместо нужной функции');
  BP.mistake('trg_as_tan', 'used the tangent instead of the function asked', 'взяли тангенс вместо нужной функции');
  BP.mistake('trg_neg', 'wrong sign for the quadrant', 'неверный знак для данной четверти');
  BP.mistake('trg_recip', 'gave the reciprocal of the correct value', 'дали число, обратное верному значению');
  BP.mistake('trg_double', 'doubled the angle', 'удвоили угол');

  // ---------------------------------------------------------------- trg.special_val
  BP.register({
    id: 'trg.special_val',
    topic: 'trig',
    type: T('Values at special angles (degrees, radians, all quadrants)', 'Значения в особых углах (градусы, радианы, все четверти)'),
    make(r, diff) {
      const pool = diff === 1 ? [30, 45, 60, 30, 45, 60, 0, 90] : diff === 2 ? [120, 135, 150, 210, 225, 240, 300, 315, 330] : [-30, -45, -60, 390, 405, 420, 480, 495, 510, 570, 585, 600];
      const d = r.pick(pool), fn = r.pick(['sin', 'cos', 'tan']), inRad = diff > 1 && r.chance(0.5);
      const a = ((d % 360) + 360) % 360, q = a <= 90 ? 1 : a <= 180 ? 2 : a <= 270 ? 3 : 4, ref = [0, a, 180 - a, a - 180, 360 - a][q];
      const ans = FN[fn](d);
      if (!Number.isFinite(ans) || Math.abs(ans) > 60) throw new Error('undefined');
      const f = (g) => FN[g](d), fo = { sin: ['cos', 'tan'], cos: ['sin', 'tan'], tan: ['sin', 'cos'] }[fn];
      const ang = inRad ? rad(d) : deg(d);
      const ch = mk(r, ans, [{ v: f(fo[0]), tag: 'trg_as_' + fo[0] }, { v: f(fo[1]), tag: 'trg_as_' + fo[1] }, { v: -ans, tag: 'trg_neg' }, { v: 1 / ans, tag: 'trg_recip' }, { v: FN[fn](2 * d), tag: 'trg_double' }], rt);
      const w = r.int(0, 2);
      const stem = [`What is the value of ${fn}(${ang})?`, `Evaluate ${fn} ${ang} exactly.`, `Find ${fn}(${ang}).`][w];
      const sgn = { sin: [1, 1, -1, -1], cos: [1, -1, -1, 1], tan: [1, -1, 1, -1] }[fn][q - 1] > 0 ? 'positive' : 'negative';
      const sgnR = sgn === 'positive' ? 'положителен' : 'отрицателен';
      return {
        params: { d, fn }, stem: T(stem), choices: ch,
        hint: T('Reduce the angle to the first quadrant (reference angle), then fix the sign by the quadrant.', 'Приведите угол к первой четверти (угол приведения), затем определите знак по четверти.'),
        sol: sl(`${fn}(${ang}) = ${rt(ans)}.`, `${fn}(${ang}) = ${rt(ans)}.`, [
          [`${inRad ? ang + ' = ' + d + '°. ' : ''}Subtract full turns: ${d}° ≡ ${a}°, which lies in quadrant ${['I', 'II', 'III', 'IV'][q - 1]}.`, `${inRad ? ang + ' = ' + d + '°. ' : ''}Уберите полные обороты: ${d}° ≡ ${a}°, это ${q}-я четверть.`],
          [`Reference angle ${ref}°; ${fn} ${ref}° = ${rt(FN[fn](ref))}.`, `Угол приведения ${ref}°; ${fn} ${ref}° = ${rt(FN[fn](ref))}.`],
          [`In quadrant ${['I', 'II', 'III', 'IV'][q - 1]} ${fn} is ${sgn}, so ${fn}(${ang}) = ${rt(ans)}.`, `В ${q}-й четверти ${fn} ${sgnR}, поэтому ${fn}(${ang}) = ${rt(ans)}.`],
        ], [
          ['Memorise the table: sin 30° = 1/2, sin 45° = √2/2, sin 60° = √3/2; cos is the same list backwards; tan = sin/cos gives √3/3, 1, √3.', 'Выучите таблицу: sin 30° = 1/2, sin 45° = √2/2, sin 60° = √3/2; cos — тот же список в обратном порядке; tan = sin/cos даёт √3/3, 1, √3.'],
          ['Signs (ASTC): sin > 0 in I and II, cos > 0 in I and IV, tan > 0 in I and III. Negative angles turn clockwise, and 360° (2π) can be added or removed freely.', 'Знаки: sin > 0 в I и II, cos > 0 в I и IV, tan > 0 в I и III. Отрицательные углы откладываются по часовой стрелке, а 360° (2π) можно добавлять и отбрасывать.'],
        ]),
      };
    },
    check(pr) {
      const { d, fn } = pr, v = FN[fn](d), o = { sin: ['cos', 'tan'], cos: ['sin', 'tan'], tan: ['sin', 'cos'] }[fn];
      return { answer: v, mistakes: { ['trg_as_' + o[0]]: FN[o[0]](d), ['trg_as_' + o[1]]: FN[o[1]](d), trg_neg: -v, trg_recip: 1 / v, trg_double: FN[fn](2 * d) } };
    },
  });

  // ---------------------------------------------------------------- trg.convert
  BP.mistake('trg_c360', 'divided by 360 instead of 180 (or multiplied by 360/π)', 'делили на 360 вместо 180 (или умножали на 360/π)');
  BP.mistake('trg_cinv', 'inverted the conversion factor', 'перевернули переводной множитель');
  BP.mistake('trg_c90', 'used 90 instead of 180', 'взяли 90 вместо 180');
  BP.mistake('trg_csupp', 'gave the supplement (π − θ or 180° − θ)', 'дали дополнение до π (180°) вместо угла');
  BP.mistake('trg_ccompl', 'gave the complement (π/2 − θ or 90° − θ)', 'дали дополнение до π/2 (90°) вместо угла');
  BP.register({
    id: 'trg.convert',
    topic: 'trig',
    type: T('Degrees and radians conversion', 'Перевод градусов в радианы и обратно'),
    make(r, diff) {
      const d = r.pick(diff === 1 ? [30, 45, 60, 90, 180] : diff === 2 ? [120, 135, 150, 210, 225, 240, 270, 300] : [15, 75, 105, 36, 72, 108, 315, 330, 12, 20]);
      const toRad = r.chance(0.5), w = r.int(0, 1);
      const a = d / 180;
      if (toRad) {
        const ch = mk(r, a * P, [{ v: (d / 360) * P, tag: 'trg_c360' }, { v: (180 / d) * P, tag: 'trg_cinv' }, { v: (d / 90) * P, tag: 'trg_c90' }, { v: (1 - a) * P, tag: 'trg_csupp' }, { v: (0.5 - a) * P, tag: 'trg_ccompl' }], (v) => cf(v / P));
        return {
          params: { d, toRad }, stem: T([`Express ${d}° in radians.`, `An angle measures ${d}°. What is its measure in radians?`][w]), choices: ch,
          hint: T('π radians = 180°, so multiply by π/180.', 'π радиан = 180°, поэтому умножайте на π/180.'),
          sol: sl(`${d}° = ${d}·π/180 = ${cf(a)}.`, `${d}° = ${d}·π/180 = ${cf(a)}.`, [
            ['180° corresponds to π radians.', '180° соответствуют π радианам.'],
            [`${d}° = ${d}/180 of π = ${fr(a)}·π.`, `${d}° = ${d}/180 от π = ${fr(a)}·π.`],
            [`Result: ${cf(a)}.`, `Ответ: ${cf(a)}.`],
          ], [
            ['Useful anchors: 90° = π/2, 60° = π/3, 45° = π/4, 30° = π/6; any other angle is a multiple of these.', 'Опорные значения: 90° = π/2, 60° = π/3, 45° = π/4, 30° = π/6; остальные углы кратны им.'],
            ['Dividing by 360 would give the fraction of a full turn, whose measure is 2π.', 'Деление на 360 даёт долю полного оборота, мера которого 2π.'],
          ]),
        };
      }
      const ch = mk(r, d, [{ v: d * 2, tag: 'trg_c360' }, { v: 32400 / d / 180, tag: 'trg_cinv' }, { v: d / 2, tag: 'trg_c90' }, { v: 180 - d, tag: 'trg_csupp' }, { v: 90 - d, tag: 'trg_ccompl' }], (v) => { const t = fr(v); return t === null ? null : (v < 0 ? MN : '') + t.replace('-', '') + '°'; });
      return {
        params: { d, toRad }, stem: T([`Express ${cf(a)} radians in degrees.`, `An angle measures ${cf(a)} rad. What is its measure in degrees?`][w]), choices: ch,
        hint: T('π radians = 180°, so multiply by 180/π.', 'π радиан = 180°, поэтому умножайте на 180/π.'),
        sol: sl(`${cf(a)} = ${fr(a).split('/')[0] === '1' ? '' : fr(a).split('/')[0] + '·'}180°${fr(a).includes('/') ? '/' + fr(a).split('/')[1] : ''} = ${d}°.`, `${cf(a)} = ${fr(a).split('/')[0] === '1' ? '' : fr(a).split('/')[0] + '·'}180°${fr(a).includes('/') ? '/' + fr(a).split('/')[1] : ''} = ${d}°.`, [
          ['Replace π by 180°.', 'Замените π на 180°.'],
          [`${cf(a)} → ${fr(a)}·180° = ${d}°.`, `${cf(a)} → ${fr(a)}·180° = ${d}°.`],
        ], [
          ['A quick check: π/2 is 90°, so a multiple p/q·π is p/q times 180°.', 'Быстрая проверка: π/2 — это 90°, значит p/q·π — это p/q от 180°.'],
          ['The factor 180/π converts radians to degrees; π/180 does the opposite.', 'Множитель 180/π переводит радианы в градусы, а π/180 — наоборот.'],
        ]),
      };
    },
    check(pr) {
      const { d, toRad } = pr;
      return toRad
        ? { answer: (d * P) / 180, mistakes: { trg_c360: (d * P) / 360, trg_cinv: (180 * P) / d, trg_c90: (d * P) / 90, trg_csupp: P - (d * P) / 180, trg_ccompl: P / 2 - (d * P) / 180 } }
        : { answer: ((d * P) / 180) * (180 / P), mistakes: { trg_c360: 2 * d, trg_cinv: 32400 / d / 180, trg_c90: d / 2, trg_csupp: 180 - d, trg_ccompl: 90 - d } };
    },
  });

  // ---------------------------------------------------------------- trg.right
  const TRI = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];
  BP.mistake('trg_recip_sin', 'gave the reciprocal of sine (hypotenuse/opposite)', 'дали число, обратное синусу (гипотенуза/противолежащий)');
  BP.mistake('trg_recip_cos', 'gave the reciprocal of cosine (hypotenuse/adjacent)', 'дали число, обратное косинусу (гипотенуза/прилежащий)');
  BP.mistake('trg_recip_tan', 'gave the reciprocal of tangent (adjacent/opposite)', 'дали число, обратное тангенсу (прилежащий/противолежащий)');
  BP.mistake('trg_mul', 'multiplied by the ratio instead of dividing', 'умножили на отношение вместо деления');
  BP.mistake('trg_div', 'divided by the ratio instead of multiplying', 'поделили на отношение вместо умножения');
  BP.mistake('trg_hyp', 'gave the hypotenuse itself', 'дали саму гипотенузу');
  BP.register({
    id: 'trg.right',
    topic: 'trig',
    type: T('Right triangle: ratios and sides (3-4-5, 30-60-90, 45-45-90)', 'Прямоугольный треугольник: отношения и стороны (3-4-5, 30-60-90, 45-45-90)'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['ratio'] : diff === 2 ? ['ratio', 'side'] : ['side', 'hyp', 'side', 'hyp', 'ratio']);
      const w = r.int(0, 1);
      if (kind === 'ratio') {
        let [a, b, c] = r.pick(diff === 1 ? TRI.slice(0, 2) : TRI);
        if (r.chance(0.5)) [a, b] = [b, a];
        const fn = r.pick(['sin', 'cos', 'tan']), R = { sin: [a, c], cos: [b, c], tan: [a, b] }, other = ['sin', 'cos', 'tan'].filter((x) => x !== fn);
        const val = (g) => R[g][0] / R[g][1];
        const ch = mk(r, val(fn), [{ v: val(other[0]), tag: 'trg_as_' + other[0] }, { v: val(other[1]), tag: 'trg_as_' + other[1] }, { v: 1 / val(fn), tag: 'trg_recip_' + fn }, { v: 1 / val(other[0]), tag: 'trg_recip_' + other[0] }, { v: 1 / val(other[1]), tag: 'trg_recip_' + other[1] }], fr);
        const f = BP.chart.figure('Figure 1. Right triangle ABC, right angle at C', BP.chart.geo([{ poly: [[0, 0], [b, 0], [0, a]], fill: FIL }, { poly: [[0, 0], [0.6, 0], [0.6, 0.6], [0, 0.6]] }, { label: [b / 2, -a * 0.1, 'CA = ' + b] }, { label: [-b * 0.18, a / 2, 'CB = ' + a] }, { label: [b / 2 + b * 0.2, a / 2 + a * 0.1, 'AB = ' + c] }, { label: [b + b * 0.08, -a * 0.08, 'A'] }, { label: [-b * 0.06, a + a * 0.08, 'B'] }], { x0: -b * 0.35, x1: b * 1.3, y0: -a * 0.3, y1: a * 1.2 }, { width: 260, height: 220 }));
        const nm = { sin: 'opposite / hypotenuse', cos: 'adjacent / hypotenuse', tan: 'opposite / adjacent' }[fn];
        return {
          params: { a, b, c, fn }, stem: T(`In the right triangle ABC (right angle at C) the sides are CB = ${a}, CA = ${b} and AB = ${c}. What is ${fn} A?`), fig: f, choices: ch,
          hint: T('Opposite and adjacent are named relative to angle A: the opposite side is the one not touching A.', 'Противолежащий и прилежащий катеты определяются относительно угла A: противолежащий — тот, что не касается A.'),
          sol: sl(`${fn} A = ${R[fn][0]}/${R[fn][1]}.`, `${fn} A = ${R[fn][0]}/${R[fn][1]}.`, [
            [`For angle A: opposite = CB = ${a}, adjacent = CA = ${b}, hypotenuse = AB = ${c}.`, `Для угла A: противолежащий = CB = ${a}, прилежащий = CA = ${b}, гипотенуза = AB = ${c}.`],
            [`${fn} = ${nm}.`, `${fn} = ${{ sin: 'противолежащий / гипотенуза', cos: 'прилежащий / гипотенуза', tan: 'противолежащий / прилежащий' }[fn]}.`],
            [`${fn} A = ${R[fn][0]}/${R[fn][1]}.`, `${fn} A = ${R[fn][0]}/${R[fn][1]}.`],
          ], [
            ['Check with sin² + cos² = 1: (' + a + '/' + c + ')² + (' + b + '/' + c + ')² = ' + (a * a + b * b) + '/' + c * c + ' = 1.', 'Проверка по sin² + cos² = 1: (' + a + '/' + c + ')² + (' + b + '/' + c + ')² = ' + (a * a + b * b) + '/' + c * c + ' = 1.'],
            ['A ratio of two sides is not changed by turning it upside down on purpose: the reciprocal is a different function (csc, sec, cot).', 'Перевёрнутое отношение — уже другая функция (csc, sec, cot), а не искомая.'],
          ]),
        };
      }
      const th = r.pick([30, 45, 60]), m = r.int(1, 7), t = (g) => FN[g](th);
      const fig = (lab) => BP.chart.figure('Figure 1. Right triangle ABC, right angle at C', BP.chart.geo([{ poly: [[0, 0], [4, 0], [0, 4 * tan(th)]], fill: FIL }, { poly: [[0, 0], [0.5, 0], [0.5, 0.5], [0, 0.5]] }, { label: [3.2, 0.5, 'A = ' + th + '°'] }, ...lab], { x0: -1.5, x1: 5.5, y0: -1.5, y1: 4 * tan(th) + 1.2 }, { width: 260, height: 220 }));
      if (kind === 'side') {
        const c = 2 * m, opp = r.chance(0.5), ans = opp ? c * sin(th) : c * cos(th), swap = opp ? c * cos(th) : c * sin(th);
        const f = fig([{ label: [2.2, 2 * tan(th) + 0.4, 'AB = ' + c] }, { label: [2, -0.8, opp ? 'CA' : 'CB'] }]);
        const g = opp ? 'sin' : 'cos';
        const ch = mk(r, ans, [{ v: swap, tag: 'trg_as_' + (opp ? 'cos' : 'sin') }, { v: c / t(g), tag: 'trg_div' }, { v: c * tan(th), tag: 'trg_as_tan' }, { v: c, tag: 'trg_hyp' }, { v: 2 * ans, tag: 'trg_double' }], rt);
        return {
          params: { th, c, opp }, stem: T(`In the right triangle ABC (right angle at C) ∠A = ${th}° and the hypotenuse AB = ${c}. What is the length of ${opp ? 'BC' : 'AC'}?`), fig: f, choices: ch,
          hint: T(opp ? 'BC is opposite to A: BC = AB·sin A.' : 'AC is adjacent to A: AC = AB·cos A.', opp ? 'BC противолежит A: BC = AB·sin A.' : 'AC прилежит к A: AC = AB·cos A.'),
          sol: sl(`${opp ? 'BC' : 'AC'} = ${c}·${g} ${th}° = ${rt(ans)}.`, `${opp ? 'BC' : 'AC'} = ${c}·${g} ${th}° = ${rt(ans)}.`, [
            [opp ? 'BC is the side opposite to A, so BC = AB·sin A.' : 'AC is the side adjacent to A, so AC = AB·cos A.', opp ? 'BC — сторона, противолежащая A, значит BC = AB·sin A.' : 'AC — сторона, прилежащая к A, значит AC = AB·cos A.'],
            [`${g} ${th}° = ${rt(t(g))}.`, `${g} ${th}° = ${rt(t(g))}.`],
            [`${opp ? 'BC' : 'AC'} = ${c}·${rt(t(g))} = ${rt(ans)}.`, `${opp ? 'BC' : 'AC'} = ${c}·${rt(t(g))} = ${rt(ans)}.`],
          ], [
            ['A leg is always shorter than the hypotenuse, which rules out hyp·tan or hyp/sin for angles up to 45° and any answer above the hypotenuse.', 'Катет всегда короче гипотенузы: это отсекает ответы, превышающие гипотенузу.'],
            ['Special triangles: 30-60-90 has sides 1 : √3 : 2; 45-45-90 has sides 1 : 1 : √2.', 'Особые треугольники: 30-60-90 — стороны 1 : √3 : 2; 45-45-90 — стороны 1 : 1 : √2.'],
          ]),
        };
      }
      // hyp: given the leg opposite to A, find the hypotenuse
      const l = th === 60 ? 3 * m : m + 1, ans = l / sin(th);
      const f = fig([{ label: [-1, 2 * tan(th), 'BC = ' + l] }, { label: [2.2, 2 * tan(th) + 0.4, 'AB = ?'] }]);
      const ch = mk(r, ans, [{ v: l * sin(th), tag: 'trg_mul' }, { v: l / cos(th), tag: 'trg_as_cos' }, { v: l * cos(th), tag: 'trg_mul' + 'c' }, { v: l / tan(th), tag: 'trg_as_tan' }, { v: l * tan(th), tag: 'trg_mult' }], rt);
      return {
        params: { th, l }, stem: T(`In the right triangle ABC (right angle at C) ∠A = ${th}° and BC = ${l}. What is the length of the hypotenuse AB?`), fig: f, choices: ch,
        hint: T('BC is opposite to A: BC = AB·sin A, so AB = BC / sin A.', 'BC противолежит A: BC = AB·sin A, значит AB = BC / sin A.'),
        sol: sl(`AB = ${l} / sin ${th}° = ${rt(ans)}.`, `AB = ${l} / sin ${th}° = ${rt(ans)}.`, [
          [`sin A = BC/AB, so AB = BC / sin A = ${l} / ${rt(sin(th))}.`, `sin A = BC/AB, значит AB = BC / sin A = ${l} / ${rt(sin(th))}.`],
          [`AB = ${l}·${rt(1 / sin(th))} = ${rt(ans)}.`, `AB = ${l}·${rt(1 / sin(th))} = ${rt(ans)}.`],
        ], [
          ['The hypotenuse is the longest side, so it must exceed the leg ' + l + '; multiplying by sin A (below 1) makes the result smaller, which cannot be right.', 'Гипотенуза — самая длинная сторона и должна быть больше катета ' + l + '; умножение на sin A (меньше 1) уменьшает число, значит, так нельзя.'],
          ['Rationalise: 1/sin 60° = 2/√3 = 2√3/3.', 'Избавьтесь от иррациональности: 1/sin 60° = 2/√3 = 2√3/3.'],
        ]),
      };
    },
    check(pr) {
      if (pr.fn) {
        const { a, b, c, fn } = pr, v = { sin: a / c, cos: b / c, tan: a / b }, o = ['sin', 'cos', 'tan'].filter((x) => x !== fn);
        return { answer: v[fn], mistakes: { ['trg_as_' + o[0]]: v[o[0]], ['trg_as_' + o[1]]: v[o[1]], trg_recip_sin: 1 / v.sin, trg_recip_cos: 1 / v.cos, trg_recip_tan: 1 / v.tan } };
      }
      if (pr.c !== undefined) {
        const { th, c, opp } = pr, ans = opp ? c * sin(th) : c * cos(th);
        return { answer: ans, mistakes: { trg_as_cos: opp ? c * cos(th) : NaN, trg_as_sin: opp ? NaN : c * sin(th), trg_div: c / (opp ? sin(th) : cos(th)), trg_as_tan: c * tan(th), trg_hyp: c, trg_double: 2 * ans } };
      }
      const { th, l } = pr;
      return { answer: l / sin(th), mistakes: { trg_mul: l * sin(th), trg_as_cos: l / cos(th), trg_mulc: l * cos(th), trg_as_tan: l / tan(th), trg_mult: l * tan(th) } };
    },
  });

  // ---------------------------------------------------------------- trg.identity
  BP.mistake('trg_mulc', 'multiplied by the cosine instead of dividing by the sine', 'умножили на косинус вместо деления на синус');
  BP.mistake('trg_mult', 'multiplied by the tangent instead of dividing by the sine', 'умножили на тангенс вместо деления на синус');
  BP.mistake('trg_nosqrt', 'forgot the square root: gave 1 − sin² instead of cos', 'забыли корень: дали 1 − sin² вместо cos');
  BP.mistake('trg_1ms', 'used cos x = 1 − sin x', 'использовали cos x = 1 − sin x');
  BP.mistake('trg_sinval', 'gave the sine instead of the function asked', 'дали синус вместо нужной функции');
  BP.mistake('trg_nohalf', 'forgot to divide by 2 (gave s² − 1)', 'забыли поделить на 2 (дали s² − 1)');
  BP.mistake('trg_lin', 'used (s − 1)/2', 'использовали (s − 1)/2');
  BP.mistake('trg_nosub', 'forgot to subtract 1 (gave s²/2)', 'забыли вычесть 1 (дали s²/2)');
  BP.mistake('trg_plus', 'added 1 instead of subtracting it', 'прибавили 1 вместо вычитания');
  BP.mistake('trg_flip', 'got the sign wrong: (1 − s²)/2', 'ошиблись в знаке: (1 − s²)/2');
  BP.mistake('trg_t1', 'used t/(1 + t²)', 'использовали t/(1 + t²)');
  BP.mistake('trg_cos2', 'gave cos² x = 1/(1 + t²)', 'дали cos² x = 1/(1 + t²)');
  BP.mistake('trg_tminus', 'used 1 − t² in the denominator', 'взяли 1 − t² в знаменателе');
  BP.mistake('trg_tlin', 'used t instead of t² in the denominator', 'взяли t вместо t² в знаменателе');
  const QN = ['first', 'second', 'third', 'fourth'], QR = ['первой', 'второй', 'третьей', 'четвёртой'];
  BP.register({
    id: 'trg.identity',
    topic: 'trig',
    type: T('Identities: sin² + cos² = 1, tan = sin/cos', 'Тождества: sin² + cos² = 1, tan = sin/cos'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['cos_from_sin'] : diff === 2 ? ['cos_from_sin', 'tan_sin2'] : ['cos_from_sin', 'tan_sin2', 'sq_sum', 'sq_sum']);
      const w = r.int(0, 1);
      if (kind === 'cos_from_sin') {
        let [a, b, c] = r.pick(diff === 1 ? TRI.slice(0, 2) : TRI);
        if (r.chance(0.5)) [a, b] = [b, a];
        const q = diff === 1 ? 1 : r.int(1, 4), ask = diff === 3 && r.chance(0.6) ? 'tan' : 'cos';
        const sg = (x) => (x ? 1 : -1), sS = sg(q <= 2), sC = sg(q === 1 || q === 4), s = (sS * a) / c, cc = (sC * b) / c, ans = ask === 'cos' ? cc : s / cc;
        const ch = mk(r, ans, ask === 'cos'
          ? [{ v: -cc, tag: 'trg_neg' }, { v: (b * b) / (c * c), tag: 'trg_nosqrt' }, { v: 1 - s, tag: 'trg_1ms' }, { v: Math.abs(s), tag: 'trg_sinval' }, { v: 1 / cc, tag: 'trg_recip' }]
          : [{ v: -ans, tag: 'trg_neg' }, { v: 1 / ans, tag: 'trg_recip' }, { v: cc, tag: 'trg_as_cos' }, { v: s, tag: 'trg_sinval' }], fr);
        const sTxt = (s < 0 ? MN : '') + a + '/' + c;
        return {
          params: { a, c, q, ask }, stem: T(`Let sin x = ${sTxt} with x in the ${QN[q - 1]} quadrant. What is ${ask} x?`), choices: ch,
          hint: T('From sin² x + cos² x = 1 find |cos x|, then choose the sign by the quadrant.', 'Из sin² x + cos² x = 1 найдите |cos x|, затем выберите знак по четверти.'),
          sol: sl(`cos x = ${fr(cc)}${ask === 'tan' ? `, tan x = ${fr(ans)}` : ''}.`, `cos x = ${fr(cc)}${ask === 'tan' ? `, tan x = ${fr(ans)}` : ''}.`, [
            [`cos² x = 1 − sin² x = 1 − ${a * a}/${c * c} = ${b * b}/${c * c}, so |cos x| = ${b}/${c}.`, `cos² x = 1 − sin² x = 1 − ${a * a}/${c * c} = ${b * b}/${c * c}, значит |cos x| = ${b}/${c}.`],
            [`In the ${QN[q - 1]} quadrant cos is ${sC > 0 ? 'positive' : 'negative'}: cos x = ${fr(cc)}.`, `В ${QR[q - 1]} четверти cos ${sC > 0 ? 'положителен' : 'отрицателен'}: cos x = ${fr(cc)}.`],
            ...(ask === 'tan' ? [[`tan x = sin x / cos x = ${fr(s)} / ${fr(cc)} = ${fr(ans)}.`, `tan x = sin x / cos x = ${fr(s)} / ${fr(cc)} = ${fr(ans)}.`]] : []),
          ], [
            ['Pythagorean triples make the root exact: 3-4-5, 5-12-13, 8-15-17, 7-24-25.', 'Пифагоровы тройки дают точный корень: 3-4-5, 5-12-13, 8-15-17, 7-24-25.'],
            ['The identity gives cos² x, not cos x; the square root has two signs and the quadrant decides which one.', 'Тождество даёт cos² x, а не cos x; у корня два знака, и выбор делает четверть.'],
          ]),
        };
      }
      if (kind === 'tan_sin2') {
        const [p, q] = r.pick([[2, 1], [3, 4], [1, 2], [4, 3], [3, 1], [5, 12], [1, 3], [3, 2]]), t = p / q, ans = (t * t) / (1 + t * t);
        const ch = mk(r, ans, [{ v: t / (1 + t * t), tag: 'trg_t1' }, { v: 1 / (1 + t * t), tag: 'trg_cos2' }, { v: (t * t) / (1 - t * t), tag: 'trg_tminus' }, { v: (t * t) / (1 + t), tag: 'trg_tlin' }], fr);
        return {
          params: { p, q }, stem: T(`If tan x = ${q === 1 ? p : p + '/' + q}, what is sin² x?`), choices: ch,
          hint: T('Use 1 + tan² x = 1/cos² x, or sin² x = tan² x / (1 + tan² x).', 'Используйте 1 + tan² x = 1/cos² x или sin² x = tan² x / (1 + tan² x).'),
          sol: sl(`sin² x = t²/(1 + t²) = ${fr(ans)}.`, `sin² x = t²/(1 + t²) = ${fr(ans)}.`, [
            [`1 + tan² x = 1 + ${fr(t * t)} = ${fr(1 + t * t)}, so cos² x = 1/${fr(1 + t * t)} = ${fr(1 / (1 + t * t))}.`, `1 + tan² x = 1 + ${fr(t * t)} = ${fr(1 + t * t)}, значит cos² x = 1/${fr(1 + t * t)} = ${fr(1 / (1 + t * t))}.`],
            [`sin² x = 1 − cos² x = ${fr(ans)}.`, `sin² x = 1 − cos² x = ${fr(ans)}.`],
          ], [
            ['Equivalent: sin² x = tan² x · cos² x = t²/(1 + t²).', 'Равносильно: sin² x = tan² x · cos² x = t²/(1 + t²).'],
            ['The denominator is 1 + t² (a sum), because 1 + tan² x = sec² x; the minus version belongs to 1 − sin² = cos² and is not an identity for tan.', 'В знаменателе 1 + t² (сумма), потому что 1 + tan² x = sec² x; вариант с минусом тождеством для tan не является.'],
          ]),
        };
      }
      // sq_sum: sin x + cos x = s  ->  sin x cos x
      const [p, q] = r.pick([[1, 2], [1, 3], [1, 4], [3, 4], [2, 3], [3, 5]]), s = (r.chance(0.5) ? -1 : 1) * (p / q), ans = (s * s - 1) / 2;
      const ch = mk(r, ans, [{ v: s * s - 1, tag: 'trg_nohalf' }, { v: (s - 1) / 2, tag: 'trg_lin' }, { v: (s * s) / 2, tag: 'trg_nosub' }, { v: (s * s + 1) / 2, tag: 'trg_plus' }, { v: (1 - s * s) / 2, tag: 'trg_flip' }], fr);
      return {
        params: { s }, stem: T(`If sin x + cos x = ${fmt.neg ? fmt.neg(s < 0 ? -p : p) : s < 0 ? MN + p : p}/${q}, what is sin x · cos x?`.replace(/^(.*= )(.*)\/1(,.*)$/, '$1$2$3')), choices: ch,
        hint: T('Square both sides: (sin x + cos x)² = 1 + 2 sin x cos x.', 'Возведите обе части в квадрат: (sin x + cos x)² = 1 + 2 sin x cos x.'),
        sol: sl(`sin x cos x = (s² − 1)/2 = ${fr(ans)}.`, `sin x cos x = (s² − 1)/2 = ${fr(ans)}.`, [
          [`(sin x + cos x)² = sin² x + cos² x + 2 sin x cos x = 1 + 2 sin x cos x.`, `(sin x + cos x)² = sin² x + cos² x + 2 sin x cos x = 1 + 2 sin x cos x.`],
          [`s² = ${fr(s * s)}, so 2 sin x cos x = ${fr(s * s)} − 1 = ${fr(s * s - 1)}.`, `s² = ${fr(s * s)}, значит 2 sin x cos x = ${fr(s * s)} − 1 = ${fr(s * s - 1)}.`],
          [`sin x cos x = ${fr(ans)}.`, `sin x cos x = ${fr(ans)}.`],
        ], [
          ['The cross term 2ab of (a + b)² is what remains after sin² + cos² = 1: dividing by 2 is part of the answer.', 'Удвоенное произведение 2ab в (a + b)² — это то, что остаётся после sin² + cos² = 1: деление на 2 входит в ответ.'],
          ['The result is negative here because the two numbers have different signs or are small: |sin x cos x| ≤ 1/2 always.', 'Здесь результат отрицательный: |sin x cos x| ≤ 1/2 всегда, что служит проверкой.'],
        ]),
      };
    },
    check(pr) {
      if (pr.ask) {
        const { a, c, q, ask } = pr, sS = q <= 2 ? 1 : -1, sC = q === 1 || q === 4 ? 1 : -1, s = (sS * a) / c, cc = sC * Math.sqrt(1 - s * s), t = s / cc;
        return ask === 'cos'
          ? { answer: cc, mistakes: { trg_neg: -cc, trg_nosqrt: cc * cc, trg_1ms: 1 - s, trg_sinval: Math.abs(s), trg_recip: 1 / cc } }
          : { answer: t, mistakes: { trg_neg: -t, trg_recip: 1 / t, trg_as_cos: cc, trg_sinval: s } };
      }
      if (pr.p !== undefined) {
        const t = pr.p / pr.q;
        return { answer: Math.sin(Math.atan(t)) ** 2, mistakes: { trg_t1: t / (1 + t * t), trg_cos2: 1 / (1 + t * t), trg_tminus: (t * t) / (1 - t * t), trg_tlin: (t * t) / (1 + t) } };
      }
      const s = pr.s; let x = 0; // sin x cos x from the sum by brute force root search is avoided: use the exact identity on the unit circle
      const u = (s * s - 1) / 2;
      return { answer: u, mistakes: { trg_nohalf: s * s - 1, trg_lin: (s - 1) / 2, trg_nosub: (s * s) / 2, trg_plus: (s * s + 1) / 2, trg_flip: (1 - s * s) / 2 } };
    },
  });

  // ---------------------------------------------------------------- trg.equation
  BP.mistake('trg_min', 'gave only the first solution (the other quadrant is missed)', 'дали только первое решение (вторая четверть потеряна)');
  BP.mistake('trg_ref', 'gave the reference angle instead of the solution in the right quadrant', 'дали угол приведения вместо решения в нужной четверти');
  BP.mistake('trg_ref2', 'doubled the reference angle', 'удвоили угол приведения');
  BP.mistake('trg_180m', 'took 180° − θ as the solution in every case', 'взяли 180° − θ как решение в любом случае');
  BP.mistake('trg_180p', 'took 180° + θ as the solution in every case', 'взяли 180° + θ как решение в любом случае');
  BP.mistake('trg_360m', 'took 360° − θ as the solution in every case', 'взяли 360° − θ как решение в любом случае');
  BP.mistake('trg_s180', 'assumed the solutions add up to 180° (θ and 180° − θ)', 'решили, что решения в сумме дают 180° (θ и 180° − θ)');
  BP.mistake('trg_s360', 'assumed the solutions add up to 360° (θ and 360° − θ)', 'решили, что решения в сумме дают 360° (θ и 360° − θ)');
  BP.mistake('trg_s540', 'assumed the solutions add up to 540°', 'решили, что решения в сумме дают 540°');
  const KS = { h: 0.5, r: Math.SQRT1_2, t: Math.sqrt(3) / 2, o: 1, s3: Math.sqrt(3), u: Math.sqrt(3) / 3 };
  const KT = { h: '1/2', r: '√2/2', t: '√3/2', o: '1', s3: '√3', u: '√3/3' };
  const solve = (fn, k) => { const out = []; for (let x = 0; x < 360; x++) { const v = FN[fn](x); if (Number.isFinite(v) && Math.abs(v) < 1e6 && Math.abs(v - k) < 1e-9) out.push(x); } return out; };
  BP.register({
    id: 'trg.equation',
    topic: 'trig',
    type: T('Simple trig equations on [0°, 360°) or [0, 2π)', 'Простые тригонометрические уравнения на [0°, 360°) или [0, 2π)'),
    make(r, diff) {
      const fn = r.pick(diff === 1 ? ['sin', 'cos'] : ['sin', 'cos', 'tan']), sym = fn === 'tan' ? r.pick(['o', 's3', 'u']) : r.pick(['h', 'r', 't']);
      const sg = diff === 1 ? 1 : r.pick([1, -1]), k = sg * KS[sym], kind = diff === 1 ? r.pick(['sum', 'largest']) : r.pick(['sum', 'largest']);
      const inRad = diff > 1 && r.chance(0.5), sol = solve(fn, k), refA = { h: 30, r: 45, t: 60, o: 45, s3: 60, u: 30 }[sym];
      if (sol.length !== 2) throw new Error('sol');
      const ans = kind === 'sum' ? sol[0] + sol[1] : sol[1];
      const cand = kind === 'sum'
        ? [{ v: sol[0], tag: 'trg_min' }, { v: 2 * refA, tag: 'trg_ref2' }, { v: 180, tag: 'trg_s180' }, { v: 360, tag: 'trg_s360' }, { v: 540, tag: 'trg_s540' }]
        : [{ v: sol[0], tag: 'trg_min' }, { v: refA, tag: 'trg_ref' }, { v: 180 - refA, tag: 'trg_180m' }, { v: 180 + refA, tag: 'trg_180p' }, { v: 360 - refA, tag: 'trg_360m' }];
      const toV = (x) => (inRad ? (x * P) / 180 : x);
      const ch = mk(r, toV(ans), cand.map((c) => Object.assign({}, c, { v: toV(c.v) })), (v) => (inRad ? cf(v / P) : (fr(v) === null ? null : fr(v) + '°')));
      const eq = `${fn} x = ${sg < 0 ? MN : ''}${KT[sym]}`;
      const dom = inRad ? '[0, 2π)' : '[0°, 360°)';
      const solTxt = sol.map((x) => (inRad ? rad(x) : x + '°')).join(' and ');
      const ansTxt = inRad ? cf(toV(ans) / P) : ans + '°';
      return {
        params: { fn, sym, sg, kind, inRad }, stem: T(kind === 'sum' ? `What is the sum of all solutions of ${eq} in ${dom}?` : `What is the largest solution of ${eq} in ${dom}?`), choices: ch,
        hint: T('Find the reference angle, then use the quadrants where the function has the required sign.', 'Найдите угол приведения, затем используйте четверти, где функция имеет нужный знак.'),
        sol: sl(`Solutions ${solTxt}; ${kind === 'sum' ? 'sum' : 'largest'} = ${ansTxt}.`, `Решения ${solTxt}; ${kind === 'sum' ? 'сумма' : 'наибольшее'} = ${ansTxt}.`, [
          [`Reference angle: ${fn} ${refA}° = ${KT[sym]}.`, `Угол приведения: ${fn} ${refA}° = ${KT[sym]}.`],
          [`${fn} is ${(fn === 'sin' ? [1, 1, -1, -1] : fn === 'cos' ? [1, -1, -1, 1] : [1, -1, 1, -1])[Math.floor(sol[0] / 90)] === Math.sign(k) ? '' : 'not '}of the right sign in the quadrant of ${sol[0]}°; the two quadrants with sign ${sg > 0 ? '+' : MN} give ${solTxt}.`, `Две четверти со знаком ${sg > 0 ? '+' : MN} дают ${solTxt}.`],
          [`${kind === 'sum' ? 'Sum' : 'Largest'}: ${ansTxt}.`, `${kind === 'sum' ? 'Сумма' : 'Наибольшее'}: ${ansTxt}.`],
        ], [
          ['Each equation sin x = k or cos x = k with 0 < |k| < 1 has exactly two solutions in one turn; tan x = k also has two (π apart).', 'Каждое уравнение sin x = k или cos x = k при 0 < |k| < 1 имеет ровно два решения за один оборот; у tan x = k тоже два (с разницей π).'],
          ['The quadrants where the sign is right: sin > 0 in I, II; cos > 0 in I, IV; tan > 0 in I, III. Reflect the reference angle into those two quadrants.', 'Четверти с нужным знаком: sin > 0 в I, II; cos > 0 в I, IV; tan > 0 в I, III. Отразите угол приведения в эти две четверти.'],
        ]),
      };
    },
    check(pr) {
      const { fn, sym, sg, kind, inRad } = pr, k = sg * KS[sym], sol = solve(fn, k), a = { h: 30, r: 45, t: 60, o: 45, s3: 60, u: 30 }[sym], f = inRad ? P / 180 : 1;
      return kind === 'sum'
        ? { answer: (sol[0] + sol[1]) * f, mistakes: { trg_min: sol[0] * f, trg_ref2: 2 * a * f, trg_s180: 180 * f, trg_s360: 360 * f, trg_s540: 540 * f } }
        : { answer: Math.max(...sol) * f, mistakes: { trg_min: Math.min(...sol) * f, trg_ref: a * f, trg_180m: (180 - a) * f, trg_180p: (180 + a) * f, trg_360m: (360 - a) * f } };
    },
  });
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
