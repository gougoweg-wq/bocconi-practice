/* Word-problem templates: ages, work rates, speed/distance/time, mixtures, money, consecutive numbers and counting items. */
(function (BP) {
  'use strict';
  const { T, fmt, S } = BP;
  const M = BP.m;
  const sl = (se, sr, steps, det) => S(T(se, sr), steps.map((x) => T(x[0], x[1])), det.map((x) => T(x[0], x[1])));
  const rd = (x) => M.round(x, 6);
  const sum = (a) => a.reduce((s, x) => s + x, 0);
  const NAMES = ['Anna', 'Luca', 'Marta', 'Giorgio', 'Sofia', 'Paolo', 'Elena', 'Marco', 'Chiara', 'Davide', 'Irene', 'Tom', 'Maya', 'Omar', 'Greta', 'Nico'];
  /** correct choice + 4 distractors from tagged candidates [{v, tag}] (non-integers and values below opts.min are dropped unless opts.dec) */
  const mk = (r, ans, cands, show, opts = {}) => {
    const lo = opts.min !== undefined ? opts.min : 1;
    const c = { v: rd(ans), text: show(rd(ans)) };
    const cs = cands.filter((x) => Number.isFinite(x.v) && x.v >= lo && (opts.dec || M.isInt(x.v))).map((x) => ({ tag: x.tag, v: rd(x.v), text: show(rd(x.v)) }));
    return [c, ...BP.pickDistractors(r, c, cs, 4, BP.nearFiller(ans, show, Object.assign({ min: lo, integer: !opts.dec }, opts)))];
  };
  const fin = (o) => { const m = {}; for (const k in o.mistakes) m[k] = rd(o.mistakes[k]); return { answer: rd(o.answer), mistakes: m }; };
  const I = (x) => fmt.int(x);
  const FR = (a, b) => BP.F(a, b);

  // ---------- 1. ages ----------
  BP.mistake('wp_age_other', 'gave the age of the other person', 'дали возраст другого человека');
  BP.mistake('wp_age_diff', 'gave the difference of the ages instead of the age asked', 'дали разность возрастов вместо нужного возраста');
  BP.mistake('wp_age_total', 'gave the sum of the two ages', 'дали сумму двух возрастов');
  BP.mistake('wp_age_half', 'split the total equally between the two people', 'поделили сумму поровну между двумя людьми');
  BP.mistake('wp_age_div_k', 'divided the total by the ratio instead of by (ratio + 1)', 'поделили сумму на отношение, а не на (отношение + 1)');
  BP.mistake('wp_age_later', 'gave the age at the moment of the second statement instead of today', 'дали возраст на момент второго условия, а не сегодняшний');
  BP.mistake('wp_age_forget', 'added (or subtracted) the years for one person only', 'прибавили (или вычли) годы только для одного человека');
  BP.mistake('wp_age_past', 'gave the age at the earlier moment instead of today', 'дали возраст в более раннее время, а не сегодняшний');
  BP.mistake('wp_age_future', 'gave the age at the later moment instead of today', 'дали возраст в более позднее время, а не сегодняшний');

  BP.register({
    id: 'wp.ages',
    topic: 'problem',
    type: T('Age problems', 'Задачи на возраст'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const [O, Y] = r.sample(NAMES, 2);
      const kind = diff === 1 ? 'sum' : diff === 2 ? 'shift' : 'two';
      let p, ans, cands, stem, sol, askTxt = '';
      if (kind === 'sum') {
        const k = r.int(2, 5), b = r.int(4, 18), a = k * b, s = a + b, ask = r.pick(['young', 'old']);
        p = { kind, k, s, ask }; ans = ask === 'young' ? b : a;
        cands = [{ tag: 'wp_age_other', v: ask === 'young' ? a : b }, { tag: 'wp_age_diff', v: a - b }, { tag: 'wp_age_half', v: s / 2 }, { tag: 'wp_age_div_k', v: s / k }, { tag: 'wp_age_total', v: s }];
        stem = r.pick([
          'The sum of the ages of ' + O + ' and ' + Y + ' is ' + s + ' years, and ' + O + ' is ' + k + ' times as old as ' + Y + '. How old is ' + (ask === 'young' ? Y : O) + '?',
          O + ' is ' + k + ' times as old as ' + Y + '. Together they are ' + s + ' years old. What is ' + (ask === 'young' ? Y : O) + '\'s age?',
        ]);
        sol = sl(Y + ' = ' + s + ' ÷ ' + (k + 1) + ' = ' + b + ', ' + O + ' = ' + k + ' × ' + b + ' = ' + a + '.', Y + ' = ' + s + ' ÷ ' + (k + 1) + ' = ' + b + ', ' + O + ' = ' + k + ' × ' + b + ' = ' + a + '.', [
          ['Let ' + Y + ' be x years old; then ' + O + ' is ' + k + 'x.', 'Пусть ' + Y + ' — x лет; тогда ' + O + ' — ' + k + 'x.'],
          ['Sum: x + ' + k + 'x = ' + (k + 1) + 'x = ' + s + ', so x = ' + b + '.', 'Сумма: x + ' + k + 'x = ' + (k + 1) + 'x = ' + s + ', значит x = ' + b + '.'],
          [O + ' is ' + k + ' × ' + b + ' = ' + a + '. The answer is ' + ans + '.', O + ' — ' + k + ' × ' + b + ' = ' + a + '. Ответ: ' + ans + '.'],
        ], [['The sum contains ' + (k + 1) + ' equal parts (1 for the younger, ' + k + ' for the older), so divide by ' + (k + 1) + ', not by ' + k + '.', 'В сумме ' + (k + 1) + ' равных частей (1 у младшего, ' + k + ' у старшего), поэтому делим на ' + (k + 1) + ', а не на ' + k + '.']]);
      } else if (kind === 'shift') {
        let b, k, m, y, fut = r.chance(0.6), ok = false;
        for (let t = 0; t < 3000 && !ok; t++) {
          b = r.int(6, 20); k = r.int(3, 6); y = r.int(2, 12);
          const a = k * b, sg = fut ? 1 : -1;
          if (!fut && y >= b) continue;
          m = (a + sg * y) / (b + sg * y); ok = M.isInt(m) && m >= 2 && m < k;
        }
        if (!ok) return null;
        const a = k * b, sg = fut ? 1 : -1, ask = r.pick(['young', 'old', 'sum']);
        p = { kind, k, m, y, fut, ask };
        ans = ask === 'young' ? b : ask === 'old' ? a : a + b;
        const fv = (x) => (ask === 'sum' ? a + b + 2 * x : ask === 'young' ? b + x : a + x);
        const bf = (m * sg * y) / (k - m);
        cands = [{ tag: 'wp_age_later', v: fv(sg * y) }, { tag: 'wp_age_other', v: ask === 'young' ? a : b }, { tag: 'wp_age_diff', v: a - b }, { tag: 'wp_age_forget', v: ask === 'young' ? bf : ask === 'old' ? k * bf : (k + 1) * bf }, { tag: 'wp_age_total', v: a + b }];
        stem = r.pick([
          O + ' is now ' + k + ' times as old as ' + Y + '. ' + y + ' years ' + (fut ? 'from now' : 'ago') + ', ' + O + ' ' + (fut ? 'will be' : 'was') + ' ' + m + ' times as old as ' + Y + '. ',
          'At present ' + O + ' is ' + k + ' times as old as ' + Y + '. In ' + (fut ? y + ' years' : '') + (fut ? ',' : y + ' years ago,') + ' the ratio of their ages ' + (fut ? 'will be' : 'was') + ' ' + m + ' to 1. ',
        ]) + { young: 'How old is ' + Y + ' now?', old: 'How old is ' + O + ' now?', sum: 'What is the sum of their present ages?' }[ask];
        const w = fut ? '+' : fmt.MINUS;
        sol = sl(Y + ' is ' + b + ' and ' + O + ' is ' + a + ' now.', Y + ' сейчас ' + b + ', ' + O + ' — ' + a + '.', [
          ['Let ' + Y + ' be x now, so ' + O + ' is ' + k + 'x.', 'Пусть сейчас ' + Y + ' — x лет, тогда ' + O + ' — ' + k + 'x.'],
          [y + ' years ' + (fut ? 'later' : 'earlier') + ': ' + k + 'x ' + w + ' ' + y + ' = ' + m + '(x ' + w + ' ' + y + ').', (fut ? 'Через ' + y + ' г.' : y + ' г. назад') + ': ' + k + 'x ' + w + ' ' + y + ' = ' + m + '(x ' + w + ' ' + y + ').'],
          ['Expand: ' + (k - m) + 'x = ' + (m - 1) * y + ', so x = ' + b + ' and ' + O + ' is ' + a + '.', 'Раскроем скобки: ' + (k - m) + 'x = ' + (m - 1) * y + ', значит x = ' + b + ', а ' + O + ' — ' + a + '.'],
          ['Answer: ' + ans + '.', 'Ответ: ' + ans + '.'],
        ], [['The unknown must be today\'s age, but the second statement describes another moment: make sure you answer for the moment the question asks about. The number of years must be added to (or subtracted from) BOTH ages.', 'Неизвестное — сегодняшний возраст, а второе условие описывает другой момент: отвечайте на тот момент, о котором спрашивают. Число лет нужно прибавлять (или вычитать) у ОБОИХ.'], ['Check: ' + a + ' ' + w + ' ' + y + ' = ' + (a + sg * y) + ' = ' + m + ' × ' + (b + sg * y) + '.', 'Проверка: ' + a + ' ' + w + ' ' + y + ' = ' + (a + sg * y) + ' = ' + m + ' × ' + (b + sg * y) + '.']]);
      } else {
        let B, D, pp, qq, k, m, ok = false;
        for (let t = 0; t < 6000 && !ok; t++) {
          B = r.int(8, 20); D = r.int(14, 40); pp = r.int(1, 7); qq = r.int(1, 8);
          if (pp >= B) continue;
          k = (D + B - pp) / (B - pp); m = (D + B + qq) / (B + qq);
          ok = M.isInt(k) && M.isInt(m) && k >= 3 && m >= 2 && m < k;
        }
        if (!ok) return null;
        const A = B + D, ask = r.pick(['young', 'old']);
        p = { kind, D, pp, qq, k, m, ask }; ans = ask === 'young' ? B : A;
        cands = [{ tag: 'wp_age_past', v: ask === 'young' ? B - pp : A - pp }, { tag: 'wp_age_future', v: ask === 'young' ? B + qq : A + qq }, { tag: 'wp_age_other', v: ask === 'young' ? A : B }, { tag: 'wp_age_diff', v: D }, { tag: 'wp_age_total', v: A + B }];
        stem = pp + ' years ago ' + O + ' was ' + k + ' times as old as ' + Y + '; in ' + qq + ' years ' + O + ' will be ' + m + ' times as old as ' + Y + '. How old is ' + (ask === 'young' ? Y : O) + ' now?';
        sol = sl('The age gap ' + D + ' is constant: ' + Y + ' is ' + B + ' and ' + O + ' is ' + A + ' now.', 'Разность возрастов ' + D + ' постоянна: ' + Y + ' сейчас ' + B + ', ' + O + ' — ' + A + '.', [
          ['The difference of the ages never changes; call it D. When the ratio is ' + k + ', the younger one is D ÷ ' + (k - 1) + ' years old; when it is ' + m + ', the younger is D ÷ ' + (m - 1) + '.', 'Разность возрастов не меняется; обозначим её D. При отношении ' + k + ' возраст младшего D ÷ ' + (k - 1) + '; при отношении ' + m + ' — D ÷ ' + (m - 1) + '.'],
          ['Between the two moments ' + (pp + qq) + ' years pass: D ÷ ' + (m - 1) + ' − D ÷ ' + (k - 1) + ' = ' + (pp + qq) + ', which gives D = ' + D + '.', 'Между двумя моментами проходит ' + (pp + qq) + ' г.: D ÷ ' + (m - 1) + ' − D ÷ ' + (k - 1) + ' = ' + (pp + qq) + ', откуда D = ' + D + '.'],
          [Y + ' was ' + D / (k - 1) + ' years old ' + pp + ' years ago, so now ' + Y + ' is ' + B + ' and ' + O + ' is ' + A + '.', 'Возраст ' + Y + ' ' + pp + ' г. назад был ' + D / (k - 1) + ', значит сейчас ' + Y + ' — ' + B + ', а ' + O + ' — ' + A + '.'],
        ], [['Age problems become easy when you notice that the difference of the ages is constant: only the ratio changes. Make sure to answer for TODAY, not for the moment of one of the two statements.', 'Задачи на возраст упрощаются, если заметить, что разность возрастов постоянна: меняется только отношение. Отвечайте на вопрос про СЕГОДНЯ, а не про момент одного из двух условий.']]);
      }
      return {
        params: p, stem: T(stem), choices: mk(r, ans, cands, I, { step: 2 }),
        hint: T('Let the younger person\'s age be x and translate each statement into an equation.', 'Обозначьте возраст младшего через x и запишите каждое условие уравнением.'),
        sol,
      };
    },
    check(p) {
      const { kind } = p;
      if (kind === 'sum') {
        let b = 0; for (let x = 1; x < 200; x++) if (x + p.k * x === p.s) b = x;
        const a = p.k * b;
        return fin({ answer: p.ask === 'young' ? b : a, mistakes: { wp_age_other: p.ask === 'young' ? a : b, wp_age_diff: a - b, wp_age_half: p.s / 2, wp_age_div_k: p.s / p.k, wp_age_total: p.s } });
      }
      if (kind === 'shift') {
        const sg = p.fut ? 1 : -1; let b = 0;
        for (let x = 1; x < 120; x++) { if (x + sg * p.y <= 0) continue; if (p.k * x + sg * p.y === p.m * (x + sg * p.y)) b = x; }
        const a = p.k * b, bf = (p.m * sg * p.y) / (p.k - p.m), fv = (x) => (p.ask === 'sum' ? a + b + 2 * x : p.ask === 'young' ? b + x : a + x);
        return fin({ answer: p.ask === 'young' ? b : p.ask === 'old' ? a : a + b, mistakes: { wp_age_later: fv(sg * p.y), wp_age_other: p.ask === 'young' ? a : b, wp_age_diff: a - b, wp_age_forget: p.ask === 'young' ? bf : p.ask === 'old' ? p.k * bf : (p.k + 1) * bf, wp_age_total: a + b } });
      }
      let B = 0;
      for (let x = 2; x < 100; x++) { const A = x + p.D; if (x - p.pp > 0 && A - p.pp === p.k * (x - p.pp) && A + p.qq === p.m * (x + p.qq)) B = x; }
      const A = B + p.D;
      return fin({ answer: p.ask === 'young' ? B : A, mistakes: { wp_age_past: p.ask === 'young' ? B - p.pp : A - p.pp, wp_age_future: p.ask === 'young' ? B + p.qq : A + p.qq, wp_age_other: p.ask === 'young' ? A : B, wp_age_diff: p.D, wp_age_total: A + B } });
    },
  });

  // ---------- 2. work rates ----------
  BP.mistake('wp_wr_longer', 'gave the longer of the two times', 'дали большее из двух времён');
  BP.mistake('wp_wr_shorter', 'gave the shorter of the two times', 'дали меньшее из двух времён');
  BP.mistake('wp_wr_avg', 'averaged the two times', 'усреднили два времени');
  BP.mistake('wp_wr_sum', 'added the two times', 'сложили два времени');
  BP.mistake('wp_wr_half_fast', 'halved the time of the faster worker', 'поделили пополам время более быстрого работника');
  BP.mistake('wp_wr_diff', 'subtracted the two times', 'вычли одно время из другого');
  BP.mistake('wp_wr_ignore', 'ignored the second tap or worker', 'не учли второй кран или работника');
  BP.mistake('wp_wr_added', 'treated the emptying pipe as a second filling pipe', 'приняли сливную трубу за вторую наполняющую');
  BP.mistake('wp_wr_same', 'gave the time of the pair working together', 'дали время работы пары вместе');
  BP.mistake('wp_wr_harm', 'added the single time and the joint time in the combined-rate formula', 'применили формулу совместной работы к времени одного и времени пары');
  BP.mistake('wp_wr_double', 'assumed both workers are equally fast, so doubled the joint time', 'решили, что работники одинаково быстры, и удвоили совместное время');
  BP.mistake('wp_wr_days_left', 'subtracted the days worked from the time of the wrong worker', 'вычли отработанные дни из времени не того работника');
  BP.mistake('wp_wr_minus', 'subtracted the time already worked from the full time of the finisher', 'вычли отработанное время из полного времени того, кто заканчивает');
  BP.mistake('wp_wr_joint_rate', 'used the joint rate for the remaining work', 'применили совместную скорость к оставшейся работе');
  BP.mistake('wp_wr_other_worker', 'used the other worker\'s time for the remaining work', 'взяли для оставшейся работы время другого работника');
  BP.mistake('wp_wr_full', 'gave the full time of the finisher', 'дали полное время того, кто заканчивает');

  BP.register({
    id: 'wp.work_rate',
    topic: 'problem',
    type: T('Work and rates (workers, pipes)', 'Работа и производительность (рабочие, трубы)'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const SK = r.pick([
        { w: ['Anna', 'Luca'], job: 'paint a house', unit: 'days', ing: 'painting', u1: 'days' },
        { w: ['Pipe A', 'Pipe B'], job: 'fill a pool', unit: 'hours', pipe: true },
        { w: ['Machine X', 'Machine Y'], job: 'print a batch of leaflets', unit: 'hours', ing: 'printing' },
        { w: ['Marta', 'Paolo'], job: 'clean an office building', unit: 'hours', ing: 'cleaning' },
        { w: ['Tap A', 'Tap B'], job: 'fill a tank', unit: 'minutes', pipe: true },
      ]);
      const u = SK.unit, [W1, W2] = SK.w;
      const TRIP = [[12, 6, 4], [10, 15, 6], [20, 30, 12], [12, 24, 8], [6, 3, 2], [18, 9, 6], [40, 60, 24], [12, 4, 3], [20, 5, 4], [24, 8, 6], [36, 18, 12], [30, 15, 10], [20, 60, 15], [15, 10, 6], [30, 20, 12]];
      const kind = diff === 1 ? 'together' : diff === 2 ? r.pick(SK.pipe ? ['drain', 'other', 'together'] : ['other', 'together']) : r.pick(['part1', 'part2']);
      let [a, b, t] = r.pick(TRIP);
      if (r.chance(0.5)) [a, b] = [b, a];
      let p, ans, cands, stem, sol, hint;
      const sh = (v) => fmt.num(v) + ' ' + u;
      if (kind === 'together') {
        p = { kind, a, b }; ans = t;
        cands = [{ tag: 'wp_wr_avg', v: (a + b) / 2 }, { tag: 'wp_wr_sum', v: a + b }, { tag: 'wp_wr_half_fast', v: Math.min(a, b) / 2 }, { tag: 'wp_wr_diff', v: Math.abs(a - b) }, { tag: 'wp_wr_longer', v: Math.max(a, b) }, { tag: 'wp_wr_shorter', v: Math.min(a, b) }];
        stem = r.pick([
          W1 + ' alone can ' + SK.job + ' in ' + a + ' ' + u + ', and ' + W2 + ' alone in ' + b + ' ' + u + '. How long do they take working together?',
          'Working alone, ' + W1 + ' needs ' + a + ' ' + u + ' and ' + W2 + ' needs ' + b + ' ' + u + ' to ' + SK.job + '. How many ' + u + ' do they need if they work together at the same time?',
        ]);
        sol = sl('Rates: 1/' + a + ' + 1/' + b + ' = 1/' + t + ' per ' + u.slice(0, -1) + ', so ' + t + ' ' + u + '.', 'Скорости: 1/' + a + ' + 1/' + b + ' = 1/' + t + ' в ' + (u === 'days' ? 'день' : u === 'hours' ? 'час' : 'минуту') + ', то есть ' + t + ' ' + (u === 'days' ? 'дн.' : u === 'hours' ? 'ч' : 'мин') + '.', [
          [W1 + ' does 1/' + a + ' of the job per ' + u.slice(0, -1) + ', ' + W2 + ' does 1/' + b + '.', W1 + ' делает 1/' + a + ' работы за единицу времени, ' + W2 + ' — 1/' + b + '.'],
          ['Together: 1/' + a + ' + 1/' + b + ' = ' + (b + a) / M.gcd(a, b) + '/' + (a * b) / M.gcd(a, b) + ' = 1/' + t + ' of the job per ' + u.slice(0, -1) + '.', 'Вместе: 1/' + a + ' + 1/' + b + ' = 1/' + t + ' работы за единицу времени.'],
          ['Time = 1 ÷ (1/' + t + ') = ' + t + ' ' + u + '.', 'Время = 1 ÷ (1/' + t + ') = ' + t + ' ' + u + '.'],
        ], [['Add RATES (jobs per unit of time), never times. The joint time is always shorter than the faster worker\'s time; here ' + t + ' < ' + Math.min(a, b) + '.', 'Складывают СКОРОСТИ (работа за единицу времени), а не времена. Совместное время всегда меньше времени более быстрого работника: здесь ' + t + ' < ' + Math.min(a, b) + '.'], ['Shortcut for two workers: (a × b) ÷ (a + b) = ' + a * b + ' ÷ ' + (a + b) + ' = ' + t + '.', 'Короткая формула для двоих: (a × b) ÷ (a + b) = ' + a * b + ' ÷ ' + (a + b) + ' = ' + t + '.']]);
      } else if (kind === 'drain') {
        const [fa, e, net] = r.pick([[6, 12, 12], [10, 15, 30], [12, 18, 36], [8, 24, 12], [20, 30, 60], [12, 24, 24], [15, 20, 60], [6, 9, 18], [4, 12, 6], [3, 6, 6]]);
        p = { kind, a: fa, e }; ans = net;
        cands = [{ tag: 'wp_wr_ignore', v: fa }, { tag: 'wp_wr_added', v: (fa * e) / (fa + e) }, { tag: 'wp_wr_diff', v: e - fa }, { tag: 'wp_wr_sum', v: fa + e }, { tag: 'wp_wr_avg', v: (fa + e) / 2 }];
        stem = r.pick([
          W1 + ' alone can ' + SK.job + ' in ' + fa + ' ' + u + ', but a leak at the bottom can empty it in ' + e + ' ' + u + '. If both are open when the container is empty, how long does it take to fill?',
          'A pool is filled by a pipe in ' + fa + ' ' + u + ' and emptied by a drain in ' + e + ' ' + u + '. Starting from empty with both open, after how many ' + u + ' is the pool full?',
        ]);
        sol = sl('Net rate: 1/' + fa + ' − 1/' + e + ' = 1/' + net + ', so ' + net + ' ' + u + '.', 'Чистая скорость: 1/' + fa + ' − 1/' + e + ' = 1/' + net + ', значит ' + net + ' ' + (u === 'days' ? 'дн.' : u === 'hours' ? 'ч' : 'мин') + '.', [
          ['Filling rate = 1/' + fa + ' per ' + u.slice(0, -1) + '; draining rate = 1/' + e + '.', 'Скорость наполнения = 1/' + fa + ' за единицу времени; скорость слива = 1/' + e + '.'],
          ['Net rate = 1/' + fa + ' − 1/' + e + ' = ' + FR(1, fa).sub(FR(1, e)).toString() + '.', 'Чистая скорость = 1/' + fa + ' − 1/' + e + ' = ' + FR(1, fa).sub(FR(1, e)).toString() + '.'],
          ['Time = 1 ÷ (' + FR(1, fa).sub(FR(1, e)).toString() + ') = ' + net + ' ' + u + '.', 'Время = 1 ÷ (' + FR(1, fa).sub(FR(1, e)).toString() + ') = ' + net + ' ' + u + '.'],
        ], [['A drain works against the filling: its rate is SUBTRACTED. The result must be longer than the time of the filling pipe alone (' + net + ' > ' + fa + ').', 'Слив работает против наполнения: его скорость ВЫЧИТАЕТСЯ. Результат должен быть больше времени одной наполняющей трубы (' + net + ' > ' + fa + ').']]);
      } else if (kind === 'other') {
        p = { kind, a, t }; ans = b;
        cands = [{ tag: 'wp_wr_diff', v: a - t }, { tag: 'wp_wr_harm', v: (a * t) / (a + t) }, { tag: 'wp_wr_double', v: 2 * t }, { tag: 'wp_wr_same', v: t }, { tag: 'wp_wr_sum', v: a + t }];
        stem = r.pick([
          W1 + ' alone can ' + SK.job + ' in ' + a + ' ' + u + '. Together with ' + W2 + ' the job takes ' + t + ' ' + u + '. How long would ' + W2 + ' need alone?',
          'Two ' + (SK.pipe ? 'pipes' : 'workers') + ' together ' + SK.job + ' in ' + t + ' ' + u + '. One of them alone would need ' + a + ' ' + u + '. How many ' + u + ' does the other one need alone?',
        ]);
        sol = sl('1/' + t + ' − 1/' + a + ' = 1/' + b + ', so ' + b + ' ' + u + '.', '1/' + t + ' − 1/' + a + ' = 1/' + b + ', значит ' + b + ' ' + (u === 'days' ? 'дн.' : u === 'hours' ? 'ч' : 'мин') + '.', [
          ['Joint rate = 1/' + t + ' of the job per ' + u.slice(0, -1) + '; first worker\'s rate = 1/' + a + '.', 'Совместная скорость = 1/' + t + ' работы за единицу времени; скорость первого = 1/' + a + '.'],
          ['Second worker\'s rate = 1/' + t + ' − 1/' + a + ' = ' + FR(1, t).sub(FR(1, a)).toString() + '.', 'Скорость второго = 1/' + t + ' − 1/' + a + ' = ' + FR(1, t).sub(FR(1, a)).toString() + '.'],
          ['Time alone = ' + b + ' ' + u + '.', 'Время в одиночку = ' + b + ' ' + (u === 'days' ? 'дн.' : u === 'hours' ? 'ч' : 'мин') + '.'],
        ], [['Subtract rates, not times: ' + t + ' − ' + a + ' would be negative. The second worker is slower than the pair, so ' + b + ' > ' + t + '.', 'Вычитайте скорости, а не времена. Второй работник медленнее пары, поэтому ' + b + ' > ' + t + '.']]);
      } else if (kind === 'part1') {
        let d = 0; for (const c of r.shuffle([...Array(a - 1).keys()].map((x) => x + 1))) { if (M.isInt((b * (a - c)) / a) && c / a <= 0.75) { d = c; break; } }
        if (!d) return null;
        const rest = (b * (a - d)) / a; p = { kind, a, b, d }; ans = rest;
        cands = [{ tag: 'wp_wr_days_left', v: a - d }, { tag: 'wp_wr_minus', v: b - d }, { tag: 'wp_wr_joint_rate', v: (t * (a - d)) / a }, { tag: 'wp_wr_full', v: b }];
        stem = 'To ' + SK.job + ', ' + W1 + ' alone needs ' + a + ' ' + u + ' and ' + W2 + ' alone needs ' + b + ' ' + u + '. ' + W1 + ' works alone for ' + d + ' ' + u + ', then leaves and ' + W2 + ' finishes the job alone. How many ' + u + ' does ' + W2 + ' work?';
        sol = sl('Left: 1 − ' + d + '/' + a + ' = ' + (a - d) + '/' + a + '; time = ' + (a - d) + '/' + a + ' × ' + b + ' = ' + rest + ' ' + u + '.', 'Осталось: 1 − ' + d + '/' + a + ' = ' + (a - d) + '/' + a + '; время = ' + (a - d) + '/' + a + ' × ' + b + ' = ' + rest + ' ' + (u === 'days' ? 'дн.' : u === 'hours' ? 'ч' : 'мин') + '.', [
          [W1 + ' completes ' + d + '/' + a + ' of the job.', W1 + ' выполняет ' + d + '/' + a + ' работы.'],
          ['The remaining part is 1 − ' + d + '/' + a + ' = ' + (a - d) + '/' + a + '.', 'Оставшаяся часть: 1 − ' + d + '/' + a + ' = ' + (a - d) + '/' + a + '.'],
          [W2 + ' does the whole job in ' + b + ' ' + u + ', so this part takes ' + (a - d) + '/' + a + ' × ' + b + ' = ' + rest + ' ' + u + '.', W2 + ' делает всю работу за ' + b + ', значит эта часть займёт ' + (a - d) + '/' + a + ' × ' + b + ' = ' + rest + '.'],
        ], [['Work in FRACTIONS of the job: the time left for the second worker is the remaining fraction times HIS full time, not the days left of the first worker.', 'Работайте с ДОЛЯМИ работы: время второго работника — это оставшаяся доля, умноженная на ЕГО полное время, а не оставшиеся дни первого.']]);
      } else {
        let d = 0; for (const c of r.shuffle([...Array(t - 1).keys()].map((x) => x + 1))) { if (M.isInt((a * (t - c)) / t)) { d = c; break; } }
        if (!d) return null;
        const rest = (a * (t - d)) / t; p = { kind, a, b, d }; ans = rest;
        cands = [{ tag: 'wp_wr_days_left', v: t - d }, { tag: 'wp_wr_minus', v: a - d }, { tag: 'wp_wr_other_worker', v: (b * (t - d)) / t }, { tag: 'wp_wr_full', v: a }];
        stem = 'To ' + SK.job + ', ' + W1 + ' alone needs ' + a + ' ' + u + ' and ' + W2 + ' alone needs ' + b + ' ' + u + '. They work together for ' + d + ' ' + u + ', then ' + W2 + ' has to leave. How many more ' + u + ' does ' + W1 + ' need to finish alone?';
        sol = sl('Together ' + t + ' ' + u + '; done ' + d + '/' + t + '; left ' + (t - d) + '/' + t + ' × ' + a + ' = ' + rest + ' ' + u + '.', 'Вместе ' + t + '; сделано ' + d + '/' + t + '; осталось ' + (t - d) + '/' + t + ' × ' + a + ' = ' + rest + '.', [
          ['Together they need 1/(1/' + a + ' + 1/' + b + ') = ' + t + ' ' + u + ' for the whole job.', 'Вместе они выполнят всю работу за 1/(1/' + a + ' + 1/' + b + ') = ' + t + '.'],
          ['In ' + d + ' ' + u + ' they do ' + d + '/' + t + ' of the job; the remaining part is ' + (t - d) + '/' + t + '.', 'За ' + d + ' они делают ' + d + '/' + t + ' работы; осталось ' + (t - d) + '/' + t + '.'],
          [W1 + ' alone does the whole job in ' + a + ' ' + u + ', so the rest takes ' + (t - d) + '/' + t + ' × ' + a + ' = ' + rest + ' ' + u + '.', W1 + ' один делает всю работу за ' + a + ', значит остаток займёт ' + (t - d) + '/' + t + ' × ' + a + ' = ' + rest + '.'],
        ], [['First find how much of the job is done (a fraction), then scale the remaining fraction by the full time of the worker who finishes.', 'Сначала найдите, какая доля работы сделана, затем умножьте оставшуюся долю на полное время того, кто заканчивает.']]);
      }
      return {
        params: p, stem: T(stem), choices: mk(r, ans, cands, sh, { step: 2 }),
        hint: T('Think in rates: the part of the job done per unit of time.', 'Думайте скоростями: какая часть работы выполняется за единицу времени.'),
        sol,
      };
    },
    check(p) {
      const F = BP.F, rate = (x) => F(1, x);
      const together = (x, y) => rate(x).add(rate(y));
      if (p.kind === 'together') { const jt = F(1).div(together(p.a, p.b)).val(); return fin({ answer: jt, mistakes: { wp_wr_avg: (p.a + p.b) / 2, wp_wr_sum: p.a + p.b, wp_wr_half_fast: Math.min(p.a, p.b) / 2, wp_wr_diff: Math.abs(p.a - p.b), wp_wr_longer: Math.max(p.a, p.b), wp_wr_shorter: Math.min(p.a, p.b) } }); }
      if (p.kind === 'drain') return fin({ answer: F(1).div(rate(p.a).sub(rate(p.e))).val(), mistakes: { wp_wr_ignore: p.a, wp_wr_added: F(1).div(together(p.a, p.e)).val(), wp_wr_diff: p.e - p.a, wp_wr_sum: p.a + p.e, wp_wr_avg: (p.a + p.e) / 2 } });
      if (p.kind === 'other') return fin({ answer: F(1).div(rate(p.t).sub(rate(p.a))).val(), mistakes: { wp_wr_diff: p.a - p.t, wp_wr_harm: F(1).div(together(p.a, p.t)).val(), wp_wr_double: 2 * p.t, wp_wr_same: p.t, wp_wr_sum: p.a + p.t } });
      const jt = F(1).div(together(p.a, p.b)).val();
      if (p.kind === 'part1') return fin({ answer: F(1).sub(F(p.d, p.a)).div(rate(p.b)).val(), mistakes: { wp_wr_days_left: p.a - p.d, wp_wr_minus: p.b - p.d, wp_wr_joint_rate: jt * (1 - p.d / p.a), wp_wr_full: p.b } });
      const done = F(p.d).mul(together(p.a, p.b));
      return fin({ answer: F(1).sub(done).div(rate(p.a)).val(), mistakes: { wp_wr_days_left: jt - p.d, wp_wr_minus: p.a - p.d, wp_wr_other_worker: (1 - p.d / jt) * p.b, wp_wr_full: p.a } });
    },
  });

  // ---------- 3. speed, distance, time ----------
  BP.mistake('wp_sp_arith', 'took the simple average of the two speeds', 'взяли простое среднее двух скоростей');
  BP.mistake('wp_sp_slow', 'gave the slower speed', 'дали меньшую скорость');
  BP.mistake('wp_sp_fast', 'gave the faster speed', 'дали большую скорость');
  BP.mistake('wp_sp_sum', 'added the two speeds', 'сложили две скорости');
  BP.mistake('wp_sp_harm', 'used the formula for equal distances although the times were equal', 'применили формулу для равных расстояний, хотя были равны времена');
  BP.mistake('wp_sp_dist_avg', 'divided the total distance by the number of legs', 'поделили общее расстояние на число участков');
  BP.mistake('wp_sp_dist_total', 'gave the total distance', 'дали общее расстояние');
  BP.mistake('wp_sp_dist_w', 'weighted the speeds by the distances instead of the times', 'взвесили скорости по расстояниям вместо времён');
  BP.mistake('wp_sp_same_dir', 'used the closing speed for travel in the same direction (difference of speeds)', 'взяли скорость сближения для движения в одном направлении (разность скоростей)');
  BP.mistake('wp_sp_one', 'used only the first speed', 'использовали только первую скорость');
  BP.mistake('wp_sp_two', 'used only the second speed', 'использовали только вторую скорость');
  BP.mistake('wp_sp_diff', 'took the difference of the two speeds', 'взяли разность двух скоростей');
  BP.mistake('wp_sp_half', 'gave half of the total distance', 'дали половину общего расстояния');
  BP.mistake('wp_sp_other_dist', 'gave the distance covered by the other traveller', 'дали расстояние, пройденное другим участником');
  BP.mistake('wp_sp_avg_speed', 'divided by the average of the two speeds', 'делили на среднюю из двух скоростей');
  BP.mistake('wp_sp_towards', 'used the sum of the speeds for a chase in the same direction', 'взяли сумму скоростей для погони в одном направлении');
  BP.mistake('wp_sp_head', 'gave the length of the head start in time', 'дали время форы');
  BP.mistake('wp_sp_from_first', 'measured the time from the departure of the first traveller', 'отсчитали время от выезда первого');
  BP.mistake('wp_sp_head_dist', 'gave the distance of the head start', 'дали расстояние форы');
  BP.mistake('wp_sp_slow_dist', 'used the slower speed to find the distance', 'взяли меньшую скорость для расстояния');

  BP.register({
    id: 'wp.speed',
    topic: 'problem',
    type: T('Speed, distance, time (average speed, meeting, chase)', 'Скорость, расстояние, время (средняя скорость, встреча, погоня)'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const kind = diff === 1 ? r.pick(['meet', 'avg_dist']) : diff === 2 ? r.pick(['avg_dist', 'avg_time', 'meet']) : r.pick(['avg_legs', 'chase', 'avg_time']);
      const [P, Q] = r.sample(NAMES, 2);
      const PR = [[30, 60, 40], [40, 60, 48], [20, 30, 24], [60, 90, 72], [30, 45, 36], [40, 24, 30], [60, 40, 48], [50, 75, 60], [80, 120, 96], [45, 90, 60], [30, 20, 24], [60, 120, 80]];
      const kmh = (v) => fmt.num(v) + ' km/h', hrs = (v) => fmt.num(v) + (v === 1 ? ' hour' : ' hours'), km = (v) => fmt.num(v) + ' km';
      let p, ans, cands, stem, sol, show = kmh;
      if (kind === 'avg_dist') {
        const [v1, v2, h] = r.pick(PR);
        p = { kind, v1, v2 }; ans = h;
        cands = [{ tag: 'wp_sp_arith', v: (v1 + v2) / 2 }, { tag: 'wp_sp_slow', v: Math.min(v1, v2) }, { tag: 'wp_sp_fast', v: Math.max(v1, v2) }, { tag: 'wp_sp_sum', v: v1 + v2 }, { tag: 'wp_sp_diff', v: Math.abs(v1 - v2) }];
        stem = r.pick([
          P + ' drives from town A to town B at ' + v1 + ' km/h and comes back by the same road at ' + v2 + ' km/h. What is the average speed for the whole round trip?',
          'A cyclist covers the first half of a route at ' + v1 + ' km/h and the second half of the same length at ' + v2 + ' km/h. What is the average speed over the whole route?',
          'A train goes from Milan to Bologna at ' + v1 + ' km/h and returns at ' + v2 + ' km/h. What is its average speed over the round trip?',
        ]);
        const D = 2 * M.lcm(v1, v2);
        sol = sl('Average = total distance ÷ total time = ' + D + ' ÷ (' + D / 2 / v1 + ' + ' + D / 2 / v2 + ') = ' + h + ' km/h.', 'Средняя = весь путь ÷ всё время = ' + D + ' ÷ (' + D / 2 / v1 + ' + ' + D / 2 / v2 + ') = ' + h + ' км/ч.', [
          ['Pick a convenient one-way distance, e.g. ' + D / 2 + ' km (a common multiple of ' + v1 + ' and ' + v2 + ').', 'Возьмём удобное расстояние в одну сторону, например ' + D / 2 + ' км (общее кратное ' + v1 + ' и ' + v2 + ').'],
          ['Times: ' + D / 2 + ' ÷ ' + v1 + ' = ' + D / 2 / v1 + ' h and ' + D / 2 + ' ÷ ' + v2 + ' = ' + D / 2 / v2 + ' h; total ' + (D / 2 / v1 + D / 2 / v2) + ' h.', 'Времена: ' + D / 2 + ' ÷ ' + v1 + ' = ' + D / 2 / v1 + ' ч и ' + D / 2 + ' ÷ ' + v2 + ' = ' + D / 2 / v2 + ' ч; всего ' + (D / 2 / v1 + D / 2 / v2) + ' ч.'],
          ['Total distance ' + D + ' km, so average speed = ' + D + ' ÷ ' + (D / 2 / v1 + D / 2 / v2) + ' = ' + h + ' km/h.', 'Весь путь ' + D + ' км, значит средняя скорость = ' + D + ' ÷ ' + (D / 2 / v1 + D / 2 / v2) + ' = ' + h + ' км/ч.'],
        ], [['The faster leg lasts a SHORTER time, so the slower speed counts more: the average of equal distances is the harmonic mean 2·v₁·v₂ ÷ (v₁ + v₂) = ' + h + ', always below the simple average ' + (v1 + v2) / 2 + '.', 'Быстрый участок длится МЕНЬШЕ времени, поэтому меньшая скорость весит больше: для равных расстояний средняя — среднее гармоническое 2·v₁·v₂ ÷ (v₁ + v₂) = ' + h + ', оно всегда меньше простого среднего ' + (v1 + v2) / 2 + '.']]);
      } else if (kind === 'avg_time') {
        const [v1, v2] = r.pick(PR.filter((x) => (x[0] + x[1]) % 2 === 0)), t = r.pick([1, 2, 3]);
        p = { kind, v1, v2 }; ans = (v1 + v2) / 2;
        cands = [{ tag: 'wp_sp_harm', v: (2 * v1 * v2) / (v1 + v2) }, { tag: 'wp_sp_slow', v: Math.min(v1, v2) }, { tag: 'wp_sp_fast', v: Math.max(v1, v2) }, { tag: 'wp_sp_sum', v: v1 + v2 }, { tag: 'wp_sp_diff', v: Math.abs(v1 - v2) }];
        stem = r.pick([
          P + ' drives for ' + t + (t === 1 ? ' hour' : ' hours') + ' at ' + v1 + ' km/h and then for another ' + t + (t === 1 ? ' hour' : ' hours') + ' at ' + v2 + ' km/h. What is the average speed over the whole trip?',
          'A cyclist rides at ' + v1 + ' km/h for half of the total travel time and at ' + v2 + ' km/h for the other half. What is the average speed over the whole ride?',
        ]);
        sol = sl('Equal times: average = (' + v1 + ' + ' + v2 + ') ÷ 2 = ' + ans + ' km/h.', 'Равные времена: средняя = (' + v1 + ' + ' + v2 + ') ÷ 2 = ' + ans + ' км/ч.', [
          ['Distances: ' + v1 + ' × ' + t + ' = ' + v1 * t + ' km and ' + v2 + ' × ' + t + ' = ' + v2 * t + ' km.', 'Расстояния: ' + v1 + ' × ' + t + ' = ' + v1 * t + ' км и ' + v2 + ' × ' + t + ' = ' + v2 * t + ' км.'],
          ['Total distance ' + (v1 + v2) * t + ' km in ' + 2 * t + ' h.', 'Всё расстояние ' + (v1 + v2) * t + ' км за ' + 2 * t + ' ч.'],
          ['Average = ' + (v1 + v2) * t + ' ÷ ' + 2 * t + ' = ' + ans + ' km/h.', 'Средняя = ' + (v1 + v2) * t + ' ÷ ' + 2 * t + ' = ' + ans + ' км/ч.'],
        ], [['When the TIMES are equal the simple average of the speeds is correct; when the DISTANCES are equal it is not (harmonic mean). Always ask which quantity is shared equally.', 'Когда равны ВРЕМЕНА, простое среднее скоростей верно; когда равны РАССТОЯНИЯ — нет (нужно гармоническое). Всегда спрашивайте, какая величина поделена поровну.']]);
      } else if (kind === 'avg_legs') {
        let v1, v2, t1, t2, avg, ok = false;
        for (let i = 0; i < 2000 && !ok; i++) {
          v1 = r.pick([30, 40, 50, 60, 80]); v2 = r.pick([20, 40, 60, 90, 100, 120]); t1 = r.int(1, 4); t2 = r.int(1, 4);
          avg = (v1 * t1 + v2 * t2) / (t1 + t2); ok = v1 !== v2 && t1 !== t2 && M.isInt(avg);
        }
        if (!ok) return null;
        const d1 = v1 * t1, d2 = v2 * t2;
        p = { kind, v1, v2, t1, t2 }; ans = avg;
        cands = [{ tag: 'wp_sp_arith', v: (v1 + v2) / 2 }, { tag: 'wp_sp_dist_w', v: (v1 * d1 + v2 * d2) / (d1 + d2) }, { tag: 'wp_sp_dist_avg', v: (d1 + d2) / 2 }, { tag: 'wp_sp_dist_total', v: d1 + d2 }, { tag: 'wp_sp_harm', v: (2 * v1 * v2) / (v1 + v2) }];
        stem = r.pick([
          P + ' travels ' + t1 + (t1 === 1 ? ' hour' : ' hours') + ' at ' + v1 + ' km/h and then ' + t2 + (t2 === 1 ? ' hour' : ' hours') + ' at ' + v2 + ' km/h. What is the average speed for the whole journey?',
          'A bus drives for ' + t1 + (t1 === 1 ? ' hour' : ' hours') + ' on a motorway at ' + v1 + ' km/h and for ' + t2 + (t2 === 1 ? ' hour' : ' hours') + ' on a country road at ' + v2 + ' km/h. What is its average speed over the whole trip?',
        ]);
        sol = sl('Average = (' + d1 + ' + ' + d2 + ') ÷ (' + t1 + ' + ' + t2 + ') = ' + ans + ' km/h.', 'Средняя = (' + d1 + ' + ' + d2 + ') ÷ (' + t1 + ' + ' + t2 + ') = ' + ans + ' км/ч.', [
          ['Distances: ' + v1 + ' × ' + t1 + ' = ' + d1 + ' km and ' + v2 + ' × ' + t2 + ' = ' + d2 + ' km, total ' + (d1 + d2) + ' km.', 'Расстояния: ' + v1 + ' × ' + t1 + ' = ' + d1 + ' км и ' + v2 + ' × ' + t2 + ' = ' + d2 + ' км, всего ' + (d1 + d2) + ' км.'],
          ['Total time = ' + t1 + ' + ' + t2 + ' = ' + (t1 + t2) + ' h.', 'Всё время = ' + t1 + ' + ' + t2 + ' = ' + (t1 + t2) + ' ч.'],
          ['Average = ' + (d1 + d2) + ' ÷ ' + (t1 + t2) + ' = ' + ans + ' km/h.', 'Средняя = ' + (d1 + d2) + ' ÷ ' + (t1 + t2) + ' = ' + ans + ' км/ч.'],
        ], [['Average speed is ALWAYS total distance ÷ total time. Here the times are unequal, so each speed is weighted by its time: the average lies closer to ' + (t1 > t2 ? v1 : v2) + ' km/h, the speed kept longer.', 'Средняя скорость — ВСЕГДА весь путь ÷ всё время. Здесь времена разные, поэтому каждая скорость взвешена своим временем: средняя ближе к ' + (t1 > t2 ? v1 : v2) + ' км/ч — скорости, державшейся дольше.']]);
      } else if (kind === 'meet') {
        const v1 = r.pick([40, 50, 60, 70, 80]), v2 = r.pick([30, 40, 60, 90]), t = r.pick([1, 2, 3, 4]), d = (v1 + v2) * t;
        const askDist = diff === 3 && r.chance(0.5);
        p = { kind, v1, v2, d, askDist }; ans = askDist ? v1 * t : t; show = askDist ? km : hrs;
        cands = askDist
          ? [{ tag: 'wp_sp_other_dist', v: v2 * t }, { tag: 'wp_sp_dist_total', v: d }, { tag: 'wp_sp_half', v: d / 2 }, { tag: 'wp_sp_same_dir', v: (d / Math.abs(v1 - v2)) * v1 }]
          : [{ tag: 'wp_sp_same_dir', v: d / Math.abs(v1 - v2) }, { tag: 'wp_sp_one', v: d / v1 }, { tag: 'wp_sp_avg_speed', v: d / ((v1 + v2) / 2) }, { tag: 'wp_sp_two', v: d / v2 }];
        stem = r.pick([
          P + ' and ' + Q + ' live ' + d + ' km apart. They set off at the same time, ' + P + ' at ' + v1 + ' km/h and ' + Q + ' at ' + v2 + ' km/h, travelling towards each other. ',
          'Two trains are ' + d + ' km apart on the same line and head towards each other at ' + v1 + ' km/h and ' + v2 + ' km/h. ',
        ]) + (askDist ? 'How far from the starting point of the first one do they meet?' : 'After how long do they meet?');
        sol = sl('Closing speed ' + v1 + ' + ' + v2 + ' = ' + (v1 + v2) + ' km/h; time = ' + d + ' ÷ ' + (v1 + v2) + ' = ' + t + ' h' + (askDist ? '; distance = ' + v1 + ' × ' + t + ' = ' + v1 * t + ' km' : '') + '.', 'Скорость сближения ' + v1 + ' + ' + v2 + ' = ' + (v1 + v2) + ' км/ч; время = ' + d + ' ÷ ' + (v1 + v2) + ' = ' + t + ' ч' + (askDist ? '; расстояние = ' + v1 + ' × ' + t + ' = ' + v1 * t + ' км' : '') + '.', [
          ['Moving towards each other, the gap closes at the SUM of the speeds: ' + v1 + ' + ' + v2 + ' = ' + (v1 + v2) + ' km/h.', 'При движении навстречу расстояние сокращается на СУММУ скоростей: ' + v1 + ' + ' + v2 + ' = ' + (v1 + v2) + ' км/ч.'],
          ['Time to meet = ' + d + ' ÷ ' + (v1 + v2) + ' = ' + t + ' h.', 'Время до встречи = ' + d + ' ÷ ' + (v1 + v2) + ' = ' + t + ' ч.'],
          askDist ? ['The first one has travelled ' + v1 + ' × ' + t + ' = ' + v1 * t + ' km.', 'Первый проехал ' + v1 + ' × ' + t + ' = ' + v1 * t + ' км.'] : ['Answer: ' + t + (t === 1 ? ' hour' : ' hours') + '.', 'Ответ: ' + t + ' ч.'],
        ], [['Towards each other: ADD the speeds. In the same direction: SUBTRACT them. Check: ' + v1 * t + ' km + ' + v2 * t + ' km = ' + d + ' km, the whole gap.', 'Навстречу: скорости СКЛАДЫВАЮТСЯ. В одном направлении: ВЫЧИТАЮТСЯ. Проверка: ' + v1 * t + ' км + ' + v2 * t + ' км = ' + d + ' км, весь промежуток.']]);
      } else {
        let v1, v2, t0, ok = false;
        for (let i = 0; i < 2000 && !ok; i++) { v1 = r.pick([30, 40, 45, 50, 60]); v2 = v1 + r.pick([10, 15, 20, 30]); t0 = r.pick([1, 2, 3]); ok = M.isInt((v1 * t0) / (v2 - v1)); }
        if (!ok) return null;
        const tt = (v1 * t0) / (v2 - v1), askDist = r.chance(0.4);
        p = { kind, v1, v2, t0, askDist }; ans = askDist ? v2 * tt : tt; show = askDist ? km : hrs;
        cands = askDist
          ? [{ tag: 'wp_sp_slow_dist', v: v1 * tt }, { tag: 'wp_sp_head_dist', v: v1 * t0 }, { tag: 'wp_sp_from_first', v: v2 * (tt + t0) }, { tag: 'wp_sp_towards', v: (v1 * t0 * v2) / (v1 + v2) }]
          : [{ tag: 'wp_sp_towards', v: (v1 * t0) / (v1 + v2) }, { tag: 'wp_sp_head', v: t0 }, { tag: 'wp_sp_from_first', v: tt + t0 }, { tag: 'wp_sp_head_dist', v: v1 * t0 }];
        stem = P + ' leaves home on a bike at ' + v1 + ' km/h. ' + t0 + (t0 === 1 ? ' hour' : ' hours') + ' later ' + Q + ' follows along the same road on a scooter at ' + v2 + ' km/h. ' + (askDist ? 'How far from home does ' + Q + ' catch up with ' + P + '?' : 'How long after ' + Q + ' sets off does ' + Q + ' catch up with ' + P + '?');
        sol = sl('Head start ' + v1 * t0 + ' km, gained at ' + (v2 - v1) + ' km/h: ' + (v1 * t0) + ' ÷ ' + (v2 - v1) + ' = ' + tt + ' h' + (askDist ? '; distance = ' + v2 + ' × ' + tt + ' = ' + v2 * tt + ' km' : '') + '.', 'Фора ' + v1 * t0 + ' км, сокращается на ' + (v2 - v1) + ' км/ч: ' + (v1 * t0) + ' ÷ ' + (v2 - v1) + ' = ' + tt + ' ч' + (askDist ? '; расстояние = ' + v2 + ' × ' + tt + ' = ' + v2 * tt + ' км' : '') + '.', [
          [P + ' has a head start of ' + v1 + ' × ' + t0 + ' = ' + v1 * t0 + ' km.', P + ' получает фору ' + v1 + ' × ' + t0 + ' = ' + v1 * t0 + ' км.'],
          [Q + ' gains ' + v2 + ' − ' + v1 + ' = ' + (v2 - v1) + ' km every hour.', Q + ' сокращает отрыв на ' + v2 + ' − ' + v1 + ' = ' + (v2 - v1) + ' км каждый час.'],
          ['Time to catch up = ' + v1 * t0 + ' ÷ ' + (v2 - v1) + ' = ' + tt + ' h after ' + Q + ' leaves' + (askDist ? '; distance from home = ' + v2 + ' × ' + tt + ' = ' + v2 * tt + ' km' : '') + '.', 'Время до догона = ' + v1 * t0 + ' ÷ ' + (v2 - v1) + ' = ' + tt + ' ч после выезда ' + Q + (askDist ? '; расстояние от дома = ' + v2 + ' × ' + tt + ' = ' + v2 * tt + ' км' : '') + '.'],
        ], [['In a chase the speeds are SUBTRACTED. Check the unit of the question: the time since the second traveller left is ' + tt + ' h, but ' + P + ' has been riding for ' + (tt + t0) + ' h.', 'В погоне скорости ВЫЧИТАЮТСЯ. Проверьте, что спрашивают: время с момента выезда второго — ' + tt + ' ч, а ' + P + ' в пути уже ' + (tt + t0) + ' ч.']]);
      }
      return {
        params: p, stem: T(stem), choices: mk(r, ans, cands, show, { step: 2 }),
        hint: T(kind.startsWith('avg') ? 'Average speed = total distance ÷ total time.' : kind === 'meet' ? 'Towards each other, the gap closes at the sum of the speeds.' : 'Find the head start in km, then how fast it shrinks.', kind.startsWith('avg') ? 'Средняя скорость = весь путь ÷ всё время.' : kind === 'meet' ? 'При движении навстречу расстояние сокращается на сумму скоростей.' : 'Найдите фору в км и скорость её сокращения.'),
        sol,
      };
    },
    check(p) {
      const { kind } = p;
      const slowest = (a, b) => Math.min(a, b), fastest = (a, b) => Math.max(a, b);
      if (kind === 'avg_dist') {
        const D = 1000 * 1; // an arbitrary one-way distance; the average does not depend on it
        const avg = (2 * D) / (D / p.v1 + D / p.v2);
        return fin({ answer: avg, mistakes: { wp_sp_arith: (p.v1 + p.v2) / 2, wp_sp_slow: slowest(p.v1, p.v2), wp_sp_fast: fastest(p.v1, p.v2), wp_sp_sum: p.v1 + p.v2, wp_sp_diff: Math.abs(p.v1 - p.v2) } });
      }
      if (kind === 'avg_time') {
        const d = p.v1 * 3 + p.v2 * 3;
        return fin({ answer: d / 6, mistakes: { wp_sp_harm: 2 / (1 / p.v1 + 1 / p.v2), wp_sp_slow: slowest(p.v1, p.v2), wp_sp_fast: fastest(p.v1, p.v2), wp_sp_sum: p.v1 + p.v2, wp_sp_diff: Math.abs(p.v1 - p.v2) } });
      }
      if (kind === 'avg_legs') {
        const d1 = p.v1 * p.t1, d2 = p.v2 * p.t2;
        return fin({ answer: (d1 + d2) / (p.t1 + p.t2), mistakes: { wp_sp_arith: (p.v1 + p.v2) / 2, wp_sp_dist_w: (p.v1 * d1 + p.v2 * d2) / (d1 + d2), wp_sp_dist_avg: (d1 + d2) / 2, wp_sp_dist_total: d1 + d2, wp_sp_harm: 2 / (1 / p.v1 + 1 / p.v2) } });
      }
      if (kind === 'meet') {
        let t = 0; for (let h = 1; h <= 40; h++) if (h * p.v1 + h * p.v2 === p.d) t = h;
        const sd = p.d / Math.abs(p.v1 - p.v2);
        return fin(p.askDist
          ? { answer: p.v1 * t, mistakes: { wp_sp_other_dist: p.v2 * t, wp_sp_dist_total: p.d, wp_sp_half: p.d / 2, wp_sp_same_dir: sd * p.v1 } }
          : { answer: t, mistakes: { wp_sp_same_dir: sd, wp_sp_one: p.d / p.v1, wp_sp_avg_speed: p.d / ((p.v1 + p.v2) / 2), wp_sp_two: p.d / p.v2 } });
      }
      let tt = 0; for (let h = 1; h <= 60; h++) if (p.v1 * (h + p.t0) === p.v2 * h) tt = h;
      return fin(p.askDist
        ? { answer: p.v2 * tt, mistakes: { wp_sp_slow_dist: p.v1 * tt, wp_sp_head_dist: p.v1 * p.t0, wp_sp_from_first: p.v2 * (tt + p.t0), wp_sp_towards: (p.v1 * p.t0 * p.v2) / (p.v1 + p.v2) } }
        : { answer: tt, mistakes: { wp_sp_towards: (p.v1 * p.t0) / (p.v1 + p.v2), wp_sp_head: p.t0, wp_sp_from_first: tt + p.t0, wp_sp_head_dist: p.v1 * p.t0 } });
    },
  });

  // ---------- 4. mixtures and concentrations ----------
  BP.mistake('wp_mx_avg', 'took the simple average of the two concentrations (or prices)', 'взяли простое среднее двух концентраций (или цен)');
  BP.mistake('wp_mx_swapped', 'swapped the amounts when weighting', 'поменяли местами количества при взвешивании');
  BP.mistake('wp_mx_larger', 'gave the value of the larger part', 'дали значение для большей части');
  BP.mistake('wp_mx_smaller', 'gave the value of the smaller part', 'дали значение для меньшей части');
  BP.mistake('wp_mx_pure', 'gave the amount of pure substance instead of the percentage', 'дали количество чистого вещества вместо процента');
  BP.mistake('wp_mx_cost', 'gave the total cost instead of the price per kilogram', 'дали общую стоимость вместо цены за килограмм');
  BP.mistake('wp_mx_total', 'gave the final volume instead of the water to add', 'дали итоговый объём вместо добавляемой воды');
  BP.mistake('wp_mx_wrong_base', 'used the original concentration instead of the final one as the base', 'взяли за базу исходную концентрацию вместо конечной');
  BP.mistake('wp_mx_pctpts', 'treated the drop in percentage points as a percentage of the volume', 'приняли снижение в процентных пунктах за процент от объёма');
  BP.mistake('wp_mx_same', 'added a volume of water equal to the solution', 'добавили воды столько же, сколько раствора');
  BP.mistake('wp_mx_water_only', 'gave the water added instead of the final volume', 'дали добавленную воду вместо итогового объёма');
  BP.mistake('wp_mx_inv', 'inverted the ratio of the amounts', 'перевернули отношение количеств');
  BP.mistake('wp_mx_equal', 'assumed equal amounts of the two ingredients', 'решили, что компонентов поровну');
  BP.mistake('wp_mx_total_amt', 'gave the total amount of the mixture', 'дали общее количество смеси');
  BP.mistake('wp_mx_gap', 'gave the gap between the target and the cheaper ingredient as an amount', 'дали разность между целевой величиной и меньшей как количество');
  BP.mistake('wp_mx_part_whole', 'divided by the whole gap between the two ingredients instead of the other distance', 'делили на весь промежуток между компонентами вместо второго расстояния');

  BP.register({
    id: 'wp.mixture',
    topic: 'problem',
    type: T('Mixtures and concentrations', 'Смеси и концентрации'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const kind = diff === 1 ? 'mix' : diff === 2 ? r.pick(['mix', 'dilute']) : r.pick(['find', 'dilute', 'find']);
      const price = kind !== 'dilute' && r.chance(0.4);
      const SK = r.pick([{ n: 'salt solution', s: 'salt' }, { n: 'sugar solution', s: 'sugar' }, { n: 'juice drink', s: 'juice' }, { n: 'disinfectant', s: 'active ingredient' }]);
      const pc = (v) => fmt.num(v, 2) + '%', eu = (v) => '€' + fmt.num(v, 2) + ' per kg', lt = (v) => fmt.num(v) + ' L';
      let p, ans, cands, stem, sol, show;
      if (kind === 'mix') {
        const [a, b] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 2], [2, 1], [3, 1]]), u = r.pick([1, 2, 3, 4, 5]);
        const M0 = price ? r.int(6, 14) : r.int(4, 11) * 5, d = price ? r.pick([1, 2]) : r.pick([1, 2, 3, 4]);
        const c1 = M0 - b * d, c2 = M0 + a * d, A = a * u, B = b * u;
        if (c1 < 1) return null;
        p = { kind, price, A, B, c1, c2 }; ans = M0; show = price ? eu : pc;
        cands = [{ tag: 'wp_mx_avg', v: (c1 + c2) / 2 }, { tag: 'wp_mx_swapped', v: (B * c1 + A * c2) / (A + B) }, { tag: 'wp_mx_larger', v: A > B ? c1 : c2 }, { tag: 'wp_mx_smaller', v: A > B ? c2 : c1 }, price ? { tag: 'wp_mx_cost', v: A * c1 + B * c2 } : { tag: 'wp_mx_pure', v: (A * c1 + B * c2) / 100 }];
        stem = price
          ? r.pick(['A shop mixes ' + A + ' kg of coffee at €' + c1 + ' per kg with ' + B + ' kg of coffee at €' + c2 + ' per kg. What is the price per kg of the mixture (no profit added)?', 'A baker blends ' + A + ' kg of flour costing €' + c1 + ' per kg with ' + B + ' kg of flour costing €' + c2 + ' per kg. What is the cost per kg of the blend?'])
          : r.pick(['' + A + ' litres of a ' + SK.n + ' with ' + c1 + '% ' + SK.s + ' are mixed with ' + B + ' litres of a ' + SK.n + ' with ' + c2 + '% ' + SK.s + '. What is the percentage of ' + SK.s + ' in the mixture?', 'A lab pours together ' + A + ' L of ' + c1 + '% ' + SK.n + ' and ' + B + ' L of ' + c2 + '% ' + SK.n + '. What is the concentration of the resulting ' + SK.n + '?']);
        const U = price ? ' kg' : ' L';
        sol = sl('(' + A + '×' + c1 + ' + ' + B + '×' + c2 + ') ÷ ' + (A + B) + ' = ' + ans + (price ? '' : '%') + '.', '(' + A + '×' + c1 + ' + ' + B + '×' + c2 + ') ÷ ' + (A + B) + ' = ' + ans + (price ? ' €/кг' : '%') + '.', [
          [(price ? 'Cost' : 'Pure ' + SK.s) + ' in the first part: ' + A + ' × ' + c1 + (price ? '' : '%') + ' = ' + A * c1 + (price ? ' €' : ' (in L·%)') + '; in the second: ' + B + ' × ' + c2 + ' = ' + B * c2 + '.', (price ? 'Стоимость' : 'Чистое вещество') + ' в первой части: ' + A + ' × ' + c1 + ' = ' + A * c1 + '; во второй: ' + B + ' × ' + c2 + ' = ' + B * c2 + '.'],
          ['Total = ' + (A * c1 + B * c2) + ' in ' + (A + B) + U + ' of mixture.', 'Всего ' + (A * c1 + B * c2) + ' на ' + (A + B) + (price ? ' кг' : ' л') + ' смеси.'],
          ['Divide: ' + (A * c1 + B * c2) + ' ÷ ' + (A + B) + ' = ' + ans + '.', 'Делим: ' + (A * c1 + B * c2) + ' ÷ ' + (A + B) + ' = ' + ans + '.'],
        ], [['A mixture is a WEIGHTED average: the larger part pulls the result towards its own value. The answer must lie between ' + c1 + ' and ' + c2 + ' and closer to ' + (A > B ? c1 : c2) + ', the value of the bigger part.', 'Смесь — это ВЗВЕШЕННОЕ среднее: большая часть тянет результат к своему значению. Ответ лежит между ' + c1 + ' и ' + c2 + ' и ближе к ' + (A > B ? c1 : c2) + ' — значению большей части.']]);
      } else if (kind === 'dilute') {
        const [c1, c2] = r.pick([[40, 10], [30, 20], [60, 40], [50, 20], [20, 5], [45, 15], [24, 8], [36, 12], [30, 10], [50, 25], [60, 30]]);
        let V = 0; for (const v of r.shuffle([...Array(40).keys()].map((x) => x + 2))) { if (M.isInt((v * (c1 - c2)) / c2)) { V = v; break; } }
        if (!V) return null;
        const w = (V * (c1 - c2)) / c2, ask = r.pick(['water', 'final']);
        p = { kind, V, c1, c2, ask }; ans = ask === 'water' ? w : V + w; show = lt;
        cands = ask === 'water'
          ? [{ tag: 'wp_mx_total', v: V + w }, { tag: 'wp_mx_wrong_base', v: (V * (c1 - c2)) / c1 }, { tag: 'wp_mx_pctpts', v: (V * (c1 - c2)) / 100 }, { tag: 'wp_mx_same', v: V }]
          : [{ tag: 'wp_mx_water_only', v: w }, { tag: 'wp_mx_same', v: 2 * V }, { tag: 'wp_mx_wrong_base', v: V + (V * (c1 - c2)) / c1 }, { tag: 'wp_mx_pctpts', v: V + (V * (c1 - c2)) / 100 }];
        stem = r.pick([
          'A container holds ' + V + ' L of ' + c1 + '% ' + SK.n + '. How many litres of pure water must be added to obtain a ' + c2 + '% ' + SK.n + '?',
          'To dilute ' + V + ' litres of a ' + SK.n + ' containing ' + c1 + '% ' + SK.s + ' down to ' + c2 + '%, how much water must be added?',
        ]).replace(/\?$/, ask === 'water' ? '?' : '?') + (ask === 'final' ? ' (Give the total volume of the diluted ' + SK.n + '.)' : '');
        const pure = (V * c1) / 100, fv = V + w;
        sol = sl(ask === 'water' ? 'Final volume = ' + V + '×' + c1 + ' ÷ ' + c2 + ' = ' + fv + ' L; water = ' + fv + ' − ' + V + ' = ' + w + ' L.' : 'Final volume = ' + V + '×' + c1 + ' ÷ ' + c2 + ' = ' + fv + ' L.', ask === 'water' ? 'Итоговый объём = ' + V + '×' + c1 + ' ÷ ' + c2 + ' = ' + fv + ' л; вода = ' + fv + ' − ' + V + ' = ' + w + ' л.' : 'Итоговый объём = ' + V + '×' + c1 + ' ÷ ' + c2 + ' = ' + fv + ' л.', [
          ['Pure ' + SK.s + ' in the container: ' + c1 + '% of ' + V + ' = ' + fmt.num(pure) + ' L. Adding water does not change it.', 'Чистого вещества: ' + c1 + '% от ' + V + ' = ' + fmt.num(pure) + ' л. Добавление воды его не меняет.'],
          ['After dilution the same ' + fmt.num(pure) + ' L is ' + c2 + '% of the new volume: new volume = ' + fmt.num(pure) + ' ÷ ' + c2 + '% = ' + fv + ' L.', 'После разбавления те же ' + fmt.num(pure) + ' л составляют ' + c2 + '% нового объёма: объём = ' + fmt.num(pure) + ' ÷ ' + c2 + '% = ' + fv + ' л.'],
          ['Water added = ' + fv + ' − ' + V + ' = ' + w + ' L.', 'Добавлено воды = ' + fv + ' − ' + V + ' = ' + w + ' л.'],
        ], [['The key idea: the amount of pure substance stays constant, only the volume changes. The concentration is inversely proportional to the volume: ' + c1 + '% → ' + c2 + '% multiplies the volume by ' + c1 + '/' + c2 + ' = ' + fmt.num(c1 / c2) + '.', 'Ключевая идея: количество чистого вещества не меняется, меняется лишь объём. Концентрация обратно пропорциональна объёму: переход ' + c1 + '% → ' + c2 + '% умножает объём на ' + c1 + '/' + c2 + ' = ' + fmt.num(c1 / c2) + '.']]);
      } else {
        const [pp, qq] = r.pick([[1, 2], [1, 3], [2, 3], [2, 1], [3, 1], [3, 2]]), w = r.int(1, 5), t = price ? r.pick([1, 2]) : r.pick([5, 10]);
        const c = price ? r.int(7, 12) : r.pick([20, 25, 30, 35]), c1 = c + qq * t, c2 = c - pp * t, A = qq * w, X = pp * w;
        if (c2 < 1 || c1 > 100) return null;
        p = { kind, price, A, c1, c2, c }; ans = X; show = price ? (v) => fmt.num(v) + ' kg' : lt;
        cands = [{ tag: 'wp_mx_inv', v: (A * qq) / pp }, { tag: 'wp_mx_equal', v: A }, { tag: 'wp_mx_total_amt', v: A + X }, { tag: 'wp_mx_gap', v: c - c2 }, { tag: 'wp_mx_part_whole', v: (A * (c - c2)) / (c1 - c2) }];
        stem = price
          ? r.pick(['A shop owner wants to sell a coffee blend at €' + c + ' per kg. He has ' + A + ' kg of coffee at €' + c2 + ' per kg. How many kg of coffee at €' + c1 + ' per kg must he add?', 'How many kilograms of rice at €' + c1 + ' per kg must be mixed with ' + A + ' kg of rice at €' + c2 + ' per kg to get a mixture worth €' + c + ' per kg?'])
          : r.pick(['How many litres of a ' + c1 + '% ' + SK.n + ' must be added to ' + A + ' litres of a ' + c2 + '% ' + SK.n + ' to obtain a ' + c + '% ' + SK.n + '?', 'A chemist has ' + A + ' L of ' + c2 + '% ' + SK.n + '. How much ' + c1 + '% ' + SK.n + ' (in litres) must she add to get ' + c + '%?']);
        const U = price ? ' kg' : ' L';
        sol = sl('Distances to the target: ' + (c - c2) + ' and ' + (c1 - c) + '; amounts in the inverse ratio: x ÷ ' + A + ' = ' + (c - c2) + ' ÷ ' + (c1 - c) + ', so x = ' + X + '.', 'Расстояния до цели: ' + (c - c2) + ' и ' + (c1 - c) + '; количества в обратном отношении: x ÷ ' + A + ' = ' + (c - c2) + ' ÷ ' + (c1 - c) + ', значит x = ' + X + '.', [
          ['The target ' + c + ' is ' + (c - c2) + ' above ' + c2 + ' and ' + (c1 - c) + ' below ' + c1 + '.', 'Цель ' + c + ' на ' + (c - c2) + ' выше ' + c2 + ' и на ' + (c1 - c) + ' ниже ' + c1 + '.'],
          ['The deviations must balance: x × ' + (c1 - c) + ' = ' + A + ' × ' + (c - c2) + '.', 'Отклонения должны уравновеситься: x × ' + (c1 - c) + ' = ' + A + ' × ' + (c - c2) + '.'],
          ['x = ' + A * (c - c2) + ' ÷ ' + (c1 - c) + ' = ' + X + U + '.', 'x = ' + A * (c - c2) + ' ÷ ' + (c1 - c) + ' = ' + X + (price ? ' кг' : ' л') + '.'],
        ], [['Alligation rule: the amounts are in the INVERSE ratio of the distances from the target. The ingredient whose value is closer to the target is needed in the larger amount. Check: (' + A + '×' + c2 + ' + ' + X + '×' + c1 + ') ÷ ' + (A + X) + ' = ' + c + '.', 'Правило смешивания: количества относятся ОБРАТНО расстояниям до цели. Компонент, чьё значение ближе к цели, нужен в большем количестве. Проверка: (' + A + '×' + c2 + ' + ' + X + '×' + c1 + ') ÷ ' + (A + X) + ' = ' + c + '.']]);
      }
      return {
        params: p, stem: T(stem), choices: mk(r, ans, cands, show, { step: 2 }),
        hint: T(kind === 'dilute' ? 'Adding water does not change the amount of pure substance.' : 'Compare the amount of pure substance (or total cost) before and after mixing.', kind === 'dilute' ? 'Добавление воды не меняет количества чистого вещества.' : 'Сравните количество чистого вещества (или общую стоимость) до и после смешивания.'),
        sol,
      };
    },
    check(p) {
      if (p.kind === 'mix') {
        const tot = p.A * p.c1 + p.B * p.c2, n = p.A + p.B;
        return fin({ answer: tot / n, mistakes: { wp_mx_avg: (p.c1 + p.c2) / 2, wp_mx_swapped: (p.B * p.c1 + p.A * p.c2) / n, wp_mx_larger: p.A > p.B ? p.c1 : p.c2, wp_mx_smaller: p.A > p.B ? p.c2 : p.c1, wp_mx_cost: tot, wp_mx_pure: tot / 100 } });
      }
      if (p.kind === 'dilute') {
        let fv = 0; for (let x = p.V; x < 4000; x++) if (p.V * p.c1 === x * p.c2) fv = x;
        const w = fv - p.V;
        return fin(p.ask === 'water'
          ? { answer: w, mistakes: { wp_mx_total: fv, wp_mx_wrong_base: (p.V * (p.c1 - p.c2)) / p.c1, wp_mx_pctpts: (p.V * (p.c1 - p.c2)) / 100, wp_mx_same: p.V } }
          : { answer: fv, mistakes: { wp_mx_water_only: w, wp_mx_same: 2 * p.V, wp_mx_wrong_base: p.V + (p.V * (p.c1 - p.c2)) / p.c1, wp_mx_pctpts: p.V + (p.V * (p.c1 - p.c2)) / 100 } });
      }
      let x = 0; for (let k = 1; k < 400; k++) if (k * p.c1 + p.A * p.c2 === (k + p.A) * p.c) x = k;
      return fin({ answer: x, mistakes: { wp_mx_inv: (p.A * (p.c1 - p.c)) / (p.c - p.c2), wp_mx_equal: p.A, wp_mx_total_amt: p.A + x, wp_mx_gap: p.c - p.c2, wp_mx_part_whole: (p.A * (p.c - p.c2)) / (p.c1 - p.c2) } });
    },
  });

  // ---------- 5. money, prices, shares ----------
  BP.mistake('wp_mn_other', 'gave the number for the other group', 'дали число для другой группы');
  BP.mistake('wp_mn_half', 'split the total into two equal halves', 'поделили общее число на две равные половины');
  BP.mistake('wp_mn_pairs', 'divided the money by the sum of the two prices', 'поделили деньги на сумму двух цен');
  BP.mistake('wp_mn_div_price', 'divided the money shortfall by a single price instead of the price difference', 'поделили недостачу на одну цену, а не на разность цен');
  BP.mistake('wp_mn_total', 'gave the total number of tickets', 'дали общее число билетов');
  BP.mistake('wp_mn_wrong_price', 'multiplied the number by the other price', 'умножили число на цену другой категории');
  BP.mistake('wp_mn_other_money', 'gave the money of the other group', 'дали выручку другой группы');
  BP.mistake('wp_mn_half_money', 'took half of the total money', 'взяли половину общей суммы');
  BP.mistake('wp_mn_all_child', 'priced all the tickets at the child price', 'посчитали все билеты по детской цене');
  BP.mistake('wp_mn_add_fracs', 'added the two fractions spent and applied them to the starting amount', 'сложили две потраченные доли и применили к начальной сумме');
  BP.mistake('wp_mn_first_only', 'took into account only the first expense', 'учли только первую трату');
  BP.mistake('wp_mn_second_only', 'took into account only the second expense', 'учли только вторую трату');
  BP.mistake('wp_mn_up', 'applied the two fractions as increases', 'применили две доли как увеличения');
  BP.mistake('wp_mn_left', 'gave the amount that is left', 'дали оставшуюся сумму');
  BP.mistake('wp_mn_cost', 'gave the total cost instead of the number of people', 'дали общую стоимость вместо числа людей');
  BP.mistake('wp_mn_people', 'gave the number of people instead of the cost', 'дали число людей вместо стоимости');
  BP.mistake('wp_mn_remaining', 'gave the number of friends who stay', 'дали число друзей, которые остаются');
  BP.mistake('wp_mn_forget_k', 'ignored the extra payment per person', 'не учли дополнительный взнос с человека');
  BP.mistake('wp_mn_plus', 'added the people who leave instead of subtracting them', 'прибавили выбывших вместо вычитания');
  BP.mistake('wp_mn_undivided', 'did not divide by the extra payment per person', 'не поделили на дополнительный взнос с человека');
  BP.mistake('wp_mn_old_share', 'multiplied the remaining friends by the original share', 'умножили число оставшихся друзей на прежнюю долю');
  BP.mistake('wp_mn_new_share', 'multiplied the original group by the new share', 'умножили исходную группу на новую долю');
  BP.mistake('wp_mn_extra_total', 'multiplied the group by the extra payment', 'умножили группу на дополнительный взнос');
  BP.mistake('wp_mn_leavers', 'multiplied the leavers by the new share', 'умножили выбывших на новую долю');

  BP.register({
    id: 'wp.money',
    topic: 'problem',
    type: T('Money, prices and shares', 'Деньги, цены и доли'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const kind = diff === 1 ? 'tickets' : diff === 2 ? r.pick(['backward', 'tickets']) : r.pick(['split', 'backward', 'split']);
      const [P] = r.sample(NAMES, 1);
      const eu = (v) => '€' + I(v);
      let p, ans, cands, stem, sol, show = I;
      if (kind === 'tickets') {
        const pa = r.pick([8, 10, 12, 15, 20]), pcn = r.pick([4, 5, 6, 8].filter((x) => x < pa)), a = r.int(5, 40), c = r.int(5, 40), N = a + c, Mn = a * pa + c * pcn;
        const ask = r.pick(['children', 'adults', 'child_money']);
        p = { kind, pa, pcn, N, Mn, ask };
        const ctx = r.pick([
          'A museum sold ' + N + ' tickets in one day for a total of €' + I(Mn) + '. Adult tickets cost €' + pa + ' and child tickets €' + pcn + '. ',
          'At a school concert ' + N + ' people paid €' + pa + ' (adults) or €' + pcn + ' (children) each, and the box office took €' + I(Mn) + '. ',
        ]);
        if (ask === 'children') { ans = c; show = I; cands = [{ tag: 'wp_mn_other', v: a }, { tag: 'wp_mn_half', v: N / 2 }, { tag: 'wp_mn_pairs', v: Mn / (pa + pcn) }, { tag: 'wp_mn_div_price', v: (N * pa - Mn) / pa }, { tag: 'wp_mn_total', v: N }]; }
        else if (ask === 'adults') { ans = a; cands = [{ tag: 'wp_mn_other', v: c }, { tag: 'wp_mn_half', v: N / 2 }, { tag: 'wp_mn_pairs', v: Mn / (pa + pcn) }, { tag: 'wp_mn_div_price', v: (Mn - N * pcn) / pa }, { tag: 'wp_mn_total', v: N }]; }
        else { ans = c * pcn; show = eu; cands = [{ tag: 'wp_mn_other_money', v: a * pa }, { tag: 'wp_mn_wrong_price', v: c * pa }, { tag: 'wp_mn_half_money', v: Mn / 2 }, { tag: 'wp_mn_all_child', v: N * pcn }, { tag: 'wp_mn_other', v: a * pcn }]; }
        stem = ctx + { children: 'How many child tickets were sold?', adults: 'How many adult tickets were sold?', child_money: 'How much money (in €) came from child tickets?' }[ask];
        const ex = (N * pa - Mn);
        sol = sl('If all ' + N + ' tickets were adult: ' + N * pa + ' €; the shortfall ' + ex + ' € is ' + (pa - pcn) + ' € per child ticket, so children = ' + ex + ' ÷ ' + (pa - pcn) + ' = ' + c + '.', 'Если бы все ' + N + ' билетов были взрослыми: ' + N * pa + ' €; недостача ' + ex + ' € — это ' + (pa - pcn) + ' € на каждый детский билет, значит детей = ' + ex + ' ÷ ' + (pa - pcn) + ' = ' + c + '.', [
          ['Assume every ticket is an adult ticket: ' + N + ' × ' + pa + ' = ' + N * pa + ' €.', 'Допустим, все билеты взрослые: ' + N + ' × ' + pa + ' = ' + N * pa + ' €.'],
          ['The real takings are ' + Mn + ' €, i.e. ' + ex + ' € less. Each child ticket is ' + (pa - pcn) + ' € cheaper than an adult one.', 'Реальная выручка ' + Mn + ' €, то есть на ' + ex + ' € меньше. Каждый детский билет дешевле взрослого на ' + (pa - pcn) + ' €.'],
          ['Children = ' + ex + ' ÷ ' + (pa - pcn) + ' = ' + c + '; adults = ' + N + ' − ' + c + ' = ' + a + '.' + (ask === 'child_money' ? ' Child money = ' + c + ' × ' + pcn + ' = ' + c * pcn + ' €.' : ''), 'Детей = ' + ex + ' ÷ ' + (pa - pcn) + ' = ' + c + '; взрослых = ' + N + ' − ' + c + ' = ' + a + '.' + (ask === 'child_money' ? ' Выручка с детей = ' + c + ' × ' + pcn + ' = ' + c * pcn + ' €.' : '')],
        ], [['Equivalent algebra: a + c = ' + N + ' and ' + pa + 'a + ' + pcn + 'c = ' + Mn + '. Substituting a = ' + N + ' − c gives ' + (pa - pcn) + 'c = ' + ex + '. Check: ' + a + ' × ' + pa + ' + ' + c + ' × ' + pcn + ' = ' + Mn + '.', 'То же алгеброй: a + c = ' + N + ' и ' + pa + 'a + ' + pcn + 'c = ' + Mn + '. Подставив a = ' + N + ' − c, получаем ' + (pa - pcn) + 'c = ' + ex + '. Проверка: ' + a + ' × ' + pa + ' + ' + c + ' × ' + pcn + ' = ' + Mn + '.']]);
      } else if (kind === 'backward') {
        const FS = [[1, 2], [1, 3], [1, 4], [1, 5], [2, 3], [3, 4], [2, 5]];
        const [f1, f2] = [r.pick(FS), r.pick(FS)], x = f1[1] * f2[1] * r.int(1, 4) * r.pick([1, 2, 5]);
        const L = (x * (f1[1] - f1[0]) * (f2[1] - f2[0])) / (f1[1] * f2[1]);
        if (!M.isInt(L) || x > 900 || L < 10) return null;
        const ask = r.pick(['initial', 'spent']);
        const g = (xx) => (ask === 'initial' ? xx : xx - L), k1 = f1[0] / f1[1], k2 = f2[0] / f2[1];
        p = { kind, f1, f2, L, ask }; ans = g(x); show = eu;
        cands = [{ tag: 'wp_mn_add_fracs', v: g(L / (1 - k1 - k2)) }, { tag: 'wp_mn_first_only', v: g(L / (1 - k1)) }, { tag: 'wp_mn_second_only', v: g(L / (1 - k2)) }, { tag: 'wp_mn_up', v: g(L * (1 + k1) * (1 + k2)) }, { tag: 'wp_mn_left', v: L }];
        const w1 = r.pick(['a book', 'a concert ticket', 'a jacket']), w2 = r.pick(['lunch', 'a taxi ride', 'souvenirs']);
        stem = r.pick([
          P + ' spends ' + f1[0] + '/' + f1[1] + ' of the money in a purse on ' + w1 + ' and then ' + f2[0] + '/' + f2[1] + ' of what is left on ' + w2 + '. €' + L + ' remain. ',
          P + ' pays ' + f1[0] + '/' + f1[1] + ' of the savings for ' + w1 + ' and afterwards ' + f2[0] + '/' + f2[1] + ' of the remainder for ' + w2 + '. €' + L + ' are left. ',
        ]) + (ask === 'initial' ? 'How much money (in €) did ' + P + ' have at the start?' : 'How much money (in €) did ' + P + ' spend in total?');
        const R1 = L / (1 - k2);
        sol = sl('Work backwards: ' + L + ' ÷ (1 − ' + f2[0] + '/' + f2[1] + ') = ' + R1 + '; ' + R1 + ' ÷ (1 − ' + f1[0] + '/' + f1[1] + ') = ' + x + (ask === 'spent' ? '; spent = ' + x + ' − ' + L + ' = ' + (x - L) : '') + '.', 'Идём с конца: ' + L + ' ÷ (1 − ' + f2[0] + '/' + f2[1] + ') = ' + R1 + '; ' + R1 + ' ÷ (1 − ' + f1[0] + '/' + f1[1] + ') = ' + x + (ask === 'spent' ? '; потрачено = ' + x + ' − ' + L + ' = ' + (x - L) : '') + '.', [
          ['After the second expense ' + (f2[1] - f2[0]) + '/' + f2[1] + ' of the previous amount is left: ' + L + ' ÷ ' + (f2[1] - f2[0]) + '/' + f2[1] + ' = ' + R1 + '.', 'После второй траты остаётся ' + (f2[1] - f2[0]) + '/' + f2[1] + ' предыдущей суммы: ' + L + ' ÷ ' + (f2[1] - f2[0]) + '/' + f2[1] + ' = ' + R1 + '.'],
          ['After the first expense ' + (f1[1] - f1[0]) + '/' + f1[1] + ' of the start is left: ' + R1 + ' ÷ ' + (f1[1] - f1[0]) + '/' + f1[1] + ' = ' + x + '.', 'После первой траты остаётся ' + (f1[1] - f1[0]) + '/' + f1[1] + ' начальной суммы: ' + R1 + ' ÷ ' + (f1[1] - f1[0]) + '/' + f1[1] + ' = ' + x + '.'],
          [ask === 'initial' ? 'Start: €' + x + '.' : 'Spent in total: ' + x + ' − ' + L + ' = €' + (x - L) + '.', ask === 'initial' ? 'Начало: ' + x + ' €.' : 'Потрачено всего: ' + x + ' − ' + L + ' = ' + (x - L) + ' €.'],
        ], [['The second fraction is a part of the REMAINDER, not of the start, so the fractions cannot be added. Undo the steps in reverse order, dividing by the fraction that is left each time.', 'Вторая доля берётся от ОСТАТКА, а не от начальной суммы, поэтому доли нельзя складывать. Отменяйте шаги в обратном порядке, каждый раз деля на оставшуюся долю.'], ['Check forwards: ' + x + ' × ' + (f1[1] - f1[0]) + '/' + f1[1] + ' = ' + R1 + '; ' + R1 + ' × ' + (f2[1] - f2[0]) + '/' + f2[1] + ' = ' + L + '.', 'Проверка вперёд: ' + x + ' × ' + (f1[1] - f1[0]) + '/' + f1[1] + ' = ' + R1 + '; ' + R1 + ' × ' + (f2[1] - f2[0]) + '/' + f2[1] + ' = ' + L + '.']]);
      } else {
        let n, jn, k, pp, ok = false;
        for (let i = 0; i < 500 && !ok; i++) { jn = r.int(2, 3); n = r.int(jn + 3, 12); k = r.int(1, 6); pp = (k * (n - jn)) / jn; ok = M.isInt(pp) && pp >= 2 && pp <= 40; }
        if (!ok) return null;
        const ask = r.pick(['n', 'cost']);
        p = { kind, jn, k, pp, ask };
        if (ask === 'n') { ans = n; show = I; cands = [{ tag: 'wp_mn_remaining', v: n - jn }, { tag: 'wp_mn_forget_k', v: (jn * pp) / k }, { tag: 'wp_mn_plus', v: n + jn }, { tag: 'wp_mn_undivided', v: jn * (pp + k) }, { tag: 'wp_mn_cost', v: n * pp }]; }
        else { ans = n * pp; show = eu; cands = [{ tag: 'wp_mn_old_share', v: (n - jn) * pp }, { tag: 'wp_mn_new_share', v: n * (pp + k) }, { tag: 'wp_mn_extra_total', v: n * k }, { tag: 'wp_mn_leavers', v: jn * (pp + k) }, { tag: 'wp_mn_people', v: n }]; }
        stem = r.pick([
          'A group of friends planned to share equally the cost of a gift, €' + pp + ' each. ' + jn + ' of them dropped out, so each of the others had to pay €' + k + ' more. ',
          'Some colleagues agreed to pay €' + pp + ' each for a farewell present. Since ' + jn + ' of them could not come, each remaining colleague paid €' + k + ' more. ',
        ]) + (ask === 'n' ? 'How many people were in the original group?' : 'What was the total cost of the present (in €)?');
        sol = sl('n = ' + jn + ' × ' + (pp + k) + ' ÷ ' + k + ' = ' + n + '; cost = ' + n + ' × ' + pp + ' = ' + n * pp + '.', 'n = ' + jn + ' × ' + (pp + k) + ' ÷ ' + k + ' = ' + n + '; стоимость = ' + n + ' × ' + pp + ' = ' + n * pp + '.', [
          ['Let n be the original number of friends: the cost is n × ' + pp + ' = (n − ' + jn + ') × ' + (pp + k) + '.', 'Пусть n — исходное число друзей: стоимость n × ' + pp + ' = (n − ' + jn + ') × ' + (pp + k) + '.'],
          ['Expand: ' + pp + 'n = ' + (pp + k) + 'n − ' + jn * (pp + k) + ', so ' + k + 'n = ' + jn * (pp + k) + '.', 'Раскроем скобки: ' + pp + 'n = ' + (pp + k) + 'n − ' + jn * (pp + k) + ', значит ' + k + 'n = ' + jn * (pp + k) + '.'],
          ['n = ' + jn * (pp + k) + ' ÷ ' + k + ' = ' + n + '; cost = ' + n + ' × ' + pp + ' = ' + n * pp + '.', 'n = ' + jn * (pp + k) + ' ÷ ' + k + ' = ' + n + '; стоимость = ' + n + ' × ' + pp + ' = ' + n * pp + '.'],
        ], [['Quick reasoning: the ' + jn + ' people who leave would have paid ' + jn + ' × ' + pp + ' = ' + jn * pp + ' €; this amount is spread over the remaining ' + (n - jn) + ' people as ' + k + ' € each, so ' + (n - jn) + ' = ' + jn * pp + ' ÷ ' + k + '.', 'Быстрое рассуждение: выбывшие ' + jn + ' человек заплатили бы ' + jn + ' × ' + pp + ' = ' + jn * pp + ' €; эту сумму распределили между оставшимися ' + (n - jn) + ' людьми по ' + k + ' € с каждого.'], ['Check: ' + n + ' × ' + pp + ' = ' + n * pp + ' and ' + (n - jn) + ' × ' + (pp + k) + ' = ' + n * pp + '.', 'Проверка: ' + n + ' × ' + pp + ' = ' + n * pp + ' и ' + (n - jn) + ' × ' + (pp + k) + ' = ' + n * pp + '.']]);
      }
      return {
        params: p, stem: T(stem), choices: mk(r, ans, cands, show, { step: 2 }),
        hint: T(kind === 'backward' ? 'Undo the steps from the end, dividing by the fraction that remained.' : 'Write the unknown as x and turn each statement into an equation.', kind === 'backward' ? 'Отмените шаги с конца, деля на оставшуюся долю.' : 'Обозначьте неизвестное через x и запишите каждое условие уравнением.'),
        sol,
      };
    },
    check(p) {
      if (p.kind === 'tickets') {
        let c = -1; for (let x = 0; x <= p.N; x++) if (x * p.pcn + (p.N - x) * p.pa === p.Mn) c = x;
        const a = p.N - c;
        return fin({ answer: { children: c, adults: a, child_money: c * p.pcn }[p.ask], mistakes: { wp_mn_other: p.ask === 'children' ? a : p.ask === 'adults' ? c : a * p.pcn, wp_mn_half: p.N / 2, wp_mn_pairs: p.Mn / (p.pa + p.pcn), wp_mn_div_price: p.ask === 'adults' ? (p.Mn - p.N * p.pcn) / p.pa : (p.N * p.pa - p.Mn) / p.pa, wp_mn_total: p.N, wp_mn_other_money: a * p.pa, wp_mn_wrong_price: c * p.pa, wp_mn_half_money: p.Mn / 2, wp_mn_all_child: p.N * p.pcn } });
      }
      if (p.kind === 'backward') {
        const F = BP.F; let x = 0; for (let v = 1; v <= 2000; v++) if (F(v).mul(F(p.f1[1] - p.f1[0], p.f1[1])).mul(F(p.f2[1] - p.f2[0], p.f2[1])).eq(p.L)) x = v;
        const k1 = p.f1[0] / p.f1[1], k2 = p.f2[0] / p.f2[1], g = (xx) => (p.ask === 'initial' ? xx : xx - p.L);
        return fin({ answer: g(x), mistakes: { wp_mn_add_fracs: g(p.L / (1 - k1 - k2)), wp_mn_first_only: g(p.L / (1 - k1)), wp_mn_second_only: g(p.L / (1 - k2)), wp_mn_up: g(p.L * (1 + k1) * (1 + k2)), wp_mn_left: p.L } });
      }
      let n = 0; for (let x = p.jn + 1; x < 100; x++) if (x * p.pp === (x - p.jn) * (p.pp + p.k)) n = x;
      return fin(p.ask === 'n'
        ? { answer: n, mistakes: { wp_mn_remaining: n - p.jn, wp_mn_forget_k: (p.jn * p.pp) / p.k, wp_mn_plus: n + p.jn, wp_mn_undivided: p.jn * (p.pp + p.k), wp_mn_cost: n * p.pp } }
        : { answer: n * p.pp, mistakes: { wp_mn_old_share: (n - p.jn) * p.pp, wp_mn_new_share: n * (p.pp + p.k), wp_mn_extra_total: n * p.k, wp_mn_leavers: p.jn * (p.pp + p.k), wp_mn_people: n } });
    },
  });

  // ---------- 6. consecutive numbers, digits, counting items ----------
  BP.mistake('wp_cn_mean', 'gave the average of the numbers instead of the end asked', 'дали среднее чисел вместо нужного крайнего числа');
  BP.mistake('wp_cn_other_end', 'gave the other end of the list', 'дали другой конец списка');
  BP.mistake('wp_cn_step', 'used the wrong gap between consecutive numbers', 'взяли неверный шаг между последовательными числами');
  BP.mistake('wp_cn_next', 'gave the second number of the list instead of the first', 'дали второе число списка вместо первого');
  BP.mistake('wp_cn_count', 'divided the sum by the wrong number of terms', 'поделили сумму на неверное число слагаемых');
  BP.mistake('wp_cn_reverse', 'gave the number with the digits swapped', 'дали число с переставленными цифрами');
  BP.mistake('wp_cn_sum_rev', 'gave the sum of the number and its reverse', 'дали сумму числа и его перевёртыша');
  BP.mistake('wp_cn_product', 'gave the product of the digits', 'дали произведение цифр');
  BP.mistake('wp_cn_digit_sum', 'gave the sum of the digits', 'дали сумму цифр');
  BP.mistake('wp_cn_given_diff', 'gave the difference stated in the problem', 'дали разность, указанную в условии');
  BP.mistake('wp_cn_other_type', 'gave the number of the other kind', 'дали количество другого вида');
  BP.mistake('wp_cn_all_b', 'assumed all the items were of one kind', 'решили, что все предметы одного вида');
  BP.mistake('wp_cn_forget_sub', 'forgot to subtract the base amount before dividing', 'забыли вычесть базовую величину перед делением');
  BP.mistake('wp_cn_excess', 'gave the surplus amount instead of the number of items', 'дали избыток вместо числа предметов');
  BP.mistake('wp_cn_half', 'split the total number of items in half', 'поделили общее число предметов пополам');

  BP.register({
    id: 'wp.consecutive',
    topic: 'problem',
    type: T('Consecutive numbers, digits and "how many items"', 'Последовательные числа, цифры и «сколько предметов»'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const kind = diff === 1 ? 'consec' : diff === 2 ? r.pick(['consec', 'count']) : r.pick(['digits', 'count', 'consec']);
      let p, ans, cands, stem, sol;
      if (kind === 'consec') {
        const type = diff === 1 ? r.pick(['int', 'even']) : r.pick(['int', 'even', 'odd']);
        const s = type === 'int' ? 1 : 2, k = diff === 1 ? 3 : diff === 2 ? r.pick([3, 4]) : r.pick([4, 5]);
        let x = r.int(3, 40); if (type === 'even') x = 2 * Math.ceil(x / 2); if (type === 'odd') x = 2 * Math.floor(x / 2) + 1;
        const tot = k * x + (s * k * (k - 1)) / 2, ask = diff === 1 ? 'smallest' : r.pick(['smallest', 'largest']), last = x + s * (k - 1), s2 = 3 - s;
        p = { kind, k, s, tot, ask }; ans = ask === 'smallest' ? x : last;
        const wrongStep = ask === 'smallest' ? tot / k - (s2 * (k - 1)) / 2 : tot / k + (s2 * (k - 1)) / 2;
        cands = [{ tag: 'wp_cn_mean', v: tot / k }, { tag: 'wp_cn_other_end', v: ask === 'smallest' ? last : x }, { tag: 'wp_cn_step', v: wrongStep }, { tag: 'wp_cn_next', v: ask === 'smallest' ? x + s : last - s }, { tag: 'wp_cn_count', v: ask === 'smallest' ? (tot - (s * k * (k - 1)) / 2) / (k + 1) : (tot + (s * k * (k - 1)) / 2) / (k + 1) }];
        const noun = { int: 'consecutive integers', even: 'consecutive even integers', odd: 'consecutive odd integers' }[type];
        stem = r.pick([
          'The sum of ' + k + ' ' + noun + ' is ' + tot + '. What is the ' + ask + ' of them?',
          'Find the ' + ask + ' of ' + k + ' ' + noun + ' whose sum is ' + tot + '.',
          type === 'odd' ? 'The houses on one side of a street are numbered with consecutive odd numbers. The sum of the numbers of ' + k + ' neighbouring houses is ' + tot + '. What is the ' + (ask === 'smallest' ? 'lowest' : 'highest') + ' house number among them?' : 'The sum of ' + k + ' ' + noun + ' is ' + tot + '. Which is the ' + ask + ' number?',
        ]);
        const half = (s * (k - 1)) / 2;
        sol = sl('Middle value ' + fmt.num(tot / k) + '; ' + ask + ' = ' + fmt.num(tot / k) + (ask === 'smallest' ? ' − ' : ' + ') + fmt.num(half) + ' = ' + ans + '.', 'Среднее ' + fmt.num(tot / k) + '; ' + (ask === 'smallest' ? 'наименьшее' : 'наибольшее') + ' = ' + fmt.num(tot / k) + (ask === 'smallest' ? ' − ' : ' + ') + fmt.num(half) + ' = ' + ans + '.', [
          ['The numbers are equally spaced (gap ' + s + '), so their average is the middle of the list: ' + tot + ' ÷ ' + k + ' = ' + fmt.num(tot / k) + '.', 'Числа расположены равномерно (шаг ' + s + '), поэтому их среднее — середина списка: ' + tot + ' ÷ ' + k + ' = ' + fmt.num(tot / k) + '.'],
          ['From the middle to an end there are ' + (k - 1) + ' ÷ 2 steps of ' + s + ': ' + fmt.num(half) + '.', 'От середины до края ' + (k - 1) + ' ÷ 2 шагов по ' + s + ': ' + fmt.num(half) + '.'],
          ['The ' + ask + ' number is ' + fmt.num(tot / k) + (ask === 'smallest' ? ' − ' : ' + ') + fmt.num(half) + ' = ' + ans + '.', (ask === 'smallest' ? 'Наименьшее' : 'Наибольшее') + ' число: ' + fmt.num(tot / k) + (ask === 'smallest' ? ' − ' : ' + ') + fmt.num(half) + ' = ' + ans + '.'],
        ], [['Algebra: x + (x + ' + s + ') + … = ' + k + 'x + ' + (s * k * (k - 1)) / 2 + ' = ' + tot + ', so x = ' + x + '. The "average = middle" trick avoids the equation.', 'Алгебра: x + (x + ' + s + ') + … = ' + k + 'x + ' + (s * k * (k - 1)) / 2 + ' = ' + tot + ', значит x = ' + x + '. Приём «среднее = середина» позволяет обойтись без уравнения.'], ['Check: the numbers ' + Array.from({ length: k }, (_, i) => x + s * i).join(', ') + ' add up to ' + tot + '. Remember that consecutive even or odd numbers differ by 2, not 1.', 'Проверка: числа ' + Array.from({ length: k }, (_, i) => x + s * i).join(', ') + ' в сумме дают ' + tot + '. Помните: соседние чётные или нечётные числа различаются на 2, а не на 1.']]);
      } else if (kind === 'digits') {
        const t = r.int(3, 9), u = r.int(1, t - 1);
        const N = 10 * t + u, rev = 10 * u + t, ds = t + u, dd = 9 * (t - u), m = t - u;
        const variant = r.pick(['swap', 'exceeds']);
        p = { kind, ds, dd, m, variant }; ans = N;
        cands = [{ tag: 'wp_cn_reverse', v: rev }, { tag: 'wp_cn_sum_rev', v: N + rev }, { tag: 'wp_cn_product', v: t * u }, { tag: 'wp_cn_digit_sum', v: ds }, { tag: 'wp_cn_given_diff', v: variant === 'swap' ? dd : m }];
        stem = variant === 'swap'
          ? r.pick(['The digits of a two-digit number add up to ' + ds + '. If the digits are swapped, the number decreases by ' + dd + '. What is the number?', 'A two-digit number has digit sum ' + ds + '. Swapping its two digits gives a number that is ' + dd + ' smaller. Find the original number.'])
          : r.pick(['In a two-digit number the tens digit exceeds the units digit by ' + m + ', and the digits add up to ' + ds + '. What is the number?', 'The sum of the digits of a two-digit number is ' + ds + ' and its tens digit is ' + m + ' more than its units digit. Which number is it?']);
        sol = sl('Tens digit ' + t + ', units digit ' + u + ': the number is ' + N + '.', 'Цифра десятков ' + t + ', цифра единиц ' + u + ': число ' + N + '.', [
          variant === 'swap'
            ? ['Write the number as 10t + u. Swapping gives 10u + t, so the difference is 9(t − u) = ' + dd + ', hence t − u = ' + m + '.', 'Запишем число как 10t + u. После перестановки 10u + t, разность 9(t − u) = ' + dd + ', значит t − u = ' + m + '.']
            : ['The tens digit exceeds the units digit by ' + m + ': t − u = ' + m + '.', 'Цифра десятков больше цифры единиц на ' + m + ': t − u = ' + m + '.'],
          ['With t + u = ' + ds + ' and t − u = ' + m + ': t = (' + ds + ' + ' + m + ') ÷ 2 = ' + t + ', u = (' + ds + ' − ' + m + ') ÷ 2 = ' + u + '.', 'Из t + u = ' + ds + ' и t − u = ' + m + ': t = (' + ds + ' + ' + m + ') ÷ 2 = ' + t + ', u = (' + ds + ' − ' + m + ') ÷ 2 = ' + u + '.'],
          ['The number is 10 × ' + t + ' + ' + u + ' = ' + N + '.', 'Число: 10 × ' + t + ' + ' + u + ' = ' + N + '.'],
        ], [['Always rebuild the number from its digits (tens × 10 + units); the digits themselves, their sum or product are not the number. Check: ' + N + ' − ' + rev + ' = ' + (N - rev) + ' = ' + dd + ' and ' + t + ' + ' + u + ' = ' + ds + '.', 'Всегда собирайте число из цифр (десятки × 10 + единицы); сами цифры, их сумма или произведение — это не число. Проверка: ' + N + ' − ' + rev + ' = ' + (N - rev) + ' = ' + dd + ' и ' + t + ' + ' + u + ' = ' + ds + '.']]);
      } else {
        const SK = r.pick([
          { a: 2, b: 4, A: 'chickens', B: 'rabbits', q: 'legs', intro: 'A farm has only chickens and rabbits, with ', w: 'heads' },
          { a: 2, b: 4, A: 'motorbikes', B: 'cars', q: 'wheels', intro: 'A car park contains only motorbikes and cars, with ', w: 'vehicles' },
          { a: 2, b: 3, A: 'bicycles', B: 'tricycles', q: 'wheels', intro: 'A shop stores only bicycles and tricycles, ' + 'with ', w: 'vehicles' },
          { a: 1, b: 2, A: '€1 coins', B: '€2 coins', q: 'euros', coins: true },
          { a: 2, b: 5, A: '€2 coins', B: '€5 coins', q: 'euros', coins: true },
          { a: 5, b: 10, A: '€5 notes', B: '€10 notes', q: 'euros', coins: true },
        ]);
        const ca = r.int(4, 20), cb = r.int(4, 20), N = ca + cb, V = SK.a * ca + SK.b * cb, ask = r.pick(['B', 'A']);
        p = { kind, a: SK.a, b: SK.b, N, V, ask };
        ans = ask === 'B' ? cb : ca;
        cands = [{ tag: 'wp_cn_other_type', v: ask === 'B' ? ca : cb }, { tag: 'wp_cn_all_b', v: ask === 'B' ? V / SK.b : V / SK.a }, { tag: 'wp_cn_forget_sub', v: ask === 'B' ? (V - SK.a * N) / SK.b : (SK.b * N - V) / SK.b }, { tag: 'wp_cn_excess', v: ask === 'B' ? V - SK.a * N : SK.b * N - V }, { tag: 'wp_cn_half', v: N / 2 }];
        const tx = SK.coins ? 'A cash box contains only ' + SK.A + ' and ' + SK.B + ': ' + N + ' items worth €' + V + ' in total. ' : SK.intro + N + ' ' + SK.w + ' and ' + V + ' ' + SK.q + ' in total. ';
        stem = tx + 'How many ' + (ask === 'B' ? SK.B : SK.A) + ' are there?';
        const ex = ask === 'B' ? V - SK.a * N : SK.b * N - V, dg = SK.b - SK.a;
        sol = sl('If all were ' + (ask === 'B' ? SK.A : SK.B) + ': ' + (ask === 'B' ? SK.a : SK.b) + ' × ' + N + ' = ' + (ask === 'B' ? SK.a : SK.b) * N + '; difference ' + ex + ' ÷ ' + dg + ' = ' + ans + '.', 'Если бы все были «' + (ask === 'B' ? SK.A : SK.B) + '»: ' + (ask === 'B' ? SK.a : SK.b) + ' × ' + N + ' = ' + (ask === 'B' ? SK.a : SK.b) * N + '; разница ' + ex + ' ÷ ' + dg + ' = ' + ans + '.', [
          ['Suppose all ' + N + ' items were ' + (ask === 'B' ? SK.A : SK.B) + ': ' + N + ' × ' + (ask === 'B' ? SK.a : SK.b) + ' = ' + (ask === 'B' ? SK.a : SK.b) * N + ' (' + SK.q + ').', 'Допустим, все ' + N + ' предметов — «' + (ask === 'B' ? SK.A : SK.B) + '»: ' + N + ' × ' + (ask === 'B' ? SK.a : SK.b) + ' = ' + (ask === 'B' ? SK.a : SK.b) * N + '.'],
          ['The real total is ' + V + ', which differs by ' + ex + '. Each swap of one item for the other kind changes the total by ' + dg + '.', 'Реальная сумма ' + V + ', разница ' + ex + '. Каждая замена предмета на другой вид меняет сумму на ' + dg + '.'],
          ['Number of ' + (ask === 'B' ? SK.B : SK.A) + ' = ' + ex + ' ÷ ' + dg + ' = ' + ans + '.', 'Число предметов вида «' + (ask === 'B' ? SK.B : SK.A) + '» = ' + ex + ' ÷ ' + dg + ' = ' + ans + '.'],
        ], [['System: x + y = ' + N + ' and ' + SK.a + 'x + ' + SK.b + 'y = ' + V + ' (x = ' + SK.A + ', y = ' + SK.B + '). Substituting x = ' + N + ' − y gives ' + dg + 'y = ' + (V - SK.a * N) + ', so y = ' + cb + ' and x = ' + ca + '.', 'Система: x + y = ' + N + ' и ' + SK.a + 'x + ' + SK.b + 'y = ' + V + ' (x — «' + SK.A + '», y — «' + SK.B + '»). Подставив x = ' + N + ' − y, получаем ' + dg + 'y = ' + (V - SK.a * N) + ', значит y = ' + cb + ', x = ' + ca + '.'], ['Check: ' + ca + ' × ' + SK.a + ' + ' + cb + ' × ' + SK.b + ' = ' + V + ' and ' + ca + ' + ' + cb + ' = ' + N + '.', 'Проверка: ' + ca + ' × ' + SK.a + ' + ' + cb + ' × ' + SK.b + ' = ' + V + ' и ' + ca + ' + ' + cb + ' = ' + N + '.']]);
      }
      return {
        params: p, stem: T(stem), choices: mk(r, ans, cands, I, { step: 2 }),
        hint: T(kind === 'consec' ? 'The average of equally spaced numbers is the middle of the list.' : kind === 'digits' ? 'Write the number as 10t + u and form two equations for t and u.' : 'Let x and y be the two kinds and write two equations: one for the count, one for the total.', kind === 'consec' ? 'Среднее равноотстоящих чисел — середина списка.' : kind === 'digits' ? 'Запишите число как 10t + u и составьте два уравнения для t и u.' : 'Пусть x и y — два вида; запишите два уравнения: по числу предметов и по общей сумме.'),
        sol,
      };
    },
    check(p) {
      if (p.kind === 'consec') {
        let x0 = 0; for (let x = 1; x < 400; x++) { let s = 0; for (let i = 0; i < p.k; i++) s += x + p.s * i; if (s === p.tot) x0 = x; }
        const last = x0 + p.s * (p.k - 1), s2 = 3 - p.s, sm = p.ask === 'smallest', e = (p.s * p.k * (p.k - 1)) / 2;
        return fin({ answer: sm ? x0 : last, mistakes: { wp_cn_mean: p.tot / p.k, wp_cn_other_end: sm ? last : x0, wp_cn_step: sm ? p.tot / p.k - (s2 * (p.k - 1)) / 2 : p.tot / p.k + (s2 * (p.k - 1)) / 2, wp_cn_next: sm ? x0 + p.s : last - p.s, wp_cn_count: sm ? (p.tot - e) / (p.k + 1) : (p.tot + e) / (p.k + 1) } });
      }
      if (p.kind === 'digits') {
        let n = 0, rv = 0, t = 0, u = 0;
        for (let x = 10; x < 100; x++) { const a = Math.floor(x / 10), b = x % 10, rr = 10 * b + a; if (a + b === p.ds && (p.variant === 'swap' ? x - rr === p.dd : a - b === p.m)) { n = x; rv = rr; t = a; u = b; } }
        return fin({ answer: n, mistakes: { wp_cn_reverse: rv, wp_cn_sum_rev: n + rv, wp_cn_product: t * u, wp_cn_digit_sum: p.ds, wp_cn_given_diff: p.variant === 'swap' ? p.dd : p.m } });
      }
      let y = -1; for (let x = 0; x <= p.N; x++) if (p.a * (p.N - x) + p.b * x === p.V) y = x;
      const x = p.N - y;
      return fin(p.ask === 'B'
        ? { answer: y, mistakes: { wp_cn_other_type: x, wp_cn_all_b: p.V / p.b, wp_cn_forget_sub: (p.V - p.a * p.N) / p.b, wp_cn_excess: p.V - p.a * p.N, wp_cn_half: p.N / 2 } }
        : { answer: x, mistakes: { wp_cn_other_type: y, wp_cn_all_b: p.V / p.a, wp_cn_forget_sub: (p.b * p.N - p.V) / p.b, wp_cn_excess: p.b * p.N - p.V, wp_cn_half: p.N / 2 } });
    },
  });
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
