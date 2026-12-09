/* Numerical reasoning (tables and charts) templates, prefix nr.
   Grouped templates: context(r, diff) builds the dataset + figure, make(r, diff, ctx, q) asks question q.
   Every context offers 6-7 question kinds, among them the official "It is not possible to answer on the basis of
   the data provided" trap (as the correct answer in some questions and as a distractor in others).
   params always hold the raw dataset; check() recomputes from it with different code (sorting, functional style). */
(function (BP) {
  'use strict';
  const { T, fmt, S } = BP;
  const NPT = 'It is not possible to answer on the basis of the data provided';
  const isInt = BP.m.isInt;
  const sumOf = (a) => a.reduce((x, y) => x + y, 0);
  const um = (a) => { const m = Math.max(...a); return a.filter((x) => Math.abs(x - m) < 1e-9).length === 1; };
  const amax = (a) => a.indexOf(Math.max(...a));
  const amin = (a) => a.indexOf(Math.min(...a));
  const pctTxt = (v) => fmt.num(v, 1) + '%';
  const intTxt = (v) => fmt.int(v);
  const sl = (se, sr, steps, det) => S(T(se, sr), steps.map((x) => T(x[0], x[1])), det.map((x) => T(x[0], x[1])));

  [
    ['nr_np', 'chose "not possible to answer" although the data are sufficient', 'выбрали «ответить нельзя», хотя данных достаточно'],
    ['nr_wrong_base', 'divided the change by the new value instead of the starting value', 'делили изменение на новое значение, а не на исходное'],
    ['nr_abs_as_pct', 'gave the absolute change as if it were a percentage', 'выдали абсолютное изменение за проценты'],
    ['nr_ratio_as_change', 'gave the new value as a percentage of the old one (e.g. 125%) instead of the change (25%)', 'дали новое значение в процентах от старого (125%) вместо изменения (25%)'],
    ['nr_wrong_period', 'used a different pair of periods than the one asked', 'взяли другую пару периодов, не ту, о которой спрашивали'],
    ['nr_wrong_total', 'divided by the total of a different column', 'делили на итог другого столбца'],
    ['nr_row_share', 'took the share of the row total (across periods) instead of the column total', 'считали долю от суммы по строке (по периодам), а не по столбцу'],
    ['nr_complement', 'gave the share of everyone else (100% minus the share)', 'дали долю всех остальных (100% минус доля)'],
    ['nr_vs_mean', 'compared with the average row instead of the total, so the share is multiplied by the number of rows', 'сравнивали со средней строкой вместо итога, поэтому доля умножилась на число строк'],
    ['nr_pct_not_abs', 'picked the category with the largest percentage growth instead of the largest absolute growth', 'выбрали категорию с наибольшим ростом в процентах вместо наибольшего абсолютного роста'],
    ['nr_abs_not_pct', 'picked the category with the largest absolute growth instead of the largest percentage growth', 'выбрали категорию с наибольшим абсолютным ростом вместо наибольшего роста в процентах'],
    ['nr_smallest', 'picked the item with the smallest value instead of the largest', 'выбрали элемент с наименьшим значением вместо наибольшего'],
    ['nr_third', 'picked the third-ranked item', 'выбрали элемент, занявший третье место'],
    ['nr_final_level', 'picked the category with the highest final value instead of the biggest increase', 'выбрали категорию с наибольшим конечным значением вместо наибольшего роста'],
    ['nr_second', 'picked the runner-up instead of the top category', 'выбрали вторую по величине, а не первую категорию'],
    ['nr_sum_not_avg', 'added the values and forgot to divide by their number', 'сложили значения и забыли поделить на их число'],
    ['nr_two_years', 'averaged only two of the three periods', 'усреднили только два периода из трёх'],
    ['nr_wrong_row', 'read the neighbouring row of the table', 'прочитали соседнюю строку таблицы'],
    ['nr_endpoints', 'averaged only the first and the last values', 'усреднили только первое и последнее значения'],
    ['nr_one_row', 'gave the change of a single row instead of the change of the total', 'дали изменение одной строки вместо изменения итога'],
    ['nr_added', 'added the two totals instead of subtracting them', 'сложили два итога вместо вычитания'],
    ['nr_avg_diff', 'gave the difference per row instead of the difference of the totals', 'дали разницу на одну строку вместо разницы итогов'],
    ['nr_np_value', 'read the figure of the table that looks related and gave it as the answer', 'взяли из таблицы похожее число и дали его как ответ'],
    ['nr_np_row_total', 'gave the row total although the asked quantity is not in the data', 'дали сумму по строке, хотя нужной величины в данных нет'],
    ['nr_np_col_total', 'gave the column total although the asked quantity is not in the data', 'дали сумму по столбцу, хотя нужной величины в данных нет'],
    ['nr_np_other_year', 'read the value of another period although the asked quantity is not in the data', 'прочитали значение другого периода, хотя нужной величины в данных нет'],
    // line charts
    ['nr_other_series', 'read the other line of the chart', 'прочитали другую линию графика'],
    ['nr_biggest_rise_month', 'picked the month of the largest rise instead of the month of the highest value', 'выбрали месяц наибольшего роста вместо месяца наибольшего значения'],
    ['nr_peak_level', 'picked the month of the highest value instead of the month of the largest rise', 'выбрали месяц наибольшего значения вместо месяца наибольшего роста'],
    ['nr_lowest', 'picked the lowest point instead of the highest', 'выбрали самую низкую точку вместо самой высокой'],
    ['nr_wrong_series', 'computed the change for the other series', 'посчитали изменение для другого ряда'],
    ['nr_midrange', 'took the midpoint between the highest and the lowest value', 'взяли середину между наибольшим и наименьшим значением'],
    ['nr_wrong_n', 'divided by the number of intervals instead of the number of values', 'делили на число промежутков, а не на число значений'],
    ['nr_same_abs', 'assumed the same absolute increase instead of the same percentage', 'считали тот же абсолютный прирост вместо того же процента'],
    ['nr_first_base', 'applied the percentage to the first value of the series instead of the last one', 'применили процент к первому значению ряда вместо последнего'],
    ['nr_ignore', 'ignored the change and repeated the last value', 'проигнорировали изменение и повторили последнее значение'],
    ['nr_wrong_direction', 'applied the change in the opposite direction', 'применили изменение в обратную сторону'],
    ['nr_start_month', 'named the month in which the largest rise started instead of the month in which it was recorded', 'назвали месяц, с которого начался наибольший рост, а не месяц, в котором он зафиксирован'],
    ['nr_biggest_drop', 'picked the largest fall instead of the largest rise', 'выбрали наибольшее падение вместо наибольшего роста'],
    ['nr_peak_a', 'picked the month where the first series peaks instead of where the gap is largest', 'выбрали месяц пика первого ряда вместо месяца наибольшего разрыва'],
    ['nr_peak_b', 'picked the month where the second series peaks instead of where the gap is largest', 'выбрали месяц пика второго ряда вместо месяца наибольшего разрыва'],
    ['nr_min_gap', 'picked the month with the smallest gap', 'выбрали месяц с наименьшим разрывом'],
    ['nr_np_a', 'read the first series and gave it as the answer', 'прочитали первый ряд и дали его как ответ'],
    ['nr_np_b', 'read the second series and gave it as the answer', 'прочитали второй ряд и дали его как ответ'],
    ['nr_np_sumab', 'added the two series and gave the sum as the answer', 'сложили два ряда и дали сумму как ответ'],
    ['nr_np_gap', 'gave the gap between the two series as the answer', 'дали разрыв между двумя рядами как ответ'],
    // composition
    ['nr_share_as_amount', 'used the percentage as if it were the amount', 'приняли процент за саму величину'],
    ['nr_wrong_year_share', 'took the share of the other year', 'взяли долю другого года'],
    ['nr_share_rel', 'gave the relative change of the share instead of the change of the amount', 'дали относительное изменение доли вместо изменения самой суммы'],
    ['nr_pp_as_pct', 'gave the change of the share in percentage points as a percentage change of the amount', 'выдали изменение доли в процентных пунктах за процентное изменение суммы'],
    ['nr_total_growth', 'gave the growth of the total instead of the growth of the category', 'дали рост общего итога вместо роста категории'],
    ['nr_pct_not_pp', 'gave the relative change of the share (in %) instead of the change in percentage points', 'дали относительное изменение доли (в %) вместо изменения в процентных пунктах'],
    ['nr_amount_pct', 'gave the percentage change of the amount instead of the change of the share in percentage points', 'дали процентное изменение суммы вместо изменения доли в процентных пунктах'],
    ['nr_sign', 'reversed the sign of the change', 'перепутали знак изменения'],
    ['nr_amount_diff', 'gave the change of the amount instead of the change of the share', 'дали изменение суммы вместо изменения доли'],
    ['nr_pp_gain', 'picked the category with the largest gain in percentage points', 'выбрали категорию с наибольшим приростом в процентных пунктах'],
    ['nr_pct_gain', 'picked the category with the largest percentage growth of the amount', 'выбрали категорию с наибольшим ростом суммы в процентах'],
    ['nr_biggest_y2', 'picked the largest category of the later year instead of the largest increase', 'выбрали крупнейшую категорию позднего года вместо наибольшего роста'],
    ['nr_pp_as_units', 'subtracted the percentages and gave the result as an amount', 'вычли проценты и выдали результат за сумму'],
    ['nr_summed', 'added the two categories instead of subtracting them', 'сложили две категории вместо вычитания'],
    ['nr_np_y1', 'used the amount of the first year shown', 'взяли сумму первого показанного года'],
    ['nr_np_y2', 'used the amount of the second year shown', 'взяли сумму второго показанного года'],
    ['nr_np_share', 'gave the percentage share as the answer', 'дали процентную долю как ответ'],
    ['nr_np_avg', 'averaged the amounts of the years that are shown', 'усреднили суммы тех лет, которые показаны'],
    // two sources
    ['nr_units_only', 'gave the number of units instead of multiplying by the price', 'дали число единиц, не умножив на цену'],
    ['nr_wrong_year', 'used the units of the other year', 'использовали количество другого года'],
    ['nr_price_only', 'gave the price instead of multiplying by the units', 'дали цену, не умножив на количество'],
    ['nr_sum_units_price', 'added units and price instead of multiplying them', 'сложили количество и цену вместо умножения'],
    ['nr_most_units', 'picked the product with the most units instead of the highest revenue', 'выбрали товар с наибольшим количеством вместо наибольшей выручки'],
    ['nr_highest_price', 'picked the product with the highest price instead of the highest revenue', 'выбрали товар с наибольшей ценой вместо наибольшей выручки'],
    ['nr_unweighted_price', 'used the simple average of the prices instead of weighting by units', 'взяли простое среднее цен вместо взвешивания по количеству'],
    ['nr_units_sum', 'gave the total number of units instead of the total revenue', 'дали общее количество вместо общей выручки'],
    ['nr_price_sum', 'gave the sum of the prices instead of the total revenue', 'дали сумму цен вместо общей выручки'],
    ['nr_units_change', 'gave the change in units instead of the change in revenue', 'дали изменение количества вместо изменения выручки'],
    ['nr_rev_y2', 'gave the revenue of one year instead of the difference between the years', 'дали выручку одного года вместо разницы между годами'],
    ['nr_rev_sum', 'added the revenues of the two years instead of subtracting them', 'сложили выручку двух лет вместо вычитания'],
    ['nr_unweighted', 'took the simple average of the prices (every product counts equally)', 'взяли простое среднее цен (каждый товар считается одинаково)'],
    ['nr_total_rev', 'gave the total revenue without dividing by the total units', 'дали общую выручку, не поделив на общее количество'],
    ['nr_mid_price', 'took the midpoint between the highest and the lowest price', 'взяли середину между наибольшей и наименьшей ценой'],
    ['nr_div_n', 'divided the total revenue by the number of products instead of the number of units', 'делили общую выручку на число товаров вместо числа единиц'],
    ['nr_np_rev', 'gave the revenue as if it were the profit', 'дали выручку как будто это прибыль'],
    ['nr_np_rev_y1', 'gave the revenue of the other year as if it were the profit', 'дали выручку другого года как будто это прибыль'],
    ['nr_np_total_rev', 'gave the total revenue as if it were the profit', 'дали общую выручку как будто это прибыль'],
    ['nr_np_price', 'gave the price as if it were the profit', 'дали цену как будто это прибыль'],
    ['nr_added_changes', 'added the two percentage changes (+p% and −q%) instead of multiplying the factors', 'сложили два процентных изменения (+p% и −q%) вместо перемножения множителей'],
    ['nr_price_change_only', 'applied only the price change and forgot the change in units', 'учли только изменение цены и забыли изменение количества'],
    ['nr_units_change_only', 'applied only the change in units and forgot the change in price', 'учли только изменение количества и забыли изменение цены'],
    ['nr_reversed', 'applied the two changes in the wrong directions (price down, units up)', 'применили изменения в обратных направлениях (цена вниз, количество вверх)'],
    // knowing that
    ['nr_multiply', 'multiplied by the percentage instead of dividing by it', 'умножили на процент вместо деления на него'],
    ['nr_sum_only', 'gave the sum of the regions and ignored the percentage condition', 'дали сумму по регионам и проигнорировали условие с процентом'],
    ['nr_rest', 'gave only the part produced outside the listed regions', 'дали только ту часть, что произведена вне перечисленных регионов'],
    ['nr_100_minus', 'used 100% minus the given percentage as the share', 'взяли 100% минус заданный процент в качестве доли'],
    ['nr_diff_sums', 'subtracted the sums of the regions and ignored the percentages', 'вычли суммы по регионам и проигнорировали проценты'],
    ['nr_swapped_pct', 'swapped the two percentages between the products', 'поменяли местами проценты двух продуктов'],
    ['nr_sum_nats', 'added the two national figures instead of subtracting them', 'сложили два общенациональных значения вместо вычитания'],
    ['nr_original_total', 'ignored the expected changes and gave the current total', 'проигнорировали ожидаемые изменения и дали нынешний итог'],
    ['nr_only_changed', 'left out the product whose output does not change', 'не включили продукт, выпуск которого не меняется'],
    ['nr_fall_as_rise', 'treated the falls as rises of the same size', 'приняли снижения за рост на ту же величину'],
    ['nr_wrong_region', 'computed the result for the neighbouring region', 'посчитали результат для соседнего региона'],
    ['nr_most_volume', 'picked the region with the largest output instead of the largest revenue', 'выбрали регион с наибольшим выпуском вместо наибольшей выручки'],
    ['nr_best_top_product', 'picked the region that leads in the most expensive product only', 'выбрали регион, лидирующий только по самому дорогому продукту'],
    ['nr_np_wrong_ratio', 'applied the percentage given for another product to this product', 'применили процент, заданный для другого продукта, к этому продукту'],
    ['nr_np_sumregions', 'gave the sum of the listed regions as the national figure', 'дали сумму по перечисленным регионам как общенациональное значение'],
    ['nr_np_natother', 'gave the national figure of the other product', 'дали общенациональное значение другого продукта'],
    ['nr_np_multiply', 'multiplied the sum by the percentage given for another product', 'умножили сумму на процент, заданный для другого продукта'],
    ['nr_forgot_half', 'used the full value instead of its half', 'взяли полное значение вместо его половины'],
    ['nr_wrong_cell', 'looked up the wrong product in the named region', 'нашли в названном регионе не тот продукт'],
    ['nr_no_subtract', 'gave the sum of the two known figures instead of subtracting it from the total', 'дали сумму двух известных величин вместо вычитания её из общего итога'],
    ['nr_only_one', 'subtracted only one of the two known figures from the total', 'вычли из общего итога только одну из двух известных величин'],
  ].forEach((x) => BP.mistake(x[0], x[1], x[2]));

  const NPC = { v: 'NP', text: NPT, tag: 'nr_np' };
  const clean = (c) => c.filter((x) => x && (typeof x.v === 'string' || isFinite(x.v)));

  /** numeric answer; the "not possible" option is a distractor (priority first or last) */
  function numOpts(r, ans, cands, show, step) {
    const c = { v: ans, text: show(ans) };
    const list = clean(cands).map((x) => ({ v: x.v, tag: x.tag, text: show(x.v) }));
    if (r.chance(0.5)) list.unshift(NPC); else list.push(NPC);
    return [c, ...BP.pickDistractors(r, c, list, 4, BP.nearFiller(ans, show, { step: step || 1, min: 0 }))];
  }
  /** verbal answer among category names */
  function catOpts(r, ans, cands, names) {
    const c = { v: ans, text: ans };
    const list = clean(cands).map((x) => ({ v: x.v, tag: x.tag, text: x.v }));
    if (r.chance(0.5)) list.unshift(NPC); else list.push(NPC);
    const fill = (rr) => { const n = rr.pick(names); return { v: n, text: n }; };
    return [c, ...BP.pickDistractors(r, c, list, 4, fill)];
  }
  /** "not possible" is correct, distractors are tempting numbers from the data */
  function npOpts(r, cands, show, step) {
    const c = { v: 'NP', text: NPT };
    const list = clean(cands).map((x) => ({ v: x.v, tag: x.tag, text: show(x.v) }));
    return [c, ...BP.pickDistractors(r, c, list, 4, BP.nearFiller(list[0].v, show, { step: step || 1, min: 1 }))];
  }

  const DET_NP = [
    'This is the official trap: before computing anything, check that the quantity in the question really appears in the figure. Here it does not, so no calculation, however neat, can be justified by the data.',
    'Это официальная ловушка: прежде чем считать, проверьте, что величина из вопроса действительно есть на рисунке. Здесь её нет, поэтому никакой аккуратный расчёт данными не подкреплён.',
  ];
  const DET_NP_NUM = [
    'The wrong numbers are tempting because each of them is a real figure from the data. But a real figure is not the requested quantity.',
    'Неверные числа соблазнительны, потому что каждое из них действительно есть в данных. Но реальное число — это не запрошенная величина.',
  ];

  // ======================================================================================================
  // 1. Two-way table (rows x three periods), optional grouped bar
  // ======================================================================================================
  const A_SC = [
    { title: 'Cars sold by country', unit: 'thousand cars', noun: 'cars sold', rowHead: 'Country', rowPl: 'countries', rows: ['Italy', 'France', 'Germany', 'Spain', 'Poland'], cols: ['2021', '2022', '2023'], np: (rw, c) => 'What was the average price of a car sold in ' + rw + ' in ' + c + '?' },
    { title: 'Students enrolled by faculty', unit: 'hundreds of students', noun: 'enrolled students', rowHead: 'Faculty', rowPl: 'faculties', rows: ['Economics', 'Law', 'Engineering', 'Arts', 'Medicine'], cols: ['2021', '2022', '2023'], np: (rw, c) => 'How many of the students enrolled in ' + rw + ' in ' + c + ' were women?' },
    { title: 'Tourist arrivals by country of origin', unit: 'thousand tourists', noun: 'tourist arrivals', rowHead: 'Origin', rowPl: 'countries of origin', rows: ['Germany', 'France', 'UK', 'USA', 'Japan'], cols: ['June', 'July', 'August'], np: (rw, c) => 'What was the average spending per tourist from ' + rw + ' in ' + c + '?' },
    { title: 'Revenue by shop', unit: '€ thousand', noun: 'revenue', rowHead: 'Shop', rowPl: 'shops', rows: ['Milan', 'Rome', 'Turin', 'Naples', 'Genoa'], cols: ['Q1', 'Q2', 'Q3'], np: (rw, c) => 'What was the profit of the ' + rw + ' shop in ' + c + '?' },
    { title: 'Online orders by product category', unit: 'thousand orders', noun: 'orders', rowHead: 'Category', rowPl: 'categories', rows: ['Books', 'Toys', 'Games', 'Garden', 'Sport'], cols: ['2021', '2022', '2023'], np: (rw, c) => 'How many of the ' + rw + ' orders in ' + c + ' came from customers abroad?' },
  ];

  function genRowA(r, ps, bases) {
    for (let t = 0; t < 400; t++) {
      const b = r.pick(bases), p1 = r.sign() * r.pick(ps), p2 = r.sign() * r.pick(ps);
      const v2 = b * (1 + p1 / 100), v3 = v2 * (1 + p2 / 100);
      if (isInt(v2) && isInt(v3) && v3 >= 20 && (b + Math.round(v2) + Math.round(v3)) % 3 === 0) return [b, Math.round(v2), Math.round(v3)];
    }
    return null;
  }
  function okA(D) {
    const a13 = D.map((x) => x[2] - x[0]), a12 = D.map((x) => x[1] - x[0]);
    const p12 = D.map((x) => (x[1] - x[0]) / x[0]), p13 = D.map((x) => (x[2] - x[0]) / x[0]);
    return um(a13) && um(p12) && Math.max(...a13) > 0 && Math.max(...p12) > 0 && amax(a13) !== amax(p13) && amax(p12) !== amax(a12);
  }

  BP.register({
    id: 'nr.table_two_way',
    topic: 'data',
    type: T('Two-way table: % change, share, largest increase, average', 'Таблица «строки × периоды»: изменение в %, доля, наибольший рост, среднее'),
    questions: 7,
    context(r, diff) {
      const sc = r.pick(A_SC);
      const ps = diff === 1 ? [10, 20, 25, 50] : diff === 2 ? [5, 10, 15, 20, 25, 30, 40, 50] : [5, 10, 12.5, 15, 20, 25, 30, 37.5, 40, 50, 60];
      const bases = diff === 1 ? [80, 120, 160, 200, 240, 320] : [80, 120, 160, 200, 240, 280, 320, 400, 480];
      const rows = r.shuffle(sc.rows);
      let D = null;
      for (let t = 0; t < 4000 && !D; t++) {
        const cand = rows.map(() => genRowA(r, ps, bases));
        if (cand.every((x) => x) && okA(cand)) D = cand;
      }
      if (!D) throw new Error('no dataset');
      const mode = r.pick(['table', 'table', 'both', 'bar']);
      const head = [sc.rowHead, ...sc.cols];
      const tb = BP.chart.table(head, rows.map((n, i) => [n, ...D[i].map(intTxt)]));
      const bar = BP.chart.bar(rows, sc.cols.map((c, j) => ({ name: c, data: D.map((x) => x[j]) })));
      const title = (mode === 'bar' ? 'Figure 1. ' : 'Table 1. ') + sc.title + ' (' + sc.unit + ')';
      const fig = BP.chart.figure(title, ...(mode === 'table' ? [tb] : mode === 'bar' ? [bar] : [tb, bar]));
      return { fig, sc, rows, D };
    },
    make(r, diff, ctx, q) {
      const { sc, rows, D } = ctx, n = rows.length, cols = sc.cols, noun = sc.noun;
      const colTot = (j) => { let t = 0; for (let i = 0; i < n; i++) t += D[i][j]; return t; };
      const base = { D, rows, cols };
      const rank = (vals) => vals.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map((x) => x[1]);
      if (q === 0) {
        const i = r.int(0, n - 1), [a, b] = r.pick([[0, 1], [1, 2]]), o = a === 0 ? [1, 2] : [0, 1];
        const va = D[i][a], vb = D[i][b];
        const ans = ((vb - va) * 100) / va;
        const cands = [
          { v: ((vb - va) * 100) / vb, tag: 'nr_wrong_base' },
          { v: vb - va, tag: 'nr_abs_as_pct' },
          { v: (vb * 100) / va, tag: 'nr_ratio_as_change' },
          { v: ((D[i][o[1]] - D[i][o[0]]) * 100) / D[i][o[0]], tag: 'nr_wrong_period' },
        ];
        const w = r.pick([
          'What was the percentage change in ' + noun + ' in ' + rows[i] + ' from ' + cols[a] + ' to ' + cols[b] + '?',
          'By what percentage did ' + noun + ' in ' + rows[i] + ' change between ' + cols[a] + ' and ' + cols[b] + '? (A minus sign means a fall.)',
        ]);
        const k = fmt.num(Math.abs(vb - va));
        return {
          params: Object.assign({ k: 'chg', i, a, b }, base),
          stem: T(w),
          choices: numOpts(r, ans, cands, pctTxt, 5),
          hint: T('Percentage change = change ÷ STARTING value × 100.', 'Изменение в % = изменение ÷ ИСХОДНОЕ значение × 100.'),
          sol: sl('(' + vb + ' − ' + va + ') ÷ ' + va + ' = ' + pctTxt(ans) + '.', '(' + vb + ' − ' + va + ') ÷ ' + va + ' = ' + pctTxt(ans) + '.', [
            ['Read ' + rows[i] + ': ' + va + ' in ' + cols[a] + ' and ' + vb + ' in ' + cols[b] + '.', 'Читаем строку ' + rows[i] + ': ' + va + ' в ' + cols[a] + ' и ' + vb + ' в ' + cols[b] + '.'],
            ['Change = ' + vb + ' − ' + va + ' = ' + fmt.num(vb - va) + '.', 'Изменение = ' + vb + ' − ' + va + ' = ' + fmt.num(vb - va) + '.'],
            ['Divide by the starting value ' + va + ': ' + k + ' ÷ ' + va + ' = ' + fmt.num(Math.abs(ans) / 100, 4) + ', i.e. ' + pctTxt(ans) + '.', 'Делим на исходное значение ' + va + ': ' + k + ' ÷ ' + va + ' = ' + fmt.num(Math.abs(ans) / 100, 4) + ', то есть ' + pctTxt(ans) + '.'],
          ], [
            ['The base of a percentage change is always the earlier value. Dividing by the later one (' + vb + ') gives a different number that is a classic wrong option.', 'Основа процентного изменения — всегда более раннее значение. Деление на позднее (' + vb + ') даёт другое число, это классический неверный вариант.'],
            ['Shortcut: ' + va + ' × 10% = ' + fmt.num(va / 10) + ', so compare the change ' + k + ' with multiples of ' + fmt.num(va / 10) + '.', 'Приём: ' + va + ' × 10% = ' + fmt.num(va / 10) + ', поэтому сравните изменение ' + k + ' с кратными ' + fmt.num(va / 10) + '.'],
          ]),
        };
      }
      if (q === 1) {
        let pick = null;
        for (let t = 0; t < 60 && !pick; t++) {
          const i = r.int(0, n - 1), j = r.int(0, 2), x = (100 * D[i][j]) / colTot(j);
          if (Math.abs(x - Math.floor(x) - 0.5) > 0.2) pick = [i, j];
        }
        if (!pick) throw new Error('no clean share');
        const [i, j] = pick, v = D[i][j], tot = colTot(j), jo = (j + 1 + r.int(0, 1)) % 3;
        const ans = Math.round((100 * v) / tot);
        const cands = [
          { v: Math.round((100 * v) / colTot(jo)), tag: 'nr_wrong_total' },
          { v: Math.round((100 * v) / sumOf(D[i])), tag: 'nr_row_share' },
          { v: Math.round(100 - (100 * v) / tot), tag: 'nr_complement' },
          { v: Math.round((100 * v * n) / tot), tag: 'nr_vs_mean' },
        ];
        const w = r.pick([
          'In ' + cols[j] + ', approximately what percentage of the total ' + noun + ' of the ' + n + ' ' + sc.rowPl + ' was accounted for by ' + rows[i] + '?',
          'Which of the following is closest to the share of ' + rows[i] + ' in the ' + cols[j] + ' total of ' + noun + '?',
        ]);
        return {
          params: Object.assign({ k: 'share', i, j, jo }, base),
          stem: T(w),
          choices: numOpts(r, ans, cands, (x) => fmt.int(x) + '%', 2),
          hint: T('Share = the cell ÷ the COLUMN total of the same period.', 'Доля = ячейка ÷ ИТОГ СТОЛБЦА того же периода.'),
          sol: sl(v + ' ÷ ' + tot + ' ≈ ' + ans + '%.', v + ' ÷ ' + tot + ' ≈ ' + ans + '%.', [
            ['Total of ' + cols[j] + ' = ' + D.map((x) => x[j]).join(' + ') + ' = ' + tot + '.', 'Итог за ' + cols[j] + ' = ' + D.map((x) => x[j]).join(' + ') + ' = ' + tot + '.'],
            [rows[i] + ' in ' + cols[j] + ' = ' + v + '.', rows[i] + ' за ' + cols[j] + ' = ' + v + '.'],
            [v + ' ÷ ' + tot + ' = ' + fmt.num(v / tot, 3) + ' ≈ ' + ans + '%.', v + ' ÷ ' + tot + ' = ' + fmt.num(v / tot, 3) + ' ≈ ' + ans + '%.'],
          ], [
            ['The denominator must be the total of the SAME period. Using the row total (all periods of one country) or another period is the usual slip.', 'Знаменатель — итог ТОГО ЖЕ периода. Использование суммы по строке (все периоды одной страны) или другого периода — типичный промах.'],
            ['Without a calculator: round the total (' + tot + ') to a convenient number and test the options, e.g. ' + ans + '% of ' + tot + ' ≈ ' + fmt.num((ans * tot) / 100, 1) + '.', 'Без калькулятора: округлите итог (' + tot + ') и проверяйте варианты, например ' + ans + '% от ' + tot + ' ≈ ' + fmt.num((ans * tot) / 100, 1) + '.'],
          ]),
        };
      }
      if (q === 2 || q === 3) {
        const abs = q === 2;
        const a = 0, b = abs ? 2 : 1;
        const d = D.map((x) => x[b] - x[a]), pc = D.map((x) => (x[b] - x[a]) / x[a]);
        const ans = rows[abs ? amax(d) : amax(pc)];
        const o = rank(abs ? d : pc);
        const cands = abs ? [
          { v: rows[amax(pc)], tag: 'nr_pct_not_abs' },
          { v: rows[amax(D.map((x) => x[2]))], tag: 'nr_final_level' },
          { v: rows[amax(D.map((x) => x[1] - x[0]))], tag: 'nr_wrong_period' },
          { v: rows[o[1]], tag: 'nr_second' },
          { v: rows[o[n - 1]], tag: 'nr_smallest' },
          { v: rows[o[2]], tag: 'nr_third' },
        ] : [
          { v: rows[amax(d)], tag: 'nr_abs_not_pct' },
          { v: rows[amax(D.map((x) => x[1]))], tag: 'nr_final_level' },
          { v: rows[amax(D.map((x) => (x[2] - x[1]) / x[1]))], tag: 'nr_wrong_period' },
          { v: rows[o[1]], tag: 'nr_second' },
          { v: rows[o[n - 1]], tag: 'nr_smallest' },
          { v: rows[o[2]], tag: 'nr_third' },
        ];
        const w = abs
          ? r.pick(['Which ' + sc.rowHead.toLowerCase() + ' recorded the largest absolute increase in ' + noun + ' between ' + cols[0] + ' and ' + cols[2] + '?', 'Between ' + cols[0] + ' and ' + cols[2] + ', the largest increase in ' + noun + ' (in absolute terms) was recorded by:'])
          : r.pick(['Which ' + sc.rowHead.toLowerCase() + ' recorded the largest PERCENTAGE increase in ' + noun + ' between ' + cols[0] + ' and ' + cols[1] + '?', 'Between ' + cols[0] + ' and ' + cols[1] + ', the largest percentage increase in ' + noun + ' was recorded by:']);
        const i = abs ? amax(d) : amax(pc);
        return {
          params: Object.assign({ k: abs ? 'maxabs' : 'maxpct' }, base),
          stem: T(w),
          choices: catOpts(r, ans, cands, rows),
          hint: abs ? T('Subtract the two columns row by row and compare the differences.', 'Вычтите один столбец из другого по строкам и сравните разности.') : T('Divide each increase by its own starting value before comparing.', 'Поделите каждый прирост на его собственное исходное значение, потом сравнивайте.'),
          sol: sl(abs ? ans + ' (+' + d[i] + ') has the largest increase.' : ans + ' (+' + fmt.num(pc[i] * 100, 1) + '%) has the largest percentage increase.', abs ? ans + ' (+' + d[i] + ') — наибольший прирост.' : ans + ' (+' + fmt.num(pc[i] * 100, 1) + '%) — наибольший прирост в процентах.', [
            [abs ? 'Increase ' + cols[0] + ' → ' + cols[2] + ' per row: ' + rows.map((x, k) => x + ' ' + fmt.num(d[k])).join(', ') + '.' : 'Percentage increase ' + cols[0] + ' → ' + cols[1] + ' per row: ' + rows.map((x, k) => x + ' ' + fmt.num(pc[k] * 100, 1) + '%').join(', ') + '.', abs ? 'Прирост ' + cols[0] + ' → ' + cols[2] + ' по строкам: ' + rows.map((x, k) => x + ' ' + fmt.num(d[k])).join(', ') + '.' : 'Прирост в % ' + cols[0] + ' → ' + cols[1] + ' по строкам: ' + rows.map((x, k) => x + ' ' + fmt.num(pc[k] * 100, 1) + '%').join(', ') + '.'],
            ['The largest is ' + ans + '.', 'Наибольший — ' + ans + '.'],
          ], [
            ['Absolute and percentage growth rank rows differently: a big row can grow a lot in units but little relative to its size. Read the question for the word "percentage" or "absolute".', 'Абсолютный и процентный рост упорядочивают строки по-разному: большая строка может сильно вырасти в единицах, но мало относительно своего размера. Ищите в вопросе слово «процент» или «абсолютный».'],
            ['The highest final value is not the largest increase either: it only says where the row ended, not how far it travelled.', 'Наибольшее конечное значение — тоже не наибольший рост: оно лишь говорит, где строка закончила, а не сколько прошла.'],
          ]),
        };
      }
      if (q === 4) {
        const i = r.int(0, n - 1), s = sumOf(D[i]), ans = s / 3;
        const cands = [
          { v: s, tag: 'nr_sum_not_avg' },
          { v: (D[i][1] + D[i][2]) / 2, tag: 'nr_two_years' },
          { v: sumOf(D[(i + 1) % n]) / 3, tag: 'nr_wrong_row' },
          { v: (D[i][0] + D[i][2]) / 2, tag: 'nr_endpoints' },
        ];
        return {
          params: Object.assign({ k: 'avg', i }, base),
          stem: T(r.pick(['What was the average of ' + noun + ' for ' + rows[i] + ' over ' + cols.join(', ') + ' (' + sc.unit + ')?', 'The mean value of ' + noun + ' in ' + rows[i] + ' over the three periods shown (' + sc.unit + ') was:'])),
          choices: numOpts(r, ans, cands, (x) => fmt.num(x, 1), 5),
          hint: T('Add the three values of ONE row and divide by 3.', 'Сложите три значения ОДНОЙ строки и поделите на 3.'),
          sol: sl('(' + D[i].join(' + ') + ') ÷ 3 = ' + fmt.num(ans, 1) + '.', '(' + D[i].join(' + ') + ') ÷ 3 = ' + fmt.num(ans, 1) + '.', [
            ['Row ' + rows[i] + ': ' + D[i].join(', ') + '.', 'Строка ' + rows[i] + ': ' + D[i].join(', ') + '.'],
            ['Sum = ' + s + '.', 'Сумма = ' + s + '.'],
            ['Average = ' + s + ' ÷ 3 = ' + fmt.num(ans, 1) + '.', 'Среднее = ' + s + ' ÷ 3 = ' + fmt.num(ans, 1) + '.'],
          ], [
            ['An average needs all the periods asked about. Dropping one, or keeping only the extremes, shifts the result toward the wrong option.', 'Для среднего нужны все запрошенные периоды. Если один отбросить или взять только крайние, результат уйдёт в сторону неверного варианта.'],
            ['Quick sanity check: the average must lie between the smallest (' + Math.min(...D[i]) + ') and the largest (' + Math.max(...D[i]) + ') value of the row.', 'Быстрая проверка: среднее лежит между наименьшим (' + Math.min(...D[i]) + ') и наибольшим (' + Math.max(...D[i]) + ') значением строки.'],
          ]),
        };
      }
      if (q === 5) {
        const [a, b] = r.pick([[0, 2], [0, 1], [1, 2]]), o = [[0, 1], [1, 2], [0, 2]].find((p) => p[0] !== a || p[1] !== b);
        const ans = Math.abs(colTot(b) - colTot(a));
        let bigRow = 0; for (let i = 0; i < n; i++) bigRow = Math.max(bigRow, Math.abs(D[i][b] - D[i][a]));
        const cands = [
          { v: bigRow, tag: 'nr_one_row' },
          { v: colTot(a) + colTot(b), tag: 'nr_added' },
          { v: ans / n, tag: 'nr_avg_diff' },
          { v: Math.abs(colTot(o[1]) - colTot(o[0])), tag: 'nr_wrong_period' },
        ];
        return {
          params: Object.assign({ k: 'totdiff', a, b }, base),
          stem: T(r.pick(['By how many (' + sc.unit + ') did the total of ' + noun + ' across all ' + sc.rowPl + ' differ between ' + cols[a] + ' and ' + cols[b] + '?', 'What was the difference (' + sc.unit + ') between the all-' + sc.rowPl.replace(/ies$/, 'y').replace(/s$/, '') + ' totals of ' + noun + ' in ' + cols[b] + ' and in ' + cols[a] + '?'])),
          choices: numOpts(r, ans, cands, (x) => fmt.num(x, 1), 5),
          hint: T('Total each of the two columns first, then subtract the totals.', 'Сначала найдите итоги двух столбцов, потом вычтите.'),
          sol: sl(colTot(b) + ' − ' + colTot(a) + ' = ' + (colTot(b) - colTot(a)) + ' → difference ' + ans + '.', colTot(b) + ' − ' + colTot(a) + ' = ' + (colTot(b) - colTot(a)) + ' → разница ' + ans + '.', [
            [cols[a] + ' total = ' + D.map((x) => x[a]).join(' + ') + ' = ' + colTot(a) + '.', 'Итог за ' + cols[a] + ' = ' + D.map((x) => x[a]).join(' + ') + ' = ' + colTot(a) + '.'],
            [cols[b] + ' total = ' + D.map((x) => x[b]).join(' + ') + ' = ' + colTot(b) + '.', 'Итог за ' + cols[b] + ' = ' + D.map((x) => x[b]).join(' + ') + ' = ' + colTot(b) + '.'],
            ['Difference = ' + ans + '.', 'Разница = ' + ans + '.'],
          ], [
            ['You may also subtract row by row and add the differences; both routes give the same result and can be used to double-check each other.', 'Можно вычитать построчно и складывать разности; оба способа дают один результат и проверяют друг друга.'],
            ['The question concerns the TOTAL of all rows, so the change of a single row (the biggest one, say) is not enough.', 'Вопрос про ИТОГ по всем строкам, поэтому изменения одной строки (пусть самой крупной) недостаточно.'],
          ]),
        };
      }
      // q === 6: the asked quantity is not in the table
      const i = r.int(0, n - 1), j = r.int(0, 2), jo = (j + 1) % 3;
      const cands = [
        { v: D[i][j], tag: 'nr_np_value' },
        { v: sumOf(D[i]), tag: 'nr_np_row_total' },
        { v: colTot(j), tag: 'nr_np_col_total' },
        { v: D[i][jo], tag: 'nr_np_other_year' },
      ];
      return {
        params: Object.assign({ k: 'np', i, j, jo }, base),
        stem: T(sc.np(rows[i], cols[j])),
        choices: npOpts(r, cands, intTxt, 5),
        hint: T('Check what the table actually contains before you compute.', 'Прежде чем считать, проверьте, что именно есть в таблице.'),
        sol: sl('The table shows ' + noun + ' only, so the asked quantity cannot be found.', 'В таблице только «' + sc.title.toLowerCase() + '», нужной величины там нет.', [
          ['Read the table title and headings: the only quantity given is ' + noun + ' (' + sc.unit + ').', 'Читаем заголовок и шапку: единственная величина — ' + sc.title.toLowerCase() + ' (' + sc.unit + ').'],
          ['The question asks for something else, and nothing in the table links the two.', 'Вопрос про другую величину, и ничто в таблице их не связывает.'],
          ['So the answer is "It is not possible to answer on the basis of the data provided".', 'Значит, ответ — «Ответить на основе приведённых данных нельзя».'],
        ], [DET_NP, DET_NP_NUM]),
      };
    },
    check(p) {
      const D = p.D, n = D.length, K = p.k;
      const col = (j) => D.map((x) => x[j]);
      const tot = (j) => sumOf(col(j));
      const desc = (f) => D.map((_, i) => i).sort((x, y) => f(y) - f(x) || x - y);
      const pc = (i, a, b) => (100 * (D[i][b] - D[i][a])) / D[i][a];
      if (K === 'chg') {
        const { i, a, b } = p, o = a === 0 ? [1, 2] : [0, 1];
        return { answer: pc(i, a, b), mistakes: { nr_wrong_base: (100 * (D[i][b] - D[i][a])) / D[i][b], nr_abs_as_pct: D[i][b] - D[i][a], nr_ratio_as_change: pc(i, a, b) + 100, nr_wrong_period: pc(i, o[0], o[1]), nr_np: 'NP' } };
      }
      if (K === 'share') {
        const { i, j, jo } = p, sh = (v, t) => Math.round((v / t) * 100);
        return { answer: sh(D[i][j], tot(j)), mistakes: { nr_wrong_total: sh(D[i][j], tot(jo)), nr_row_share: sh(D[i][j], D[i].reduce((x, y) => x + y)), nr_complement: Math.round(100 - (D[i][j] / tot(j)) * 100), nr_vs_mean: sh(D[i][j], tot(j) / n), nr_np: 'NP' } };
      }
      if (K === 'maxabs') {
        const o = desc((i) => D[i][2] - D[i][0]);
        return { answer: p.rows[o[0]], mistakes: { nr_pct_not_abs: p.rows[desc((i) => pc(i, 0, 2))[0]], nr_final_level: p.rows[desc((i) => D[i][2])[0]], nr_wrong_period: p.rows[desc((i) => D[i][1] - D[i][0])[0]], nr_second: p.rows[o[1]], nr_smallest: p.rows[o[n - 1]], nr_third: p.rows[o[2]], nr_np: 'NP' } };
      }
      if (K === 'maxpct') {
        const o = desc((i) => pc(i, 0, 1));
        return { answer: p.rows[o[0]], mistakes: { nr_abs_not_pct: p.rows[desc((i) => D[i][1] - D[i][0])[0]], nr_final_level: p.rows[desc((i) => D[i][1])[0]], nr_wrong_period: p.rows[desc((i) => pc(i, 1, 2))[0]], nr_second: p.rows[o[1]], nr_smallest: p.rows[o[n - 1]], nr_third: p.rows[o[2]], nr_np: 'NP' } };
      }
      if (K === 'avg') {
        const { i } = p, row = D[i];
        return { answer: (row[0] + row[1] + row[2]) / 3, mistakes: { nr_sum_not_avg: row[0] + row[1] + row[2], nr_two_years: (row[1] + row[2]) / 2, nr_wrong_row: sumOf(D[(i + 1) % n]) / 3, nr_endpoints: (row[0] + row[2]) / 2, nr_np: 'NP' } };
      }
      if (K === 'totdiff') {
        const { a, b } = p, o = [[0, 1], [1, 2], [0, 2]].find((q) => q[0] !== a || q[1] !== b);
        const one = Math.max(...D.map((x) => Math.abs(x[b] - x[a])));
        return { answer: Math.abs(tot(b) - tot(a)), mistakes: { nr_one_row: one, nr_added: tot(a) + tot(b), nr_avg_diff: Math.abs(tot(b) - tot(a)) / n, nr_wrong_period: Math.abs(tot(o[1]) - tot(o[0])), nr_np: 'NP' } };
      }
      const { i, j, jo } = p;
      return { answer: 'NP', mistakes: { nr_np_value: D[i][j], nr_np_row_total: sumOf(D[i]), nr_np_col_total: tot(j), nr_np_other_year: D[i][jo] } };
    },
  });

  // ======================================================================================================
  // 2. Time series, two lines
  // ======================================================================================================
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const B_SC = [
    { title: 'Monthly visitors to two museums (thousands)', unit: 'thousand visitors', a: 'Museum A', b: 'Museum B', what: 'visitors', np: (m) => 'What percentage of the visitors of Museum A in ' + m + ' were foreign tourists?' },
    { title: 'Monthly car sales, Italy and EU (thousand cars)', unit: 'thousand cars', a: 'Italy', b: 'EU', what: 'car sales', np: (m) => 'What was the average price of a car sold in Italy in ' + m + '?' },
    { title: 'Monthly ticket sales of two cinemas (thousands)', unit: 'thousand tickets', a: 'Cinema Aurora', b: 'Cinema Bellini', what: 'ticket sales', np: (m) => 'How much money did Cinema Aurora earn from snacks in ' + m + '?' },
    { title: 'Monthly electricity consumption, North and South (GWh)', unit: 'GWh', a: 'North', b: 'South', what: 'electricity consumption', np: (m) => 'How much of the electricity consumed in the North in ' + m + ' was produced from renewable sources?' },
    { title: 'Monthly orders of two web shops (thousands)', unit: 'thousand orders', a: 'Shop X', b: 'Shop Y', what: 'orders', np: (m) => 'How many orders of Shop X in ' + m + ' were returned by customers?' },
  ];
  // pairs (a, b) of values (multiples of 10) with a "nice" percentage change and integer same-rate continuation
  const PAIRS = [];
  for (let a = 30; a <= 200; a += 10) for (let b = 30; b <= 200; b += 10) {
    const pc = ((b - a) * 100) / a;
    if ([10, 20, 25, 50, -10, -20, -25].some((x) => Math.abs(pc - x) < 1e-9) && (b * b) % a === 0 && (b * b) / a <= 300) PAIRS.push([a, b]);
  }
  const nicePairs = (s) => { const out = []; for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) { const pc = ((s[j] - s[i]) * 100) / s[i]; if (Math.abs(pc / 5 - Math.round(pc / 5)) < 1e-9 && Math.abs(pc) <= 100 && pc !== 0) out.push([i, j]); } return out; };
  const rises = (s) => s.slice(1).map((v, i) => v - s[i]);

  function walk(r, n) {
    const s = [r.int(4, 15) * 10];
    for (let i = 1; i < n; i++) s.push(Math.max(30, Math.min(200, s[i - 1] + r.pick([-40, -30, -20, -10, 10, 20, 30, 40, 50]))));
    return s;
  }

  BP.register({
    id: 'nr.line_series',
    topic: 'data',
    type: T('Line chart with two series: peaks, rises, averages, projection', 'Линейный график с двумя рядами: пики, рост, среднее, прогноз'),
    questions: 7,
    context(r, diff) {
      const sc = r.pick(B_SC), n = 6, st = r.int(0, 6), cats = MONTHS.slice(st, st + n);
      let A = null, B = null;
      for (let t = 0; t < 20000 && !A; t++) {
        const pr = r.pick(PAIRS), a = walk(r, n - 2).concat(pr), b = walk(r, n);
        if (sumOf(a) % n || sumOf(b) % n) continue;
        if (!um(a) || !um(b) || !um(rises(a)) || !um(rises(b))) continue;
        if (!um(a.map((x, i) => Math.abs(x - b[i])))) continue;
        if (nicePairs(a).length < 2 || nicePairs(b).length < 2) continue;
        A = a; B = b;
      }
      if (!A) throw new Error('no series');
      const fig = BP.chart.figure('Figure 1. ' + sc.title + ', ' + cats[0] + '–' + cats[n - 1], BP.chart.line(cats, [{ name: sc.a, data: A }, { name: sc.b, data: B }]));
      return { fig, sc, cats, A, B, next: MONTHS[(st + n) % 12] };
    },
    make(r, diff, ctx, q) {
      const { sc, cats, A, B } = ctx, n = A.length;
      const S2 = [A, B], names = [sc.a, sc.b], base = { A, B, cats };
      const s = r.int(0, 1), X = S2[s], Y = S2[1 - s], nx = names[s], ny = names[1 - s];
      const sorted = (v) => v.map((x, i) => [x, i]).sort((p, q2) => q2[0] - p[0] || p[1] - q2[1]).map((x) => x[1]);
      if (q === 0) {
        const ans = cats[amax(X)], rs = rises(X);
        const cands = [
          { v: cats[amax(Y)], tag: 'nr_other_series' },
          { v: cats[amax(rs) + 1], tag: 'nr_biggest_rise_month' },
          { v: cats[sorted(X)[1]], tag: 'nr_second' },
          { v: cats[amin(X)], tag: 'nr_lowest' },
          { v: cats[sorted(X)[2]], tag: 'nr_third' },
        ];
        return {
          params: Object.assign({ k: 'peak', s }, base),
          stem: T(r.pick(['In which month was ' + sc.what + ' of ' + nx + ' at its highest?', 'The highest monthly value of ' + sc.what + ' for ' + nx + ' was recorded in:'])),
          choices: catOpts(r, ans, cands, cats),
          hint: T('Follow only the ' + nx + ' line and find its top point.', 'Следите только за линией ' + nx + ' и найдите её высшую точку.'),
          sol: sl(nx + ' peaks in ' + ans + ' (' + X[amax(X)] + ').', nx + ' достигает пика в ' + ans + ' (' + X[amax(X)] + ').', [
            [nx + ': ' + X.map((v, i) => cats[i] + ' ' + v).join(', ') + '.', nx + ': ' + X.map((v, i) => cats[i] + ' ' + v).join(', ') + '.'],
            ['The largest value is ' + X[amax(X)] + ', in ' + ans + '.', 'Наибольшее значение ' + X[amax(X)] + ' — в ' + ans + '.'],
          ], [
            ['The two lines are on one chart on purpose: the other line may peak in a different month. Check the legend before reading.', 'Две линии на одном графике не случайны: вторая может достигать пика в другом месяце. Сверяйтесь с легендой.'],
            ['The month of the highest value is not necessarily the month of the sharpest rise.', 'Месяц наибольшего значения не обязательно совпадает с месяцем самого резкого роста.'],
          ]),
        };
      }
      if (q === 1) {
        const pairs = nicePairs(X), [i, j] = r.pick(pairs), a = X[i], b = X[j];
        const ans = ((b - a) * 100) / a, oi = Y[i], oj = Y[j];
        const cands = [
          { v: ((b - a) * 100) / b, tag: 'nr_wrong_base' },
          { v: b - a, tag: 'nr_abs_as_pct' },
          { v: (b * 100) / a, tag: 'nr_ratio_as_change' },
          { v: ((oj - oi) * 100) / oi, tag: 'nr_wrong_series' },
        ];
        return {
          params: Object.assign({ k: 'chg', s, i, j }, base),
          stem: T(r.pick(['By what percentage did ' + sc.what + ' of ' + nx + ' change from ' + cats[i] + ' to ' + cats[j] + '?', 'What was the percentage change of ' + nx + ' between ' + cats[i] + ' and ' + cats[j] + '? (A minus sign means a fall.)'])),
          choices: numOpts(r, ans, cands, pctTxt, 5),
          hint: T('Percentage change = change ÷ value in the EARLIER month × 100.', 'Изменение в % = изменение ÷ значение в БОЛЕЕ РАННЕМ месяце × 100.'),
          sol: sl('(' + b + ' − ' + a + ') ÷ ' + a + ' = ' + pctTxt(ans) + '.', '(' + b + ' − ' + a + ') ÷ ' + a + ' = ' + pctTxt(ans) + '.', [
            [nx + ' in ' + cats[i] + ' = ' + a + ', in ' + cats[j] + ' = ' + b + '.', nx + ' в ' + cats[i] + ' = ' + a + ', в ' + cats[j] + ' = ' + b + '.'],
            ['Change = ' + (b - a) + '.', 'Изменение = ' + (b - a) + '.'],
            [(b - a) + ' ÷ ' + a + ' = ' + pctTxt(ans) + '.', (b - a) + ' ÷ ' + a + ' = ' + pctTxt(ans) + '.'],
          ], [
            ['The chart prints values above the points, so no estimation by eye is needed. Use the labels, not the position of the line.', 'Значения подписаны над точками, оценивать на глаз не нужно. Берите подписи, а не положение линии.'],
            ['The other line shows the same months, so make sure you took the numbers of ' + nx + '.', 'Вторая линия показывает те же месяцы — убедитесь, что вы взяли числа ' + nx + '.'],
          ]),
        };
      }
      if (q === 2) {
        const rs = rises(X), ans = cats[amax(rs) + 1], pcs = rs.map((d, i) => d / X[i]);
        const o = sorted(rs);
        const cands = [
          { v: cats[amax(X)], tag: 'nr_peak_level' },
          { v: cats[amin(rs) + 1], tag: 'nr_biggest_drop' },
          { v: cats[amax(pcs) + 1], tag: 'nr_pct_not_abs' },
          { v: cats[o[1] + 1], tag: 'nr_second' },
          { v: cats[amax(rs)], tag: 'nr_start_month' },
          { v: cats[o[2] + 1], tag: 'nr_third' },
        ];
        return {
          params: Object.assign({ k: 'rise', s }, base),
          stem: T(r.pick(['In which month did ' + nx + ' show the largest increase compared with the previous month?', 'The biggest month-on-month rise in ' + sc.what + ' of ' + nx + ' occurred in:'])),
          choices: catOpts(r, ans, cands, cats),
          hint: T('Subtract each month from the next one; the rise belongs to the later month.', 'Вычитайте каждый месяц из следующего; рост относится к более позднему месяцу.'),
          sol: sl('Largest rise: +' + rs[amax(rs)] + ' in ' + ans + '.', 'Наибольший рост: +' + rs[amax(rs)] + ' в ' + ans + '.', [
            [nx + ': ' + X.join(', ') + '.', nx + ': ' + X.join(', ') + '.'],
            ['Month-on-month changes: ' + rs.map((d, i) => cats[i + 1] + ' ' + (d > 0 ? '+' : '') + fmt.num(d)).join(', ') + '.', 'Изменения к предыдущему месяцу: ' + rs.map((d, i) => cats[i + 1] + ' ' + (d > 0 ? '+' : '') + fmt.num(d)).join(', ') + '.'],
            ['The largest is in ' + ans + '.', 'Наибольшее — в ' + ans + '.'],
          ], [
            ['A rise is measured between two points; it is recorded in the month where it ends. The month where the line starts to climb is a different answer.', 'Рост измеряется между двумя точками и относится к месяцу, где он заканчивается. Месяц, с которого линия пошла вверх, — другой ответ.'],
            ['Do not confuse the highest value with the largest increase: the peak may follow a gentle climb.', 'Не путайте наибольшее значение с наибольшим ростом: пик может следовать за пологим подъёмом.'],
          ]),
        };
      }
      if (q === 3) {
        const sm = sumOf(X), ans = sm / n, mx = Math.max(...X), mn = Math.min(...X);
        const cands = [
          { v: sm, tag: 'nr_sum_not_avg' },
          { v: (mx + mn) / 2, tag: 'nr_midrange' },
          { v: (X[0] + X[n - 1]) / 2, tag: 'nr_endpoints' },
          { v: sm / (n - 1), tag: 'nr_wrong_n' },
        ];
        return {
          params: Object.assign({ k: 'avg', s }, base),
          stem: T(r.pick(['What was the average monthly ' + sc.what + ' of ' + nx + ' between ' + cats[0] + ' and ' + cats[n - 1] + ' (' + sc.unit + ')?', 'Over the ' + n + ' months shown, the mean of ' + nx + ' (' + sc.unit + ') was:'])),
          choices: numOpts(r, ans, cands, (x) => fmt.num(x, 1), 5),
          hint: T('Add all ' + n + ' values and divide by ' + n + '.', 'Сложите все ' + n + ' значений и поделите на ' + n + '.'),
          sol: sl('(' + X.join(' + ') + ') ÷ ' + n + ' = ' + fmt.num(ans, 1) + '.', '(' + X.join(' + ') + ') ÷ ' + n + ' = ' + fmt.num(ans, 1) + '.', [
            ['Sum = ' + sm + '.', 'Сумма = ' + sm + '.'],
            ['Number of months = ' + n + '.', 'Число месяцев = ' + n + '.'],
            ['Average = ' + sm + ' ÷ ' + n + ' = ' + fmt.num(ans, 1) + '.', 'Среднее = ' + sm + ' ÷ ' + n + ' = ' + fmt.num(ans, 1) + '.'],
          ], [
            ['The midpoint between the top and the bottom value is quick but only equals the mean for very regular series.', 'Середина между наибольшим и наименьшим значением считается быстро, но равна среднему только для очень правильных рядов.'],
            ['Trick: take a convenient reference (e.g. ' + Math.round(sm / n / 10) * 10 + '), add up the deviations of each month from it, and divide the total deviation by ' + n + '.', 'Приём: возьмите удобное опорное число (например, ' + Math.round(sm / n / 10) * 10 + '), сложите отклонения каждого месяца от него и поделите сумму отклонений на ' + n + '.'],
          ]),
        };
      }
      if (q === 4) {
        const a = A[n - 2], b = A[n - 1], ans = (b * b) / a, pcN = ((b - a) * 100) / a;
        const cands = [
          { v: b + (b - a), tag: 'nr_same_abs' },
          { v: b + ((b - a) / a) * A[0], tag: 'nr_first_base' },
          { v: b, tag: 'nr_ignore' },
          { v: b - (b * (b - a)) / a, tag: 'nr_wrong_direction' },
        ];
        return {
          params: Object.assign({ k: 'proj' }, base),
          stem: T(r.pick(['Suppose that in ' + ctx.next + ' ' + sc.what + ' of ' + sc.a + ' changes by the same percentage as in ' + cats[n - 1] + '. What will it be in ' + ctx.next + ' (' + sc.unit + ')?', 'If the percentage change of ' + sc.a + ' from ' + cats[n - 2] + ' to ' + cats[n - 1] + ' repeats in ' + ctx.next + ', ' + sc.what + ' of ' + sc.a + ' in ' + ctx.next + ' will be (' + sc.unit + '):'])),
          choices: numOpts(r, ans, cands, (x) => fmt.num(x, 1), 5),
          hint: T('Find the percentage change of the last step, then apply the SAME percentage to the last value.', 'Найдите процентное изменение последнего шага и примените ТОТ ЖЕ процент к последнему значению.'),
          sol: sl(b + ' × ' + fmt.num(b / a, 3) + ' = ' + fmt.num(ans, 1) + '.', b + ' × ' + fmt.num(b / a, 3) + ' = ' + fmt.num(ans, 1) + '.', [
            [sc.a + ' went from ' + a + ' to ' + b + ': change ' + fmt.num(pcN, 1) + '%.', sc.a + ' изменился с ' + a + ' до ' + b + ': ' + fmt.num(pcN, 1) + '%.'],
            ['The multiplier is ' + b + ' ÷ ' + a + ' = ' + fmt.num(b / a, 3) + '.', 'Множитель ' + b + ' ÷ ' + a + ' = ' + fmt.num(b / a, 3) + '.'],
            [ctx.next + ' = ' + b + ' × ' + fmt.num(b / a, 3) + ' = ' + fmt.num(ans, 1) + '.', ctx.next + ' = ' + b + ' × ' + fmt.num(b / a, 3) + ' = ' + fmt.num(ans, 1) + '.'],
          ], [
            ['"The same percentage" is not "the same increase". A 25% rise on a bigger base is a bigger number of units, so adding the previous absolute step gives a smaller value.', '«Тот же процент» — это не «тот же прирост». 25% от большей базы — больше единиц, поэтому прибавление прежнего абсолютного шага даст меньшее число.'],
            ['The percentage always applies to the most recent value (' + b + '), not to the first point of the chart.', 'Процент всегда применяется к последнему значению (' + b + '), а не к первой точке графика.'],
          ]),
        };
      }
      if (q === 5) {
        const m = r.int(0, n - 1);
        const cands = [
          { v: A[m], tag: 'nr_np_a' },
          { v: B[m], tag: 'nr_np_b' },
          { v: A[m] + B[m], tag: 'nr_np_sumab' },
          { v: Math.abs(A[m] - B[m]), tag: 'nr_np_gap' },
        ];
        return {
          params: Object.assign({ k: 'np', m }, base),
          stem: T(sc.np(cats[m])),
          choices: npOpts(r, cands, intTxt, 5),
          hint: T('Does the chart contain the quantity the question is about?', 'Есть ли на графике величина, о которой спрашивают?'),
          sol: sl('The chart gives only ' + sc.what + ', so the asked quantity is not available.', 'На графике только ' + sc.what + ', нужной величины нет.', [
            ['The chart shows ' + sc.what + ' of ' + sc.a + ' and ' + sc.b + ' per month (' + sc.unit + ').', 'График показывает ' + sc.what + ' для ' + sc.a + ' и ' + sc.b + ' по месяцам (' + sc.unit + ').'],
            ['The question asks for a different quantity that is not plotted.', 'Вопрос про другую величину, которой на графике нет.'],
            ['Answer: "It is not possible to answer on the basis of the data provided".', 'Ответ: «Ответить на основе приведённых данных нельзя».'],
          ], [DET_NP, DET_NP_NUM]),
        };
      }
      const gaps = A.map((x, i) => Math.abs(x - B[i])), o = sorted(gaps), ans = cats[amax(gaps)];
      const cands = [
        { v: cats[amax(A)], tag: 'nr_peak_a' },
        { v: cats[amax(B)], tag: 'nr_peak_b' },
        { v: cats[amin(gaps)], tag: 'nr_min_gap' },
        { v: cats[o[1]], tag: 'nr_second' },
        { v: cats[o[2]], tag: 'nr_third' },
      ];
      return {
        params: Object.assign({ k: 'gap' }, base),
        stem: T(r.pick(['In which month was the difference between ' + sc.a + ' and ' + sc.b + ' the greatest?', 'The two lines are furthest apart in:'])),
        choices: catOpts(r, ans, cands, cats),
        hint: T('For every month compute the gap between the two labels.', 'Для каждого месяца найдите разность двух подписей.'),
        sol: sl('Gaps: ' + gaps.join(', ') + '; the largest is in ' + ans + '.', 'Разрывы: ' + gaps.join(', ') + '; наибольший — в ' + ans + '.', [
          [sc.a + ': ' + A.join(', ') + '; ' + sc.b + ': ' + B.join(', ') + '.', sc.a + ': ' + A.join(', ') + '; ' + sc.b + ': ' + B.join(', ') + '.'],
          ['Gap per month: ' + cats.map((c, i) => c + ' ' + gaps[i]).join(', ') + '.', 'Разрыв по месяцам: ' + cats.map((c, i) => c + ' ' + gaps[i]).join(', ') + '.'],
          ['Largest gap: ' + gaps[amax(gaps)] + ' in ' + ans + '.', 'Наибольший разрыв: ' + gaps[amax(gaps)] + ' в ' + ans + '.'],
        ], [
          ['The month where one line peaks is not automatically the month where the lines are furthest apart; the other line can peak at the same time.', 'Месяц пика одной линии не обязательно месяц наибольшего расхождения: вторая линия может расти одновременно.'],
          ['Use the labels, not your eye: gaps that look similar can differ by 10 units.', 'Берите подписи, а не глазомер: на вид похожие разрывы могут отличаться на 10 единиц.'],
        ]),
      };
    },
    check(p) {
      const { A, B, cats } = p, n = A.length, K = p.k, Z = [A, B], X = Z[p.s || 0], Y = Z[1 - (p.s || 0)];
      const idxDesc = (f, len) => Array.from({ length: len }, (_, i) => i).sort((x, y) => f(y) - f(x) || x - y);
      const pct = (S, i, j) => (100 * (S[j] - S[i])) / S[i];
      if (K === 'peak') {
        const rs = X.slice(1).map((v, i) => v - X[i]);
        return { answer: cats[idxDesc((i) => X[i], n)[0]], mistakes: { nr_other_series: cats[idxDesc((i) => Y[i], n)[0]], nr_biggest_rise_month: cats[1 + idxDesc((i) => rs[i], n - 1)[0]], nr_second: cats[idxDesc((i) => X[i], n)[1]], nr_lowest: cats[idxDesc((i) => -X[i], n)[0]], nr_third: cats[idxDesc((i) => X[i], n)[2]], nr_np: 'NP' } };
      }
      if (K === 'chg') {
        const { i, j } = p;
        return { answer: pct(X, i, j), mistakes: { nr_wrong_base: (100 * (X[j] - X[i])) / X[j], nr_abs_as_pct: X[j] - X[i], nr_ratio_as_change: pct(X, i, j) + 100, nr_wrong_series: pct(Y, i, j), nr_np: 'NP' } };
      }
      if (K === 'rise') {
        const rs = X.slice(1).map((v, i) => v - X[i]), rel = rs.map((d, i) => d / X[i]), o = idxDesc((i) => rs[i], n - 1);
        return { answer: cats[1 + o[0]], mistakes: { nr_peak_level: cats[idxDesc((i) => X[i], n)[0]], nr_biggest_drop: cats[1 + idxDesc((i) => -rs[i], n - 1)[0]], nr_pct_not_abs: cats[1 + idxDesc((i) => rel[i], n - 1)[0]], nr_second: cats[1 + o[1]], nr_start_month: cats[o[0]], nr_third: cats[1 + o[2]], nr_np: 'NP' } };
      }
      if (K === 'avg') {
        const t = X.reduce((x, y) => x + y, 0);
        return { answer: t / n, mistakes: { nr_sum_not_avg: t, nr_midrange: (Math.max(...X) + Math.min(...X)) / 2, nr_endpoints: (X[0] + X[n - 1]) / 2, nr_wrong_n: t / (n - 1), nr_np: 'NP' } };
      }
      if (K === 'proj') {
        const a = A[n - 2], b = A[n - 1], g = (b - a) / a;
        return { answer: b * (1 + g), mistakes: { nr_same_abs: b + (b - a), nr_first_base: b + g * A[0], nr_ignore: b, nr_wrong_direction: b * (1 - g), nr_np: 'NP' } };
      }
      if (K === 'np') {
        const m = p.m;
        return { answer: 'NP', mistakes: { nr_np_a: A[m], nr_np_b: B[m], nr_np_sumab: A[m] + B[m], nr_np_gap: Math.abs(A[m] - B[m]) } };
      }
      const g = A.map((x, i) => Math.abs(x - B[i])), o = idxDesc((i) => g[i], n);
      return { answer: cats[o[0]], mistakes: { nr_peak_a: cats[idxDesc((i) => A[i], n)[0]], nr_peak_b: cats[idxDesc((i) => B[i], n)[0]], nr_min_gap: cats[idxDesc((i) => -g[i], n)[0]], nr_second: cats[o[1]], nr_third: cats[o[2]], nr_np: 'NP' } };
    },
  });

  // ======================================================================================================
  // 3. Composition: shares in % of a total (stacked bars or pies), totals given
  // ======================================================================================================
  const C_SC = [
    { title: 'Government spending by area', unit: '€ billion', thing: 'spending', cats: ['Education', 'Health', 'Transport', 'Defence', 'Other'], np: 'How much was spent on' },
    { title: 'Electricity generation by source', unit: 'TWh', thing: 'generation', cats: ['Gas', 'Coal', 'Wind', 'Solar', 'Hydro'], np: 'How much electricity was generated from' },
    { title: 'Company revenue by sales channel', unit: '€ million', thing: 'revenue', cats: ['Online', 'Shops', 'Wholesale', 'Export', 'Marketplaces'], np: 'How much revenue came from' },
    { title: 'Household budget by item', unit: '€ per month', thing: 'spending', cats: ['Housing', 'Food', 'Transport', 'Leisure', 'Savings'], np: 'How much was spent on' },
  ];
  const G_LIST = [20, 25, 50, -20, -25];
  function genShares(r) {
    const s = [10, 10, 10, 10, 10];
    for (let k = 0; k < 10; k++) s[r.int(0, 4)] += 5;
    return s;
  }
  function shift(r, s) {
    const t = s.slice();
    for (let k = 0; k < r.int(2, 3); k++) { const from = r.int(0, 4), to = r.int(0, 4); if (from !== to && t[from] >= 15) { t[from] -= 5; t[to] += 5; } }
    return t;
  }

  BP.register({
    id: 'nr.composition',
    topic: 'data',
    type: T('Composition (shares of a total): amounts, % change, percentage points', 'Структура (доли от целого): суммы, изменение в %, процентные пункты'),
    questions: 6,
    context(r, diff) {
      const sc = r.pick(C_SC), y0 = r.int(2018, 2022), yrs = [y0, y0 + 1, y0 + 2];
      let ok = null;
      for (let t = 0; t < 8000 && !ok; t++) {
        const s1 = genShares(r), s2 = shift(r, s1), s0 = shift(r, s1);
        const T1 = r.pick([80, 120, 160, 200, 240, 320, 400]), g = r.pick(G_LIST), T2 = (T1 * (100 + g)) / 100;
        if (!isInt(T2) || T2 % 20) continue;
        const a1 = s1.map((x) => (x * T1) / 100), a2 = s2.map((x) => (x * T2) / 100);
        const cleanCats = [];
        a1.forEach((v, i) => { const pc = ((a2[i] - v) * 100) / v; if (Math.abs(pc / 5 - Math.round(pc / 5)) < 1e-9 && pc !== 0 && Math.abs(pc) <= 100) cleanCats.push(i); });
        const d = a2.map((v, i) => v - a1[i]);
        if (cleanCats.length < 2 || !um(d) || Math.max(...d) <= 0) continue;
        if (s2.filter((x, i) => x !== s1[i]).length < 2 || Math.max(...s2) === Math.min(...s2)) continue;
        ok = { s0, s1, s2, T1, T2, cleanCats };
      }
      if (!ok) throw new Error('no composition');
      const mode = r.pick(['stacked', 'pie']);
      const totalsNote = 'Total ' + sc.thing + ': ' + ok.T1 + ' (' + yrs[1] + '), ' + ok.T2 + ' (' + yrs[2] + ') ' + sc.unit + (mode === 'stacked' ? '; the total of ' + yrs[0] + ' is not given.' : '.');
      const title = 'Figure 1. ' + sc.title + ', % of the total. ' + totalsNote;
      let html;
      if (mode === 'stacked') {
        html = BP.chart.stacked([{ name: String(yrs[0]), parts: ok.s0 }, { name: String(yrs[1]), parts: ok.s1 }, { name: String(yrs[2]), parts: ok.s2 }], sc.cats, { width: 620 });
      } else {
        const pie = (s) => BP.chart.pie(s.map((v, i) => ({ name: sc.cats[i], value: v })));
        html = '<div><b>' + yrs[1] + '</b> (total ' + ok.T1 + ' ' + sc.unit + ')<br>' + pie(ok.s1) + '</div><div><b>' + yrs[2] + '</b> (total ' + ok.T2 + ' ' + sc.unit + ')<br>' + pie(ok.s2) + '</div>';
      }
      return { fig: BP.chart.figure(title, html), sc, yrs, d: ok };
    },
    make(r, diff, ctx, q) {
      const { sc, yrs, d } = ctx, cats = sc.cats, { s1, s2, T1, T2 } = d, u = sc.unit;
      const am1 = s1.map((x) => (x * T1) / 100), am2 = s2.map((x) => (x * T2) / 100);
      const base = { cats, s1, s2, T1, T2 };
      const ppTxt = (v) => (v > 0 ? '+' : v < 0 ? fmt.MINUS : '') + fmt.num(Math.abs(v), 1) + ' percentage points';
      if (q === 0) {
        const i = r.int(0, 4), ans = (s2[i] * T2) / 100;
        const cands = [
          { v: s2[i], tag: 'nr_share_as_amount' },
          { v: (s2[i] * T1) / 100, tag: 'nr_wrong_total' },
          { v: (s1[i] * T2) / 100, tag: 'nr_wrong_year_share' },
          { v: ((100 - s2[i]) * T2) / 100, tag: 'nr_complement' },
        ];
        return {
          params: Object.assign({ k: 'amount', i }, base),
          stem: T(r.pick(['How much (' + u + ') was ' + sc.thing + ' on "' + cats[i] + '" in ' + yrs[2] + '?', 'In ' + yrs[2] + ', the amount of ' + sc.thing + ' corresponding to "' + cats[i] + '" was (' + u + '):'])),
          choices: numOpts(r, ans, cands, (x) => fmt.num(x, 1), 5),
          hint: T('Amount = share × total of THE SAME year.', 'Сумма = доля × итог ТОГО ЖЕ года.'),
          sol: sl(s2[i] + '% of ' + T2 + ' = ' + ans + '.', s2[i] + '% от ' + T2 + ' = ' + ans + '.', [
            ['Share of "' + cats[i] + '" in ' + yrs[2] + ' = ' + s2[i] + '%; total in ' + yrs[2] + ' = ' + T2 + '.', 'Доля «' + cats[i] + '» в ' + yrs[2] + ' = ' + s2[i] + '%; итог за ' + yrs[2] + ' = ' + T2 + '.'],
            [s2[i] + '% of ' + T2 + ' = ' + T2 + ' × ' + fmt.num(s2[i] / 100, 2) + ' = ' + ans + '.', s2[i] + '% от ' + T2 + ' = ' + T2 + ' × ' + fmt.num(s2[i] / 100, 2) + ' = ' + ans + '.'],
          ], [
            ['A chart in % hides the units: the same share is worth a different amount when the total changes. Always pair the share with the total of its own year.', 'График в % скрывает единицы: одна и та же доля стоит разную сумму при другом итоге. Всегда берите долю вместе с итогом её года.'],
            ['Shortcut: ' + s2[i] + '% = ' + fmt.num(s2[i] / 10, 1) + ' × 10%, and 10% of ' + T2 + ' is ' + T2 / 10 + '.', 'Приём: ' + s2[i] + '% = ' + fmt.num(s2[i] / 10, 1) + ' × 10%, а 10% от ' + T2 + ' — это ' + T2 / 10 + '.'],
          ]),
        };
      }
      if (q === 1) {
        const i = r.pick(d.cleanCats), a = am1[i], b = am2[i], ans = ((b - a) * 100) / a, g = ((T2 - T1) * 100) / T1;
        const cands = [
          { v: ((s2[i] - s1[i]) * 100) / s1[i], tag: 'nr_share_rel' },
          { v: s2[i] - s1[i], tag: 'nr_pp_as_pct' },
          { v: g, tag: 'nr_total_growth' },
          { v: ((b - a) * 100) / b, tag: 'nr_wrong_base' },
          { v: (b * 100) / a, tag: 'nr_ratio_as_change' },
        ];
        return {
          params: Object.assign({ k: 'amtchg', i }, base),
          stem: T(r.pick(['By what percentage did the amount of ' + sc.thing + ' on "' + cats[i] + '" change from ' + yrs[1] + ' to ' + yrs[2] + '? (A minus sign means a fall.)', 'What was the percentage change in the ' + u + ' of "' + cats[i] + '" between ' + yrs[1] + ' and ' + yrs[2] + '?'])),
          choices: numOpts(r, ans, cands, pctTxt, 5),
          hint: T('First turn both shares into amounts, then compare the amounts.', 'Сначала переведите обе доли в суммы, потом сравнивайте суммы.'),
          sol: sl(a + ' → ' + b + ': ' + pctTxt(ans) + '.', a + ' → ' + b + ': ' + pctTxt(ans) + '.', [
            [yrs[1] + ': ' + s1[i] + '% of ' + T1 + ' = ' + a + '.', yrs[1] + ': ' + s1[i] + '% от ' + T1 + ' = ' + a + '.'],
            [yrs[2] + ': ' + s2[i] + '% of ' + T2 + ' = ' + b + '.', yrs[2] + ': ' + s2[i] + '% от ' + T2 + ' = ' + b + '.'],
            ['Change = (' + b + ' − ' + a + ') ÷ ' + a + ' = ' + pctTxt(ans) + '.', 'Изменение = (' + b + ' − ' + a + ') ÷ ' + a + ' = ' + pctTxt(ans) + '.'],
          ], [
            ['The share and the total both moved, so the share alone (' + s1[i] + '% → ' + s2[i] + '%) is not the change of the amount. The amount changes by (1 + share change) × (1 + total change) − 1.', 'Менялись и доля, и итог, поэтому одна доля (' + s1[i] + '% → ' + s2[i] + '%) — это не изменение суммы. Сумма меняется как (1 + изменение доли) × (1 + изменение итога) − 1.'],
            ['The total itself grew by ' + fmt.num(g, 1) + '%, which is a different, tempting number.', 'Сам итог изменился на ' + fmt.num(g, 1) + '% — это другое, но соблазнительное число.'],
          ]),
        };
      }
      if (q === 2) {
        const idx = [0, 1, 2, 3, 4].filter((i) => s1[i] !== s2[i]), i = r.pick(idx), ans = s2[i] - s1[i];
        const cands = [
          { v: ((s2[i] - s1[i]) * 100) / s1[i], tag: 'nr_pct_not_pp' },
          { v: ((am2[i] - am1[i]) * 100) / am1[i], tag: 'nr_amount_pct' },
          { v: -ans, tag: 'nr_sign' },
          { v: am2[i] - am1[i], tag: 'nr_amount_diff' },
        ];
        return {
          params: Object.assign({ k: 'pp', i }, base),
          stem: T(r.pick(['By how many percentage points did the share of "' + cats[i] + '" change between ' + yrs[1] + ' and ' + yrs[2] + '?', 'The share of "' + cats[i] + '" in the total moved from ' + yrs[1] + ' to ' + yrs[2] + ' by:'])),
          choices: numOpts(r, ans, cands, ppTxt, 5),
          hint: T('Percentage points are a plain subtraction of the two shares.', 'Процентные пункты — просто разность двух долей.'),
          sol: sl(s2[i] + '% − ' + s1[i] + '% = ' + (ans > 0 ? '+' : fmt.MINUS) + Math.abs(ans) + ' percentage points.', s2[i] + '% − ' + s1[i] + '% = ' + (ans > 0 ? '+' : fmt.MINUS) + Math.abs(ans) + ' процентных пункта.', [
            ['Share in ' + yrs[1] + ': ' + s1[i] + '%. Share in ' + yrs[2] + ': ' + s2[i] + '%.', 'Доля в ' + yrs[1] + ': ' + s1[i] + '%. Доля в ' + yrs[2] + ': ' + s2[i] + '%.'],
            ['Change in points = ' + s2[i] + ' − ' + s1[i] + ' = ' + (ans > 0 ? '+' : fmt.MINUS) + Math.abs(ans) + '.', 'Изменение в пунктах = ' + s2[i] + ' − ' + s1[i] + ' = ' + (ans > 0 ? '+' : fmt.MINUS) + Math.abs(ans) + '.'],
          ], [
            ['Percentage points compare two percentages directly; a percentage change of a share (' + fmt.num(((s2[i] - s1[i]) * 100) / s1[i], 1) + '%) divides that difference by the starting share. The question names the unit, so use it exactly.', 'Процентные пункты — прямое сравнение двух процентов; процентное изменение доли (' + fmt.num(((s2[i] - s1[i]) * 100) / s1[i], 1) + '%) делит эту разность на исходную долю. Единица названа в вопросе — используйте именно её.'],
            ['The totals of the two years play no role here: percentage points ignore them.', 'Итоги двух лет здесь не нужны: процентные пункты их игнорируют.'],
          ]),
        };
      }
      if (q === 3) {
        const dd = am2.map((v, i) => v - am1[i]), pp = s2.map((x, i) => x - s1[i]), pcg = am2.map((v, i) => (v - am1[i]) / am1[i]);
        const o = dd.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map((x) => x[1]);
        const ans = cats[o[0]];
        const cands = [
          { v: cats[amax(pp)], tag: 'nr_pp_gain' },
          { v: cats[amax(pcg)], tag: 'nr_pct_gain' },
          { v: cats[amax(s2)], tag: 'nr_biggest_y2' },
          { v: cats[o[1]], tag: 'nr_second' },
          { v: cats[o[4]], tag: 'nr_smallest' },
          { v: cats[o[2]], tag: 'nr_third' },
        ];
        return {
          params: Object.assign({ k: 'maxinc' }, base),
          stem: T(r.pick(['Which item recorded the largest increase in absolute amount (' + u + ') between ' + yrs[1] + ' and ' + yrs[2] + '?', 'Between ' + yrs[1] + ' and ' + yrs[2] + ', the biggest absolute rise in ' + sc.thing + ' was for:'])),
          choices: catOpts(r, ans, cands, cats),
          hint: T('Convert every share to an amount in both years, then subtract.', 'Переведите все доли в суммы за оба года и вычтите.'),
          sol: sl(ans + ': ' + am1[o[0]] + ' → ' + am2[o[0]] + ' (+' + dd[o[0]] + ').', ans + ': ' + am1[o[0]] + ' → ' + am2[o[0]] + ' (+' + dd[o[0]] + ').', [
            [yrs[1] + ' amounts: ' + cats.map((c, i) => c + ' ' + am1[i]).join(', ') + '.', 'Суммы ' + yrs[1] + ': ' + cats.map((c, i) => c + ' ' + am1[i]).join(', ') + '.'],
            [yrs[2] + ' amounts: ' + cats.map((c, i) => c + ' ' + am2[i]).join(', ') + '.', 'Суммы ' + yrs[2] + ': ' + cats.map((c, i) => c + ' ' + am2[i]).join(', ') + '.'],
            ['Increases: ' + cats.map((c, i) => c + ' ' + fmt.num(dd[i])).join(', ') + '. Largest: ' + ans + '.', 'Приросты: ' + cats.map((c, i) => c + ' ' + fmt.num(dd[i])).join(', ') + '. Наибольший: ' + ans + '.'],
          ], [
            ['The biggest gain in percentage points is not the biggest gain in money: the total changed between the years, which stretches or shrinks every amount.', 'Наибольший прирост доли в пунктах — не обязательно наибольший прирост в деньгах: итог изменился между годами и растянул или сжал все суммы.'],
            ['If the total grows a lot, even a category whose share fell slightly may have a higher amount.', 'Если итог сильно вырос, то даже категория с немного упавшей долей может получить большую сумму.'],
          ]),
        };
      }
      if (q === 4) {
        const idx = [0, 1, 2, 3, 4], pairs = [];
        idx.forEach((x) => idx.forEach((z) => { if (s2[x] > s2[z]) pairs.push([x, z]); }));
        const [x, z] = r.pick(pairs), ans = ((s2[x] - s2[z]) * T2) / 100;
        const cands = [
          { v: s2[x] - s2[z], tag: 'nr_pp_as_units' },
          { v: ((s2[x] - s2[z]) * T1) / 100, tag: 'nr_wrong_total' },
          { v: ((s2[x] + s2[z]) * T2) / 100, tag: 'nr_summed' },
          { v: ((s1[x] - s1[z]) * T2) / 100, tag: 'nr_wrong_year_share' },
        ];
        return {
          params: Object.assign({ k: 'diff2', x, z }, base),
          stem: T(r.pick(['In ' + yrs[2] + ', how many more ' + u + ' were allocated to "' + cats[x] + '" than to "' + cats[z] + '"?', 'What was, in ' + yrs[2] + ', the difference in ' + u + ' between "' + cats[x] + '" and "' + cats[z] + '"?'])),
          choices: numOpts(r, ans, cands, (v) => fmt.num(v, 1), 5),
          hint: T('Subtract the two shares first, then take that percentage of the total of ' + yrs[2] + '.', 'Сначала вычтите две доли, затем возьмите этот процент от итога ' + yrs[2] + '.'),
          sol: sl('(' + s2[x] + '% − ' + s2[z] + '%) of ' + T2 + ' = ' + ans + '.', '(' + s2[x] + '% − ' + s2[z] + '%) от ' + T2 + ' = ' + ans + '.', [
            [cats[x] + ' ' + s2[x] + '%, ' + cats[z] + ' ' + s2[z] + '% in ' + yrs[2] + '.', cats[x] + ' ' + s2[x] + '%, ' + cats[z] + ' ' + s2[z] + '% в ' + yrs[2] + '.'],
            ['Gap = ' + (s2[x] - s2[z]) + '% of the total ' + T2 + '.', 'Разрыв = ' + (s2[x] - s2[z]) + '% от итога ' + T2 + '.'],
            [T2 + ' × ' + fmt.num((s2[x] - s2[z]) / 100, 2) + ' = ' + ans + '.', T2 + ' × ' + fmt.num((s2[x] - s2[z]) / 100, 2) + ' = ' + ans + '.'],
          ], [
            ['Both items belong to the same total, so you can subtract the percentages first and apply the total once; it saves one multiplication.', 'Обе статьи относятся к одному итогу, поэтому можно сначала вычесть проценты и применить итог один раз — это экономит умножение.'],
            ['The result of the subtraction of two percentages is still a percentage (of the total), not an amount in ' + u + '.', 'Разность двух процентов — всё ещё процент (от итога), а не сумма в ' + u + '.'],
          ]),
        };
      }
      const i = r.int(0, 4), ys = r.pick([0, 1]);
      const cands = [
        { v: (s1[i] * T1) / 100, tag: 'nr_np_y1' },
        { v: (s2[i] * T2) / 100, tag: 'nr_np_y2' },
        { v: s2[i], tag: 'nr_np_share' },
        { v: ((s1[i] * T1) / 100 + (s2[i] * T2) / 100) / 2, tag: 'nr_np_avg' },
      ];
      return {
        params: Object.assign({ k: 'np', i }, base),
        stem: T(sc.np + ' "' + cats[i] + '" in ' + yrs[0] + ' (' + u + ')?'),
        choices: npOpts(r, cands, (v) => fmt.num(v, 1), 5),
        hint: T('To get an amount from a percentage you need the total of that very year.', 'Чтобы получить сумму из процента, нужен итог именно этого года.'),
        sol: sl('The total of ' + yrs[0] + ' is not given, so the amount cannot be found.', 'Итог за ' + yrs[0] + ' не дан, поэтому сумму найти нельзя.', [
          ['Totals are given only for ' + yrs[1] + ' (' + T1 + ') and ' + yrs[2] + ' (' + T2 + ').', 'Итоги даны только за ' + yrs[1] + ' (' + T1 + ') и ' + yrs[2] + ' (' + T2 + ').'],
          ['An amount = share × total of that year; the total of ' + yrs[0] + ' is unknown.', 'Сумма = доля × итог этого года; итог за ' + yrs[0] + ' неизвестен.'],
          ['Answer: "It is not possible to answer on the basis of the data provided".', 'Ответ: «Ответить на основе приведённых данных нельзя».'],
        ], [DET_NP, DET_NP_NUM]),
      };
    },
    check(p) {
      const { cats, s1, s2, T1, T2 } = p, K = p.k, n = cats.length;
      const amt = (s, T_) => s.map((x) => (x * T_) / 100);
      const A1 = amt(s1, T1), A2 = amt(s2, T2);
      const rankOf = (arr) => arr.map((_, i) => i).sort((x, y) => arr[y] - arr[x] || x - y);
      const pc = (a, b) => (100 * (b - a)) / a;
      const i = p.i;
      if (K === 'amount') return { answer: (T2 * s2[i]) / 100, mistakes: { nr_share_as_amount: s2[i], nr_wrong_total: (T1 * s2[i]) / 100, nr_wrong_year_share: (T2 * s1[i]) / 100, nr_complement: (T2 * (100 - s2[i])) / 100, nr_np: 'NP' } };
      if (K === 'amtchg') return { answer: pc(A1[i], A2[i]), mistakes: { nr_share_rel: pc(s1[i], s2[i]), nr_pp_as_pct: s2[i] - s1[i], nr_total_growth: pc(T1, T2), nr_wrong_base: (100 * (A2[i] - A1[i])) / A2[i], nr_ratio_as_change: pc(A1[i], A2[i]) + 100, nr_np: 'NP' } };
      if (K === 'pp') return { answer: s2[i] - s1[i], mistakes: { nr_pct_not_pp: pc(s1[i], s2[i]), nr_amount_pct: pc(A1[i], A2[i]), nr_sign: s1[i] - s2[i], nr_amount_diff: A2[i] - A1[i], nr_np: 'NP' } };
      if (K === 'maxinc') {
        const o = rankOf(A2.map((v, k) => v - A1[k]));
        return { answer: cats[o[0]], mistakes: { nr_pp_gain: cats[rankOf(s2.map((v, k) => v - s1[k]))[0]], nr_pct_gain: cats[rankOf(A2.map((v, k) => v / A1[k]))[0]], nr_biggest_y2: cats[rankOf(s2)[0]], nr_second: cats[o[1]], nr_smallest: cats[o[4]], nr_third: cats[o[2]], nr_np: 'NP' } };
      }
      if (K === 'diff2') {
        const { x, z } = p;
        return { answer: ((s2[x] - s2[z]) / 100) * T2, mistakes: { nr_pp_as_units: s2[x] - s2[z], nr_wrong_total: ((s2[x] - s2[z]) / 100) * T1, nr_summed: A2[x] + A2[z], nr_wrong_year_share: ((s1[x] - s1[z]) / 100) * T2, nr_np: 'NP' } };
      }
      return { answer: 'NP', mistakes: { nr_np_y1: A1[i], nr_np_y2: A2[i], nr_np_share: s2[i], nr_np_avg: (A1[i] + A2[i]) / 2 } };
    },
  });

  // ======================================================================================================
  // 4. Two sources: units table + price chart
  // ======================================================================================================
  const D_SC = [
    { title: 'Bicycles sold (thousand units)', ptitle: 'Price per bicycle (€)', prods: ['City', 'Mountain', 'Road', 'Electric'], thing: 'bicycles', y: ['2022', '2023'], np: (p, y) => 'What was the profit made on ' + p + ' bicycles in ' + y + ' (€ thousand)?' },
    { title: 'Smartphones sold (thousand units)', ptitle: 'Price per smartphone (€)', prods: ['Alpha', 'Beta', 'Gamma', 'Delta'], thing: 'smartphones', y: ['2022', '2023'], np: (p, y) => 'What was the profit made on the ' + p + ' smartphones in ' + y + ' (€ thousand)?' },
    { title: 'Bakery items sold (thousand pieces)', ptitle: 'Price per piece (cents)', prods: ['Bread', 'Croissant', 'Cake', 'Biscuits'], thing: 'items', y: ['March', 'April'], np: (p, y) => 'What was the profit made on ' + p + ' in ' + y + ' (thousand cents)?' },
    { title: 'Board games sold (thousand copies)', ptitle: 'Price per copy (€)', prods: ['Strategy', 'Party', 'Family', 'Quiz'], thing: 'games', y: ['2022', '2023'], np: (p, y) => 'What was the profit made on ' + p + ' games in ' + y + ' (€ thousand)?' },
  ];

  BP.register({
    id: 'nr.units_price',
    topic: 'data',
    type: T('Two sources: units table + price chart (revenue, weighted average)', 'Два источника: таблица количества + график цен (выручка, средневзвешенное)'),
    questions: 7,
    context(r, diff) {
      const sc = r.pick(D_SC), n = 4;
      let ok = null;
      for (let t = 0; t < 6000 && !ok; t++) {
        const u2 = [10, 10, 10, 10]; for (let k = 0; k < 12; k++) u2[r.int(0, 3)] += 5;
        const u1 = u2.map((x) => Math.max(5, x + r.pick([-15, -10, -5, 5, 10, 15])));
        const pr = r.shuffle([10, 15, 20, 25, 30, 35, 40, 45, 50, 60]).slice(0, n);
        const rev2 = u2.map((x, i) => x * pr[i]), rev1 = u1.map((x, i) => x * pr[i]);
        if (!um(rev2) || amax(rev2) === amax(u2) || amax(rev2) === amax(pr) || !um(rev1)) continue;
        ok = { u1, u2, pr, rev2 };
      }
      if (!ok) throw new Error('no dataset');
      const tb = BP.chart.table(['Product', 'Units sold ' + sc.y[0], 'Units sold ' + sc.y[1]], sc.prods.map((p, i) => [p, intTxt(ok.u1[i]), intTxt(ok.u2[i])]));
      const bar = BP.chart.bar(sc.prods, [{ name: sc.ptitle, data: ok.pr }]);
      return { fig: BP.chart.figure('Table 1. ' + sc.title + ', and Figure 1. ' + sc.ptitle + ' (the same in both periods)', tb, bar), sc, d: ok };
    },
    make(r, diff, ctx, q) {
      const { sc, d } = ctx, { u1, u2, pr } = d, P = sc.prods, n = P.length, y = sc.y;
      const rev = (u) => u.map((x, i) => x * pr[i]);
      const R1 = rev(u1), R2 = rev(u2), tot2 = sumOf(R2);
      const base = { P, u1, u2, pr };
      const rk = (v) => v.map((x, i) => [x, i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map((x) => x[1]);
      const unitTxt = intTxt;
      if (q === 0) {
        const i = r.int(0, n - 1), ans = u2[i] * pr[i];
        const cands = [
          { v: u2[i], tag: 'nr_units_only' },
          { v: u1[i] * pr[i], tag: 'nr_wrong_year' },
          { v: pr[i], tag: 'nr_price_only' },
          { v: u2[i] + pr[i], tag: 'nr_sum_units_price' },
        ];
        return {
          params: Object.assign({ k: 'rev', i }, base),
          stem: T(r.pick(['What was the revenue from ' + P[i] + ' ' + sc.thing + ' in ' + y[1] + ' (€ thousand; units are in thousands)?', 'In ' + y[1] + ', the sales revenue of ' + P[i] + ' (in € thousand) was:'])),
          choices: numOpts(r, ans, cands, unitTxt, 50),
          hint: T('Revenue = units sold × price. Take units from the table and the price from the chart.', 'Выручка = количество × цена. Количество берём из таблицы, цену — с графика.'),
          sol: sl(u2[i] + ' × ' + pr[i] + ' = ' + fmt.int(ans) + '.', u2[i] + ' × ' + pr[i] + ' = ' + fmt.int(ans) + '.', [
            ['Units of ' + P[i] + ' in ' + y[1] + ' (table): ' + u2[i] + ' thousand.', 'Количество ' + P[i] + ' в ' + y[1] + ' (таблица): ' + u2[i] + ' тыс.'],
            ['Price of ' + P[i] + ' (chart): ' + pr[i] + '.', 'Цена ' + P[i] + ' (график): ' + pr[i] + '.'],
            ['Revenue = ' + u2[i] + ' × ' + pr[i] + ' = ' + fmt.int(ans) + ' (thousands).', 'Выручка = ' + u2[i] + ' × ' + pr[i] + ' = ' + fmt.int(ans) + ' (тыс.).'],
          ], [
            ['Neither source alone answers the question: the table has no prices and the chart has no volumes. Multi-source questions always need a link like this multiplication.', 'Ни один источник по отдельности не отвечает на вопрос: в таблице нет цен, на графике нет объёмов. Вопросы с несколькими источниками всегда требуют такой связки — умножения.'],
            ['Without a calculator: ' + u2[i] + ' × ' + pr[i] + ' = ' + (u2[i] / 5) + ' × ' + (pr[i] * 5) + ' = ' + fmt.int(ans) + '.', 'Без калькулятора: ' + u2[i] + ' × ' + pr[i] + ' = ' + (u2[i] / 5) + ' × ' + (pr[i] * 5) + ' = ' + fmt.int(ans) + '.'],
          ]),
        };
      }
      if (q === 1) {
        const o = rk(R2), ans = P[o[0]];
        const cands = [
          { v: P[amax(u2)], tag: 'nr_most_units' },
          { v: P[amax(pr)], tag: 'nr_highest_price' },
          { v: P[amax(R1)], tag: 'nr_wrong_year' },
          { v: P[o[1]], tag: 'nr_second' },
          { v: P[o[3]], tag: 'nr_smallest' },
          { v: P[o[2]], tag: 'nr_third' },
        ];
        return {
          params: Object.assign({ k: 'top' }, base),
          stem: T(r.pick(['Which product generated the highest revenue in ' + y[1] + '?', 'In ' + y[1] + ', the largest sales revenue came from:'])),
          choices: catOpts(r, ans, cands, P),
          hint: T('Compute units × price for every product; the best seller by units or by price need not win.', 'Посчитайте количество × цена для каждого товара; лидер по количеству или по цене не обязательно победит.'),
          sol: sl(ans + ': ' + fmt.int(R2[o[0]]) + '.', ans + ': ' + fmt.int(R2[o[0]]) + '.', [
            ['Revenue ' + y[1] + ': ' + P.map((p, i) => p + ' ' + u2[i] + '×' + pr[i] + '=' + fmt.int(R2[i])).join('; ') + '.', 'Выручка ' + y[1] + ': ' + P.map((p, i) => p + ' ' + u2[i] + '×' + pr[i] + '=' + fmt.int(R2[i])).join('; ') + '.'],
            ['The largest is ' + ans + '.', 'Наибольшая у ' + ans + '.'],
          ], [
            ['The product with the most units is cheap, and the dearest product sells few units; the winner is usually neither. This is why the question needs both sources.', 'Товар с наибольшим количеством дёшев, а самый дорогой продаётся мало; победитель обычно ни тот, ни другой. Поэтому нужны оба источника.'],
            ['Estimate first: round the products to nearest tens and compare; calculate exactly only the close ones.', 'Сначала оцените: округлите до десятков и сравните; точно считайте только близкие.'],
          ]),
        };
      }
      if (q === 2) {
        const ans = tot2, avgP = sumOf(pr) / n;
        const cands = [
          { v: avgP * sumOf(u2), tag: 'nr_unweighted_price' },
          { v: sumOf(u2), tag: 'nr_units_sum' },
          { v: sumOf(R1), tag: 'nr_wrong_year' },
          { v: sumOf(pr), tag: 'nr_price_sum' },
        ];
        return {
          params: Object.assign({ k: 'total' }, base),
          stem: T(r.pick(['What was the total revenue of the ' + n + ' products in ' + y[1] + ' (€ thousand)?', 'Adding up all ' + n + ' products, the revenue in ' + y[1] + ' (€ thousand) amounted to:'])),
          choices: numOpts(r, ans, cands, unitTxt, 100),
          hint: T('Multiply units by price product by product, then add.', 'Умножьте количество на цену по каждому товару, затем сложите.'),
          sol: sl(R2.map(fmt.int).join(' + ') + ' = ' + fmt.int(ans) + '.', R2.map(fmt.int).join(' + ') + ' = ' + fmt.int(ans) + '.', [
            [P.map((p, i) => p + ': ' + u2[i] + ' × ' + pr[i] + ' = ' + fmt.int(R2[i])).join('; ') + '.', P.map((p, i) => p + ': ' + u2[i] + ' × ' + pr[i] + ' = ' + fmt.int(R2[i])).join('; ') + '.'],
            ['Total = ' + R2.map(fmt.int).join(' + ') + ' = ' + fmt.int(ans) + '.', 'Итого = ' + R2.map(fmt.int).join(' + ') + ' = ' + fmt.int(ans) + '.'],
          ], [
            ['Using the average price times the total units is only correct when every product sells the same number of units. Here the volumes differ, so it gives a different number.', 'Средняя цена × общее количество верны только при равных объёмах всех товаров. Здесь объёмы разные, поэтому получается другое число.'],
            ['The table also has a ' + y[0] + ' column, which is a distractor: the question asks about ' + y[1] + '.', 'В таблице есть и столбец ' + y[0] + ' — это отвлекающий элемент: вопрос про ' + y[1] + '.'],
          ]),
        };
      }
      if (q === 3) {
        const idx = [0, 1, 2, 3].filter((i) => u1[i] !== u2[i]), i = r.pick(idx), ans = Math.abs(u2[i] - u1[i]) * pr[i];
        const cands = [
          { v: Math.abs(u2[i] - u1[i]), tag: 'nr_units_change' },
          { v: R2[i], tag: 'nr_rev_y2' },
          { v: R1[i] + R2[i], tag: 'nr_rev_sum' },
          { v: Math.abs(u2[i] - u1[i]) + pr[i], tag: 'nr_sum_units_price' },
        ];
        return {
          params: Object.assign({ k: 'revdiff', i }, base),
          stem: T(r.pick(['By how much did the revenue of ' + P[i] + ' differ between ' + y[0] + ' and ' + y[1] + ' (€ thousand)?', 'What is the absolute difference between the ' + y[0] + ' and ' + y[1] + ' revenues of ' + P[i] + ' (€ thousand)?'])),
          choices: numOpts(r, ans, cands, unitTxt, 50),
          hint: T('The price is the same in both periods, so you can multiply the change in units by the price.', 'Цена в обоих периодах одна, поэтому можно умножить изменение количества на цену.'),
          sol: sl('|' + u2[i] + ' − ' + u1[i] + '| × ' + pr[i] + ' = ' + fmt.int(ans) + '.', '|' + u2[i] + ' − ' + u1[i] + '| × ' + pr[i] + ' = ' + fmt.int(ans) + '.', [
            ['Units: ' + u1[i] + ' in ' + y[0] + ', ' + u2[i] + ' in ' + y[1] + '; price ' + pr[i] + ' in both.', 'Количество: ' + u1[i] + ' в ' + y[0] + ', ' + u2[i] + ' в ' + y[1] + '; цена ' + pr[i] + ' в обоих.'],
            ['Change in units = ' + Math.abs(u2[i] - u1[i]) + '.', 'Изменение количества = ' + Math.abs(u2[i] - u1[i]) + '.'],
            ['Difference in revenue = ' + Math.abs(u2[i] - u1[i]) + ' × ' + pr[i] + ' = ' + fmt.int(ans) + '.', 'Разница выручки = ' + Math.abs(u2[i] - u1[i]) + ' × ' + pr[i] + ' = ' + fmt.int(ans) + '.'],
          ], [
            ['Because the price is constant, revenue differences factor: ' + u2[i] + '×' + pr[i] + ' − ' + u1[i] + '×' + pr[i] + ' = (' + u2[i] + ' − ' + u1[i] + ')×' + pr[i] + '. This is one multiplication instead of two.', 'Так как цена постоянна, разность выручек выносится за скобки: ' + u2[i] + '×' + pr[i] + ' − ' + u1[i] + '×' + pr[i] + ' = (' + u2[i] + ' − ' + u1[i] + ')×' + pr[i] + '. Это одно умножение вместо двух.'],
            ['The change in units alone is not an amount of money.', 'Само изменение количества — ещё не сумма в деньгах.'],
          ]),
        };
      }
      if (q === 4) {
        const T_u = sumOf(u2), ans = tot2 / T_u, mx = Math.max(...pr), mn = Math.min(...pr);
        const cands = [
          { v: sumOf(pr) / n, tag: 'nr_unweighted' },
          { v: tot2, tag: 'nr_total_rev' },
          { v: (mx + mn) / 2, tag: 'nr_mid_price' },
          { v: tot2 / n, tag: 'nr_div_n' },
        ];
        return {
          params: Object.assign({ k: 'wavg' }, base),
          stem: T(r.pick(['In ' + y[1] + ', what was the average revenue per unit sold across all ' + n + ' products (€)?', 'Considering all units sold in ' + y[1] + ', the average price actually obtained per unit (€) was:'])),
          choices: numOpts(r, ans, cands, (x) => '€' + fmt.num(x, 2), 5),
          hint: T('Total revenue ÷ total units, not the mean of the four prices.', 'Общая выручка ÷ общее количество, а не среднее четырёх цен.'),
          sol: sl(fmt.int(tot2) + ' ÷ ' + T_u + ' = €' + fmt.num(ans, 2) + '.', fmt.int(tot2) + ' ÷ ' + T_u + ' = €' + fmt.num(ans, 2) + '.', [
            ['Total revenue ' + y[1] + ' = ' + fmt.int(tot2) + ' (thousand €).', 'Общая выручка ' + y[1] + ' = ' + fmt.int(tot2) + ' (тыс. €).'],
            ['Total units ' + y[1] + ' = ' + u2.join(' + ') + ' = ' + T_u + ' (thousand).', 'Всего единиц ' + y[1] + ' = ' + u2.join(' + ') + ' = ' + T_u + ' (тыс.).'],
            ['Average = ' + fmt.int(tot2) + ' ÷ ' + T_u + ' = €' + fmt.num(ans, 2) + '.', 'Среднее = ' + fmt.int(tot2) + ' ÷ ' + T_u + ' = €' + fmt.num(ans, 2) + '.'],
          ], [
            ['This is a weighted average: expensive products that sell few units pull the result less than cheap bestsellers. The simple mean of the prices (€' + fmt.num(sumOf(pr) / n, 2) + ') ignores the volumes.', 'Это средневзвешенное: дорогие товары с малыми продажами влияют меньше, чем дешёвые бестселлеры. Простое среднее цен (€' + fmt.num(sumOf(pr) / n, 2) + ') игнорирует объёмы.'],
            ['Sanity check: the weighted average must lie between the lowest (' + mn + ') and the highest (' + mx + ') price.', 'Проверка: средневзвешенное лежит между наименьшей (' + mn + ') и наибольшей (' + mx + ') ценой.'],
          ]),
        };
      }
      if (q === 5) {
        const i = r.int(0, n - 1);
        const cands = [
          { v: R2[i], tag: 'nr_np_rev' },
          { v: R1[i], tag: 'nr_np_rev_y1' },
          { v: tot2, tag: 'nr_np_total_rev' },
          { v: pr[i], tag: 'nr_np_price' },
        ];
        return {
          params: Object.assign({ k: 'np', i }, base),
          stem: T(sc.np(P[i], y[1])),
          choices: npOpts(r, cands, unitTxt, 50),
          hint: T('Profit needs costs. Are costs anywhere in the table or the chart?', 'Для прибыли нужны затраты. Есть ли они в таблице или на графике?'),
          sol: sl('Profit = revenue − costs, and no costs are given.', 'Прибыль = выручка − затраты, а затрат в данных нет.', [
            ['The table gives units and the chart gives prices; together they give revenue.', 'Таблица даёт количество, график — цены; вместе они дают выручку.'],
            ['Profit also needs the unit cost, which appears nowhere.', 'Для прибыли нужна ещё себестоимость, но её нигде нет.'],
            ['Answer: "It is not possible to answer on the basis of the data provided".', 'Ответ: «Ответить на основе приведённых данных нельзя».'],
          ], [DET_NP, DET_NP_NUM]),
        };
      }
      // q === 6: derived figure with a price rise and a volume fall
      let pick = null;
      for (let t = 0; t < 80 && !pick; t++) {
        const i = r.int(0, n - 1), pp = r.pick([10, 20, 25, 50]), qq = r.pick([10, 20, 25, 50]);
        const val = (u2[i] * (100 - qq) * pr[i] * (100 + pp)) / 10000;
        if (isInt(val) && pp + qq > 20 && pp !== qq) pick = { i, pp, qq, val };
      }
      if (!pick) throw new Error('no clean scenario');
      const { i, pp, qq, val } = pick;
      const cands = [
        { v: (R2[i] * (100 + pp - qq)) / 100, tag: 'nr_added_changes' },
        { v: (R2[i] * (100 + pp)) / 100, tag: 'nr_price_change_only' },
        { v: (R2[i] * (100 - qq)) / 100, tag: 'nr_units_change_only' },
        { v: (R2[i] * (100 - pp) * (100 + qq)) / 10000, tag: 'nr_reversed' },
      ];
      return {
        params: Object.assign({ k: 'scen', i, pp, qq }, base),
        stem: T('Suppose that in the next period the price of ' + P[i] + ' rises by ' + pp + '% and the units sold fall by ' + qq + '% compared with ' + y[1] + '. What would its revenue be (€ thousand)?'),
        choices: numOpts(r, val, cands, (x) => fmt.num(x, 1), 50),
        hint: T('Multiply the two factors; do not add the two percentages.', 'Перемножайте два множителя; проценты не складывайте.'),
        sol: sl(u2[i] + '×' + fmt.num(1 - qq / 100, 2) + ' × ' + pr[i] + '×' + fmt.num(1 + pp / 100, 2) + ' = ' + fmt.num(val, 1) + '.', u2[i] + '×' + fmt.num(1 - qq / 100, 2) + ' × ' + pr[i] + '×' + fmt.num(1 + pp / 100, 2) + ' = ' + fmt.num(val, 1) + '.', [
          ['Now: ' + u2[i] + ' thousand units at ' + pr[i] + ' → revenue ' + fmt.int(R2[i]) + '.', 'Сейчас: ' + u2[i] + ' тыс. единиц по ' + pr[i] + ' → выручка ' + fmt.int(R2[i]) + '.'],
          ['New units = ' + u2[i] + ' × ' + fmt.num(1 - qq / 100, 2) + ' = ' + fmt.num((u2[i] * (100 - qq)) / 100, 2) + '; new price = ' + pr[i] + ' × ' + fmt.num(1 + pp / 100, 2) + ' = ' + fmt.num((pr[i] * (100 + pp)) / 100, 2) + '.', 'Новое количество = ' + u2[i] + ' × ' + fmt.num(1 - qq / 100, 2) + ' = ' + fmt.num((u2[i] * (100 - qq)) / 100, 2) + '; новая цена = ' + pr[i] + ' × ' + fmt.num(1 + pp / 100, 2) + ' = ' + fmt.num((pr[i] * (100 + pp)) / 100, 2) + '.'],
          ['Revenue = ' + fmt.num((u2[i] * (100 - qq)) / 100, 2) + ' × ' + fmt.num((pr[i] * (100 + pp)) / 100, 2) + ' = ' + fmt.num(val, 1) + '.', 'Выручка = ' + fmt.num((u2[i] * (100 - qq)) / 100, 2) + ' × ' + fmt.num((pr[i] * (100 + pp)) / 100, 2) + ' = ' + fmt.num(val, 1) + '.'],
        ], [
          ['Revenue is a product, so the two percentage changes multiply: ' + fmt.num(1 + pp / 100, 2) + ' × ' + fmt.num(1 - qq / 100, 2) + ' = ' + fmt.num(((100 + pp) * (100 - qq)) / 10000, 4) + ', not 1 + ' + fmt.num((pp - qq) / 100, 2) + '.', 'Выручка — произведение, поэтому два процентных изменения перемножаются: ' + fmt.num(1 + pp / 100, 2) + ' × ' + fmt.num(1 - qq / 100, 2) + ' = ' + fmt.num(((100 + pp) * (100 - qq)) / 10000, 4) + ', а не 1 + ' + fmt.num((pp - qq) / 100, 2) + '.'],
          ['A rise and a fall of different sizes never cancel exactly; an equal rise and fall (+20%, −20%) gives −4%.', 'Рост и падение разной величины точно не компенсируются; равные рост и падение (+20%, −20%) дают −4%.'],
        ]),
      };
    },
    check(p) {
      const { P, u1, u2, pr } = p, n = P.length, K = p.k;
      const R2 = u2.map((x, i) => x * pr[i]), R1 = u1.map((x, i) => x * pr[i]);
      const desc = (arr) => arr.map((_, i) => i).sort((x, y) => arr[y] - arr[x] || x - y);
      const tot2 = R2.reduce((a, b) => a + b, 0), T_u = u2.reduce((a, b) => a + b, 0);
      const i = p.i;
      if (K === 'rev') return { answer: R2[i], mistakes: { nr_units_only: u2[i], nr_wrong_year: R1[i], nr_price_only: pr[i], nr_sum_units_price: u2[i] + pr[i], nr_np: 'NP' } };
      if (K === 'top') return { answer: P[desc(R2)[0]], mistakes: { nr_most_units: P[desc(u2)[0]], nr_highest_price: P[desc(pr)[0]], nr_wrong_year: P[desc(R1)[0]], nr_second: P[desc(R2)[1]], nr_smallest: P[desc(R2)[3]], nr_third: P[desc(R2)[2]], nr_np: 'NP' } };
      if (K === 'total') return { answer: tot2, mistakes: { nr_unweighted_price: (pr.reduce((a, b) => a + b, 0) / n) * T_u, nr_units_sum: T_u, nr_wrong_year: R1.reduce((a, b) => a + b, 0), nr_price_sum: pr.reduce((a, b) => a + b, 0), nr_np: 'NP' } };
      if (K === 'revdiff') return { answer: Math.abs(R2[i] - R1[i]), mistakes: { nr_units_change: Math.abs(u2[i] - u1[i]), nr_rev_y2: R2[i], nr_rev_sum: R1[i] + R2[i], nr_sum_units_price: Math.abs(u2[i] - u1[i]) + pr[i], nr_np: 'NP' } };
      if (K === 'wavg') return { answer: tot2 / T_u, mistakes: { nr_unweighted: pr.reduce((a, b) => a + b, 0) / n, nr_total_rev: tot2, nr_mid_price: (Math.max(...pr) + Math.min(...pr)) / 2, nr_div_n: tot2 / n, nr_np: 'NP' } };
      if (K === 'np') return { answer: 'NP', mistakes: { nr_np_rev: R2[i], nr_np_rev_y1: R1[i], nr_np_total_rev: tot2, nr_np_price: pr[i] } };
      const { pp, qq } = p, f = (a, b) => (1 + a / 100) * (1 + b / 100);
      return { answer: u2[i] * pr[i] * f(pp, -qq), mistakes: { nr_added_changes: R2[i] * (1 + (pp - qq) / 100), nr_price_change_only: R2[i] * (1 + pp / 100), nr_units_change_only: R2[i] * (1 - qq / 100), nr_reversed: R2[i] * f(-pp, qq), nr_np: 'NP' } };
    },
  });

  // ======================================================================================================
  // 5. "Knowing that: • ... • ..." conditions on top of a table (official graduate style)
  // ======================================================================================================
  const E_SC = [
    { title: 'Production of three fruits by region (tons)', rowHead: 'Region', rows: ['Tuscany', 'Veneto', 'Lazio', 'Sicily'], extra: 'Sardinia', prods: ['Apples', 'Grapes', 'Olives'], whole: 'national', unit: 'tons', what: 'production' },
    { title: 'Output of three components by plant (thousand units)', rowHead: 'Plant', rows: ['Plant A', 'Plant B', 'Plant C', 'Plant D'], extra: 'Plant E', prods: ['Pumps', 'Valves', 'Motors'], whole: 'company-wide', unit: 'thousand units', what: 'output' },
    { title: 'Sales of three drinks by city (thousand litres)', rowHead: 'City', rows: ['Milan', 'Turin', 'Bologna', 'Naples'], extra: 'Florence', prods: ['Water', 'Juice', 'Cola'], whole: 'nationwide', unit: 'thousand litres', what: 'sales' },
  ];
  const E_PRICES = [[2, 3, 5], [3, 2, 4], [4, 5, 2], [5, 2, 3], [2, 4, 3]];
  const E_MUL = [{ k: 2, en: 'double', ru: 'удвоится' }, { k: 0.8, en: 'fall by 20%', ru: 'снизится на 20%' }, { k: 1.5, en: 'rise by 50%', ru: 'вырастет на 50%' }, { k: 1, en: 'stay the same', ru: 'не изменится' }, { k: 0.5, en: 'halve', ru: 'уменьшится вдвое' }];
  const bullets = (lst) => 'Knowing that:\n' + lst.map((x) => '• ' + x).join('\n') + '\n';

  BP.register({
    id: 'nr.knowing_that',
    topic: 'data',
    type: T('"Knowing that" conditions on a table (national totals, projections, chains)', 'Условия «Knowing that» к таблице (общие итоги, прогноз, цепочки)'),
    questions: 6,
    context(r, diff) {
      const sc = r.pick(E_SC), nR = 4, nP = 3;
      let ok = null;
      const pr = r.pick(E_PRICES);
      for (let t = 0; t < 4000 && !ok; t++) {
        const D = Array.from({ length: nR }, () => Array.from({ length: nP }, () => r.int(2, 20) * 10));
        const rev = D.map((x) => sumOf(x.map((v, j) => v * pr[j]))), vol = D.map(sumOf);
        if (!um(rev) || amax(rev) === amax(vol)) continue;
        if (amax(rev) === amax(D.map((x) => x[pr.indexOf(Math.max(...pr))]))) continue;
        ok = D;
      }
      if (!ok) throw new Error('no table');
      const rows = r.shuffle(sc.rows);
      const tb = BP.chart.table([sc.rowHead, ...sc.prods], rows.map((n, i) => [n, ...ok[i].map(intTxt)]));
      return { fig: BP.chart.figure('Table 1. ' + sc.title, tb), sc, rows, D: ok, pr };
    },
    make(r, diff, ctx, q) {
      const { sc, rows, D, pr } = ctx, P = sc.prods, nR = rows.length, nP = P.length, w = sc.whole, u = sc.unit;
      const colSum = (j) => D.reduce((a, x) => a + x[j], 0);
      const base = { rows, P, D, pr };
      const rk = (v) => v.map((x, i) => [x, i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).map((x) => x[1]);
      if (q === 0) {
        const j = r.int(0, nP - 1), X = r.pick(diff === 3 ? [20, 25, 40, 50, 80] : [20, 25, 40, 50]), s = colSum(j), ans = (s * 100) / X;
        const cands = [
          { v: (s * X) / 100, tag: 'nr_multiply' },
          { v: s, tag: 'nr_sum_only' },
          { v: ans - s, tag: 'nr_rest' },
          { v: (s * 100) / (100 - X), tag: 'nr_100_minus' },
        ];
        return {
          params: Object.assign({ k: 'nat', j, X }, base),
          stem: T(bullets(['the four ' + sc.rowHead.toLowerCase() + 's in the table together account for ' + X + '% of the ' + w + ' ' + sc.what + ' of ' + P[j].toLowerCase()]) + 'what is the ' + w + ' ' + sc.what + ' of ' + P[j].toLowerCase() + ' (' + u + ')?'),
          choices: numOpts(r, ans, cands, intTxt, 10),
          hint: T('The table covers only a part (X%) of the whole; the whole is the part divided by X%.', 'Таблица покрывает лишь часть (X%) целого; целое = часть ÷ X%.'),
          sol: sl(s + ' ÷ ' + fmt.num(X / 100, 2) + ' = ' + fmt.int(ans) + '.', s + ' ÷ ' + fmt.num(X / 100, 2) + ' = ' + fmt.int(ans) + '.', [
            ['Sum of ' + P[j].toLowerCase() + ' in the table = ' + D.map((x) => x[j]).join(' + ') + ' = ' + s + '.', 'Сумма по ' + P[j].toLowerCase() + ' в таблице = ' + D.map((x) => x[j]).join(' + ') + ' = ' + s + '.'],
            ['This is ' + X + '% of the ' + w + ' figure.', 'Это ' + X + '% общего значения.'],
            ['Whole = ' + s + ' ÷ ' + fmt.num(X / 100, 2) + ' = ' + fmt.int(ans) + '.', 'Целое = ' + s + ' ÷ ' + fmt.num(X / 100, 2) + ' = ' + fmt.int(ans) + '.'],
          ], [
            ['"Part = X% of whole" means whole = part ÷ X%. Multiplying by X% would give a number smaller than the part, which is impossible for a whole.', '«Часть = X% от целого» значит целое = часть ÷ X%. Умножение на X% дало бы число меньше части — для целого это невозможно.'],
            ['Sanity check: ' + X + '% of ' + fmt.int(ans) + ' = ' + s + '.', 'Проверка: ' + X + '% от ' + fmt.int(ans) + ' = ' + s + '.'],
          ]),
        };
      }
      if (q === 1) {
        let pick = null;
        for (let t = 0; t < 80 && !pick; t++) {
          const j = r.int(0, nP - 1), k = (j + r.int(1, nP - 1)) % nP, X = r.pick([20, 25, 40, 50]), Y = r.pick([20, 25, 40, 50]);
          if (X !== Y && (colSum(j) * 100) / X - (colSum(k) * 100) / Y > 0) pick = { j, k, X, Y };
        }
        if (!pick) throw new Error('no pair');
        const { j, k, X, Y } = pick, sj = colSum(j), sk = colSum(k), ans = (sj * 100) / X - (sk * 100) / Y;
        const cands = [
          { v: sj - sk, tag: 'nr_diff_sums' },
          { v: (sj * 100) / Y - (sk * 100) / X, tag: 'nr_swapped_pct' },
          { v: (sj * 100) / X + (sk * 100) / Y, tag: 'nr_sum_nats' },
          { v: (sj * X) / 100 - (sk * Y) / 100, tag: 'nr_multiply' },
        ];
        return {
          params: Object.assign({ k: 'natdiff', j, kk: k, X, Y }, base),
          stem: T(bullets(['the ' + P[j].toLowerCase() + ' produced in the four ' + sc.rowHead.toLowerCase() + 's of the table are ' + X + '% of the ' + w + ' ' + sc.what + ' of ' + P[j].toLowerCase(), 'the ' + P[k].toLowerCase() + ' produced in the same four ' + sc.rowHead.toLowerCase() + 's are ' + Y + '% of the ' + w + ' ' + sc.what + ' of ' + P[k].toLowerCase()]) + 'by how much (' + u + ') does the ' + w + ' ' + sc.what + ' of ' + P[j].toLowerCase() + ' exceed that of ' + P[k].toLowerCase() + '?'),
          choices: numOpts(r, ans, cands, intTxt, 10),
          hint: T('Find each national figure first (part ÷ percentage), then subtract.', 'Сначала найдите каждое общее значение (часть ÷ процент), потом вычтите.'),
          sol: sl(fmt.int((sj * 100) / X) + ' − ' + fmt.int((sk * 100) / Y) + ' = ' + fmt.int(ans) + '.', fmt.int((sj * 100) / X) + ' − ' + fmt.int((sk * 100) / Y) + ' = ' + fmt.int(ans) + '.', [
            [P[j] + ' in the table: ' + sj + ' → whole ' + sj + ' ÷ ' + fmt.num(X / 100, 2) + ' = ' + fmt.int((sj * 100) / X) + '.', P[j] + ' в таблице: ' + sj + ' → целое ' + sj + ' ÷ ' + fmt.num(X / 100, 2) + ' = ' + fmt.int((sj * 100) / X) + '.'],
            [P[k] + ' in the table: ' + sk + ' → whole ' + sk + ' ÷ ' + fmt.num(Y / 100, 2) + ' = ' + fmt.int((sk * 100) / Y) + '.', P[k] + ' в таблице: ' + sk + ' → целое ' + sk + ' ÷ ' + fmt.num(Y / 100, 2) + ' = ' + fmt.int((sk * 100) / Y) + '.'],
            ['Difference = ' + fmt.int(ans) + '.', 'Разница = ' + fmt.int(ans) + '.'],
          ], [
            ['Each bullet attaches its percentage to ONE product. Swapping the percentages is easy when the two bullets are worded almost identically; underline the product in each bullet.', 'Каждый пункт привязывает свой процент к ОДНОМУ продукту. Поменять проценты местами легко, когда пункты сформулированы почти одинаково; подчёркивайте продукт в каждом пункте.'],
            ['The two sums of the table are not comparable on their own: they cover different shares of their wholes.', 'Две суммы из таблицы сами по себе несравнимы: они покрывают разные доли своих целых.'],
          ]),
        };
      }
      if (q === 2) {
        let pick = null;
        for (let t = 0; t < 200 && !pick; t++) {
          const i = r.int(0, nR - 1), ms = [r.pick(E_MUL), r.pick(E_MUL), r.pick(E_MUL)];
          const ok = ms.every((m, j) => isInt(D[i][j] * m.k)) && new Set(ms.map((m) => m.k)).size === 3 && ms.some((m) => m.k < 1) && ms.some((m) => m.k === 1);
          if (ok) pick = { i, ms };
        }
        if (!pick) throw new Error('no multipliers');
        const { i, ms } = pick, nw = D[i].map((v, j) => v * ms[j].k), ans = sumOf(nw), i2 = (i + 1) % nR;
        const bad = (k) => (k < 1 ? 2 - k : k);
        const cands = [
          { v: sumOf(D[i]), tag: 'nr_original_total' },
          { v: sumOf(nw.filter((v, j) => ms[j].k !== 1)), tag: 'nr_only_changed' },
          { v: sumOf(D[i].map((v, j) => v * bad(ms[j].k))), tag: 'nr_fall_as_rise' },
          { v: sumOf(D[i2].map((v, j) => v * ms[j].k)), tag: 'nr_wrong_region' },
        ];
        const phr = (m, j) => 'next year the ' + sc.what + ' of ' + P[j].toLowerCase() + ' will ' + m.en;
        return {
          params: Object.assign({ k: 'proj', i, mk: ms.map((m) => m.k) }, base),
          stem: T(bullets(ms.map((m, j) => phr(m, j))) + 'what will the total ' + sc.what + ' of the three products in ' + rows[i] + ' be next year, assuming the same changes apply there (' + u + ')?'),
          choices: numOpts(r, ans, cands, (x) => fmt.num(x, 1), 10),
          hint: T('Apply each change to its own product in the ' + rows[i] + ' row, then add.', 'Примените каждое изменение к своему продукту в строке ' + rows[i] + ', затем сложите.'),
          sol: sl(nw.map((v) => fmt.num(v)).join(' + ') + ' = ' + fmt.num(ans) + '.', nw.map((v) => fmt.num(v)).join(' + ') + ' = ' + fmt.num(ans) + '.', [
            [rows[i] + ' now: ' + D[i].map((v, j) => P[j] + ' ' + v).join(', ') + '.', rows[i] + ' сейчас: ' + D[i].map((v, j) => P[j] + ' ' + v).join(', ') + '.'],
            ['Next year: ' + D[i].map((v, j) => P[j] + ' ' + v + ' × ' + ms[j].k + ' = ' + fmt.num(nw[j])).join('; ') + '.', 'В следующем году: ' + D[i].map((v, j) => P[j] + ' ' + v + ' × ' + ms[j].k + ' = ' + fmt.num(nw[j])).join('; ') + '.'],
            ['Total = ' + fmt.num(ans) + '.', 'Итого = ' + fmt.num(ans) + '.'],
          ], [
            ['The product that "stays the same" still belongs in the total. Leaving it out is the typical slip when the conditions mention only changes.', 'Продукт, который «не меняется», всё равно входит в итог. Пропустить его — типичная ошибка, когда в условиях перечислены только изменения.'],
            ['"Double" is ×2, "halve" is ×0.5, "fall by 20%" is ×0.8: write the multipliers before multiplying.', '«Удвоится» — ×2, «вдвое меньше» — ×0,5, «снизится на 20%» — ×0,8: сначала запишите множители.'],
          ]),
        };
      }
      if (q === 3) {
        const rev = D.map((x) => sumOf(x.map((v, j) => v * pr[j]))), o = rk(rev), vol = D.map(sumOf);
        const topP = pr.indexOf(Math.max(...pr)), ans = rows[o[0]];
        const cands = [
          { v: rows[amax(vol)], tag: 'nr_most_volume' },
          { v: rows[amax(D.map((x) => x[topP]))], tag: 'nr_best_top_product' },
          { v: rows[o[1]], tag: 'nr_second' },
          { v: rows[o[nR - 1]], tag: 'nr_lowest' },
          { v: rows[o[2]], tag: 'nr_third' },
        ];
        return {
          params: Object.assign({ k: 'rev' }, base),
          stem: T(bullets(P.map((p, j) => 'the price of ' + p.toLowerCase() + ' is €' + pr[j] + ' per unit')) + 'which ' + sc.rowHead.toLowerCase() + ' obtains the highest revenue from the three products together?'),
          choices: catOpts(r, ans, cands, rows),
          hint: T('Revenue of a row = Σ (amount × price). Compute all four rows.', 'Выручка строки = Σ (количество × цена). Посчитайте все четыре строки.'),
          sol: sl(ans + ': ' + fmt.int(rev[o[0]]) + '.', ans + ': ' + fmt.int(rev[o[0]]) + '.', [
            ['Revenue per row: ' + rows.map((x, i) => x + ' ' + D[i].map((v, j) => v + '×' + pr[j]).join('+') + ' = ' + fmt.int(rev[i])).join('; ') + '.', 'Выручка по строкам: ' + rows.map((x, i) => x + ' ' + D[i].map((v, j) => v + '×' + pr[j]).join('+') + ' = ' + fmt.int(rev[i])).join('; ') + '.'],
            ['The highest is ' + ans + '.', 'Наибольшая у ' + ans + '.'],
          ], [
            ['The row with the largest total volume is not the winner when it concentrates on the cheapest product. Prices turn volumes into money, and the prices differ.', 'Строка с наибольшим суммарным объёмом не побеждает, если сосредоточена на самом дешёвом продукте. Цены превращают объёмы в деньги, а цены различаются.'],
            ['A good way to save time: compare rows by differences first, only the close ones need a full computation.', 'Чтобы сэкономить время, сравнивайте строки по разностям; полный расчёт нужен только для близких.'],
          ]),
        };
      }
      if (q === 4) {
        const j = r.int(0, nP - 1), k = (j + r.int(1, nP - 1)) % nP, X = r.pick([20, 25, 40, 50]), sj = colSum(j), sk = colSum(k);
        const cands = [
          { v: (sj * 100) / X, tag: 'nr_np_wrong_ratio' },
          { v: sj, tag: 'nr_np_sumregions' },
          { v: (sk * 100) / X, tag: 'nr_np_natother' },
          { v: (sj * X) / 100, tag: 'nr_np_multiply' },
        ];
        return {
          params: Object.assign({ k: 'np', j, kk: k, X }, base),
          stem: T(bullets(['the ' + P[k].toLowerCase() + ' produced in the four ' + sc.rowHead.toLowerCase() + 's of the table are ' + X + '% of the ' + w + ' ' + sc.what + ' of ' + P[k].toLowerCase()]) + 'what is the ' + w + ' ' + sc.what + ' of ' + P[j].toLowerCase() + ' (' + u + ')?'),
          choices: npOpts(r, cands, intTxt, 10),
          hint: T('Which product does the percentage refer to? Is it the one the question asks about?', 'К какому продукту относится процент? Это тот же продукт, о котором спрашивают?'),
          sol: sl('The condition concerns ' + P[k].toLowerCase() + ', not ' + P[j].toLowerCase() + '.', 'Условие относится к ' + P[k].toLowerCase() + ', а не к ' + P[j].toLowerCase() + '.', [
            ['The only percentage given links the table to the ' + w + ' figure of ' + P[k].toLowerCase() + '.', 'Единственный заданный процент связывает таблицу с общим значением по ' + P[k].toLowerCase() + '.'],
            ['Nothing is said about how the ' + P[j].toLowerCase() + ' of the table relate to their ' + w + ' total.', 'Ничего не сказано о том, как ' + P[j].toLowerCase() + ' из таблицы соотносятся со своим общим итогом.'],
            ['Answer: "It is not possible to answer on the basis of the data provided".', 'Ответ: «Ответить на основе приведённых данных нельзя».'],
          ], [DET_NP, DET_NP_NUM]),
        };
      }
      // q === 5: chain through a region that is not in the table
      let pick = null;
      for (let t = 0; t < 200 && !pick; t++) {
        const i1 = r.int(0, nR - 1), i2 = r.int(0, nR - 1), c1 = r.int(0, nP - 1), c2 = r.int(0, nP - 1), a = D[i1][c1], b = D[i2][c2];
        if (b % 20 || a === 0) continue;
        const jA = r.int(0, nP - 1), jB = (jA + 1) % nP, jC = (jA + 2) % nP, C = r.int(2, 12) * 10, tot = a + b / 2 + C;
        if (C < 1) continue;
        pick = { i1, i2, c1, c2, jA, jB, jC, C, tot, a, b };
      }
      if (!pick) throw new Error('no chain');
      const { i1, i2, c1, c2, jA, jB, jC, C, tot, a, b } = pick, ex = sc.extra;
      const wrongCell = D[i1][(c1 + 1) % nP];
      const cands = [
        { v: tot - a - b, tag: 'nr_forgot_half' },
        { v: tot - wrongCell - b / 2, tag: 'nr_wrong_cell' },
        { v: a + b / 2, tag: 'nr_no_subtract' },
        { v: tot - a, tag: 'nr_only_one' },
      ];
      return {
        params: Object.assign({ k: 'chain', i1, i2, c1, c2, tot }, base),
        stem: T(bullets(['the ' + sc.what + ' of ' + P[jA].toLowerCase() + ' in ' + ex + ' equals the ' + sc.what + ' of ' + P[c1].toLowerCase() + ' in ' + rows[i1], 'the ' + sc.what + ' of ' + P[jB].toLowerCase() + ' in ' + ex + ' is half of the ' + sc.what + ' of ' + P[c2].toLowerCase() + ' in ' + rows[i2], 'the three products together in ' + ex + ' total ' + tot + ' ' + u]) + 'what is the ' + sc.what + ' of ' + P[jC].toLowerCase() + ' in ' + ex + ' (' + u + ')?'),
        choices: numOpts(r, C, cands, intTxt, 10),
        hint: T('Read the two known quantities off the table first, then subtract from the total.', 'Сначала считайте две известные величины из таблицы, затем вычтите их из общего итога.'),
        sol: sl(tot + ' − ' + a + ' − ' + b / 2 + ' = ' + C + '.', tot + ' − ' + a + ' − ' + b / 2 + ' = ' + C + '.', [
          [P[jA] + ' in ' + ex + ' = ' + P[c1] + ' in ' + rows[i1] + ' = ' + a + '.', P[jA] + ' в ' + ex + ' = ' + P[c1] + ' в ' + rows[i1] + ' = ' + a + '.'],
          [P[jB] + ' in ' + ex + ' = ' + b + ' ÷ 2 = ' + b / 2 + ' (' + P[c2] + ' in ' + rows[i2] + ' is ' + b + ').', P[jB] + ' в ' + ex + ' = ' + b + ' ÷ 2 = ' + b / 2 + ' (' + P[c2] + ' в ' + rows[i2] + ' — ' + b + ').'],
          [P[jC] + ' = ' + tot + ' − ' + a + ' − ' + b / 2 + ' = ' + C + '.', P[jC] + ' = ' + tot + ' − ' + a + ' − ' + b / 2 + ' = ' + C + '.'],
        ], [
          ['The bullets refer to the table by region AND product; the product named in the bullet need not be the one of the same name in ' + ex + '. Read each lookup carefully (row first, then column).', 'Пункты ссылаются на таблицу по региону И продукту; продукт, названный в пункте, не обязан совпадать с одноимённым продуктом в ' + ex + '. Читайте каждый поиск внимательно (сначала строка, потом столбец).'],
          ['"Half of" is easy to drop; then the result is too small by ' + b / 2 + '.', '«Половина» легко теряется; тогда результат занижен на ' + b / 2 + '.'],
        ]),
      };
    },
    check(p) {
      const { rows, P, D, pr } = p, nR = rows.length, nP = P.length, K = p.k;
      const col = (j) => D.reduce((a, x) => a + x[j], 0);
      const idx = (arr) => arr.map((_, i) => i).sort((x, y) => arr[y] - arr[x] || x - y);
      if (K === 'nat') { const s = col(p.j); return { answer: s / (p.X / 100), mistakes: { nr_multiply: (s * p.X) / 100, nr_sum_only: s, nr_rest: s / (p.X / 100) - s, nr_100_minus: s / (1 - p.X / 100), nr_np: 'NP' } }; }
      if (K === 'natdiff') {
        const sj = col(p.j), sk = col(p.kk), { X, Y } = p;
        return { answer: sj / (X / 100) - sk / (Y / 100), mistakes: { nr_diff_sums: sj - sk, nr_swapped_pct: sj / (Y / 100) - sk / (X / 100), nr_sum_nats: sj / (X / 100) + sk / (Y / 100), nr_multiply: sj * (X / 100) - sk * (Y / 100), nr_np: 'NP' } };
      }
      if (K === 'proj') {
        const i = p.i, mk = p.mk, calc = (row, f) => row.map((v, j) => v * f(mk[j])).reduce((a, b) => a + b, 0);
        const keep = D[i].map((v, j) => (mk[j] !== 1 ? v * mk[j] : 0)).reduce((a, b) => a + b, 0);
        return { answer: calc(D[i], (m) => m), mistakes: { nr_original_total: calc(D[i], () => 1), nr_only_changed: keep, nr_fall_as_rise: calc(D[i], (m) => (m < 1 ? 2 - m : m)), nr_wrong_region: calc(D[(i + 1) % nR], (m) => m), nr_np: 'NP' } };
      }
      if (K === 'rev') {
        const rev = D.map((x) => x.reduce((a, v, j) => a + v * pr[j], 0)), vol = D.map((x) => x.reduce((a, b) => a + b, 0)), o = idx(rev), tp = pr.indexOf(Math.max(...pr));
        return { answer: rows[o[0]], mistakes: { nr_most_volume: rows[idx(vol)[0]], nr_best_top_product: rows[idx(D.map((x) => x[tp]))[0]], nr_second: rows[o[1]], nr_lowest: rows[o[nR - 1]], nr_third: rows[o[2]], nr_np: 'NP' } };
      }
      if (K === 'np') { const sj = col(p.j), sk = col(p.kk), X = p.X; return { answer: 'NP', mistakes: { nr_np_wrong_ratio: sj / (X / 100), nr_np_sumregions: sj, nr_np_natother: sk / (X / 100), nr_np_multiply: sj * (X / 100) } }; }
      const a = D[p.i1][p.c1], b = D[p.i2][p.c2], wrong = D[p.i1][(p.c1 + 1) % nP], tot = p.tot;
      return { answer: tot - a - b / 2, mistakes: { nr_forgot_half: tot - a - b, nr_wrong_cell: tot - wrong - b / 2, nr_no_subtract: a + b / 2, nr_only_one: tot - a, nr_np: 'NP' } };
    },
  });
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
