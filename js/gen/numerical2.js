/* Numerical reasoning, second batch (prefix nr., mistake tags nr2_): bar chart with percent vs percentage-point trap,
   two pies with different totals, index numbers (base year = 100), production vs sales vs stock table in thousands.
   Grouped templates: context(r, diff) builds data + figure, make(r, diff, ctx, q) asks question q.
   check() recomputes from params with different code. */
(function (BP) {
  'use strict';
  const { T, fmt, S } = BP;
  const NPT = 'It is not possible to answer on the basis of the data provided';
  const NPC = { v: 'NP', text: NPT, tag: 'nr2_np' };
  const sg = (v) => (v > 0 ? '+' : v < 0 ? fmt.MINUS : '');
  const ppT = (v) => sg(v) + fmt.num(Math.abs(v), 1) + ' percentage points';
  const pcT = (v) => sg(v) + fmt.num(Math.abs(v), 1) + '%';
  const sgN = (v) => sg(v) + fmt.num(Math.abs(v), 1);
  const clean5 = (x) => Math.abs(x / 5 - Math.round(x / 5)) < 1e-9;
  const sl = (se, sr, steps, det) => S(T(se, sr), steps.map((x) => T(x[0], x[1])), det.map((x) => T(x[0], x[1])));
  const argmax = (a) => a.indexOf(Math.max(...a));
  const uniqMax = (a) => a.filter((x) => x === Math.max(...a)).length === 1;
  const rank = (a) => a.map((v, i) => i).sort((i, j) => a[j] - a[i]);

  [
    ['nr2_pct_for_pp', 'gave the percentage change instead of the change in percentage points', 'дали изменение в процентах вместо изменения в процентных пунктах'],
    ['nr2_pp_for_pct', 'gave the change in percentage points instead of the percentage change', 'дали изменение в процентных пунктах вместо изменения в процентах'],
    ['nr2_other_series', 'read the neighbouring series of the chart instead of the one asked', 'прочитали соседний ряд диаграммы, а не тот, о котором спрашивали'],
    ['nr2_sign', 'reversed the sign of the change', 'перепутали знак изменения'],
    ['nr2_level', 'gave the final value instead of the change', 'дали конечное значение вместо изменения'],
    ['nr2_wrong_base', 'divided the change by the final value instead of the starting value', 'делили изменение на конечное значение вместо исходного'],
    ['nr2_ratio', 'gave the final value as a percentage of the starting one (e.g. 125%) instead of the change (25%)', 'дали конечное значение в процентах от исходного (125%) вместо изменения (25%)'],
    ['nr2_best_pct', 'picked the series with the largest percentage growth instead of the largest growth in percentage points', 'выбрали ряд с наибольшим ростом в процентах вместо наибольшего роста в процентных пунктах'],
    ['nr2_best_pp', 'picked the series with the largest growth in percentage points instead of the largest percentage growth', 'выбрали ряд с наибольшим ростом в процентных пунктах вместо наибольшего роста в процентах'],
    ['nr2_final_level', 'picked the series with the highest final value instead of the largest growth', 'выбрали ряд с наибольшим конечным значением вместо наибольшего роста'],
    ['nr2_smallest', 'picked the series with the smallest growth instead of the largest', 'выбрали ряд с наименьшим ростом вместо наибольшего'],
    ['nr2_second', 'picked the runner-up instead of the top series', 'выбрали вторую по величине, а не первую'],
    ['nr2_np', 'chose "not possible to answer" although the data are sufficient', 'выбрали «ответить нельзя», хотя данных достаточно'],
    ['nr2_gap_level', 'gave the gap in the later year instead of the change of the gap', 'дали разрыв в более позднем году вместо изменения разрыва'],
    ['nr2_gap_start', 'gave the gap in the earlier year instead of the change of the gap', 'дали разрыв в более раннем году вместо изменения разрыва'],
    ['nr2_one_series', 'gave the change of one series only instead of the change of the gap', 'дали изменение только одного ряда вместо изменения разрыва'],
    ['nr2_sum_series', 'added the changes of the two series instead of subtracting them', 'сложили изменения двух рядов вместо вычитания'],
    // pies
    ['nr2_pp_as_amount', 'used the change of the share (in points) as if it were the change of the amount', 'приняли изменение доли (в пунктах) за изменение самой суммы'],
    ['nr2_one_year', 'gave the amount of the later year only instead of the change', 'дали сумму только позднего года вместо изменения'],
    ['nr2_wrong_total', 'multiplied the change of the share by the total of one year only', 'умножили изменение доли на итог только одного года'],
    ['nr2_other_total', 'multiplied the change of the share by the total of the other year', 'умножили изменение доли на итог другого года'],
    ['nr2_first_year', 'gave the amount of the earlier year instead of the change', 'дали сумму раннего года вместо изменения'],
    ['nr2_first_only', 'gave the change of the first category only', 'дали изменение только первой категории'],
    ['nr2_diff_changes', 'subtracted the two changes instead of adding them', 'вычли два изменения вместо сложения'],
    ['nr2_pp_winner', 'picked the category whose share gained most points instead of the largest increase in the amount', 'выбрали категорию, доля которой выросла сильнее всего, вместо наибольшего роста суммы'],
    ['nr2_biggest_share', 'picked the category with the biggest share in the later year', 'выбрали категорию с наибольшей долей в позднем году'],
    ['nr2_pct_winner', 'picked the category with the largest percentage growth of the amount instead of the largest absolute growth', 'выбрали категорию с наибольшим ростом суммы в процентах вместо наибольшего абсолютного роста'],
    // index numbers
    ['nr2_points_as_pct', 'subtracted the two index numbers and gave the result as a percentage (that is the change relative to the base year, not to the earlier year)', 'вычли два индекса и дали результат в процентах (это изменение относительно базового года, а не относительно более раннего)'],
    ['nr2_index_other_row', 'read the same two years in the neighbouring row', 'прочитали те же два года в соседней строке'],
    ['nr2_shift', 'added the difference of the two indices to 100', 'прибавили к 100 разность двух индексов'],
    ['nr2_raw_index', 'gave the original index number without changing the base year', 'дали исходный индекс, не меняя базовый год'],
    ['nr2_multiplied', 'multiplied the two index numbers instead of dividing', 'перемножили два индекса вместо деления'],
    ['nr2_change_not_index', 'gave the percentage change instead of the new index (which is 100 plus the change)', 'дали изменение в процентах вместо нового индекса (он равен 100 плюс изменение)'],
    ['nr2_only_increase', 'gave only the increase over the base amount, not the new amount', 'дали только прирост над базовой суммой, а не новую сумму'],
    ['nr2_base_a', 'treated the earlier year as the base year', 'приняли более ранний год за базовый'],
    ['nr2_points_added', 'added the index points to the amount', 'прибавили пункты индекса к сумме'],
    ['nr2_wrong_year_idx', 'used the index of the wrong year', 'взяли индекс не того года'],
    ['nr2_inverse', 'divided the amount by the index ratio instead of multiplying', 'поделили сумму на отношение индексов вместо умножения'],
    ['nr2_base_amount', 'treated the given amount as the base-year amount', 'приняли заданную сумму за сумму базового года'],
    // production / sales / stock
    ['nr2_produced', 'used the units produced instead of the units sold', 'взяли произведённое количество вместо проданного'],
    ['nr2_thousands_up', 'forgot that the units are in thousands and the answer is in millions (answer 1,000 times too big)', 'забыли, что единицы указаны в тысячах, а ответ в миллионах (ответ в 1000 раз больше)'],
    ['nr2_other_row', 'read the neighbouring row of the table', 'прочитали соседнюю строку таблицы'],
    ['nr2_units_only', 'gave the number of units instead of multiplying by the price', 'дали количество единиц, не умножив на цену'],
    ['nr2_no_opening', 'forgot the opening stock', 'забыли начальный запас'],
    ['nr2_added_sold', 'added the units sold instead of subtracting them', 'прибавили проданное количество вместо вычитания'],
    ['nr2_ignored_sales', 'ignored sales and gave opening stock plus production', 'проигнорировали продажи и дали начальный запас плюс производство'],
    ['nr2_wrong_denom', 'divided by the wrong quantity (production instead of total supply, or the reverse)', 'делили не на ту величину (на производство вместо всего предложения или наоборот)'],
    ['nr2_inverted', 'inverted the ratio (divided production or supply by sales)', 'перевернули отношение (делили производство или предложение на продажи)'],
    ['nr2_complement', 'gave the share not sold (100% minus the share sold)', 'дали долю непроданного (100% минус доля проданного)'],
    ['nr2_opening_base', 'divided sales by the opening stock only', 'делили продажи только на начальный запас'],
    ['nr2_unweighted_price', 'used the simple average of the prices instead of weighting by units sold', 'взяли простое среднее цен вместо взвешивания по проданным единицам'],
    ['nr2_missing_row', 'left out one product from the total', 'не включили один из товаров в итог'],
  ].forEach((x) => BP.mistake(x[0], x[1], x[2]));

  function opts(r, ans, cands, show, step) {
    const c = { v: ans, text: show(ans) };
    const list = cands.filter((x) => x && isFinite(x.v)).map((x) => ({ v: x.v, tag: x.tag, text: show(x.v) }));
    return [c, ...BP.pickDistractors(r, c, list, 4, BP.nearFiller(ans, show, { step: step || 1 }))];
  }
  function nameOpts(r, ans, cands, names) {
    const c = { v: ans, text: ans };
    const list = cands.filter((x) => x).map((x) => ({ v: x.v, tag: x.tag, text: x.v }));
    if (r.chance(0.5)) list.unshift(NPC); else list.push(NPC);
    return [c, ...BP.pickDistractors(r, c, list, 4, (rr) => { const n = rr.pick(names); return { v: n, text: n }; })];
  }

  // ======================================================================================================
  // 1. Bar chart of rates with distractor series: percentage points vs percent
  // ======================================================================================================
  const A_SC = [
    { title: 'Unemployment rate by region', unit: '% of the labour force', noun: 'unemployment rate', ents: ['Veneto', 'Lombardy', 'Sicily', 'Puglia'] },
    { title: 'Households with fibre broadband by macro-area', unit: '% of households', noun: 'share of households with fibre broadband', ents: ['North', 'Centre', 'South', 'Islands'] },
    { title: 'Market share of the four main supermarket chains', unit: '% of national sales', noun: 'market share', ents: ['Alfa', 'Beta', 'Gamma', 'Delta'] },
    { title: 'Graduates employed within one year, by university', unit: '% of graduates', noun: 'share of employed graduates', ents: ['University A', 'University B', 'University C', 'University D'] },
  ];

  BP.register({
    id: 'nr.bar_pp_trap',
    topic: 'data',
    type: T('Bar chart of rates: percentage points vs percent, distractor series', 'Столбчатая диаграмма ставок: процентные пункты и проценты, лишние ряды'),
    questions: 3,
    context(r, diff) {
      const sc = r.pick(A_SC), y0 = r.int(2015, 2020), yrs = [0, 1, 2, 3].map((j) => String(y0 + j));
      for (let t = 0; t < 20000; t++) {
        const data = sc.ents.map(() => { let v = r.int(8, 30); const row = [v]; for (let j = 0; j < 3; j++) { v = Math.max(4, v + r.int(-5, 8)); row.push(v); } return row; });
        const s = r.int(0, 3), a = r.int(0, 2), b = r.int(a + 1, 3), pp = data[s][b] - data[s][a], pc = (pp * 100) / data[s][a];
        if (!pp || !clean5(pc) || Math.abs(pp) === Math.abs(pc)) continue;
        const gp = data.map((d) => d[3] - d[0]), gc = data.map((d) => ((d[3] - d[0]) * 100) / d[0]);
        if (!uniqMax(gp) || !uniqMax(gc) || argmax(gp) === argmax(gc) || Math.max(...gp) <= 0) continue;
        const u = r.int(0, 3), v = (u + r.int(1, 3)) % 4, a2 = r.int(0, 2), b2 = r.int(a2 + 1, 3);
        const dU = data[u][b2] - data[u][a2], dV = data[v][b2] - data[v][a2];
        if (!dU || !dV || dU === dV) continue;
        const fig = BP.chart.figure('Figure 2. ' + sc.title + ' (' + sc.unit + ')', BP.chart.bar(yrs, sc.ents.map((n, i) => ({ name: n, data: data[i] })), { unit: sc.unit }));
        return { fig, sc, yrs, data, s, a, b, u, v, a2, b2 };
      }
      throw new Error('no bar');
    },
    make(r, diff, ctx, q) {
      const { sc, yrs, data, s, a, b, u, v, a2, b2 } = ctx, N = sc.ents, D = (i, j) => data[i][j];
      const base = { names: N, yrs, data };
      if (q === 0) {
        const ask = r.pick(['pp', 'pct']), o = (s + 1) % 4, pp = D(s, b) - D(s, a), pc = (pp * 100) / D(s, a);
        const ppo = D(o, b) - D(o, a), pco = (ppo * 100) / D(o, a);
        const who = N[s];
        const common = [['The chart shows ' + sc.noun + ' (in %) in four series; only "' + N[s] + '" matters: ' + D(s, a) + '% in ' + yrs[a] + ' and ' + D(s, b) + '% in ' + yrs[b] + '.', 'На диаграмме четыре ряда; нужен только «' + N[s] + '»: ' + D(s, a) + '% в ' + yrs[a] + ' и ' + D(s, b) + '% в ' + yrs[b] + '.']];
        if (ask === 'pp') {
          const cands = [{ v: pc, tag: 'nr2_pct_for_pp' }, { v: ppo, tag: 'nr2_other_series' }, { v: -pp, tag: 'nr2_sign' }, { v: D(s, b), tag: 'nr2_level' }];
          return {
            params: Object.assign({ k: 'chg', ask, s, a, b }, base),
            stem: T(r.pick(['By how many percentage points did the ' + sc.noun + ' of ' + who + ' change between ' + yrs[a] + ' and ' + yrs[b] + '?', 'Between ' + yrs[a] + ' and ' + yrs[b] + ', the ' + sc.noun + ' of ' + who + ' moved by:'])),
            choices: opts(r, pp, cands, ppT, 1),
            hint: T('Percentage points are a plain subtraction of the two rates.', 'Процентные пункты — это просто разность двух ставок.'),
            sol: sl(D(s, b) + '% − ' + D(s, a) + '% = ' + ppT(pp) + '.', D(s, b) + '% − ' + D(s, a) + '% = ' + ppT(pp).replace('percentage points', 'п.п.') + '.',
              common.concat([['Change in points = ' + D(s, b) + ' − ' + D(s, a) + ' = ' + sgN(pp) + '.', 'Изменение в пунктах = ' + D(s, b) + ' − ' + D(s, a) + ' = ' + sgN(pp) + '.']]),
              [['The other three series are distractors. The question asks for points, so no division by the starting rate is needed; that division would give the percentage change (' + pcT(pc) + '), a different quantity.', 'Остальные три ряда — лишние. Спрашивают про пункты, значит делить на исходную ставку не нужно; такое деление даёт изменение в процентах (' + pcT(pc) + ') — это другая величина.']]),
          };
        }
        const cands = [{ v: pp, tag: 'nr2_pp_for_pct' }, { v: (pp * 100) / D(s, b), tag: 'nr2_wrong_base' }, { v: pco, tag: 'nr2_other_series' }, { v: (D(s, b) * 100) / D(s, a), tag: 'nr2_ratio' }];
        return {
          params: Object.assign({ k: 'chg', ask, s, a, b }, base),
          stem: T(r.pick(['By what percentage did the ' + sc.noun + ' of ' + who + ' change between ' + yrs[a] + ' and ' + yrs[b] + '?', 'The ' + sc.noun + ' of ' + who + ' changed from ' + yrs[a] + ' to ' + yrs[b] + ' by (percentage change):'])),
          choices: opts(r, pc, cands, pcT, 5),
          hint: T('Percent change = change ÷ STARTING value; do not confuse it with points.', 'Изменение в % = изменение ÷ ИСХОДНОЕ значение; не путайте с пунктами.'),
          sol: sl('(' + D(s, b) + ' − ' + D(s, a) + ') ÷ ' + D(s, a) + ' = ' + pcT(pc) + '.', '(' + D(s, b) + ' − ' + D(s, a) + ') ÷ ' + D(s, a) + ' = ' + pcT(pc) + '.',
            common.concat([['Change = ' + D(s, b) + ' − ' + D(s, a) + ' = ' + sgN(pp) + ' points.', 'Изменение = ' + D(s, b) + ' − ' + D(s, a) + ' = ' + sgN(pp) + ' п.п.'], ['Percentage change = ' + sgN(pp) + ' ÷ ' + D(s, a) + ' = ' + pcT(pc) + '.', 'Изменение в процентах = ' + sgN(pp) + ' ÷ ' + D(s, a) + ' = ' + pcT(pc) + '.']]),
            [['The values on the chart are already percentages, so there are two different questions: "how many points" (a subtraction) and "what percent" (a ratio to the starting rate). Here the rate moved by ' + sgN(pp) + ' points, which is ' + pcT(pc) + ' of its starting level.', 'Значения на диаграмме уже в процентах, поэтому возможны два разных вопроса: «на сколько пунктов» (вычитание) и «на сколько процентов» (отношение к исходной ставке). Здесь ставка изменилась на ' + sgN(pp) + ' п.п., то есть на ' + pcT(pc) + ' от исходного уровня.']]),
        };
      }
      if (q === 1) {
        const ask = r.pick(['pp', 'pct']), gp = data.map((d) => d[3] - d[0]), gc = data.map((d) => ((d[3] - d[0]) * 100) / d[0]);
        const g = ask === 'pp' ? gp : gc, o = ask === 'pp' ? gc : gp, rk = rank(g), fin = data.map((d) => d[3]);
        const cands = [{ v: N[argmax(o)], tag: ask === 'pp' ? 'nr2_best_pct' : 'nr2_best_pp' }, { v: N[argmax(fin)], tag: 'nr2_final_level' }, { v: N[rk[3]], tag: 'nr2_smallest' }, { v: N[rk[1]], tag: 'nr2_second' }];
        const unit = ask === 'pp' ? 'in percentage points' : 'in percent';
        const gtxt = (i) => (ask === 'pp' ? sgN(gp[i]) + ' points' : pcT(gc[i]));
        return {
          params: Object.assign({ k: 'best', ask }, base),
          stem: T(r.pick(['Which series recorded the largest increase ' + unit + ' between ' + yrs[0] + ' and ' + yrs[3] + '?', 'Between ' + yrs[0] + ' and ' + yrs[3] + ', the ' + sc.noun + ' grew most ' + unit + ' in:'])),
          choices: nameOpts(r, N[rk[0]], cands, N),
          hint: ask === 'pp' ? T('Subtract first and last value for each series: no division.', 'Для каждого ряда вычтите первое значение из последнего: без деления.') : T('Divide each increase by its own starting value.', 'Поделите каждый прирост на его собственное исходное значение.'),
          sol: sl(N[rk[0]] + ': ' + gtxt(rk[0]) + ' (largest).', N[rk[0]] + ': ' + gtxt(rk[0]) + ' (наибольший).',
            N.map((n, i) => [n + ': ' + D(i, 0) + '% → ' + D(i, 3) + '%, ' + gtxt(i) + '.', n + ': ' + D(i, 0) + '% → ' + D(i, 3) + '%, ' + gtxt(i) + '.']),
            [['The winner depends on the unit: a series that starts high can gain the most points but a series that starts low can gain the most in percent (and the reverse). Always compute the unit that the question names.', 'Победитель зависит от единицы: ряд с высокого старта может выиграть больше пунктов, а ряд с низкого старта — больше процентов (и наоборот). Считайте ту единицу, которую назвали в вопросе.']]),
        };
      }
      const gap = (j) => D(u, j) - D(v, j), dU = D(u, b2) - D(u, a2), dV = D(v, b2) - D(v, a2), ans = gap(b2) - gap(a2);
      const cands = [{ v: gap(b2), tag: 'nr2_gap_level' }, { v: gap(a2), tag: 'nr2_gap_start' }, { v: dU, tag: 'nr2_one_series' }, { v: dU + dV, tag: 'nr2_sum_series' }];
      return {
        params: Object.assign({ k: 'gap', u, v, a2, b2 }, base),
        stem: T(r.pick(['By how many percentage points did the gap between "' + N[u] + '" and "' + N[v] + '" change from ' + yrs[a2] + ' to ' + yrs[b2] + '? (Gap = ' + N[u] + ' minus ' + N[v] + '.)', 'Gap = ' + N[u] + ' minus ' + N[v] + '. Between ' + yrs[a2] + ' and ' + yrs[b2] + ' the gap changed by:'])),
        choices: opts(r, ans, cands, ppT, 1),
        hint: T('Compute the gap in each year first.', 'Сначала посчитайте разрыв в каждом году.'),
        sol: sl('Gap ' + yrs[b2] + ': ' + gap(b2) + '; gap ' + yrs[a2] + ': ' + gap(a2) + '; change = ' + ppT(ans) + '.', 'Разрыв ' + yrs[b2] + ': ' + gap(b2) + '; разрыв ' + yrs[a2] + ': ' + gap(a2) + '; изменение = ' + ppT(ans).replace('percentage points', 'п.п.') + '.',
          [['Gap in ' + yrs[a2] + ' = ' + D(u, a2) + ' − ' + D(v, a2) + ' = ' + gap(a2) + '.', 'Разрыв в ' + yrs[a2] + ' = ' + D(u, a2) + ' − ' + D(v, a2) + ' = ' + gap(a2) + '.'], ['Gap in ' + yrs[b2] + ' = ' + D(u, b2) + ' − ' + D(v, b2) + ' = ' + gap(b2) + '.', 'Разрыв в ' + yrs[b2] + ' = ' + D(u, b2) + ' − ' + D(v, b2) + ' = ' + gap(b2) + '.'], ['Change of the gap = ' + gap(b2) + ' − ' + gap(a2) + ' = ' + sgN(ans) + '.', 'Изменение разрыва = ' + gap(b2) + ' − ' + gap(a2) + ' = ' + sgN(ans) + '.']],
          [['The change of the gap equals the change of the first series minus the change of the second (' + sgN(dU) + ' − (' + sgN(dV) + ') = ' + sgN(ans) + '). The other two series are irrelevant.', 'Изменение разрыва равно изменению первого ряда минус изменение второго (' + sgN(dU) + ' − (' + sgN(dV) + ') = ' + sgN(ans) + '). Два других ряда не нужны.']]),
      };
    },
    check(p) {
      const D = p.data, N = p.names;
      if (p.k === 'chg') {
        const f = (i) => ({ pp: D[i][p.b] - D[i][p.a], pc: ((D[i][p.b] - D[i][p.a]) / D[i][p.a]) * 100 }), me = f(p.s), ot = f((p.s + 1) % 4);
        return p.ask === 'pp'
          ? { answer: me.pp, mistakes: { nr2_pct_for_pp: me.pc, nr2_other_series: ot.pp, nr2_sign: -me.pp, nr2_level: D[p.s][p.b] } }
          : { answer: me.pc, mistakes: { nr2_pp_for_pct: me.pp, nr2_wrong_base: (me.pp / D[p.s][p.b]) * 100, nr2_other_series: ot.pc, nr2_ratio: (D[p.s][p.b] / D[p.s][p.a]) * 100 } };
      }
      if (p.k === 'best') {
        const gp = D.map((d) => d[3] - d[0]), gc = D.map((d) => (d[3] / d[0] - 1) * 100), g = p.ask === 'pp' ? gp : gc, o = p.ask === 'pp' ? gc : gp;
        const ord = g.map((x, i) => [x, i]).sort((x, y) => y[0] - x[0]).map((x) => x[1]);
        const m = { nr2_final_level: N[D.map((d) => d[3]).indexOf(Math.max(...D.map((d) => d[3])))], nr2_smallest: N[ord[3]], nr2_second: N[ord[1]], nr2_np: 'NP' };
        m[p.ask === 'pp' ? 'nr2_best_pct' : 'nr2_best_pp'] = N[o.indexOf(Math.max(...o))];
        return { answer: N[ord[0]], mistakes: m };
      }
      const U = D[p.u], V = D[p.v], dU = U[p.b2] - U[p.a2], dV = V[p.b2] - V[p.a2];
      return { answer: dU - dV, mistakes: { nr2_gap_level: U[p.b2] - V[p.b2], nr2_gap_start: U[p.a2] - V[p.a2], nr2_one_series: dU, nr2_sum_series: dU + dV } };
    },
  });

  // ======================================================================================================
  // 2. Two pie charts with different totals: compare amounts, not shares
  // ======================================================================================================
  const B_SC = [
    { title: 'Sales of a food company by product line', thing: 'sales', unit: '€ million', cats: ['Pasta', 'Sauces', 'Snacks', 'Beverages'] },
    { title: 'Visitors of a museum by ticket type', thing: 'visitors', unit: 'thousand visitors', cats: ['Adults', 'Students', 'Children', 'Groups'] },
    { title: 'Energy produced by a utility by source', thing: 'energy output', unit: 'GWh', cats: ['Solar', 'Wind', 'Hydro', 'Gas'] },
    { title: 'Orders of an online shop by device', thing: 'orders', unit: 'thousand orders', cats: ['Phone', 'Laptop', 'Tablet', 'Other'] },
  ];
  function shares4(r) {
    for (let t = 0; t < 500; t++) { const a = r.int(2, 8) * 5, b = r.int(2, 8) * 5, c = r.int(2, 8) * 5, d = 100 - a - b - c; if (d >= 10 && d <= 40) return [a, b, c, d]; }
    return [30, 25, 25, 20];
  }

  BP.register({
    id: 'nr.pie_two_totals',
    topic: 'data',
    type: T('Two pie charts with different totals: absolute amounts, not shares', 'Две круговые диаграммы с разными итогами: абсолютные суммы, а не доли'),
    questions: 3,
    context(r, diff) {
      const sc = r.pick(B_SC), y0 = r.int(2018, 2022), yrs = [y0, y0 + 1];
      for (let t = 0; t < 20000; t++) {
        const s1 = shares4(r), s2 = shares4(r), T1 = r.pick([100, 120, 160, 200, 240, 300, 400]), T2 = T1 + r.pick([20, 40, 60, 80]) * (T1 >= 200 ? 2 : 1);
        const a1 = s1.map((x) => (x * T1) / 100), a2 = s2.map((x) => (x * T2) / 100), d = a2.map((x, i) => x - a1[i]), pp = s2.map((x, i) => x - s1[i]);
        const pc = d.map((x, i) => x / a1[i]), trap = d.map((x, i) => x > 0 && pp[i] < 0 ? i : -1).filter((i) => i >= 0);
        if (!trap.length || !uniqMax(d) || !uniqMax(pp) || !uniqMax(pc) || !uniqMax(s2) || new Set([argmax(d), argmax(pp), argmax(pc), argmax(s2)]).size < 3) continue;
        const pie = (s) => BP.chart.pie(s.map((v, i) => ({ name: sc.cats[i], value: v })));
        const html = '<div><b>' + yrs[0] + '</b> (total ' + T1 + ' ' + sc.unit + ')<br>' + pie(s1) + '</div><div><b>' + yrs[1] + '</b> (total ' + T2 + ' ' + sc.unit + ')<br>' + pie(s2) + '</div>';
        return { fig: BP.chart.figure('Figure 3. ' + sc.title + ', % of the yearly total', html), sc, yrs, s1, s2, T1, T2, trap, d, pp };
      }
      throw new Error('no pies');
    },
    make(r, diff, ctx, q) {
      const { sc, yrs, s1, s2, T1, T2, trap } = ctx, C = sc.cats, u = sc.unit;
      const a1 = s1.map((x) => (x * T1) / 100), a2 = s2.map((x) => (x * T2) / 100), d = a2.map((x, i) => x - a1[i]), pp = s2.map((x, i) => x - s1[i]);
      const base = { cats: C, s1, s2, T1, T2 };
      if (q === 0) {
        const i = r.pick(trap), ans = d[i];
        const cands = [{ v: pp[i], tag: 'nr2_pp_as_amount' }, { v: a2[i], tag: 'nr2_one_year' }, { v: (pp[i] * T1) / 100, tag: 'nr2_wrong_total' }, { v: (pp[i] * T2) / 100, tag: 'nr2_other_total' }, { v: a1[i], tag: 'nr2_first_year' }];
        return {
          params: Object.assign({ k: 'chg', i }, base),
          stem: T(r.pick(['By how much (' + u + ') did the ' + sc.thing + ' of "' + C[i] + '" change between ' + yrs[0] + ' and ' + yrs[1] + '?', 'Between ' + yrs[0] + ' and ' + yrs[1] + ', the amount of ' + sc.thing + ' for "' + C[i] + '" changed by (' + u + '):'])),
          choices: opts(r, ans, cands, sgN, 2),
          hint: T('The totals differ: turn each share into an amount first.', 'Итоги разные: сначала переведите каждую долю в сумму.'),
          sol: sl(a2[i] + ' − ' + a1[i] + ' = ' + sgN(ans) + ' ' + u + '.', a2[i] + ' − ' + a1[i] + ' = ' + sgN(ans) + ' ' + u + '.',
            [[yrs[0] + ': ' + s1[i] + '% of ' + T1 + ' = ' + a1[i] + '.', yrs[0] + ': ' + s1[i] + '% от ' + T1 + ' = ' + a1[i] + '.'], [yrs[1] + ': ' + s2[i] + '% of ' + T2 + ' = ' + a2[i] + '.', yrs[1] + ': ' + s2[i] + '% от ' + T2 + ' = ' + a2[i] + '.'], ['Change = ' + a2[i] + ' − ' + a1[i] + ' = ' + sgN(ans) + '.', 'Изменение = ' + a2[i] + ' − ' + a1[i] + ' = ' + sgN(ans) + '.']],
            [['The share moved by ' + sgN(pp[i]) + ' points, yet the amount ' + (ans > 0 ? 'rose' : 'fell') + ' because the total changed from ' + T1 + ' to ' + T2 + '. A pie shows shares, not amounts: never compare two pies by their slices alone when the totals differ.', 'Доля изменилась на ' + sgN(pp[i]) + ' п.п., но сумма ' + (ans > 0 ? 'выросла' : 'упала') + ', потому что итог изменился с ' + T1 + ' до ' + T2 + '. Круговая диаграмма показывает доли, а не суммы: при разных итогах нельзя сравнивать два круга только по секторам.']]),
        };
      }
      if (q === 1) {
        const pc = d.map((x, i) => x / a1[i]), rk = rank(d), cands = [{ v: C[argmax(pp)], tag: 'nr2_pp_winner' }, { v: C[argmax(s2)], tag: 'nr2_biggest_share' }, { v: C[argmax(pc)], tag: 'nr2_pct_winner' }, { v: C[rk[3]], tag: 'nr2_smallest' }, { v: C[rk[1]], tag: 'nr2_second' }];
        return {
          params: Object.assign({ k: 'best' }, base),
          stem: T(r.pick(['Which category recorded the largest absolute increase in ' + sc.thing + ' (' + u + ') from ' + yrs[0] + ' to ' + yrs[1] + '?', 'In absolute terms, ' + sc.thing + ' grew most between ' + yrs[0] + ' and ' + yrs[1] + ' for:'])),
          choices: nameOpts(r, C[rk[0]], cands, C),
          hint: T('Compute the amounts of both years for each slice.', 'Посчитайте суммы обоих лет для каждого сектора.'),
          sol: sl(C[rk[0]] + ': ' + sgN(d[rk[0]]) + ' ' + u + ' (largest).', C[rk[0]] + ': ' + sgN(d[rk[0]]) + ' ' + u + ' (наибольший).',
            C.map((n, i) => [n + ': ' + a1[i] + ' → ' + a2[i] + ' (' + sgN(d[i]) + ').', n + ': ' + a1[i] + ' → ' + a2[i] + ' (' + sgN(d[i]) + ').']),
            [['Biggest gain in points is "' + C[argmax(pp)] + '" and the biggest share in ' + yrs[1] + ' is "' + C[argmax(s2)] + '", but neither is the question. Absolute growth needs the amounts.', 'Больше всего пунктов набрала «' + C[argmax(pp)] + '», а самая большая доля в ' + yrs[1] + ' у «' + C[argmax(s2)] + '», но ни то ни другое не отвечает на вопрос. Для абсолютного роста нужны суммы.']]),
        };
      }
      const i = r.int(0, 3), j = (i + r.int(1, 3)) % 4, ans = d[i] + d[j];
      const cands = [{ v: pp[i] + pp[j], tag: 'nr2_pp_as_amount' }, { v: a2[i] + a2[j], tag: 'nr2_one_year' }, { v: d[i], tag: 'nr2_first_only' }, { v: d[i] - d[j], tag: 'nr2_diff_changes' }, { v: ((pp[i] + pp[j]) * T1) / 100, tag: 'nr2_wrong_total' }, { v: a1[i] + a1[j], tag: 'nr2_first_year' }];
      return {
        params: Object.assign({ k: 'two', i, j }, base),
        stem: T(r.pick(['Together, "' + C[i] + '" and "' + C[j] + '" changed by how much (' + u + ') between ' + yrs[0] + ' and ' + yrs[1] + '?', 'What was the combined change in ' + sc.thing + ' (' + u + ') of "' + C[i] + '" and "' + C[j] + '" from ' + yrs[0] + ' to ' + yrs[1] + '?'])),
        choices: opts(r, ans, cands, sgN, 2),
        hint: T('Amounts of each year first, then add the two changes.', 'Сначала суммы каждого года, затем сложите два изменения.'),
        sol: sl('(' + a2[i] + ' + ' + a2[j] + ') − (' + a1[i] + ' + ' + a1[j] + ') = ' + sgN(ans) + '.', '(' + a2[i] + ' + ' + a2[j] + ') − (' + a1[i] + ' + ' + a1[j] + ') = ' + sgN(ans) + '.',
          [[yrs[0] + ': ' + (s1[i] + s1[j]) + '% of ' + T1 + ' = ' + (a1[i] + a1[j]) + '.', yrs[0] + ': ' + (s1[i] + s1[j]) + '% от ' + T1 + ' = ' + (a1[i] + a1[j]) + '.'], [yrs[1] + ': ' + (s2[i] + s2[j]) + '% of ' + T2 + ' = ' + (a2[i] + a2[j]) + '.', yrs[1] + ': ' + (s2[i] + s2[j]) + '% от ' + T2 + ' = ' + (a2[i] + a2[j]) + '.'], ['Combined change = ' + (a2[i] + a2[j]) + ' − ' + (a1[i] + a1[j]) + ' = ' + sgN(ans) + '.', 'Совместное изменение = ' + (a2[i] + a2[j]) + ' − ' + (a1[i] + a1[j]) + ' = ' + sgN(ans) + '.']],
          [['Add the two shares of each year first (' + (s1[i] + s1[j]) + '% and ' + (s2[i] + s2[j]) + '%), then apply the total of the same year. Mixing the totals of the two years is the typical error.', 'Сначала сложите две доли каждого года (' + (s1[i] + s1[j]) + '% и ' + (s2[i] + s2[j]) + '%), затем применяйте итог того же года. Типичная ошибка — перепутать итоги двух лет.']]),
      };
    },
    check(p) {
      const am = (s, t) => s.map((x) => (x * t) / 100), A1 = am(p.s1, p.T1), A2 = am(p.s2, p.T2), ch = A2.map((x, k) => x - A1[k]), pts = p.s2.map((x, k) => x - p.s1[k]);
      if (p.k === 'chg') return { answer: ch[p.i], mistakes: { nr2_pp_as_amount: pts[p.i], nr2_one_year: A2[p.i], nr2_wrong_total: (pts[p.i] * p.T1) / 100, nr2_other_total: (pts[p.i] * p.T2) / 100, nr2_first_year: A1[p.i] } };
      if (p.k === 'best') {
        const ord = ch.map((x, k) => [x, k]).sort((x, y) => y[0] - x[0]).map((x) => x[1]), pcs = ch.map((x, k) => x / A1[k]), mx = (a) => p.cats[a.indexOf(Math.max(...a))];
        return { answer: p.cats[ord[0]], mistakes: { nr2_pp_winner: mx(pts), nr2_biggest_share: mx(p.s2), nr2_pct_winner: mx(pcs), nr2_smallest: p.cats[ord[3]], nr2_second: p.cats[ord[1]], nr2_np: 'NP' } };
      }
      return { answer: ch[p.i] + ch[p.j], mistakes: { nr2_pp_as_amount: pts[p.i] + pts[p.j], nr2_one_year: A2[p.i] + A2[p.j], nr2_first_only: ch[p.i], nr2_diff_changes: ch[p.i] - ch[p.j], nr2_wrong_total: ((pts[p.i] + pts[p.j]) * p.T1) / 100, nr2_first_year: A1[p.i] + A1[p.j] } };
    },
  });

  // ======================================================================================================
  // 3. Index numbers, base year = 100
  // ======================================================================================================
  const C_SC = [
    { title: 'Export volume index', rows: ['Wine', 'Cheese', 'Olive oil', 'Pasta'], thing: 'export volume', unit: '€ million', verb: 'exported' },
    { title: 'Sales index of a clothing brand by line', rows: ['Shirts', 'Jackets', 'Shoes', 'Bags'], thing: 'sales', unit: '€ million', verb: 'sold' },
    { title: 'Number of visitors index by museum', rows: ['Museum A', 'Museum B', 'Museum C', 'Museum D'], thing: 'number of visitors', unit: 'thousand visitors', verb: 'received' },
  ];

  BP.register({
    id: 'nr.index_base_year',
    topic: 'data',
    type: T('Index numbers (base year = 100): real change between two other years', 'Индексы (базовый год = 100): реальное изменение между двумя другими годами'),
    questions: 3,
    context(r, diff) {
      const sc = r.pick(C_SC), y0 = r.int(2012, 2017), yrs = [0, 1, 2, 3, 4].map((j) => y0 + j), bi = r.pick([1, 2]), t = r.int(0, 3);
      const cols = [0, 1, 2, 3, 4].filter((j) => j !== bi);
      for (let k = 0; k < 20000; k++) {
        const rows = sc.rows.map(() => [0, 1, 2, 3, 4].map((j) => (j === bi ? 100 : r.int(12, 32) * 5)));
        const a = r.pick(cols), b = r.pick(cols);
        if (b <= a) continue;
        const pc = ((rows[t][b] - rows[t][a]) * 100) / rows[t][a];
        if (!pc || !clean5(pc) || Math.abs(pc) > 80 || rows[t][b] === rows[t][a] + 0 || Math.abs(pc) === Math.abs(rows[t][b] - rows[t][a])) continue;
        const html = BP.chart.table(['Product'].concat(yrs.map(String)), rows.map((rw, i) => [sc.rows[i]].concat(rw.map(String))));
        return { fig: BP.chart.figure('Table 3. ' + sc.title + ' (' + yrs[bi] + ' = 100)', html), sc, yrs, bi, rows, t, a, b };
      }
      throw new Error('no index');
    },
    make(r, diff, ctx, q) {
      const { sc, yrs, bi, rows, t, a, b } = ctx, N = sc.rows, o = (t + 1) % 4, Ia = rows[t][a], Ib = rows[t][b], pc = ((Ib - Ia) * 100) / Ia;
      const base = { rows, t, a, b, yrs, bi };
      const bas = 'The index of ' + yrs[bi] + ' is 100 by definition, so every other number is a percentage of the ' + yrs[bi] + ' level.';
      const basR = 'Индекс ' + yrs[bi] + ' по определению равен 100, поэтому любое другое число — процент от уровня ' + yrs[bi] + '.';
      if (q === 0) {
        const Io = rows[o][b], Ioa = rows[o][a], cands = [{ v: Ib - Ia, tag: 'nr2_points_as_pct' }, { v: (Ib * 100) / Ia, tag: 'nr2_ratio' }, { v: ((Ib - Ia) * 100) / Ib, tag: 'nr2_wrong_base' }, { v: ((Io - Ioa) * 100) / Ioa, tag: 'nr2_index_other_row' }];
        return {
          params: Object.assign({ k: 'chg' }, base),
          stem: T(r.pick(['By what percentage did the ' + sc.thing + ' of "' + N[t] + '" change between ' + yrs[a] + ' and ' + yrs[b] + '?', 'According to the table, the ' + sc.thing + ' of "' + N[t] + '" in ' + yrs[b] + ' compared with ' + yrs[a] + ' was higher or lower by (percentage change):'])),
          choices: opts(r, pc, cands, pcT, 5),
          hint: T('Neither year is the base year: divide by the index of the EARLIER year, not by 100.', 'Ни один год не базовый: делите на индекс БОЛЕЕ РАННЕГО года, а не на 100.'),
          sol: sl('(' + Ib + ' − ' + Ia + ') ÷ ' + Ia + ' = ' + pcT(pc) + '.', '(' + Ib + ' − ' + Ia + ') ÷ ' + Ia + ' = ' + pcT(pc) + '.',
            [[N[t] + ': index ' + Ia + ' in ' + yrs[a] + ' and ' + Ib + ' in ' + yrs[b] + '.', N[t] + ': индекс ' + Ia + ' в ' + yrs[a] + ' и ' + Ib + ' в ' + yrs[b] + '.'], ['Change in index points = ' + Ib + ' − ' + Ia + ' = ' + sgN(Ib - Ia) + '.', 'Изменение в пунктах индекса = ' + Ib + ' − ' + Ia + ' = ' + sgN(Ib - Ia) + '.'], ['Percentage change = ' + sgN(Ib - Ia) + ' ÷ ' + Ia + ' = ' + pcT(pc) + '.', 'Изменение в процентах = ' + sgN(Ib - Ia) + ' ÷ ' + Ia + ' = ' + pcT(pc) + '.']],
            [[bas + ' A difference of ' + Math.abs(Ib - Ia) + ' index points is therefore ' + Math.abs(Ib - Ia) + '% of the ' + yrs[bi] + ' level, but the question compares ' + yrs[b] + ' with ' + yrs[a] + ', so the base must be the level of ' + yrs[a] + ' (index ' + Ia + ').', basR + ' Разность в ' + Math.abs(Ib - Ia) + ' пунктов — это ' + Math.abs(Ib - Ia) + '% от уровня ' + yrs[bi] + ', но вопрос сравнивает ' + yrs[b] + ' с ' + yrs[a] + ', значит, база — уровень ' + yrs[a] + ' (индекс ' + Ia + ').']]),
        };
      }
      if (q === 1) {
        const ans = (Ib * 100) / Ia, cands = [{ v: 100 + Ib - Ia, tag: 'nr2_shift' }, { v: Ib, tag: 'nr2_raw_index' }, { v: (Ib * Ia) / 100, tag: 'nr2_multiplied' }, { v: pc, tag: 'nr2_change_not_index' }];
        return {
          params: Object.assign({ k: 'rebase' }, base),
          stem: T(r.pick(['If ' + yrs[a] + ' were taken as the new base year (= 100), what would the index of "' + N[t] + '" be in ' + yrs[b] + '?', 'The table is rebased so that ' + yrs[a] + ' = 100. The new index of "' + N[t] + '" in ' + yrs[b] + ' is:'])),
          choices: opts(r, ans, cands, (x) => fmt.num(x, 1), 5),
          hint: T('The new index is the old one divided by the old index of the new base year, times 100.', 'Новый индекс = старый индекс ÷ старый индекс нового базового года × 100.'),
          sol: sl(Ib + ' ÷ ' + Ia + ' × 100 = ' + fmt.num(ans, 1) + '.', Ib + ' ÷ ' + Ia + ' × 100 = ' + fmt.num(ans, 1) + '.',
            [['Old indices: ' + yrs[a] + ' → ' + Ia + ', ' + yrs[b] + ' → ' + Ib + '.', 'Старые индексы: ' + yrs[a] + ' → ' + Ia + ', ' + yrs[b] + ' → ' + Ib + '.'], ['Rebase so that ' + Ia + ' becomes 100: multiply by 100 ÷ ' + Ia + '.', 'Пересчёт так, чтобы ' + Ia + ' стало 100: умножаем на 100 ÷ ' + Ia + '.'], ['New index = ' + Ib + ' × 100 ÷ ' + Ia + ' = ' + fmt.num(ans, 1) + '.', 'Новый индекс = ' + Ib + ' × 100 ÷ ' + Ia + ' = ' + fmt.num(ans, 1) + '.']],
            [['Changing the base year is a ratio, not a shift: all numbers are multiplied by the same factor. Subtracting a constant (the "shift" mistake) breaks the proportions.', 'Смена базового года — это умножение, а не сдвиг: все числа умножаются на один и тот же множитель. Вычитание константы («сдвиг») ломает пропорции.']]),
        };
      }
      const asB = r.chance(0.5), X = asB ? r.int(1, 8) * 100 : r.int(2, 20) * 20, u = sc.unit;
      if (asB) {
        const ans = (X * Ib) / 100, cands = [{ v: (X * (Ib - 100)) / 100, tag: 'nr2_only_increase' }, { v: (X * Ib) / Ia, tag: 'nr2_base_a' }, { v: X + Ib - 100, tag: 'nr2_points_added' }, { v: (X * Ia) / 100, tag: 'nr2_wrong_year_idx' }];
        return {
          params: Object.assign({ k: 'amt', asB, X }, base),
          stem: T(r.pick(['In ' + yrs[bi] + ' the ' + sc.thing + ' of "' + N[t] + '" was ' + fmt.int(X) + ' (' + u + '). What was it in ' + yrs[b] + ' (' + u + ')?', 'The ' + sc.thing + ' of "' + N[t] + '" in ' + yrs[bi] + ' was ' + fmt.int(X) + ' ' + u + '. In ' + yrs[b] + ' it was (' + u + '):'])),
          choices: opts(r, ans, cands, (x) => fmt.num(x, 1), 5),
          hint: T('The given year is the base year, so index ' + Ib + ' means ' + Ib + '% of it.', 'Заданный год — базовый, значит, индекс ' + Ib + ' означает ' + Ib + '% от него.'),
          sol: sl(fmt.int(X) + ' × ' + Ib + '/100 = ' + fmt.num(ans, 1) + '.', fmt.int(X) + ' × ' + Ib + '/100 = ' + fmt.num(ans, 1) + '.',
            [['Base year ' + yrs[bi] + ' = 100 corresponds to ' + fmt.int(X) + '.', 'Базовый год ' + yrs[bi] + ' = 100 соответствует ' + fmt.int(X) + '.'], ['Index ' + Ib + ' in ' + yrs[b] + ' means ' + Ib + '% of the base amount.', 'Индекс ' + Ib + ' в ' + yrs[b] + ' означает ' + Ib + '% от базовой суммы.'], [fmt.int(X) + ' × ' + Ib + ' ÷ 100 = ' + fmt.num(ans, 1) + '.', fmt.int(X) + ' × ' + Ib + ' ÷ 100 = ' + fmt.num(ans, 1) + '.']],
            [['An index gives only relative levels; one real amount (here of the base year) turns it into real amounts. The amounts of other products cannot be read from this row.', 'Индекс даёт только относительные уровни; одна реальная сумма (здесь базового года) переводит его в реальные суммы. Суммы других товаров по этой строке не прочитать.']]),
        };
      }
      const ans = (X * Ib) / Ia, cands = [{ v: (X * Ib) / 100, tag: 'nr2_base_amount' }, { v: X + Ib - Ia, tag: 'nr2_points_added' }, { v: (X * (Ib - Ia)) / Ia, tag: 'nr2_only_increase' }, { v: (X * Ia) / Ib, tag: 'nr2_inverse' }];
      return {
        params: Object.assign({ k: 'amt', asB, X }, base),
        stem: T(r.pick(['In ' + yrs[a] + ' the ' + sc.thing + ' of "' + N[t] + '" was ' + fmt.int(X) + ' (' + u + '). What was it in ' + yrs[b] + ' (' + u + ')?', 'The ' + sc.thing + ' of "' + N[t] + '" was ' + fmt.int(X) + ' ' + u + ' in ' + yrs[a] + '. In ' + yrs[b] + ' it was (' + u + '):'])),
        choices: opts(r, ans, cands, (x) => fmt.num(x, 1), 5),
        hint: T('Neither year is the base: scale by the ratio of the two indices.', 'Ни один год не базовый: умножайте на отношение двух индексов.'),
        sol: sl(fmt.int(X) + ' × ' + Ib + '/' + Ia + ' = ' + fmt.num(ans, 1) + '.', fmt.int(X) + ' × ' + Ib + '/' + Ia + ' = ' + fmt.num(ans, 1) + '.',
          [[yrs[a] + ': index ' + Ia + ' ↔ ' + fmt.int(X) + '.', yrs[a] + ': индекс ' + Ia + ' ↔ ' + fmt.int(X) + '.'], [yrs[b] + ': index ' + Ib + '.', yrs[b] + ': индекс ' + Ib + '.'], ['Amount = ' + fmt.int(X) + ' × ' + Ib + ' ÷ ' + Ia + ' = ' + fmt.num(ans, 1) + '.', 'Сумма = ' + fmt.int(X) + ' × ' + Ib + ' ÷ ' + Ia + ' = ' + fmt.num(ans, 1) + '.']],
          [['The given amount belongs to ' + yrs[a] + ', whose index is ' + Ia + ', not 100. The amount scales with the ratio ' + Ib + '/' + Ia + ' = ' + fmt.num(Ib / Ia, 2) + '.', 'Заданная сумма относится к ' + yrs[a] + ', индекс которого ' + Ia + ', а не 100. Сумма меняется в отношении ' + Ib + '/' + Ia + ' = ' + fmt.num(Ib / Ia, 2) + '.']]),
      };
    },
    check(p) {
      const R = p.rows[p.t], Ia = R[p.a], Ib = R[p.b], Ro = p.rows[(p.t + 1) % 4];
      if (p.k === 'chg') return { answer: (Ib / Ia - 1) * 100, mistakes: { nr2_points_as_pct: Ib - Ia, nr2_ratio: (Ib / Ia) * 100, nr2_wrong_base: ((Ib - Ia) / Ib) * 100, nr2_index_other_row: (Ro[p.b] / Ro[p.a] - 1) * 100 } };
      if (p.k === 'rebase') return { answer: (Ib / Ia) * 100, mistakes: { nr2_shift: 100 + (Ib - Ia), nr2_raw_index: Ib, nr2_multiplied: (Ib * Ia) / 100, nr2_change_not_index: (Ib / Ia - 1) * 100 } };
      const X = p.X;
      if (p.asB) return { answer: X * (Ib / 100), mistakes: { nr2_only_increase: X * ((Ib - 100) / 100), nr2_base_a: X * (Ib / Ia), nr2_points_added: X + Ib - 100, nr2_wrong_year_idx: X * (Ia / 100) } };
      return { answer: X * (Ib / Ia), mistakes: { nr2_base_amount: X * (Ib / 100), nr2_points_added: X + Ib - Ia, nr2_only_increase: X * ((Ib - Ia) / Ia), nr2_inverse: X * (Ia / Ib) } };
    },
  });

  // ======================================================================================================
  // 4. Production vs sales vs stock, units in thousands, money in millions
  // ======================================================================================================
  const D_SC = [
    { title: 'Furniture factory: production and sales', rows: ['Chairs', 'Tables', 'Wardrobes', 'Shelves'], thing: 'units' },
    { title: 'Bicycle maker: production and sales', rows: ['City bikes', 'Road bikes', 'E-bikes', 'Kids bikes'], thing: 'bikes' },
    { title: 'Appliance maker: production and sales', rows: ['Ovens', 'Fridges', 'Washers', 'Dryers'], thing: 'appliances' },
  ];

  BP.register({
    id: 'nr.prod_sales_stock',
    topic: 'data',
    type: T('Production vs sales vs stock table (thousands of units, millions of euros)', 'Таблица производство / продажи / запасы (тысячи единиц, миллионы евро)'),
    questions: 4,
    context(r, diff) {
      const sc = r.pick(D_SC);
      for (let t = 0; t < 20000; t++) {
        const rows = sc.rows.map(() => ({ open: r.int(2, 10) * 10, prod: r.int(2, 8) * 50, sold: r.int(1, 8) * 50, price: r.int(1, 10) * 4 }));
        if (rows.some((x) => x.sold > x.open + x.prod || x.sold === x.prod)) continue;
        const sold = rows.map((x) => x.sold), price = rows.map((x) => x.price);
        if (new Set(sold).size < 3 || new Set(price).size < 3) continue;
        const html = BP.chart.table(['Product', 'Opening stock (thousand units)', 'Produced (thousand units)', 'Sold (thousand units)', 'Price (€ per unit)'], rows.map((x, i) => [sc.rows[i], x.open, x.prod, x.sold, x.price].map(String)));
        return { fig: BP.chart.figure('Table 4. ' + sc.title + ' during the year', html), sc, rows };
      }
      throw new Error('no table');
    },
    make(r, diff, ctx, q) {
      const { sc, rows } = ctx, N = sc.rows, base = { rows };
      const rev = (x) => (x.sold * x.price) / 1000, close = (x) => x.open + x.prod - x.sold;
      const eurM = (v) => '€' + fmt.num(v, 1) + ' million';
      if (q === 0) {
        const i = r.int(0, 3), x = rows[i], o = rows[(i + 1) % 4], ans = rev(x);
        const cands = [{ v: (x.prod * x.price) / 1000, tag: 'nr2_produced' }, { v: x.sold * x.price, tag: 'nr2_thousands_up' }, { v: rev(o), tag: 'nr2_other_row' }, { v: x.sold / 1000, tag: 'nr2_units_only' }];
        return {
          params: Object.assign({ k: 'rev', i }, base),
          stem: T(r.pick(['What was the revenue from "' + N[i] + '" during the year?', 'The revenue of the product "' + N[i] + '" for the year was:'])),
          choices: opts(r, ans, cands, eurM, 0.1),
          hint: T('Revenue comes from units SOLD (not produced). Units are in thousands.', 'Выручка считается по ПРОДАННЫМ (не произведённым) единицам. Единицы — в тысячах.'),
          sol: sl(x.sold + ' thousand × €' + x.price + ' = €' + fmt.int(x.sold * x.price) + ' thousand = ' + eurM(ans) + '.', x.sold + ' тыс. × €' + x.price + ' = €' + fmt.int(x.sold * x.price) + ' тыс. = ' + eurM(ans).replace('million', 'млн') + '.',
            [['Units sold: ' + x.sold + ' thousand; price: €' + x.price + '.', 'Продано: ' + x.sold + ' тыс.; цена: €' + x.price + '.'], ['Thousand units × € = € thousand: ' + x.sold + ' × ' + x.price + ' = ' + fmt.int(x.sold * x.price) + ' (€ thousand).', 'Тысячи единиц × € = € тысячи: ' + x.sold + ' × ' + x.price + ' = ' + fmt.int(x.sold * x.price) + ' (€ тыс.).'], ['€' + fmt.int(x.sold * x.price) + ' thousand = ' + eurM(ans) + '.', '€' + fmt.int(x.sold * x.price) + ' тыс. = ' + eurM(ans).replace('million', 'млн') + '.']],
            [['The table has extra columns (opening stock, production) that do not matter here. Only what is sold earns revenue; what is produced and unsold sits in stock.', 'В таблице есть лишние столбцы (начальный запас, производство). Выручку приносит только проданное; произведённое, но непроданное лежит на складе.'], ['Unit check: thousands × units of € gives thousands of €; divide by 1,000 to express in millions.', 'Проверка единиц: тысячи × € дают тысячи €; чтобы получить миллионы, делим на 1000.']]),
        };
      }
      if (q === 1) {
        const i = r.int(0, 3), x = rows[i], ans = close(x), cands = [{ v: x.prod - x.sold, tag: 'nr2_no_opening' }, { v: x.open + x.prod + x.sold, tag: 'nr2_added_sold' }, { v: x.open + x.prod, tag: 'nr2_ignored_sales' }, { v: close(rows[(i + 1) % 4]), tag: 'nr2_other_row' }];
        return {
          params: Object.assign({ k: 'stock', i }, base),
          stem: T(r.pick(['How many thousand units of "' + N[i] + '" were in stock at the end of the year?', 'At the end of the year, the stock of "' + N[i] + '" (thousand units) was:'])),
          choices: opts(r, ans, cands, fmt.int, 10),
          hint: T('Closing stock = opening stock + produced − sold.', 'Конечный запас = начальный запас + произведено − продано.'),
          sol: sl(x.open + ' + ' + x.prod + ' − ' + x.sold + ' = ' + ans + ' thousand.', x.open + ' + ' + x.prod + ' − ' + x.sold + ' = ' + ans + ' тыс.',
            [['Available during the year: ' + x.open + ' + ' + x.prod + ' = ' + (x.open + x.prod) + '.', 'Было в наличии за год: ' + x.open + ' + ' + x.prod + ' = ' + (x.open + x.prod) + '.'], ['Minus sold: ' + (x.open + x.prod) + ' − ' + x.sold + ' = ' + ans + '.', 'Минус проданное: ' + (x.open + x.prod) + ' − ' + x.sold + ' = ' + ans + '.']],
            [['Stock is a flow balance: what is in the warehouse at the start, plus what comes in (production), minus what goes out (sales). Production and sales are flows of the year; stock is a level at one moment.', 'Запас — это баланс потоков: что лежало на складе в начале, плюс приход (производство), минус расход (продажи). Производство и продажи — потоки за год, запас — уровень на момент времени.']]),
        };
      }
      if (q === 2) {
        const cl = [0, 1, 2, 3].filter((i) => { const x = rows[i]; return clean5((x.sold * 100) / x.prod) && clean5((x.sold * 100) / (x.open + x.prod)); });
        const i = cl.length ? r.pick(cl) : 0, x = rows[i], ask = r.pick(['prod', 'supply']), den = ask === 'prod' ? x.prod : x.open + x.prod, ans = (x.sold * 100) / den;
        const cands = ask === 'prod'
          ? [{ v: (x.sold * 100) / (x.open + x.prod), tag: 'nr2_wrong_denom' }, { v: (x.prod * 100) / x.sold, tag: 'nr2_inverted' }, { v: 100 - ans, tag: 'nr2_complement' }, { v: (x.sold * 100) / x.open, tag: 'nr2_opening_base' }]
          : [{ v: (x.sold * 100) / x.prod, tag: 'nr2_wrong_denom' }, { v: ((x.open + x.prod) * 100) / x.sold, tag: 'nr2_inverted' }, { v: 100 - ans, tag: 'nr2_complement' }, { v: (x.sold * 100) / x.open, tag: 'nr2_opening_base' }];
        const txt = ask === 'prod' ? 'the units produced during the year' : 'the total supply (opening stock plus production)';
        return {
          params: Object.assign({ k: 'share', i, ask }, base),
          stem: T(r.pick(['The units sold of "' + N[i] + '" were what percentage of ' + txt + '?', 'What percentage of ' + txt + ' was sold, for "' + N[i] + '"?'])),
          choices: opts(r, ans, cands, (v) => fmt.num(v, 1) + '%', 5),
          hint: T('Put the right quantity in the denominator.', 'Поставьте в знаменатель нужную величину.'),
          sol: sl(x.sold + ' ÷ ' + den + ' = ' + fmt.num(ans, 1) + '%.', x.sold + ' ÷ ' + den + ' = ' + fmt.num(ans, 1) + '%.',
            [['Denominator = ' + (ask === 'prod' ? 'produced = ' + x.prod : 'opening stock + produced = ' + x.open + ' + ' + x.prod + ' = ' + den) + '.', 'Знаменатель = ' + (ask === 'prod' ? 'произведено = ' + x.prod : 'начальный запас + произведено = ' + x.open + ' + ' + x.prod + ' = ' + den) + '.'], ['Percentage = ' + x.sold + ' ÷ ' + den + ' × 100 = ' + fmt.num(ans, 1) + '%.', 'Процент = ' + x.sold + ' ÷ ' + den + ' × 100 = ' + fmt.num(ans, 1) + '%.']],
            [['"Sold" and "produced" are different columns: a company can sell more than it produces by running down the opening stock, so the ratio need not be below 100%. Read which base the question names ("of production" or "of total supply").', '«Продано» и «произведено» — разные столбцы: компания может продать больше, чем произвела, за счёт начального запаса, поэтому отношение может быть выше 100%. Смотрите, какая база названа в вопросе («от производства» или «от всего предложения»).']]),
        };
      }
      const tot = rows.reduce((s, x) => s + rev(x), 0), ts = rows.reduce((s, x) => s + x.sold, 0), mp = rows.reduce((s, x) => s + x.price, 0) / 4;
      const cands = [{ v: rows.reduce((s, x) => s + (x.prod * x.price) / 1000, 0), tag: 'nr2_produced' }, { v: tot * 1000, tag: 'nr2_thousands_up' }, { v: (ts * mp) / 1000, tag: 'nr2_unweighted_price' }, { v: tot - rev(rows[argMaxRev(rows)]), tag: 'nr2_missing_row' }];
      return {
        params: Object.assign({ k: 'total' }, base),
        stem: T(r.pick(['What was the total revenue from the four products during the year?', 'Adding the four products together, the revenue for the year was:'])),
        choices: opts(r, tot, cands, eurM, 0.5),
        hint: T('Compute sold × price for each row and add (in € thousand, then convert).', 'Посчитайте «продано × цена» для каждой строки и сложите (в € тыс., потом переведите).'),
        sol: sl(rows.map((x) => x.sold * x.price).join(' + ') + ' = ' + fmt.int(tot * 1000) + ' (€ thousand) = ' + eurM(tot) + '.', rows.map((x) => x.sold * x.price).join(' + ') + ' = ' + fmt.int(tot * 1000) + ' (€ тыс.) = ' + eurM(tot).replace('million', 'млн') + '.',
          rows.map((x, i) => [N[i] + ': ' + x.sold + ' × ' + x.price + ' = ' + fmt.int(x.sold * x.price) + ' (€ thousand).', N[i] + ': ' + x.sold + ' × ' + x.price + ' = ' + fmt.int(x.sold * x.price) + ' (€ тыс.).']).concat([['Total = ' + fmt.int(tot * 1000) + ' € thousand = ' + eurM(tot) + '.', 'Итого = ' + fmt.int(tot * 1000) + ' € тыс. = ' + eurM(tot).replace('million', 'млн') + '.']]),
          [['Prices differ between products, so total sold × average price is not the total revenue unless each row is weighted by its own sales (the average price weighted by units is ' + fmt.num(tot * 1000 / ts, 2) + ', not ' + fmt.num(mp, 2) + ').', 'Цены у товаров разные, поэтому «всего продано × средняя цена» — не общая выручка, если не взвесить каждую строку по её продажам (взвешенная средняя цена ' + fmt.num(tot * 1000 / ts, 2) + ', а не ' + fmt.num(mp, 2) + ').']]),
      };
    },
    check(p) {
      const R = p.rows, M = (x) => (x.sold * x.price) / 1000;
      if (p.k === 'rev') { const x = R[p.i]; return { answer: M(x), mistakes: { nr2_produced: (x.prod * x.price) / 1000, nr2_thousands_up: x.sold * x.price, nr2_other_row: M(R[(p.i + 1) % 4]), nr2_units_only: x.sold / 1000 } }; }
      if (p.k === 'stock') { const x = R[p.i], o = R[(p.i + 1) % 4]; return { answer: x.open + x.prod - x.sold, mistakes: { nr2_no_opening: x.prod - x.sold, nr2_added_sold: x.open + x.prod + x.sold, nr2_ignored_sales: x.open + x.prod, nr2_other_row: o.open + o.prod - o.sold } }; }
      if (p.k === 'share') {
        const x = R[p.i], pr = x.prod, su = x.open + x.prod, a = (x.sold / (p.ask === 'prod' ? pr : su)) * 100;
        return { answer: a, mistakes: { nr2_wrong_denom: (x.sold / (p.ask === 'prod' ? su : pr)) * 100, nr2_inverted: ((p.ask === 'prod' ? pr : su) / x.sold) * 100, nr2_complement: 100 - a, nr2_opening_base: (x.sold / x.open) * 100 } };
      }
      const tot = R.map(M).reduce((s, v) => s + v, 0), top = R.map(M).indexOf(Math.max(...R.map(M)));
      return { answer: tot, mistakes: { nr2_produced: R.reduce((s, x) => s + (x.prod * x.price) / 1000, 0), nr2_thousands_up: tot * 1000, nr2_unweighted_price: (R.reduce((s, x) => s + x.sold, 0) * (R.reduce((s, x) => s + x.price, 0) / R.length)) / 1000, nr2_missing_row: tot - M(R[top]) } };
    },
  });
  function argMaxRev(rows) { const v = rows.map((x) => x.sold * x.price); return v.indexOf(Math.max(...v)); }
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
