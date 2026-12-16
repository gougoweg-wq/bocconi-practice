/* Statistics templates: central tendency, missing values, mean updates, weighted means, spread,
   linear transformations, histograms and box plots. */
(function (BP) {
  'use strict';
  const { T, fmt, S } = BP;
  const M = BP.m;
  const sl = (se, sr, steps, det) => S(T(se, sr), steps.map((x) => T(x[0], x[1])), det.map((x) => T(x[0], x[1])));
  const rd = (x) => M.round(x, 6);
  const num = (x) => fmt.num(x, 2);
  const int0 = (x) => fmt.int(x);
  const sum = (a) => a.reduce((s, x) => s + x, 0);
  const list = (a) => a.map((x) => fmt.num(x)).join(', ');
  const plus = (a) => a.map((x) => fmt.num(x)).join(' + ');
  /** correct choice + 4 distractors from tagged candidates [{v, tag}] (values below opts.min, default 0, are dropped) */
  const mk = (r, ans, cands, show, opts = {}) => {
    const lo = opts.min !== undefined ? opts.min : 0;
    const c = { v: rd(ans), text: show(rd(ans)) };
    const cs = cands.filter((x) => Number.isFinite(x.v) && x.v >= lo).map((x) => ({ tag: x.tag, v: rd(x.v), text: show(rd(x.v)) }));
    return [c, ...BP.pickDistractors(r, c, cs, 4, BP.nearFiller(ans, show, Object.assign({ min: lo }, opts)))];
  };
  const fin = (o) => { const m = {}; for (const k in o.mistakes) m[k] = rd(o.mistakes[k]); return { answer: rd(o.answer), mistakes: m }; };
  const midOf = (a) => (a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2);

  BP.mistake('st_other_mean', 'gave the mean instead of the statistic asked', 'дали среднее вместо запрошенной характеристики');
  BP.mistake('st_other_median', 'gave the median instead of the statistic asked', 'дали медиану вместо запрошенной характеристики');
  BP.mistake('st_other_mode', 'gave the mode instead of the statistic asked', 'дали моду вместо запрошенной характеристики');
  BP.mistake('st_ct_n1', 'divided the sum by one less than the number of values', 'поделили сумму на число значений без единицы');
  BP.mistake('st_ct_unfreq', 'averaged the distinct values and ignored their frequencies', 'усреднили различные значения, не учитывая частоты');
  BP.mistake('st_ct_rows', 'divided the weighted sum by the number of rows instead of the total frequency', 'поделили сумму на число строк таблицы, а не на общую частоту');
  BP.mistake('st_ct_unsorted', 'took the middle entry of the list without sorting it first', 'взяли средний элемент списка, не упорядочив его');
  BP.mistake('st_ct_mid_row', 'took the middle row of the table instead of the middle observation', 'взяли среднюю строку таблицы вместо средней варианты');
  BP.mistake('st_ct_position', 'gave the position of the middle value instead of the value itself', 'дали номер середины вместо самого значения');
  BP.mistake('st_ct_max', 'gave the largest value', 'дали наибольшее значение');
  BP.mistake('st_ct_freq', 'gave the frequency of the most common value instead of the value', 'дали частоту самого частого значения вместо самого значения');

  // ---------- 1. mean / median / mode from a list or frequency table ----------
  BP.register({
    id: 'st.central_tendency',
    topic: 'statistics',
    type: T('Mean, median and mode (list or frequency table)', 'Среднее, медиана и мода (список или таблица частот)'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const stat = r.pick(diff === 1 ? ['mean', 'median', 'mode'] : ['mean', 'median', 'median', 'mode']);
      const form = diff === 1 ? 'list' : diff === 2 ? r.pick(['list', 'table']) : 'table';
      let vals, freqs = null, expanded;
      for (let t = 0; t < 800; t++) {
        if (form === 'list') {
          const n = diff === 1 ? r.int(5, 7) : r.int(6, 9), mode = r.int(1, 15), k = r.int(2, 3);
          const l = Array(k).fill(mode);
          while (l.length < n) { const x = r.int(1, 15); if (x !== mode && l.filter((y) => y === x).length < k - 1) l.push(x); }
          vals = r.shuffle(l); expanded = vals.slice();
        } else {
          const vs = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], r.int(4, 6)).sort((a, b) => a - b);
          const fs = vs.map(() => r.int(1, 7)), mx = Math.max(...fs);
          if (fs.filter((f) => f === mx).length > 1) continue;
          vals = vs; freqs = fs; expanded = [];
          vs.forEach((v, i) => { for (let j = 0; j < fs[i]; j++) expanded.push(v); });
        }
        if (stat === 'mean' && sum(expanded) % expanded.length) continue;
        if (stat === 'median' && diff === 1 && expanded.length % 2 === 0) continue;
        break;
      }
      const n = expanded.length, srt = expanded.slice().sort((a, b) => a - b);
      const mean = sum(expanded) / n, median = midOf(srt);
      const cnt = {}; expanded.forEach((x) => { cnt[x] = (cnt[x] || 0) + 1; });
      const modeV = +Object.keys(cnt).find((k) => cnt[k] === Math.max(...Object.values(cnt)));
      const modeF = cnt[modeV];
      const ans = { mean, median, mode: modeV }[stat];
      const others = { mean: [['st_other_median', median], ['st_other_mode', modeV]], median: [['st_other_mean', mean], ['st_other_mode', modeV]], mode: [['st_other_mean', mean], ['st_other_median', median]] }[stat];
      const cands = others.map((x) => ({ tag: x[0], v: x[1] }));
      if (stat === 'mean') {
        if (form === 'list') cands.push({ tag: 'st_ct_n1', v: sum(expanded) / (n - 1) });
        else cands.push({ tag: 'st_ct_unfreq', v: sum(vals) / vals.length }, { tag: 'st_ct_rows', v: sum(expanded) / vals.length });
      } else if (stat === 'median') {
        cands.push(form === 'list' ? { tag: 'st_ct_unsorted', v: midOf(vals) } : { tag: 'st_ct_mid_row', v: midOf(vals) }, { tag: 'st_ct_position', v: (n + 1) / 2 });
      } else cands.push({ tag: 'st_ct_max', v: srt[n - 1] }, { tag: 'st_ct_freq', v: modeF });
      if (stat !== 'mode') cands.push({ tag: 'st_ct_max', v: srt[n - 1] });
      const choices = mk(r, ans, cands, num, { step: 1 });
      const SC = r.pick([
        { c: (k) => 'Giorgio noted his marks in ' + k + ' quizzes: ', t: 'Table 1. Quiz marks', a: 'Mark', b: 'Students', d: 'The table shows how many students obtained each mark in a quiz.' },
        { c: (k) => 'A team scored the following numbers of goals in ' + k + ' matches: ', t: 'Table 1. Goals per match', a: 'Goals', b: 'Matches', d: 'The table shows the number of goals scored by a team per match over a season.' },
        { c: (k) => 'A survey of ' + k + ' families gave these numbers of children: ', t: 'Table 1. Children per family', a: 'Children', b: 'Families', d: 'The table shows the number of children in the families of a survey.' },
        { c: (k) => 'A library recorded the books borrowed by ' + k + ' readers in a month: ', t: 'Table 1. Books borrowed in a month', a: 'Books', b: 'Readers', d: 'The table shows how many books each reader borrowed in one month.' },
      ]);
      const q = r.pick({
        mean: ['What is the mean?', 'What is the arithmetic average of the data?', 'Find the average value.'],
        median: ['What is the median?', 'Find the median of the data.', 'What is the middle value of the ordered data (the median)?'],
        mode: ['What is the mode?', 'Which value occurs most often?', 'Find the mode of the data.'],
      }[stat]);
      const stem = form === 'list' ? SC.c(n) + list(vals) + '. ' + q : SC.d + ' ' + q;
      const fig = form === 'table' ? { title: SC.t, html: BP.chart.table([SC.a, SC.b], vals.map((v, i) => [String(v), String(freqs[i])])) } : null;
      const prods = form === 'table' ? vals.map((v, i) => v + '×' + freqs[i]).join(' + ') : '';
      const sorted = list(srt), mid = n % 2 ? (n + 1) / 2 : n / 2, tot = sum(expanded);
      let sol;
      if (stat === 'mean') {
        sol = sl('Mean = ' + tot + ' ÷ ' + n + ' = ' + num(ans) + '.', 'Среднее = ' + tot + ' ÷ ' + n + ' = ' + num(ans) + '.', [
          form === 'list' ? ['Add all values: ' + plus(vals) + ' = ' + tot + '.', 'Сложим все значения: ' + plus(vals) + ' = ' + tot + '.'] : ['Multiply each value by its frequency and add: ' + prods + ' = ' + tot + '.', 'Умножим каждое значение на его частоту и сложим: ' + prods + ' = ' + tot + '.'],
          form === 'list' ? ['Count the values: n = ' + n + '.', 'Число значений: n = ' + n + '.'] : ['Total number of observations = sum of the frequencies = ' + n + '.', 'Общее число наблюдений = сумма частот = ' + n + '.'],
          ['Divide: ' + tot + ' ÷ ' + n + ' = ' + num(ans) + '.', 'Делим: ' + tot + ' ÷ ' + n + ' = ' + num(ans) + '.'],
        ], [
          ['The mean is the total shared out equally. In a frequency table every value counts as many times as its frequency, so the divisor is the sum of the frequencies, not the number of rows.', 'Среднее — это общая сумма, разделённая поровну. В таблице частот каждое значение учитывается столько раз, какова его частота, поэтому делить нужно на сумму частот, а не на число строк.'],
          ['Quick check: the mean must lie between the smallest and the largest value (here ' + srt[0] + ' and ' + srt[n - 1] + ').', 'Быстрая проверка: среднее лежит между наименьшим и наибольшим значением (здесь ' + srt[0] + ' и ' + srt[n - 1] + ').'],
        ]);
      } else if (stat === 'median') {
        sol = sl('Sorted: ' + sorted + '; median = ' + num(ans) + '.', 'По порядку: ' + sorted + '; медиана = ' + num(ans) + '.', [
          ['Order all ' + n + ' observations from smallest to largest: ' + sorted + '.', 'Упорядочим все ' + n + ' наблюдений по возрастанию: ' + sorted + '.'],
          n % 2 ? ['n = ' + n + ' is odd, so the median is the value in position ' + mid + '.', 'n = ' + n + ' нечётно, значит медиана — значение на позиции ' + mid + '.'] : ['n = ' + n + ' is even, so the median is the average of the values in positions ' + mid + ' and ' + (mid + 1) + '.', 'n = ' + n + ' чётно, значит медиана — среднее значений на позициях ' + mid + ' и ' + (mid + 1) + '.'],
          ['The median is ' + num(ans) + '.', 'Медиана равна ' + num(ans) + '.'],
        ], [
          ['The median splits the ordered data into two halves of equal size, so the data must be sorted first: the middle entry of an unsorted list means nothing.', 'Медиана делит упорядоченные данные на две равные половины, поэтому данные сначала нужно отсортировать: средний элемент неупорядоченного списка ничего не значит.'],
          form === 'table' ? ['In a frequency table add the frequencies cumulatively until you reach position ' + mid + '; the middle ROW of the table is not the middle observation.', 'В таблице частот накапливайте частоты, пока не дойдёте до позиции ' + mid + '; средняя СТРОКА таблицы — это не средняя варианта.'] : ['The position (' + (n + 1) / 2 + ') only says where to look; the answer is the value found there.', 'Позиция (' + (n + 1) / 2 + ') лишь говорит, где смотреть; ответ — значение, стоящее там.'],
        ]);
      } else {
        sol = sl('Mode = ' + modeV + ' (it occurs ' + modeF + ' times).', 'Мода = ' + modeV + ' (встречается ' + modeF + ' раз).', [
          ['Count how many times each value occurs' + (form === 'table' ? ' (the frequency column already does it)' : '') + '.', 'Посчитаем, сколько раз встречается каждое значение' + (form === 'table' ? ' (это уже сделано в столбце частот)' : '') + '.'],
          ['The largest count is ' + modeF + ', for the value ' + modeV + '.', 'Наибольшее число повторов — ' + modeF + ', у значения ' + modeV + '.'],
        ], [
          ['The mode is the VALUE that is most frequent, not its frequency and not the largest value.', 'Мода — это ЗНАЧЕНИЕ, которое встречается чаще всего, а не его частота и не наибольшее значение.'],
        ]);
      }
      return {
        params: { vals, freqs, stat }, stem: T(stem), fig, choices, sol,
        hint: T(stat === 'mean' ? 'Total of all observations divided by how many there are.' : stat === 'median' ? 'Order the data first, then look at the middle.' : 'Look for the value with the largest count.', stat === 'mean' ? 'Сумма всех наблюдений, делённая на их число.' : stat === 'median' ? 'Сначала упорядочьте данные, затем смотрите на середину.' : 'Ищите значение с наибольшим числом повторов.'),
      };
    },
    check({ vals, freqs, stat }) {
      const pairs = {};
      vals.forEach((v, i) => { pairs[v] = (pairs[v] || 0) + (freqs ? freqs[i] : 1); });
      const ks = Object.keys(pairs).map(Number).sort((a, b) => a - b);
      const n = ks.reduce((s, k) => s + pairs[k], 0);
      const at = (p) => { let c = 0; for (const k of ks) { c += pairs[k]; if (c >= p) return k; } };
      const tot = ks.reduce((s, k) => s + k * pairs[k], 0);
      const mean = tot / n, median = n % 2 ? at((n + 1) / 2) : (at(n / 2) + at(n / 2 + 1)) / 2;
      const best = Math.max(...ks.map((k) => pairs[k])), mode = ks.find((k) => pairs[k] === best);
      return fin({
        answer: { mean, median, mode }[stat],
        mistakes: {
          st_other_mean: mean, st_other_median: median, st_other_mode: mode, st_ct_n1: tot / (n - 1),
          st_ct_unfreq: ks.reduce((s, k) => s + k, 0) / ks.length, st_ct_rows: tot / vals.length,
          st_ct_unsorted: midOf(vals), st_ct_mid_row: midOf(vals), st_ct_position: (n + 1) / 2, st_ct_max: ks[ks.length - 1], st_ct_freq: best,
        },
      });
    },
  });

  // ---------- 2. missing value given a mean ----------
  BP.mistake('st_mv_target', 'gave the target mean itself as the missing value', 'дали саму целевую среднюю как недостающее значение');
  BP.mistake('st_mv_wrong_n', 'used the old number of values instead of the new one', 'использовали старое число значений вместо нового');
  BP.mistake('st_mv_two_avg', 'averaged the old mean and the new value with equal weights', 'усреднили старое среднее и новое значение с равными весами');
  BP.mistake('st_mv_diff', 'added the rise of the mean to the new mean only once', 'прибавили прирост средней к новой средней только один раз');
  BP.mistake('st_mv_undivided', 'forgot to split the total among the unknown values', 'забыли разделить сумму между неизвестными значениями');
  BP.mistake('st_mv_total', 'forgot to subtract the known values from the total', 'забыли вычесть известные значения из общей суммы');
  BP.mistake('st_mv_old_mean', 'gave the old mean as the missing value', 'дали старую среднюю как недостающее значение');
  BP.mistake('st_mv_known_sum', 'gave the sum of the known values', 'дали сумму известных значений');
  BP.mistake('st_mv_known_mean', 'gave the mean of the known values', 'дали среднее известных значений');

  BP.register({
    id: 'st.missing_value',
    topic: 'statistics',
    type: T('Missing value given a mean', 'Недостающее значение при известном среднем'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const form = r.pick(['test', 'sales', 'club', 'list']);
      const u = diff === 3 ? 2 : 1;
      let k, m0, m1, x, ok = false;
      for (let t = 0; t < 500 && !ok; t++) {
        k = r.int(3, diff === 1 ? 4 : 5);
        m0 = form === 'test' ? r.int(30, 40) * 2 : r.int(8, 40);
        m1 = m0 + r.pick([1, 2, 3, 4, 5]) * (form === 'test' ? 1 : r.sign());
        x = (m1 * (k + u) - m0 * k) / u;
        ok = M.isInt(x) && x >= 1 && !(form === 'test' && x > 100);
      }
      const S0 = m0 * k, n = k + u;
      if (form === 'list') {
        let known = null;
        for (let t = 0; t < 300 && !known; t++) {
          const l = []; for (let i = 0; i < k - 1; i++) l.push(r.int(Math.max(1, m0 - 8), m0 + 8));
          const last = S0 - sum(l);
          if (last >= 1 && last <= m0 + 9) known = r.shuffle([...l, last]);
        }
        if (!known) return null;
        const pos = r.int(0, k - 1), xv = known[pos], kn = known.filter((_, i) => i !== pos), sk = sum(kn);
        const sh = known.map((v, i) => (i === pos ? 'x' : String(v)));
        const cs = [{ tag: 'st_mv_target', v: m0 }, { tag: 'st_mv_wrong_n', v: m0 * (k - 1) - sk }, { tag: 'st_mv_total', v: S0 }, { tag: 'st_mv_known_mean', v: sk / (k - 1) }, { tag: 'st_mv_known_sum', v: sk }].filter((c) => M.isInt(c.v));
        return {
          params: { form, k, S0, m0, m1: m0, u: 0, kn },
          stem: T(r.pick(['The mean of the ' + k + ' numbers ' + sh.join(', ') + ' is ' + m0 + '. What is x?', 'Find x if the numbers ' + sh.join(', ') + ' have a mean of ' + m0 + '.'])),
          choices: mk(r, xv, cs, int0, { step: 2, integer: true }),
          hint: T('The ' + k + ' numbers must add up to ' + k + ' × the mean.', k + ' чисел должны в сумме давать ' + k + ' × среднее.'),
          sol: sl('x = ' + k + ' × ' + m0 + ' − ' + sk + ' = ' + xv + '.', 'x = ' + k + ' × ' + m0 + ' − ' + sk + ' = ' + xv + '.', [
            ['Total of all ' + k + ' numbers = ' + k + ' × ' + m0 + ' = ' + S0 + '.', 'Сумма всех ' + k + ' чисел = ' + k + ' × ' + m0 + ' = ' + S0 + '.'],
            ['The known numbers add up to ' + plus(kn) + ' = ' + sk + '.', 'Известные числа в сумме дают ' + plus(kn) + ' = ' + sk + '.'],
            ['x = ' + S0 + ' − ' + sk + ' = ' + xv + '.', 'x = ' + S0 + ' − ' + sk + ' = ' + xv + '.'],
          ], [
            ['A mean fixes the total: mean × count = sum. Missing-value problems are solved with totals, not with means.', 'Среднее фиксирует сумму: среднее × количество = сумма. Задачи на недостающее значение решаются через суммы, а не через средние.'],
            ['Check: ' + sk + ' + ' + xv + ' = ' + S0 + ' and ' + S0 + ' ÷ ' + k + ' = ' + m0 + '.', 'Проверка: ' + sk + ' + ' + xv + ' = ' + S0 + ' и ' + S0 + ' ÷ ' + k + ' = ' + m0 + '.'],
          ]),
        };
      }
      if (!ok) return null;
      const rise = m1 > m0 ? 'raise' : 'lower';
      const cands = [
        { tag: 'st_mv_target', v: m1 }, { tag: 'st_mv_wrong_n', v: (m1 * k - S0) / u },
        u === 1 ? { tag: 'st_mv_two_avg', v: 2 * m1 - m0 } : { tag: 'st_mv_undivided', v: m1 * n - S0 },
        { tag: 'st_mv_diff', v: m1 + (m1 - m0) }, { tag: 'st_mv_old_mean', v: m0 },
      ].filter((c) => M.isInt(c.v));
      let stem;
      if (form === 'test') stem = r.pick([
        'After ' + k + ' tests Giulia\'s average mark is ' + m0 + '. What mark must she obtain in ' + (u === 1 ? 'the next test' : 'each of the next two tests (the same mark twice)') + ' to ' + rise + ' her average to ' + m1 + '?',
        'Marco has an average of ' + m0 + ' over ' + k + ' exams. ' + (u === 1 ? 'What mark in his next exam' : 'What mark, obtained in both of his next two exams,') + ' gives him an overall average of exactly ' + m1 + '?',
      ]);
      else if (form === 'sales') stem = 'A shop sold on average ' + m0 + ' items per day over ' + k + ' days. ' + (u === 1 ? 'How many items must it sell on the next day' : 'How many items must it sell on each of the next two days') + ' for the average over all the days to become ' + m1 + '?';
      else stem = 'The mean age of the ' + k + ' members of a club is ' + m0 + ' years. ' + (u === 1 ? 'A new member joins' : 'Two new members of the same age join') + ' and the mean age becomes ' + m1 + ' years. How old ' + (u === 1 ? 'is the new member' : 'is each new member') + '?';
      return {
        params: { form, k, S0, m0, m1, u, kn: null },
        stem: T(stem), choices: mk(r, x, cands, int0, { step: 2, integer: true }),
        hint: T('Work with totals: mean × number of values.', 'Работайте с суммами: среднее × число значений.'),
        sol: sl('New total = ' + n + ' × ' + m1 + ' = ' + n * m1 + '; old total = ' + S0 + '; missing = ' + (n * m1 - S0) + (u === 2 ? ' ÷ 2 = ' + x : '') + '.', 'Новая сумма = ' + n + ' × ' + m1 + ' = ' + n * m1 + '; старая сумма = ' + S0 + '; недостающее = ' + (n * m1 - S0) + (u === 2 ? ' ÷ 2 = ' + x : '') + '.', [
          ['Old total = ' + k + ' × ' + m0 + ' = ' + S0 + '.', 'Старая сумма = ' + k + ' × ' + m0 + ' = ' + S0 + '.'],
          ['New number of values = ' + n + ', so the new total must be ' + n + ' × ' + m1 + ' = ' + n * m1 + '.', 'Новое число значений = ' + n + ', значит новая сумма должна быть ' + n + ' × ' + m1 + ' = ' + n * m1 + '.'],
          ['Difference of totals = ' + n * m1 + ' − ' + S0 + ' = ' + (n * m1 - S0) + (u === 2 ? ', shared between two equal values: ' + x + ' each' : ' = the new value') + '.', 'Разность сумм = ' + n * m1 + ' − ' + S0 + ' = ' + (n * m1 - S0) + (u === 2 ? ', делим между двумя одинаковыми значениями: по ' + x : ' = новое значение') + '.'],
        ], [
          ['The new value has two jobs: keep every old value at the old mean AND move the mean by ' + fmt.num(Math.abs(m1 - m0)) + '. So it is not simply the target mean.', 'У нового значения две задачи: оставить старые значения на старом среднем И сдвинуть среднее на ' + fmt.num(Math.abs(m1 - m0)) + '. Поэтому оно не равно целевой средней.'],
          ['Check: (' + S0 + ' + ' + (n * m1 - S0) + ') ÷ ' + n + ' = ' + m1 + '.', 'Проверка: (' + S0 + ' + ' + (n * m1 - S0) + ') ÷ ' + n + ' = ' + m1 + '.'],
        ]),
      };
    },
    check({ k, S0, m0, m1, u, kn }) {
      if (u === 0) { const s = sum(kn); return fin({ answer: S0 - s, mistakes: { st_mv_target: m0, st_mv_wrong_n: m0 * (k - 1) - s, st_mv_total: m0 * k, st_mv_known_mean: s / (k - 1), st_mv_known_sum: s } }); }
      const n = k + u;
      return fin({ answer: (m1 * n - S0) / u, mistakes: { st_mv_target: m1, st_mv_wrong_n: (m1 * k - S0) / u, st_mv_two_avg: 2 * m1 - m0, st_mv_diff: m1 + (m1 - m0), st_mv_undivided: m1 * n - S0, st_mv_old_mean: m0 } });
    },
  });

  // ---------- 3. effect of adding / removing / changing a value ----------
  BP.mistake('st_ce_undivided', 'added the whole change of the value to the mean instead of sharing it among all values', 'прибавили к среднему всё изменение значения, не разделив его на число значений');
  BP.mistake('st_ce_sign', 'moved the mean in the wrong direction', 'сдвинули среднее в неверную сторону');
  BP.mistake('st_ce_unchanged', 'said the statistic does not change', 'решили, что характеристика не изменится');
  BP.mistake('st_ce_half', 'shared the change between two values instead of all of them', 'разделили изменение на два значения вместо всех');
  BP.mistake('st_ce_wrong_n', 'divided by the wrong number of values after the change', 'поделили на неверное число значений после изменения');
  BP.mistake('st_ce_new_value', 'gave the new value itself as the new mean', 'дали само новое значение как новую среднюю');
  BP.mistake('st_ce_mean_removed', 'subtracted the removed value from the mean', 'вычли удалённое значение из среднего');
  BP.mistake('st_ce_new_mean', 'computed the new mean instead of the new median', 'вычислили новое среднее вместо новой медианы');
  BP.mistake('st_ce_upper_mid', 'took the upper of the two middle values instead of their average', 'взяли верхнее из двух средних значений вместо их среднего');
  BP.mistake('st_ce_lower_mid', 'took the lower of the two middle values instead of their average', 'взяли нижнее из двух средних значений вместо их среднего');
  BP.mistake('st_ce_two_avg', 'averaged the old mean and the new value with equal weights', 'усреднили старое среднее и новое значение с равными весами');

  BP.register({
    id: 'st.change_effect',
    topic: 'statistics',
    type: T('Effect of adding, removing or changing a value', 'Влияние добавления, удаления или изменения значения'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['replace', 'add'] : diff === 2 ? ['remove', 'add', 'median'] : ['remove', 'replace', 'median']);
      const n = r.int(4, diff === 3 ? 9 : 7), m = r.int(10, diff === 3 ? 60 : 30);
      let p, ans, cands, stem, sol, show = int0;
      if (kind === 'replace') {
        const d = r.pick([1, 2, 3, 4, 5]) * r.sign(), dv = d * n, a = r.int(Math.max(1, 1 - dv), m + 10), b = a + dv;
        p = { kind, n, m, a, b }; ans = m + d;
        cands = [{ tag: 'st_ce_undivided', v: m + dv }, { tag: 'st_ce_sign', v: m - d }, { tag: 'st_ce_unchanged', v: m }, { tag: 'st_ce_half', v: m + dv / 2 }, { tag: 'st_ce_wrong_n', v: m + dv / (n + 1) }];
        stem = r.pick([
          'The mean of ' + n + ' numbers is ' + m + '. One of them, ' + a + ', is replaced by ' + b + '. What is the new mean?',
          'A teacher computed the mean mark ' + m + ' of ' + n + ' students, but one mark was entered as ' + a + ' instead of ' + b + '. What is the corrected mean?',
          n + ' employees have a mean monthly bonus of €' + m + '. One bonus of €' + a + ' is changed to €' + b + '. What is the new mean bonus (in €)?',
        ]);
        sol = sl('New mean = ' + m + ' + (' + b + ' − ' + a + ') ÷ ' + n + ' = ' + ans + '.', 'Новое среднее = ' + m + ' + (' + b + ' − ' + a + ') ÷ ' + n + ' = ' + ans + '.', [
          ['Old total = ' + n + ' × ' + m + ' = ' + n * m + '.', 'Старая сумма = ' + n + ' × ' + m + ' = ' + n * m + '.'],
          ['New total = ' + n * m + ' − ' + a + ' + ' + b + ' = ' + (n * m + dv) + '.', 'Новая сумма = ' + n * m + ' − ' + a + ' + ' + b + ' = ' + (n * m + dv) + '.'],
          ['New mean = ' + (n * m + dv) + ' ÷ ' + n + ' = ' + ans + '.', 'Новое среднее = ' + (n * m + dv) + ' ÷ ' + n + ' = ' + ans + '.'],
        ], [['The total changes by ' + fmt.num(dv) + ', but the mean is the total divided by n, so it changes only by ' + fmt.num(dv) + ' ÷ ' + n + ' = ' + fmt.num(d) + '.', 'Сумма изменилась на ' + fmt.num(dv) + ', но среднее — это сумма, делённая на n, поэтому оно меняется лишь на ' + fmt.num(dv) + ' ÷ ' + n + ' = ' + fmt.num(d) + '.']]);
      } else if (kind === 'add') {
        const d = r.pick([1, 2, 3, 4]) * r.sign(), b = m + (n + 1) * d;
        if (b < 1) return null;
        p = { kind, n, m, b }; ans = m + d;
        cands = [{ tag: 'st_ce_new_value', v: b }, { tag: 'st_ce_unchanged', v: m }, { tag: 'st_ce_two_avg', v: (m + b) / 2 }, { tag: 'st_ce_wrong_n', v: (n * m + b) / n }, { tag: 'st_ce_half', v: m + (b - m) / 2 }].filter((c) => M.isInt(c.v));
        stem = r.pick([
          'The ' + n + ' players of a team have a mean height of ' + m + ' cm. A new player of height ' + b + ' cm joins. What is the new mean height (in cm)?',
          'The mean of ' + n + ' numbers is ' + m + '. The number ' + b + ' is added to the list. What is the mean of the ' + (n + 1) + ' numbers?',
          'A class of ' + n + ' students has a mean score of ' + m + '. A late student scores ' + b + '. What is the new class mean?',
        ]);
        sol = sl('New mean = (' + n + ' × ' + m + ' + ' + b + ') ÷ ' + (n + 1) + ' = ' + ans + '.', 'Новое среднее = (' + n + ' × ' + m + ' + ' + b + ') ÷ ' + (n + 1) + ' = ' + ans + '.', [
          ['Old total = ' + n + ' × ' + m + ' = ' + n * m + '.', 'Старая сумма = ' + n + ' × ' + m + ' = ' + n * m + '.'],
          ['New total = ' + n * m + ' + ' + b + ' = ' + (n * m + b) + ' over ' + (n + 1) + ' values.', 'Новая сумма = ' + n * m + ' + ' + b + ' = ' + (n * m + b) + ' на ' + (n + 1) + ' значений.'],
          ['New mean = ' + (n * m + b) + ' ÷ ' + (n + 1) + ' = ' + ans + '.', 'Новое среднее = ' + (n * m + b) + ' ÷ ' + (n + 1) + ' = ' + ans + '.'],
        ], [['The new value has weight 1 against the n old ones, so it pulls the mean only 1/(n + 1) of the way: ' + m + ' + (' + b + ' − ' + m + ') ÷ ' + (n + 1) + ' = ' + ans + '. Averaging the old mean with the new value (weight ½ each) is the classic trap.', 'У нового значения вес 1 против n старых, поэтому оно сдвигает среднее лишь на 1/(n + 1) пути: ' + m + ' + (' + b + ' − ' + m + ') ÷ ' + (n + 1) + ' = ' + ans + '. Усреднять старое среднее и новое значение с равными весами — классическая ловушка.']]);
      } else if (kind === 'remove') {
        const d = r.pick([1, 2, 3, 4]) * r.sign(), a = m - (n - 1) * d;
        if (a < 1) return null;
        p = { kind, n, m, a }; ans = m + d;
        cands = [{ tag: 'st_ce_wrong_n', v: (n * m - a) / n }, { tag: 'st_ce_mean_removed', v: m - a }, { tag: 'st_ce_unchanged', v: m }, { tag: 'st_ce_sign', v: m - d }, { tag: 'st_ce_undivided', v: m + (m - a) }].filter((c) => M.isInt(c.v));
        stem = r.pick([
          'The mean of ' + n + ' numbers is ' + m + '. The number ' + a + ' is removed. What is the mean of the remaining ' + (n - 1) + ' numbers?',
          'In a group of ' + n + ' friends the mean age is ' + m + ' years. A friend aged ' + a + ' leaves. What is the mean age of the others?',
          n + ' parcels have a mean mass of ' + m + ' kg. The parcel of ' + a + ' kg is taken away. What is the mean mass of the rest (in kg)?',
        ]);
        sol = sl('New mean = (' + n + ' × ' + m + ' − ' + a + ') ÷ ' + (n - 1) + ' = ' + ans + '.', 'Новое среднее = (' + n + ' × ' + m + ' − ' + a + ') ÷ ' + (n - 1) + ' = ' + ans + '.', [
          ['Old total = ' + n + ' × ' + m + ' = ' + n * m + '.', 'Старая сумма = ' + n + ' × ' + m + ' = ' + n * m + '.'],
          ['Remove ' + a + ': ' + n * m + ' − ' + a + ' = ' + (n * m - a) + ', now over ' + (n - 1) + ' values.', 'Убираем ' + a + ': ' + n * m + ' − ' + a + ' = ' + (n * m - a) + ', теперь на ' + (n - 1) + ' значений.'],
          ['New mean = ' + (n * m - a) + ' ÷ ' + (n - 1) + ' = ' + ans + '.', 'Новое среднее = ' + (n * m - a) + ' ÷ ' + (n - 1) + ' = ' + ans + '.'],
        ], [['Removing a value ' + (a > m ? 'above' : 'below') + ' the mean makes the mean ' + (a > m ? 'fall' : 'rise') + '. Both the total AND the count change, so divide by ' + (n - 1) + ', not by ' + n + '.', 'Удаление значения ' + (a > m ? 'выше' : 'ниже') + ' среднего ' + (a > m ? 'уменьшает' : 'увеличивает') + ' среднее. Меняются И сумма, И количество, поэтому делить нужно на ' + (n - 1) + ', а не на ' + n + '.']]);
      } else {
        const k = r.pick([5, 7]);
        const base = []; let c = r.int(2, 8); for (let i = 0; i < k; i++) { c += r.int(1, 5); base.push(c); }
        const b = r.chance(0.6) ? base[k - 1] + r.int(3, 30) : base[0] - r.int(1, 2);
        if (b < 1) return null;
        const nl = base.concat([b]).sort((x, y) => x - y), h = (k + 1) / 2, lowm = nl[h - 1], upm = nl[h];
        p = { kind, base, b }; ans = (lowm + upm) / 2; show = num;
        cands = [{ tag: 'st_ce_unchanged', v: base[(k - 1) / 2] }, { tag: 'st_ce_new_mean', v: sum(nl) / (k + 1) }, { tag: 'st_ce_upper_mid', v: upm }, { tag: 'st_ce_lower_mid', v: lowm }];
        stem = r.pick([
          'The ordered data set is ' + list(base) + '. A new observation ' + b + ' is added. What is the median of the new data set?',
          'A set of ' + k + ' values in increasing order is ' + list(base) + '. If the value ' + b + ' is included, what is the median of all ' + (k + 1) + ' values?',
        ]);
        sol = sl('New ordered list: ' + list(nl) + '; median = (' + lowm + ' + ' + upm + ') ÷ 2 = ' + num(ans) + '.', 'Новый упорядоченный список: ' + list(nl) + '; медиана = (' + lowm + ' + ' + upm + ') ÷ 2 = ' + num(ans) + '.', [
          ['Insert ' + b + ' in the right place: ' + list(nl) + '.', 'Вставим ' + b + ' на своё место: ' + list(nl) + '.'],
          ['There are ' + (k + 1) + ' values (an even number), so the median is the average of the two middle ones (positions ' + h + ' and ' + (h + 1) + ').', 'Значений ' + (k + 1) + ' (чётное число), поэтому медиана — среднее двух средних (позиции ' + h + ' и ' + (h + 1) + ').'],
          ['Median = (' + lowm + ' + ' + upm + ') ÷ 2 = ' + num(ans) + '.', 'Медиана = (' + lowm + ' + ' + upm + ') ÷ 2 = ' + num(ans) + '.'],
        ], [['The median depends on positions, not on how far away the new value is: even a huge new value shifts the middle by just one place, while the mean would be dragged strongly.', 'Медиана зависит от позиций, а не от того, как далеко новое значение: даже огромное значение сдвигает середину всего на одну позицию, тогда как среднее сильно «тянется».']]);
      }
      return {
        params: p, stem: T(stem), choices: mk(r, ans, cands, show, { step: 1 }),
        hint: T(kind === 'median' ? 'Insert the value in order, then find the middle again.' : 'Work with the total: mean × count, then change the total and the count.', kind === 'median' ? 'Вставьте значение по порядку и снова найдите середину.' : 'Работайте с суммой: среднее × количество; затем измените сумму и количество.'),
        sol,
      };
    },
    check(p) {
      const { kind, n, m } = p;
      if (kind === 'replace') { const dv = p.b - p.a; return fin({ answer: (n * m + dv) / n, mistakes: { st_ce_undivided: m + dv, st_ce_sign: m - dv / n, st_ce_unchanged: m, st_ce_half: m + dv / 2, st_ce_wrong_n: m + dv / (n + 1) } }); }
      if (kind === 'add') { const tot = n * m + p.b; return fin({ answer: tot / (n + 1), mistakes: { st_ce_new_value: p.b, st_ce_unchanged: m, st_ce_two_avg: (m + p.b) / 2, st_ce_wrong_n: tot / n, st_ce_half: m + (p.b - m) / 2 } }); }
      if (kind === 'remove') { const tot = n * m - p.a, nm = tot / (n - 1); return fin({ answer: nm, mistakes: { st_ce_wrong_n: tot / n, st_ce_mean_removed: m - p.a, st_ce_unchanged: m, st_ce_sign: m - (nm - m), st_ce_undivided: m + (m - p.a) } }); }
      const all = p.base.concat([p.b]).sort((x, y) => x - y), h = all.length / 2;
      return fin({ answer: (all[h - 1] + all[h]) / 2, mistakes: { st_ce_unchanged: p.base[(p.base.length - 1) / 2], st_ce_new_mean: sum(all) / all.length, st_ce_upper_mid: all[h], st_ce_lower_mid: all[h - 1] } });
    },
  });

  // ---------- 4. weighted mean of groups ----------
  BP.mistake('st_wm_unweighted', 'averaged the group means without weighting by group sizes', 'усреднили средние групп, не учитывая размеры групп');
  BP.mistake('st_wm_swapped', 'swapped the weights of the groups', 'поменяли веса групп местами');
  BP.mistake('st_wm_div_groups', 'divided the weighted total by the number of groups', 'поделили взвешенную сумму на число групп');
  BP.mistake('st_wm_smallest', 'gave the mean of the smallest group', 'дали среднее самой маленькой группы');
  BP.mistake('st_wm_largest', 'gave the mean of the largest group', 'дали среднее самой большой группы');
  BP.mistake('st_wm_overall', 'gave the overall mean as the missing group mean', 'дали общую среднюю как среднюю недостающей группы');
  BP.mistake('st_wm_known', 'gave the mean of the known group', 'дали среднюю известной группы');
  BP.mistake('st_wm_undivided', 'forgot to divide by the size of the unknown group', 'забыли разделить на размер неизвестной группы');
  BP.mistake('st_wm_equal', 'assumed the two groups have equal size', 'решили, что группы одинакового размера');
  BP.mistake('st_wm_total', 'gave the total number of people instead of the size of one group', 'дали общее число людей вместо размера одной группы');
  BP.mistake('st_wm_inverse', 'inverted the ratio of the distances to the overall mean', 'перевернули отношение расстояний до общей средней');

  BP.register({
    id: 'st.weighted_mean',
    topic: 'statistics',
    type: T('Weighted mean of groups', 'Средневзвешенное по группам'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const kind = diff === 1 ? 'overall' : diff === 2 ? r.pick(['overall3', 'group_mean']) : r.pick(['size', 'group_mean', 'overall3']);
      const SC = r.pick([
        { g: ['class 3A', 'class 3B', 'class 3C'], who: 'students', q: 'mean mark', u: '' },
        { g: ['the Milan branch', 'the Turin branch', 'the Rome branch'], who: 'employees', q: 'mean annual salary (in thousands of €)', u: '' },
        { g: ['group A', 'group B', 'group C'], who: 'runners', q: 'mean finishing time (in minutes)', u: '' },
        { g: ['the first coach', 'the second coach', 'the third coach'], who: 'passengers', q: 'mean age (in years)', u: '' },
      ]);
      const RAT = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 2], [2, 1], [3, 1]];
      let p, ans, cands, stem, sol, fig = null;
      const M0 = r.int(5, 14) * 5;
      if (kind === 'overall' || kind === 'group_mean') {
        const [a, b] = r.pick(RAT), u = r.pick([10, 20]), d = r.int(1, 3);
        const m1 = M0 - b * d, m2 = M0 + a * d, n1 = a * u, n2 = b * u;
        const tot = (n1 * m1 + n2 * m2) / (n1 + n2);
        if (kind === 'overall') {
          p = { kind, n: [n1, n2], m: [m1, m2] }; ans = tot;
          cands = [{ tag: 'st_wm_unweighted', v: (m1 + m2) / 2 }, { tag: 'st_wm_swapped', v: (n2 * m1 + n1 * m2) / (n1 + n2) }, { tag: 'st_wm_div_groups', v: (n1 * m1 + n2 * m2) / 2 }, { tag: 'st_wm_largest', v: n1 > n2 ? m1 : m2 }, { tag: 'st_wm_smallest', v: n1 > n2 ? m2 : m1 }].filter((c) => M.isInt(c.v));
          stem = r.pick([
            SC.g[0] + ' has ' + n1 + ' ' + SC.who + ' with a ' + SC.q + ' of ' + m1 + '; ' + SC.g[1] + ' has ' + n2 + ' ' + SC.who + ' with a ' + SC.q + ' of ' + m2 + '. What is the ' + SC.q + ' of all the ' + SC.who + ' together?',
            'The ' + SC.q + ' is ' + m1 + ' for the ' + n1 + ' ' + SC.who + ' of ' + SC.g[0] + ' and ' + m2 + ' for the ' + n2 + ' ' + SC.who + ' of ' + SC.g[1] + '. Find the ' + SC.q + ' of the two groups combined.',
          ]);
          fig = { title: 'Table 1. Groups', html: BP.chart.table(['Group', 'Number of ' + SC.who, SC.q[0].toUpperCase() + SC.q.slice(1)], [[SC.g[0], String(n1), String(m1)], [SC.g[1], String(n2), String(m2)]]) };
          if (r.chance(0.5)) fig = null; else stem = 'The table shows two groups. What is the ' + SC.q + ' of all the ' + SC.who + ' together?';
          sol = sl('Weighted mean = (' + n1 + '×' + m1 + ' + ' + n2 + '×' + m2 + ') ÷ ' + (n1 + n2) + ' = ' + ans + '.', 'Средневзвешенное = (' + n1 + '×' + m1 + ' + ' + n2 + '×' + m2 + ') ÷ ' + (n1 + n2) + ' = ' + ans + '.', [
            ['Total of group 1 = ' + n1 + ' × ' + m1 + ' = ' + n1 * m1 + '; group 2 = ' + n2 + ' × ' + m2 + ' = ' + n2 * m2 + '.', 'Сумма первой группы = ' + n1 + ' × ' + m1 + ' = ' + n1 * m1 + '; второй = ' + n2 + ' × ' + m2 + ' = ' + n2 * m2 + '.'],
            ['Combined total = ' + (n1 * m1 + n2 * m2) + ' for ' + (n1 + n2) + ' people.', 'Общая сумма = ' + (n1 * m1 + n2 * m2) + ' на ' + (n1 + n2) + ' человек.'],
            ['Mean = ' + (n1 * m1 + n2 * m2) + ' ÷ ' + (n1 + n2) + ' = ' + ans + '.', 'Среднее = ' + (n1 * m1 + n2 * m2) + ' ÷ ' + (n1 + n2) + ' = ' + ans + '.'],
          ], [
            ['The means ' + m1 + ' and ' + m2 + ' cannot simply be averaged: the bigger group pulls the overall mean towards itself. The answer must be closer to the mean of the group with ' + (n1 > n2 ? n1 : n2) + ' people.', 'Средние ' + m1 + ' и ' + m2 + ' нельзя просто усреднить: большая группа тянет общее среднее к себе. Ответ должен быть ближе к среднему группы из ' + (n1 > n2 ? n1 : n2) + ' человек.'],
            ['Shortcut: the sizes are in ratio ' + a + ':' + b + ', so the overall mean divides the gap between the two means in the ratio ' + b + ':' + a + ' (closer to the bigger group).', 'Короткий путь: размеры относятся как ' + a + ':' + b + ', значит общее среднее делит промежуток между средними в отношении ' + b + ':' + a + ' (ближе к большей группе).'],
          ]);
        } else {
          p = { kind, n: [n1, n2], m: [m1, m2], M0: tot }; ans = m2;
          cands = [{ tag: 'st_wm_unweighted', v: 2 * tot - m1 }, { tag: 'st_wm_overall', v: tot }, { tag: 'st_wm_known', v: m1 }, { tag: 'st_wm_undivided', v: (n1 + n2) * tot - n1 * m1 }, { tag: 'st_wm_swapped', v: ((n1 + n2) * tot - n2 * m1) / n1 }].filter((c) => M.isInt(c.v));
          stem = 'The ' + SC.q + ' of ' + (n1 + n2) + ' ' + SC.who + ' is ' + tot + '. ' + n1 + ' of them, from ' + SC.g[0] + ', have a ' + SC.q + ' of ' + m1 + '. What is the ' + SC.q + ' of the other ' + n2 + ' ' + SC.who + '?';
          sol = sl('Other mean = (' + (n1 + n2) + '×' + tot + ' − ' + n1 + '×' + m1 + ') ÷ ' + n2 + ' = ' + ans + '.', 'Среднее остальных = (' + (n1 + n2) + '×' + tot + ' − ' + n1 + '×' + m1 + ') ÷ ' + n2 + ' = ' + ans + '.', [
            ['Total of everyone = ' + (n1 + n2) + ' × ' + tot + ' = ' + (n1 + n2) * tot + '.', 'Общая сумма = ' + (n1 + n2) + ' × ' + tot + ' = ' + (n1 + n2) * tot + '.'],
            ['Total of the known group = ' + n1 + ' × ' + m1 + ' = ' + n1 * m1 + '.', 'Сумма известной группы = ' + n1 + ' × ' + m1 + ' = ' + n1 * m1 + '.'],
            ['Total of the others = ' + (n1 + n2) * tot + ' − ' + n1 * m1 + ' = ' + n2 * ans + ', so their mean is ' + n2 * ans + ' ÷ ' + n2 + ' = ' + ans + '.', 'Сумма остальных = ' + (n1 + n2) * tot + ' − ' + n1 * m1 + ' = ' + n2 * ans + ', значит их среднее ' + n2 * ans + ' ÷ ' + n2 + ' = ' + ans + '.'],
          ], [['Work with totals, not with means: the overall total minus the known group\'s total gives the total of the rest. Reflecting the known mean around the overall mean (2 × ' + tot + ' − ' + m1 + ') works only for equal group sizes.', 'Работайте с суммами, а не со средними: общая сумма минус сумма известной группы даёт сумму остальных. Отражение известного среднего относительно общего (2 × ' + tot + ' − ' + m1 + ') годится только для групп одинакового размера.']]);
        }
      } else if (kind === 'overall3') {
        let a, b, c, e1, e2, e3, tries = 0;
        do {
          [a, b, c] = [r.int(1, 4), r.int(1, 4), r.int(1, 4)]; e1 = r.int(-6, 6); e2 = r.int(-6, 6); e3 = -(a * e1 + b * e2) / c; tries++;
        } while ((!M.isInt(e3) || Math.abs(e3) > 8 || a === b && b === c) && tries < 400);
        if (!M.isInt(e3)) return null;
        const u = r.pick([5, 10]), ns = [a * u, b * u, c * u], ms = [M0 + e1, M0 + e2, M0 + e3];
        p = { kind, n: ns, m: ms }; ans = M0;
        const big = ns.indexOf(Math.max(...ns));
        cands = [{ tag: 'st_wm_unweighted', v: sum(ms) / 3 }, { tag: 'st_wm_div_groups', v: sum(ns.map((x, i) => x * ms[i])) / 3 }, { tag: 'st_wm_largest', v: ms[big] }, { tag: 'st_wm_smallest', v: ms[ns.indexOf(Math.min(...ns))] }, { tag: 'st_wm_swapped', v: sum(ns.map((x, i) => ns[2 - i] * ms[i])) / sum(ns) }].filter((x) => M.isInt(x.v));
        stem = SC.g.map((g, i) => g[0].toUpperCase() + g.slice(1) + ' has ' + ns[i] + ' ' + SC.who + ' with a ' + SC.q + ' of ' + ms[i]).join('; ') + '. What is the ' + SC.q + ' of all ' + sum(ns) + ' ' + SC.who + '?';
        const num_ = ns.map((x, i) => x + '×' + ms[i]).join(' + '), tt = sum(ns.map((x, i) => x * ms[i]));
        sol = sl('Weighted mean = (' + num_ + ') ÷ ' + sum(ns) + ' = ' + ans + '.', 'Средневзвешенное = (' + num_ + ') ÷ ' + sum(ns) + ' = ' + ans + '.', [
          ['Multiply each group mean by its size: ' + num_ + ' = ' + tt + '.', 'Умножим среднее каждой группы на её размер: ' + num_ + ' = ' + tt + '.'],
          ['Total number of people = ' + plus(ns) + ' = ' + sum(ns) + '.', 'Общее число людей = ' + plus(ns) + ' = ' + sum(ns) + '.'],
          ['Mean = ' + tt + ' ÷ ' + sum(ns) + ' = ' + ans + '.', 'Среднее = ' + tt + ' ÷ ' + sum(ns) + ' = ' + ans + '.'],
        ], [['Each group counts in proportion to its size. Dividing the weighted sum by 3 (the number of groups) instead of by the number of people is a common slip: the result would be far too large.', 'Каждая группа учитывается пропорционально своему размеру. Деление взвешенной суммы на 3 (число групп) вместо числа людей — частая ошибка: результат получился бы слишком большим.'], ['Shortcut: measure each mean from ' + M0 + ' — the weighted deviations ' + ns.map((x, i) => x + '×(' + fmt.neg(ms[i] - M0) + ')').join(' + ') + ' add up to 0.', 'Приём: отсчитывайте каждое среднее от ' + M0 + ' — взвешенные отклонения ' + ns.map((x, i) => x + '×(' + fmt.neg(ms[i] - M0) + ')').join(' + ') + ' в сумме дают 0.']]);
      } else {
        const [pp, qq] = r.pick([[1, 2], [2, 3], [3, 2], [2, 1], [1, 3], [3, 1]]);
        const w = r.pick([1, 2]), uu = pp * qq * w, nA = qq * uu, nB = pp * uu, t = r.int(1, 3);
        const mA = M0 - pp * t, mB = M0 + qq * t;
        p = { kind, nA, mA, mB, M0 }; ans = nB;
        cands = [{ tag: 'st_wm_equal', v: nA }, { tag: 'st_wm_total', v: nA + nB }, { tag: 'st_wm_inverse', v: (nA * (mB - M0)) / (M0 - mA) }, { tag: 'st_wm_known', v: nA * (M0 - mA) }].filter((c) => M.isInt(c.v));
        stem = SC.g[0][0].toUpperCase() + SC.g[0].slice(1) + ' has ' + nA + ' ' + SC.who + ' with a ' + SC.q + ' of ' + mA + '. ' + SC.g[1][0].toUpperCase() + SC.g[1].slice(1) + ' has a ' + SC.q + ' of ' + mB + '. For the two groups together the ' + SC.q + ' is ' + M0 + '. How many ' + SC.who + ' are there in ' + SC.g[1] + '?';
        sol = sl(SC.g[1] + ': ' + nA + ' × (' + M0 + ' − ' + mA + ') ÷ (' + mB + ' − ' + M0 + ') = ' + ans + '.', SC.g[1] + ': ' + nA + ' × (' + M0 + ' − ' + mA + ') ÷ (' + mB + ' − ' + M0 + ') = ' + ans + '.', [
          ['Distances to the overall mean: ' + mA + ' is ' + (M0 - mA) + ' below ' + M0 + ', ' + mB + ' is ' + (mB - M0) + ' above.', 'Расстояния до общей средней: ' + mA + ' на ' + (M0 - mA) + ' ниже ' + M0 + ', ' + mB + ' на ' + (mB - M0) + ' выше.'],
          ['The deviations must balance: ' + nA + ' × ' + (M0 - mA) + ' = n × ' + (mB - M0) + '.', 'Отклонения должны уравновеситься: ' + nA + ' × ' + (M0 - mA) + ' = n × ' + (mB - M0) + '.'],
          ['n = ' + nA * (M0 - mA) + ' ÷ ' + (mB - M0) + ' = ' + ans + '.', 'n = ' + nA * (M0 - mA) + ' ÷ ' + (mB - M0) + ' = ' + ans + '.'],
        ], [['The group sizes are in the INVERSE ratio of the distances from the overall mean: the group whose mean is closer to the overall mean is the bigger one. Check: (' + nA + '×' + mA + ' + ' + ans + '×' + mB + ') ÷ ' + (nA + ans) + ' = ' + M0 + '.', 'Размеры групп находятся в ОБРАТНОМ отношении к расстояниям до общей средней: группа, среднее которой ближе к общему, — большая. Проверка: (' + nA + '×' + mA + ' + ' + ans + '×' + mB + ') ÷ ' + (nA + ans) + ' = ' + M0 + '.']]);
      }
      return {
        params: p, stem: T(stem.charAt(0).toUpperCase() + stem.slice(1)), fig, choices: mk(r, ans, cands, int0, { step: 2, integer: true }),
        hint: T('Weight each group by its size: add up (size × mean) and divide by the total size.', 'Взвешивайте группы по размеру: сложите (размер × среднее) и поделите на общий размер.'),
        sol,
      };
    },
    check(p) {
      const { kind } = p;
      if (kind === 'overall' || kind === 'overall3') {
        const n = p.n, m = p.m, tot = n.reduce((s, x, i) => s + x * m[i], 0), N = sum(n), big = n.indexOf(Math.max(...n));
        const swapped = n.reduce((s, x, i) => s + n[n.length - 1 - i] * m[i], 0) / N;
        return fin({ answer: tot / N, mistakes: { st_wm_unweighted: sum(m) / m.length, st_wm_swapped: swapped, st_wm_div_groups: tot / m.length, st_wm_largest: m[big], st_wm_smallest: m[n.indexOf(Math.min(...n))] } });
      }
      if (kind === 'group_mean') {
        const [n1, n2] = p.n, m1 = p.m[0], N = n1 + n2;
        return fin({ answer: (N * p.M0 - n1 * m1) / n2, mistakes: { st_wm_unweighted: 2 * p.M0 - m1, st_wm_overall: p.M0, st_wm_known: m1, st_wm_undivided: N * p.M0 - n1 * m1, st_wm_swapped: (N * p.M0 - n2 * m1) / n1 } });
      }
      const { nA, mA, mB, M0 } = p;
      return fin({ answer: (nA * (M0 - mA)) / (mB - M0), mistakes: { st_wm_equal: nA, st_wm_total: nA + (nA * (M0 - mA)) / (mB - M0), st_wm_inverse: (nA * (mB - M0)) / (M0 - mA), st_wm_known: nA * (M0 - mA) } });
    },
  });

  // ---------- 5. variance and standard deviation ----------
  BP.mistake('st_var_sample', 'divided by n − 1 although the data are the whole population', 'делили на n − 1, хотя данные — вся генеральная совокупность');
  BP.mistake('st_var_sd', 'took the square root and gave the standard deviation instead of the variance', 'взяли корень и дали стандартное отклонение вместо дисперсии');
  BP.mistake('st_var_sumsq', 'did not divide the sum of squared deviations by n', 'не поделили сумму квадратов отклонений на n');
  BP.mistake('st_var_meansq', 'forgot to subtract the square of the mean from the mean of squares', 'забыли вычесть квадрат среднего из среднего квадратов');
  BP.mistake('st_var_mad', 'used the mean absolute deviation', 'взяли среднее абсолютное отклонение');
  BP.mistake('st_var_var', 'gave the variance and forgot the square root', 'дали дисперсию и забыли извлечь корень');
  BP.mistake('st_var_range', 'gave the range', 'дали размах');
  BP.mistake('st_var_mean', 'gave the mean', 'дали среднее');

  BP.register({
    id: 'st.variance',
    topic: 'statistics',
    type: T('Variance and standard deviation of a small data set', 'Дисперсия и стандартное отклонение небольшого набора'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const n = diff === 1 ? 4 : diff === 2 ? 5 : r.pick([5, 6]);
      const ask = diff === 1 ? 'var' : r.pick(['var', 'sd', 'sd']);
      let xs = null, mu, ss;
      for (let t = 0; t < 6000 && !xs; t++) {
        const c = []; for (let i = 0; i < n; i++) c.push(r.int(1, diff === 3 ? 16 : 12));
        const s = sum(c); if (s % n) continue;
        const m = s / n, q = sum(c.map((x) => (x - m) * (x - m)));
        if (q % n || q === 0) continue;
        if (ask === 'sd' && !M.isInt(Math.sqrt(q / n))) continue;
        xs = c; mu = m; ss = q;
      }
      if (!xs) return null;
      const v = ss / n, sd = Math.sqrt(v), mad = sum(xs.map((x) => Math.abs(x - mu))) / n, mx = Math.max(...xs), mn = Math.min(...xs);
      const ans = ask === 'var' ? v : sd;
      const cands = ask === 'var'
        ? [{ tag: 'st_var_sumsq', v: ss }, { tag: 'st_var_meansq', v: sum(xs.map((x) => x * x)) / n }, { tag: 'st_var_sample', v: ss / (n - 1) }, { tag: 'st_var_sd', v: sd }, { tag: 'st_var_mad', v: mad }, { tag: 'st_var_range', v: mx - mn }, { tag: 'st_var_mean', v: mu }]
        : [{ tag: 'st_var_var', v }, { tag: 'st_var_range', v: mx - mn }, { tag: 'st_var_mad', v: mad }, { tag: 'st_var_mean', v: mu }];
      const cc = cands.filter((c) => M.isInt(c.v));
      const data = list(xs), devs = xs.map((x) => fmt.neg(x - mu)), sq = xs.map((x) => (x - mu) * (x - mu));
      const stem = ask === 'var'
        ? r.pick(['Find the variance (population: divide by n) of the data ' + data + '.', 'The numbers ' + data + ' form a whole population. What is their variance?', 'What is the population variance of the values ' + data + '?'])
        : r.pick(['Find the standard deviation (population definition) of the data ' + data + '.', 'The numbers ' + data + ' form a whole population. What is their standard deviation?', 'What is the standard deviation of the values ' + data + ', dividing by n?']);
      return {
        params: { xs, ask }, stem: T(stem), choices: mk(r, ans, cc, int0, { step: 1, integer: true }),
        hint: T('Mean first, then the squared distances from it.', 'Сначала среднее, затем квадраты расстояний до него.'),
        sol: sl('Mean ' + mu + '; Σ(x − mean)² = ' + ss + '; variance = ' + ss + ' ÷ ' + n + ' = ' + v + (ask === 'sd' ? '; SD = √' + v + ' = ' + sd : '') + '.', 'Среднее ' + mu + '; Σ(x − среднее)² = ' + ss + '; дисперсия = ' + ss + ' ÷ ' + n + ' = ' + v + (ask === 'sd' ? '; σ = √' + v + ' = ' + sd : '') + '.', [
          ['Mean = ' + sum(xs) + ' ÷ ' + n + ' = ' + mu + '.', 'Среднее = ' + sum(xs) + ' ÷ ' + n + ' = ' + mu + '.'],
          ['Deviations from the mean: ' + devs.join(', ') + '.', 'Отклонения от среднего: ' + devs.join(', ') + '.'],
          ['Squares: ' + sq.join(' + ') + ' = ' + ss + '.', 'Квадраты: ' + sq.join(' + ') + ' = ' + ss + '.'],
          ['Variance = ' + ss + ' ÷ ' + n + ' = ' + v + '.' + (ask === 'sd' ? ' Standard deviation = √' + v + ' = ' + sd + '.' : ''), 'Дисперсия = ' + ss + ' ÷ ' + n + ' = ' + v + '.' + (ask === 'sd' ? ' Стандартное отклонение = √' + v + ' = ' + sd + '.' : '')],
        ], [
          ['Variance is the average SQUARED distance from the mean. Squaring stops positive and negative deviations from cancelling (they always add up to 0), and the standard deviation brings the unit back by taking the square root.', 'Дисперсия — это средний КВАДРАТ расстояния до среднего. Возведение в квадрат не даёт положительным и отрицательным отклонениям взаимно уничтожаться (их сумма всегда 0), а стандартное отклонение возвращает единицу измерения извлечением корня.'],
          ['Check with the shortcut: mean of squares − square of the mean = ' + sum(xs.map((x) => x * x)) / n + ' − ' + mu * mu + ' = ' + v + '. Dividing by n − 1 is for samples; here the data are the whole population.', 'Проверка по формуле: среднее квадратов − квадрат среднего = ' + sum(xs.map((x) => x * x)) / n + ' − ' + mu * mu + ' = ' + v + '. Деление на n − 1 — для выборок; здесь данные — вся совокупность.'],
        ]),
      };
    },
    check({ xs, ask }) {
      const n = xs.length;
      let m = 0; xs.forEach((x) => { m += x / n; });
      const sq2 = xs.reduce((s, x) => s + x * x, 0) / n, v = sq2 - m * m, ss = v * n;
      const mad = xs.reduce((s, x) => s + Math.abs(x - m), 0) / n;
      return fin(ask === 'var'
        ? { answer: v, mistakes: { st_var_sumsq: ss, st_var_meansq: sq2, st_var_sample: ss / (n - 1), st_var_sd: Math.sqrt(v), st_var_mad: mad, st_var_range: Math.max(...xs) - Math.min(...xs), st_var_mean: m } }
        : { answer: Math.sqrt(v), mistakes: { st_var_var: v, st_var_range: Math.max(...xs) - Math.min(...xs), st_var_mad: mad, st_var_mean: m } });
    },
  });

  // ---------- 6. effect of a linear transformation on mean, variance and SD ----------
  BP.mistake('st_lt_no_shift', 'forgot to add the constant', 'забыли прибавить константу');
  BP.mistake('st_lt_no_scale', 'forgot to multiply', 'забыли умножить');
  BP.mistake('st_lt_order', 'added the constant before multiplying', 'прибавили константу до умножения');
  BP.mistake('st_lt_same', 'thought the value does not change', 'решили, что величина не изменится');
  BP.mistake('st_lt_sd_shift', 'applied the constant to the spread as well', 'применили константу и к разбросу');
  BP.mistake('st_lt_sd_sq', 'squared the multiplier for a standard deviation', 'возвели множитель в квадрат для стандартного отклонения');
  BP.mistake('st_lt_signed', 'kept the sign of a negative multiplier in a measure of spread', 'сохранили знак отрицательного множителя в мере разброса');
  BP.mistake('st_lt_var_lin', 'multiplied the variance by the multiplier instead of its square', 'умножили дисперсию на множитель вместо его квадрата');
  BP.mistake('st_lt_var_shift', 'squared the transformed standard deviation including the constant', 'возвели в квадрат преобразованное отклонение вместе с константой');
  BP.mistake('st_lt_var_add', 'added the constant to the variance', 'прибавили константу к дисперсии');
  BP.mistake('st_lt_sign_shift', 'subtracted the constant instead of adding it', 'вычли константу вместо прибавления');
  BP.mistake('st_lt_var_for_sd', 'gave the new variance instead of the standard deviation', 'дали новую дисперсию вместо стандартного отклонения');
  BP.mistake('st_lt_sd_for_var', 'gave the new standard deviation instead of the variance', 'дали новое стандартное отклонение вместо дисперсии');
  BP.mistake('st_lt_var_sd', 'multiplied the standard deviation by the multiplier and gave it as the variance', 'умножили стандартное отклонение на множитель и выдали его за дисперсию');

  BP.register({
    id: 'st.linear_transform',
    topic: 'statistics',
    type: T('Mean, variance and SD after adding a constant or scaling', 'Среднее, дисперсия и σ после сдвига или масштабирования'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const ask = r.pick(diff === 1 ? ['mean', 'sd'] : ['mean', 'sd', 'var']);
      const mode = diff === 1 ? r.pick(['shift', 'scale']) : 'both';
      const a = mode === 'shift' ? 1 : diff === 3 && ask !== 'mean' && r.chance(0.5) ? -r.pick([2, 3]) : r.pick([2, 3, 4, 5]);
      const b = mode === 'scale' ? 0 : r.pick([-4, -2, 3, 5, 10]);
      const mu = r.int(8, 40), sg = r.int(2, 6);
      const exp = mode === 'shift' ? 'Every value is ' + (b < 0 ? 'decreased by ' + Math.abs(b) : 'increased by ' + b) + '.' : mode === 'scale' ? 'Every value is multiplied by ' + a + '.' : 'Every value x is replaced by ' + (a < 0 ? fmt.MINUS + Math.abs(a) : a) + 'x ' + (b < 0 ? fmt.MINUS + ' ' + Math.abs(b) : '+ ' + b) + '.';
      const given = r.pick(['standard deviation', 'variance']);
      const gtxt = given === 'standard deviation' ? 'a standard deviation of ' + sg : 'a variance of ' + sg * sg;
      const what = { mean: 'the new mean', sd: 'the new standard deviation', var: 'the new variance' }[ask];
      const ans = ask === 'mean' ? a * mu + b : ask === 'sd' ? Math.abs(a) * sg : a * a * sg * sg;
      let cands;
      if (ask === 'mean') cands = [{ tag: 'st_lt_no_shift', v: a * mu }, { tag: 'st_lt_no_scale', v: mu + b }, { tag: 'st_lt_order', v: a * (mu + b) }, { tag: 'st_lt_same', v: mu }, { tag: 'st_lt_sign_shift', v: a * mu - b }];
      else if (ask === 'sd') cands = [{ tag: 'st_lt_sd_shift', v: a * sg + b }, { tag: 'st_lt_same', v: sg }, { tag: 'st_lt_sd_sq', v: a * a * sg }, { tag: 'st_lt_signed', v: a * sg }, { tag: 'st_lt_no_scale', v: sg + b }, { tag: 'st_lt_var_for_sd', v: a * a * sg * sg }];
      else cands = [{ tag: 'st_lt_var_lin', v: a * sg * sg }, { tag: 'st_lt_same', v: sg * sg }, { tag: 'st_lt_var_shift', v: (a * sg + b) * (a * sg + b) }, { tag: 'st_lt_var_add', v: a * a * sg * sg + b }, { tag: 'st_lt_var_sd', v: a * sg }, { tag: 'st_lt_sd_for_var', v: Math.abs(a) * sg }];
      const ctx = r.pick(['The test scores of a class have a mean of ' + mu + ' and ' + gtxt + '. ', 'A data set has mean ' + mu + ' and ' + gtxt + '. ', 'The daily takings of a shop have a mean of ' + mu + ' and ' + gtxt + '. ']);
      const stem = ctx + exp + ' What is ' + what + '?';
      const L = ask === 'mean' ? ['The mean follows the same rule as every value: new mean = ' + (a === 1 ? '' : a + ' × ') + mu + (b ? ' ' + (b < 0 ? fmt.MINUS + ' ' + Math.abs(b) : '+ ' + b) : '') + ' = ' + ans + '.', 'Среднее подчиняется тому же правилу, что и каждое значение: новое среднее = ' + (a === 1 ? '' : a + ' × ') + mu + (b ? ' ' + (b < 0 ? fmt.MINUS + ' ' + Math.abs(b) : '+ ' + b) : '') + ' = ' + ans + '.']
        : ask === 'sd' ? ['Adding a constant does not change the spread; multiplying by ' + a + ' multiplies the standard deviation by |' + a + '| = ' + Math.abs(a) + ': ' + Math.abs(a) + ' × ' + sg + ' = ' + ans + '.', 'Прибавление константы не меняет разброс; умножение на ' + a + ' умножает стандартное отклонение на |' + a + '| = ' + Math.abs(a) + ': ' + Math.abs(a) + ' × ' + sg + ' = ' + ans + '.']
          : ['Adding a constant does not change the spread; multiplying by ' + a + ' multiplies the variance by ' + a + '² = ' + a * a + ': ' + a * a + ' × ' + sg * sg + ' = ' + ans + '.', 'Прибавление константы не меняет разброс; умножение на ' + a + ' умножает дисперсию на ' + a + '² = ' + a * a + ': ' + a * a + ' × ' + sg * sg + ' = ' + ans + '.'];
      return {
        params: { ask, a, b, mu, sg }, stem: T(stem), choices: mk(r, ans, cands, int0, { step: 2, integer: true, min: -1e9 }),
        hint: T('Shifting moves the centre only; scaling stretches both centre and spread.', 'Сдвиг перемещает только центр; масштабирование растягивает и центр, и разброс.'),
        sol: sl(L[0], L[1], [
          ['Rule: for y = ' + a + 'x ' + fmt.signed(b).replace(/^([+−])/, '$1 ') + ': mean(y) = ' + a + '·mean(x) + ' + fmt.neg(b) + '; SD(y) = |' + a + '|·SD(x); Var(y) = ' + a + '²·Var(x).', 'Правило: для y = ' + a + 'x ' + fmt.signed(b).replace(/^([+−])/, '$1 ') + ': среднее(y) = ' + a + '·среднее(x) + ' + fmt.neg(b) + '; σ(y) = |' + a + '|·σ(x); D(y) = ' + a + '²·D(x).'],
          L,
        ], [
          ['The constant shifts every value by the same amount, so the distances between values (and from the mean) stay the same: the spread is unchanged. Scaling by a stretches those distances by |a|, so SD is multiplied by |a| and the variance, which uses squared distances, by a².', 'Константа сдвигает все значения на одну величину, поэтому расстояния между значениями (и до среднего) не меняются: разброс прежний. Масштабирование в a раз растягивает расстояния в |a| раз, поэтому σ умножается на |a|, а дисперсия, в которой расстояния возводятся в квадрат, — на a².'],
          ['A standard deviation or a variance is never negative, even when the multiplier is.', 'Стандартное отклонение и дисперсия никогда не бывают отрицательными, даже если множитель отрицателен.'],
        ]),
      };
    },
    check({ ask, a, b, mu, sg }) {
      return fin(ask === 'mean'
        ? { answer: a * mu + b, mistakes: { st_lt_no_shift: a * mu, st_lt_no_scale: mu + b, st_lt_order: a * (mu + b), st_lt_same: mu, st_lt_sign_shift: a * mu - b } }
        : ask === 'sd'
          ? { answer: Math.sqrt(a * a * sg * sg), mistakes: { st_lt_sd_shift: a * sg + b, st_lt_same: sg, st_lt_sd_sq: a * a * sg, st_lt_signed: a * sg, st_lt_no_scale: sg + b, st_lt_var_for_sd: a * a * sg * sg } }
          : { answer: (a * sg) * (a * sg), mistakes: { st_lt_var_lin: a * sg * sg, st_lt_same: sg * sg, st_lt_var_shift: (a * sg + b) * (a * sg + b), st_lt_var_add: (a * sg) * (a * sg) + b, st_lt_var_sd: a * sg, st_lt_sd_for_var: Math.abs(a) * sg } });
    },
  });

  // ---------- 7. reading a histogram ----------
  BP.mistake('st_hi_one_bar', 'used only a single bar instead of all the bars asked', 'взяли только один столбец вместо всех нужных');
  BP.mistake('st_hi_other_side', 'answered for the other side of the boundary', 'ответили для другой стороны границы');
  BP.mistake('st_hi_extra_class', 'included one class too many', 'включили один лишний класс');
  BP.mistake('st_hi_missing_class', 'left out one class that belongs to the range', 'пропустили один класс, входящий в диапазон');
  BP.mistake('st_hi_classes', 'counted classes (bars) instead of observations', 'считали классы (столбцы), а не наблюдения');

  BP.register({
    id: 'st.histogram',
    topic: 'statistics',
    type: T('Reading a histogram (counts and shares)', 'Чтение гистограммы (количества и доли)'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const SC = r.pick([
        { who: 'customers', quant: 'waiting time', unit: 'minutes', title: 'Waiting time at a clinic (minutes)', yl: 'Customers' },
        { who: 'parcels', quant: 'mass', unit: 'kg', title: 'Mass of parcels (kg)', yl: 'Parcels' },
        { who: 'students', quant: 'daily commute', unit: 'km', title: 'Commuting distance of students (km)', yl: 'Students' },
        { who: 'runners', quant: 'finishing time', unit: 'minutes', title: 'Finishing times of runners (minutes)', yl: 'Runners' },
      ]);
      const kind = r.pick(diff === 1 ? ['count_ge', 'count_between'] : diff === 2 ? ['pct_lt', 'count_between', 'pct_between'] : ['pct_lt', 'pct_between', 'pct_ge']);
      const isP = kind.startsWith('pct'), k = r.int(5, 6), w = r.pick([5, 10, 20]), lo = r.pick([0, 0, w]);
      let wts, W = 0;
      for (let t = 0; t < 500 && !W; t++) { wts = Array.from({ length: k }, () => r.int(1, 7)); if ([10, 20, 25].includes(sum(wts)) && new Set(wts).size > 2) W = sum(wts); }
      if (!W) return null;
      const unit = r.pick(isP ? [2, 4, 5] : [2, 4, 5, 10]);
      const cnt = wts.map((x) => x * unit), T0 = sum(cnt);
      const labels = cnt.map((_, i) => (lo + i * w) + '–' + (lo + (i + 1) * w));
      let a, b;
      if (kind.endsWith('_ge')) { a = r.int(2, k - 2); b = k; }
      else if (kind === 'pct_lt') { a = 0; b = r.int(2, k - 2); }
      else { a = r.int(1, k - 3); b = r.int(a + 2, k - 1); }
      const part = (x, y) => sum(cnt.slice(x, y)), f = (c) => (isP ? (100 * c) / T0 : c);
      const inner = part(a, b), ans = f(inner);
      const cands = [
        { tag: 'st_hi_one_bar', v: f(cnt[a]) }, { tag: 'st_hi_other_side', v: f(T0 - inner) },
        { tag: 'st_hi_extra_class', v: f(b < k ? part(a, b + 1) : part(a - 1, b)) }, { tag: 'st_hi_missing_class', v: f(part(a + 1, b)) },
        { tag: 'st_hi_classes', v: isP ? (100 * (b - a)) / k : b - a },
      ].filter((c) => M.isInt(c.v));
      const show = isP ? (v) => fmt.int(v) + '%' : int0;
      const L = lo + a * w, U = lo + b * w, qu = SC.quant + ' ';
      const qs = {
        count_ge: ['How many ' + SC.who + ' have a ' + qu + 'of ' + L + ' ' + SC.unit + ' or more?', 'How many of the ' + SC.who + ' have a ' + qu + 'of at least ' + L + ' ' + SC.unit + '?'],
        pct_ge: ['What percentage of the ' + SC.who + ' have a ' + qu + 'of at least ' + L + ' ' + SC.unit + '?', 'What share of all ' + SC.who + ' have a ' + qu + 'of ' + L + ' ' + SC.unit + ' or more?'],
        pct_lt: ['What percentage of the ' + SC.who + ' have a ' + qu + 'below ' + U + ' ' + SC.unit + '?', 'What share of all ' + SC.who + ' have a ' + qu + 'of less than ' + U + ' ' + SC.unit + '?'],
        count_between: ['How many ' + SC.who + ' have a ' + qu + 'of at least ' + L + ' ' + SC.unit + ' and less than ' + U + ' ' + SC.unit + '?', 'How many ' + SC.who + ' have a ' + qu + 'from ' + L + ' up to (but not including) ' + U + ' ' + SC.unit + '?'],
        pct_between: ['What percentage of the ' + SC.who + ' have a ' + qu + 'of at least ' + L + ' ' + SC.unit + ' and less than ' + U + ' ' + SC.unit + '?', 'What share of the ' + SC.who + ' have a ' + qu + 'between ' + L + ' (included) and ' + U + ' (excluded) ' + SC.unit + '?'],
      }[kind];
      const used = cnt.slice(a, b), usedSum = sum(used);
      const steps = [
        ['Classes involved: ' + labels.slice(a, b).join(', ') + ' (each class includes its lower limit and excludes its upper limit).', 'Нужные классы: ' + labels.slice(a, b).join(', ') + ' (каждый класс включает нижнюю границу и не включает верхнюю).'],
        ['Add their bar heights: ' + plus(used) + ' = ' + usedSum + '.', 'Сложим высоты столбцов: ' + plus(used) + ' = ' + usedSum + '.'],
      ];
      if (isP) steps.push(['Total of all bars = ' + plus(cnt) + ' = ' + T0 + ', so the share is ' + usedSum + ' ÷ ' + T0 + ' = ' + fmt.int(ans) + '%.', 'Сумма всех столбцов = ' + plus(cnt) + ' = ' + T0 + ', значит доля ' + usedSum + ' ÷ ' + T0 + ' = ' + fmt.int(ans) + '%.']);
      return {
        params: { cnt, a, b, isP }, stem: T('The histogram shows the ' + SC.quant + ' of ' + T0 + ' ' + SC.who + '. Each class includes its lower limit but not its upper limit. ' + r.pick(qs)),
        fig: { title: 'Figure 1. ' + SC.title, html: BP.chart.bar(labels, [{ name: SC.yl, data: cnt }], { unit: SC.yl }) },
        choices: mk(r, ans, cands, show, { step: isP ? 5 : Math.max(2, unit), integer: true }),
        hint: T('Find the bars that belong to the range, add their heights' + (isP ? ', then divide by the total.' : '.'), 'Найдите нужные столбцы и сложите их высоты' + (isP ? ', затем поделите на общее число.' : '.')),
        sol: sl('Add the bars: ' + usedSum + (isP ? ' of ' + T0 + ' = ' + fmt.int(ans) + '%' : '') + '.', 'Складываем столбцы: ' + usedSum + (isP ? ' из ' + T0 + ' = ' + fmt.int(ans) + '%' : '') + '.', steps, [
          ['The height of a bar is the NUMBER of observations in that class, so counts are read by adding bars; a share needs the total number of observations as the denominator.', 'Высота столбца — это ЧИСЛО наблюдений в классе, поэтому количества находят сложением столбцов; для доли в знаменателе нужно общее число наблюдений.'],
          ['Watch the boundaries: a class that starts exactly at the limit is inside the range (lower limit included); a class ending at the limit is outside (upper limit excluded). Counting bars instead of observations is the trap when the bars have unequal heights.', 'Следите за границами: класс, начинающийся ровно на пределе, входит в диапазон (нижняя граница включена); класс, заканчивающийся на пределе, не входит (верхняя граница исключена). Ловушка — считать столбцы, а не наблюдения, когда высоты разные.'],
        ]),
      };
    },
    check({ cnt, a, b, isP }) {
      const T0 = cnt.reduce((s, x) => s + x, 0), k = cnt.length;
      const part = (x, y) => cnt.reduce((s, c, i) => s + (i >= x && i < y ? c : 0), 0);
      const f = (c) => (isP ? (100 * c) / T0 : c), inner = part(a, b);
      return fin({
        answer: f(inner),
        mistakes: { st_hi_one_bar: f(cnt[a]), st_hi_other_side: f(T0 - inner), st_hi_extra_class: f(b < k ? part(a, b + 1) : part(a - 1, b)), st_hi_missing_class: f(part(a + 1, b)), st_hi_classes: isP ? (100 * (b - a)) / k : b - a },
      });
    },
  });

  // ---------- 8. reading a box plot ----------
  BP.mistake('st_bp_range', 'used the range (largest − smallest) instead of the interquartile range', 'взяли размах (наибольшее − наименьшее) вместо межквартильного размаха');
  BP.mistake('st_bp_q3', 'gave the upper quartile itself', 'дали сам верхний квартиль');
  BP.mistake('st_bp_upper_box', 'measured only from the median to the upper quartile', 'измерили только от медианы до верхнего квартиля');
  BP.mistake('st_bp_lower_box', 'measured only from the lower quartile to the median', 'измерили только от нижнего квартиля до медианы');
  BP.mistake('st_bp_median', 'gave the median', 'дали медиану');
  BP.mistake('st_bp_axis', 'took the share of the axis length instead of the share of the data', 'взяли долю длины оси вместо доли данных');
  BP.mistake('st_bp_complement', 'counted the observations on the opposite side', 'посчитали наблюдения с противоположной стороны');
  BP.mistake('st_bp_half', 'took half of the observations', 'взяли половину наблюдений');
  BP.mistake('st_bp_quarter', 'took one quarter of the observations', 'взяли четверть наблюдений');
  BP.mistake('st_bp_threeq', 'took three quarters of the observations', 'взяли три четверти наблюдений');
  BP.mistake('st_bp_length', 'read the length of the interval on the axis as a number of observations', 'приняли длину промежутка на оси за число наблюдений');
  BP.mistake('st_bp_sign', 'subtracted in the wrong order', 'вычитали в неверном порядке');
  BP.mistake('st_bp_one_box', 'gave the value for one box only', 'дали значение только для одного ящика');
  BP.mistake('st_bp_med_diff', 'compared the medians instead of the interquartile ranges', 'сравнили медианы вместо межквартильных размахов');

  function boxSvg(boxes, lo, step) {
    const W = 470, pl = 70, pr = 20, rh = 50, H = 24 + boxes.length * rh + 30, hi = lo + 10 * step;
    const X = (v) => (pl + ((v - lo) / (hi - lo)) * (W - pl - pr)).toFixed(1);
    let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" font-family="Helvetica, Arial, sans-serif" font-size="11">';
    for (let i = 0; i <= 10; i++) {
      const v = lo + i * step;
      s += '<line x1="' + X(v) + '" x2="' + X(v) + '" y1="10" y2="' + (H - 26) + '" stroke="#e3e8ee"/><text x="' + X(v) + '" y="' + (H - 10) + '" text-anchor="middle" fill="#5d6878">' + v + '</text>';
    }
    boxes.forEach((b, i) => {
      const y = 18 + i * rh, c = y + 16;
      if (boxes.length > 1) s += '<text x="' + (pl - 10) + '" y="' + (c + 4) + '" text-anchor="end" fill="#1c2430">' + b.name + '</text>';
      s += '<line x1="' + X(b.min) + '" x2="' + X(b.q1) + '" y1="' + c + '" y2="' + c + '" stroke="#0b2a4a" stroke-width="1.6"/><line x1="' + X(b.q3) + '" x2="' + X(b.max) + '" y1="' + c + '" y2="' + c + '" stroke="#0b2a4a" stroke-width="1.6"/>';
      s += '<line x1="' + X(b.min) + '" x2="' + X(b.min) + '" y1="' + (c - 7) + '" y2="' + (c + 7) + '" stroke="#0b2a4a" stroke-width="1.6"/><line x1="' + X(b.max) + '" x2="' + X(b.max) + '" y1="' + (c - 7) + '" y2="' + (c + 7) + '" stroke="#0b2a4a" stroke-width="1.6"/>';
      s += '<rect x="' + X(b.q1) + '" y="' + (c - 14) + '" width="' + (X(b.q3) - X(b.q1)).toFixed(1) + '" height="28" fill="#6f8fb3" fill-opacity="0.55" stroke="#0b2a4a" stroke-width="1.6"/><line x1="' + X(b.med) + '" x2="' + X(b.med) + '" y1="' + (c - 14) + '" y2="' + (c + 14) + '" stroke="#0b2a4a" stroke-width="2.6"/>';
    });
    return s + '</svg>';
  }

  BP.register({
    id: 'st.boxplot',
    topic: 'statistics',
    type: T('Reading a box plot (quartiles, IQR, shares)', 'Чтение ящика с усами (квартили, IQR, доли)'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const step = r.pick([5, 10]), lo = step * r.int(0, 2);
      const five = () => { const g = r.sample([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5).sort((a, b) => a - b); return { min: lo + g[0] * step, q1: lo + g[1] * step, med: lo + g[2] * step, q3: lo + g[3] * step, max: lo + g[4] * step }; };
      const SC = r.pick([
        { who: 'orders', title: 'Delivery times of orders (minutes)', q: 'delivery time', qp: 'a delivery time' },
        { who: 'students', title: 'Exam scores of students', q: 'exam score', qp: 'an exam score' },
        { who: 'employees', title: 'Monthly overtime of employees (hours)', q: 'monthly overtime', qp: 'monthly overtime' },
        { who: 'cars', title: 'Fuel consumption of cars (litres per 100 km)', q: 'fuel consumption', qp: 'a fuel consumption' },
      ]);
      const iqrOf = (b) => b.q3 - b.q1;
      if (diff === 1) {
        const b = five();
        const ans = iqrOf(b), cands = [{ tag: 'st_bp_range', v: b.max - b.min }, { tag: 'st_bp_q3', v: b.q3 }, { tag: 'st_bp_upper_box', v: b.q3 - b.med }, { tag: 'st_bp_lower_box', v: b.med - b.q1 }, { tag: 'st_bp_median', v: b.med }];
        return {
          params: { kind: 'iqr', boxes: [b], lo, step }, stem: T('The box plot shows the ' + SC.q + ' of a sample of ' + SC.who + '. What is the interquartile range?'),
          fig: { title: 'Figure 1. ' + SC.title, html: boxSvg([b], lo, step) },
          choices: mk(r, ans, cands, int0, { step, integer: true }),
          hint: T('The box runs from the lower quartile Q1 to the upper quartile Q3.', 'Ящик идёт от нижнего квартиля Q1 до верхнего квартиля Q3.'),
          sol: sl('IQR = Q3 − Q1 = ' + b.q3 + ' − ' + b.q1 + ' = ' + ans + '.', 'IQR = Q3 − Q1 = ' + b.q3 + ' − ' + b.q1 + ' = ' + ans + '.', [
            ['Read the ends of the box: Q1 = ' + b.q1 + ', Q3 = ' + b.q3 + ' (the thick line inside is the median ' + b.med + ').', 'Читаем концы ящика: Q1 = ' + b.q1 + ', Q3 = ' + b.q3 + ' (жирная линия внутри — медиана ' + b.med + ').'],
            ['IQR = ' + b.q3 + ' − ' + b.q1 + ' = ' + ans + '.', 'IQR = ' + b.q3 + ' − ' + b.q1 + ' = ' + ans + '.'],
          ], [['The IQR is the width of the box, the spread of the middle half of the data. The range uses the whiskers instead and is sensitive to extreme values.', 'IQR — это ширина ящика, разброс средней половины данных. Размах использует усы и чувствителен к выбросам.']]),
        };
      }
      if (diff === 2) {
        const b = five(), vs = [b.min, b.q1, b.med, b.q3, b.max], nm = ['the minimum', 'Q1', 'the median', 'Q3', 'the maximum'];
        let i, j;
        do { i = r.int(0, 3); j = r.int(i + 1, 4); } while (i === 0 && j === 4);
        const n = r.pick([40, 80, 120, 160, 200]), ans = (n * (j - i)) / 4, X = vs[i], Y = vs[j];
        const cands = [
          { tag: 'st_bp_axis', v: (n * (Y - X)) / (b.max - b.min) }, { tag: 'st_bp_complement', v: n - ans }, { tag: 'st_bp_half', v: n / 2 }, { tag: 'st_bp_quarter', v: n / 4 }, { tag: 'st_bp_threeq', v: (3 * n) / 4 }, { tag: 'st_bp_length', v: Y - X },
        ].filter((c) => M.isInt(c.v));
        const rel = j === 4 ? ['greater than', X] : i === 0 ? ['less than', Y] : null;
        const q = rel ? 'How many of the ' + n + ' ' + SC.who + ' have ' + SC.qp + ' ' + rel[0] + ' ' + rel[1] + '?' : 'How many of the ' + n + ' ' + SC.who + ' have ' + SC.qp + ' between ' + X + ' and ' + Y + '?';
        const fr = j - i, fq = fr === 2 ? 'half' : fr === 1 ? 'a quarter' : fr === 3 ? 'three quarters' : '';
        return {
          params: { kind: 'count', boxes: [b], lo, step, n, i, j }, stem: T('The box plot summarises the ' + SC.q + ' of ' + n + ' ' + SC.who + '. ' + q),
          fig: { title: 'Figure 1. ' + SC.title, html: boxSvg([b], lo, step) },
          choices: mk(r, ans, cands, int0, { step: n / 8, integer: true }),
          hint: T('The five numbers (min, Q1, median, Q3, max) cut the data into four equal parts.', 'Пять чисел (min, Q1, медиана, Q3, max) делят данные на четыре равные части.'),
          sol: sl(fq + ' of ' + n + ' = ' + ans + '.', fr + ' из 4 частей от ' + n + ' = ' + ans + '.', [
            ['Read the marks: min ' + b.min + ', Q1 ' + b.q1 + ', median ' + b.med + ', Q3 ' + b.q3 + ', max ' + b.max + '.', 'Читаем отметки: min ' + b.min + ', Q1 ' + b.q1 + ', медиана ' + b.med + ', Q3 ' + b.q3 + ', max ' + b.max + '.'],
            ['Between two neighbouring marks lies 25% of the data = ' + n / 4 + ' observations.', 'Между соседними отметками лежит 25% данных = ' + n / 4 + ' наблюдений.'],
            ['From ' + nm[i] + ' to ' + nm[j] + ' there are ' + (j - i) + ' such part(s): ' + (j - i) + ' × ' + n / 4 + ' = ' + ans + '.', 'От ' + nm[i] + ' до ' + nm[j] + ' таких частей: ' + (j - i) + ', то есть ' + (j - i) + ' × ' + n / 4 + ' = ' + ans + '.'],
          ], [['A box plot is built on quartiles, so every section between consecutive marks contains the same share (25%) of the observations, however long it is drawn. The length on the axis shows the spread of the values, not how many observations there are.', 'Ящик с усами построен на квартилях, поэтому каждый участок между соседними отметками содержит одинаковую долю (25%) наблюдений, как бы длинно он ни был нарисован. Длина на оси показывает разброс значений, а не число наблюдений.']]),
        };
      }
      // diff 3: two box plots, compare IQRs
      let A, B;
      do { A = five(); B = five(); } while (iqrOf(B) <= iqrOf(A) || B.med <= A.med);
      A.name = 'Group A'; B.name = 'Group B';
      const ask = r.pick(['iqr', 'med']);
      const ans = ask === 'iqr' ? iqrOf(B) - iqrOf(A) : Math.abs(B.med - A.med);
      const cands = ask === 'iqr'
        ? [{ tag: 'st_bp_med_diff', v: Math.abs(B.med - A.med) }, { tag: 'st_bp_range', v: Math.abs((B.max - B.min) - (A.max - A.min)) }, { tag: 'st_bp_sign', v: iqrOf(A) - iqrOf(B) }, { tag: 'st_bp_one_box', v: iqrOf(B) }]
        : [{ tag: 'st_bp_range', v: Math.abs((B.max - B.min) - (A.max - A.min)) }, { tag: 'st_bp_med_diff', v: iqrOf(B) - iqrOf(A) }, { tag: 'st_bp_one_box', v: Math.max(A.med, B.med) }, { tag: 'st_bp_sign', v: A.med - B.med }];
      return {
        params: { kind: 'cmp', ask, boxes: [A, B], lo, step }, stem: T('The box plots compare the ' + SC.q + ' of two groups of ' + SC.who + '. ' + (ask === 'iqr' ? 'By how much is the interquartile range of Group B larger than that of Group A?' : 'What is the (positive) difference between the medians of the two groups?')),
        fig: { title: 'Figure 1. ' + SC.title + ' by group', html: boxSvg([A, B], lo, step) },
        choices: mk(r, ans, cands, int0, { step, integer: true, min: -1e9 }),
        hint: T('Compute each box width Q3 − Q1 first, then compare.', 'Сначала найдите ширину каждого ящика Q3 − Q1, затем сравните.'),
        sol: sl(ask === 'iqr' ? 'IQR(B) − IQR(A) = ' + iqrOf(B) + ' − ' + iqrOf(A) + ' = ' + ans + '.' : 'Medians: ' + A.med + ' and ' + B.med + '; difference = ' + ans + '.', ask === 'iqr' ? 'IQR(B) − IQR(A) = ' + iqrOf(B) + ' − ' + iqrOf(A) + ' = ' + ans + '.' : 'Медианы: ' + A.med + ' и ' + B.med + '; разность = ' + ans + '.', ask === 'iqr' ? [
          ['Group A: Q1 = ' + A.q1 + ', Q3 = ' + A.q3 + ', IQR = ' + iqrOf(A) + '.', 'Группа A: Q1 = ' + A.q1 + ', Q3 = ' + A.q3 + ', IQR = ' + iqrOf(A) + '.'],
          ['Group B: Q1 = ' + B.q1 + ', Q3 = ' + B.q3 + ', IQR = ' + iqrOf(B) + '.', 'Группа B: Q1 = ' + B.q1 + ', Q3 = ' + B.q3 + ', IQR = ' + iqrOf(B) + '.'],
          ['Difference = ' + iqrOf(B) + ' − ' + iqrOf(A) + ' = ' + ans + '.', 'Разность = ' + iqrOf(B) + ' − ' + iqrOf(A) + ' = ' + ans + '.'],
        ] : [
          ['The median is the thick line inside each box: A = ' + A.med + ', B = ' + B.med + '.', 'Медиана — жирная линия внутри ящика: A = ' + A.med + ', B = ' + B.med + '.'],
          ['Difference = |' + B.med + ' − ' + A.med + '| = ' + ans + '.', 'Разность = |' + B.med + ' − ' + A.med + '| = ' + ans + '.'],
        ], [['The IQR measures spread, the median measures the centre: two groups can have the same median and very different IQRs. Do not mix the two measures or compare the whisker ends (range) instead of the boxes.', 'IQR измеряет разброс, медиана — центр: у двух групп может быть одна медиана и очень разные IQR. Не смешивайте эти величины и не сравнивайте концы усов (размах) вместо ящиков.']]),
      };
    },
    check({ kind, boxes, n, i, j, ask }) {
      const q = (b) => [b.min, b.q1, b.med, b.q3, b.max];
      if (kind === 'iqr') { const b = boxes[0]; return fin({ answer: b.q3 - b.q1, mistakes: { st_bp_range: b.max - b.min, st_bp_q3: b.q3, st_bp_upper_box: b.q3 - b.med, st_bp_lower_box: b.med - b.q1, st_bp_median: b.med } }); }
      if (kind === 'count') {
        const b = boxes[0], v = q(b), want = (n * (j - i)) / 4;
        return fin({ answer: want, mistakes: { st_bp_axis: (n * (v[j] - v[i])) / (b.max - b.min), st_bp_complement: n - want, st_bp_half: n / 2, st_bp_quarter: n / 4, st_bp_threeq: (3 * n) / 4, st_bp_length: v[j] - v[i] } });
      }
      const [A, B] = boxes, ia = A.q3 - A.q1, ib = B.q3 - B.q1, rng = Math.abs(B.max - B.min - (A.max - A.min));
      return fin(ask === 'iqr'
        ? { answer: ib - ia, mistakes: { st_bp_med_diff: Math.abs(B.med - A.med), st_bp_range: rng, st_bp_sign: ia - ib, st_bp_one_box: ib } }
        : { answer: Math.abs(B.med - A.med), mistakes: { st_bp_range: rng, st_bp_med_diff: ib - ia, st_bp_one_box: Math.max(A.med, B.med), st_bp_sign: A.med - B.med } });
    },
  });
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
