/* Numbers & percentages templates. Reference template for conventions:
   - make(r, diff) returns { params, stem, fig?, choices:[correct, ...4 distractors], sol, hint }
     choices[0] is the correct one; every distractor carries a mistake tag registered with BP.mistake.
   - check(params) recomputes the answer by an independent route and returns the value every mistake tag produces.
   - All option texts share one format (same unit, same decimals) so length/format never reveals the answer. */
(function (BP) {
  'use strict';
  const { T, fmt, S } = BP;

  BP.mistake('pct_rev_mult', 'applied the percentage to the final value instead of dividing by the multiplier', 'применили процент к итоговой цене, а не разделили на множитель');
  BP.mistake('pct_rev_sign', 'used the opposite direction of the change (1 + p instead of 1 − p, or vice versa)', 'взяли изменение в обратную сторону (1 + p вместо 1 − p или наоборот)');
  BP.mistake('pct_rev_add', 'added (or subtracted) p% of the final value', 'прибавили (или вычли) p% от итоговой цены');
  BP.mistake('pct_rev_ignore', 'ignored the percentage change and gave the final value', 'проигнорировали изменение и дали итоговое число');
  BP.mistake('pct_rev_points', 'treated the percentage as an absolute amount', 'приняли проценты за абсолютную величину');

  // Reverse percentage: the value after a p% change is known, find the original.
  BP.register({
    id: 'num.pct_reverse',
    topic: 'numbers',
    type: T('Reverse percentage (find the original value)', 'Обратный процент (найти исходное значение)'),
    make(r, diff) {
      const up = r.chance(0.5);
      const p = diff === 1 ? r.pick([10, 20, 25, 50]) : diff === 2 ? r.pick([5, 15, 20, 25, 30, 40]) : r.pick([12.5, 15, 35, 37.5, 60, 75]);
      const k = up ? 1 + p / 100 : 1 - p / 100;
      // choose original so that final is a whole number
      let orig;
      for (let i = 0; i < 200; i++) { orig = r.int(4, 120) * (diff === 3 ? 8 : 4); if (BP.m.isInt(orig * k) && BP.m.isInt(orig)) break; }
      const fin = BP.m.round(orig * k, 6);
      const scen = r.pick(['price', 'salary', 'pop', 'shares']);
      const S_ = {
        price: { en: (up ? 'After a ' + p + '% price increase, a jacket costs €' + fmt.num(fin) + '. What was the price before the increase?' : 'In the sales a jacket costs €' + fmt.num(fin) + ' after a ' + p + '% discount. What was the original price?'), unit: 'eur' },
        salary: { en: (up ? 'After a ' + p + '% raise, Giulia earns €' + fmt.num(fin) + ' per month. What was her monthly salary before the raise?' : 'After a ' + p + '% cut, a monthly budget is €' + fmt.num(fin) + '. What was the budget before the cut?'), unit: 'eur' },
        pop: { en: (up ? 'A town grew by ' + p + '% and now has ' + fmt.int(fin) + ' inhabitants. How many inhabitants did it have before?' : 'A town shrank by ' + p + '% and now has ' + fmt.int(fin) + ' inhabitants. How many inhabitants did it have before?'), unit: 'n' },
        shares: { en: (up ? 'A share price rose by ' + p + '% to €' + fmt.num(fin) + '. What was the price before the rise?' : 'A share price fell by ' + p + '% to €' + fmt.num(fin) + '. What was the price before the fall?'), unit: 'eur' },
      }[scen];
      const show = (v) => (S_.unit === 'eur' ? fmt.eur(v, BP.m.isInt(v) ? 0 : 2) : fmt.num(v, 2));
      const c = { v: orig, text: show(orig) };
      const wrongDir = fin / (up ? 1 - p / 100 : 1 + p / 100);
      const cands = [
        { v: BP.m.round(up ? fin * (1 - p / 100) : fin * (1 + p / 100), 6), tag: 'pct_rev_mult' },
        { v: BP.m.round(wrongDir, 6), tag: 'pct_rev_sign' },
        { v: BP.m.round(up ? fin + (fin * p) / 100 : fin - (fin * p) / 100, 6), tag: 'pct_rev_add' },
        { v: fin, tag: 'pct_rev_ignore' },
        { v: BP.m.round(up ? fin - p : fin + p, 6), tag: 'pct_rev_points' },
      ].filter((x) => x.v > 0 && BP.m.isInt(x.v * 100)).map((x) => Object.assign(x, { text: show(x.v) }));
      const ds = BP.pickDistractors(r, c, cands, 4, BP.nearFiller(orig, show, { step: Math.max(1, Math.round(orig * 0.05)), min: 1 }));
      const mult = fmt.num(k, 4);
      return {
        params: { up, p, fin },
        stem: T(S_.en),
        choices: [c, ...ds],
        hint: T('The final value is ' + (up ? '(100 + ' + p + ')%' : '(100 − ' + p + ')%') + ' of the original. Divide, do not multiply.', 'Итоговое значение составляет ' + (up ? '(100 + ' + p + ')%' : '(100 − ' + p + ')%') + ' от исходного. Нужно делить, а не умножать.'),
        sol: S(
          T('Original = ' + fmt.num(fin) + ' ÷ ' + mult + ' = ' + show(orig) + '.', 'Исходное = ' + fmt.num(fin) + ' ÷ ' + mult + ' = ' + show(orig) + '.'),
          [
            T('A ' + p + '% ' + (up ? 'increase' : 'decrease') + ' multiplies the original by ' + mult + '.', (up ? 'Рост' : 'Снижение') + ' на ' + p + '% умножает исходное значение на ' + mult + '.'),
            T('So original × ' + mult + ' = ' + fmt.num(fin) + '.', 'Значит, исходное × ' + mult + ' = ' + fmt.num(fin) + '.'),
            T('Original = ' + fmt.num(fin) + ' ÷ ' + mult + ' = ' + show(orig) + '.', 'Исходное = ' + fmt.num(fin) + ' ÷ ' + mult + ' = ' + show(orig) + '.'),
            T('Check: ' + show(orig) + ' × ' + mult + ' = ' + fmt.num(fin) + '.', 'Проверка: ' + show(orig) + ' × ' + mult + ' = ' + fmt.num(fin) + '.'),
          ],
          [
            T('The percentage is always taken of the ORIGINAL value, which is unknown here. That is why you cannot simply take ' + p + '% of ' + fmt.num(fin) + ': that would be a percentage of the new value.', 'Процент всегда берётся от ИСХОДНОГО значения, а оно здесь неизвестно. Поэтому нельзя просто взять ' + p + '% от ' + fmt.num(fin) + ': это был бы процент от нового значения.'),
            T('Write the change as a multiplier: ' + (up ? '1 + ' : '1 − ') + p / 100 + ' = ' + mult + '. Then original × ' + mult + ' = ' + fmt.num(fin) + ', and dividing both sides by ' + mult + ' gives ' + show(orig) + '.', 'Запишем изменение как множитель: ' + (up ? '1 + ' : '1 − ') + p / 100 + ' = ' + mult + '. Тогда исходное × ' + mult + ' = ' + fmt.num(fin) + ', и после деления обеих частей на ' + mult + ' получаем ' + show(orig) + '.'),
            T('Without a calculator: turn the multiplier into a fraction (' + BP.F(Math.round(k * 1000), 1000).toString() + ') and divide by multiplying by its reciprocal.', 'Без калькулятора: превратите множитель в дробь (' + BP.F(Math.round(k * 1000), 1000).toString() + ') и делите, умножая на обратную дробь.'),
          ]
        ),
      };
    },
    check({ up, p, fin }) {
      // independent route: search the original among candidates with exact rational arithmetic
      const num = up ? 100 + p : 100 - p; // final = orig * num / 100
      const answer = (fin * 100) / num;
      return {
        answer,
        mistakes: {
          pct_rev_mult: (fin * (up ? 100 - p : 100 + p)) / 100,
          pct_rev_sign: (fin * 100) / (up ? 100 - p : 100 + p),
          pct_rev_add: up ? fin * (1 + p / 100) : fin * (1 - p / 100),
          pct_rev_ignore: fin,
          pct_rev_points: up ? fin - p : fin + p,
        },
      };
    },
  });

  // ---------- shared helpers for the templates below ----------
  const M = BP.m;
  const sl = (se, sr, steps, det) => S(T(se, sr), steps.map((x) => T(x[0], x[1])), det.map((x) => T(x[0], x[1])));
  const withText = (list, show) => list.filter((x) => Number.isFinite(x.v)).map((x) => Object.assign({}, x, { v: M.round(x.v, 2), text: show(M.round(x.v, 2)) }));
  const fin2 = (o) => { const m = {}; for (const k in o.mistakes) m[k] = M.round(o.mistakes[k], 2); return { answer: M.round(o.answer, 2), mistakes: m }; };
  const spct = (v) => (v > 0 ? '+' : v < 0 ? fmt.MINUS : '') + fmt.num(Math.abs(v), 2) + '%';
  const upct = (v) => fmt.num(v, 2) + '%';
  const eurS = (v) => (v < 0 ? fmt.MINUS : '') + '€' + (M.isInt(v) ? fmt.int(Math.abs(v)) : fmt.fixed(Math.abs(v), 2));
  const wrapCheck = (fn) => (p) => fin2(fn(p));
  const mkNum = (r, ans, list, show, step, min) => {
    const c = { v: M.round(ans, 2), text: show(M.round(ans, 2)) };
    let cands = withText(list, show);
    if (M.isInt(c.v)) { let k = 0; cands = cands.filter((x) => M.isInt(x.v) || ++k <= 2); }
    const ds = BP.pickDistractors(r, c, cands, 4, BP.nearFiller(ans, show, { step: step || Math.max(1, Math.round(Math.abs(ans) * 0.1)), min }));
    return [c, ...ds];
  };
  const ratioStr = (a, b) => { const g = M.gcd(a, b); return a / g + ':' + b / g; };

  // ---------- Successive percentage changes ----------
  BP.mistake('pcs_add', 'added (or subtracted) the percentages instead of multiplying the factors', 'сложили (или вычли) проценты вместо перемножения коэффициентов');
  BP.mistake('pcs_treat_up', 'treated the decrease as an increase when combining the factors', 'учли снижение как рост при объединении коэффициентов');
  BP.mistake('pcs_flip', 'got the right size but the wrong direction of the net change', 'нашли верную величину, но не то направление итогового изменения');
  BP.mistake('pcs_one', 'applied only one of the two changes', 'учли только одно из двух изменений');
  BP.mistake('pcs_avg', 'averaged the two percentages', 'усреднили два процента');
  BP.mistake('pcs_swap', 'swapped the directions of the two changes', 'поменяли направления двух изменений местами');
  BP.mistake('pcs_same', 'used the same percentage for the way back', 'взяли для обратного шага тот же процент');
  BP.mistake('pcs_mult_pct', 'gave the multiplier written as a percentage instead of the change', 'дали множитель в процентах вместо величины изменения');
  BP.mistake('pcs_remain', 'gave the percentage that remains instead of the change', 'дали оставшуюся долю вместо величины изменения');
  BP.mistake('pcs_lin', 'multiplied the yearly rate by the number of years (no compounding)', 'умножили годовой процент на число лет (без сложного процента)');
  BP.mistake('pcs_inverted', 'divided the remaining part by the lost part instead of the other way round', 'поделили оставшуюся часть на потерянную вместо обратного');
  BP.mistake('pcs_nminus1', 'compounded one period too few', 'применили рост на один период меньше');
  BP.mistake('pcs_nplus1', 'compounded one period too many', 'применили рост на один период больше');

  BP.register({
    id: 'num.pct_successive',
    topic: 'numbers',
    type: T('Successive percentage changes', 'Последовательные изменения в процентах'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? [2, 4, 5] : diff === 2 ? [0, 1, 3, 4] : [0, 1, 3, 4, 5]);
      const PS = diff === 1 ? [10, 20, 25, 50] : [10, 15, 20, 25, 30, 40, 50];
      let params, stem, ans, list, show, hint, sol, step;
      if (kind === 0) {
        const a = r.pick(PS), b = r.pick(PS);
        const item = r.pick(['a laptop', 'a concert ticket', 'a flat', 'a bicycle']);
        const w = r.int(0, 2);
        stem = w === 0 ? 'The price of ' + item + ' is increased by ' + a + '% and later reduced by ' + b + '%. Compared with the original price, the final price is:'
          : w === 1 ? 'A shop first raises the price of ' + item + ' by ' + a + '%, then offers a ' + b + '% discount on the new price. What is the overall change in price?'
          : 'The price of ' + item + ' rose by ' + a + '% in spring and fell by ' + b + '% in autumn. Over the whole period the price changed by:';
        const net = ((100 + a) * (100 - b)) / 100 - 100;
        ans = net; show = spct; params = { kind, a, b }; step = 2;
        list = [{ v: a - b, tag: 'pcs_add' }, { v: ((100 + a) * (100 + b)) / 100 - 100, tag: 'pcs_treat_up' }, { v: -net, tag: 'pcs_flip' }, { v: a, tag: 'pcs_one' }];
        hint = T('Percentages of successive changes refer to different bases. Multiply the factors.', 'Проценты последовательных изменений берутся от разных баз. Перемножайте коэффициенты.');
        sol = sl('Net factor = ' + fmt.num(1 + a / 100, 4) + ' × ' + fmt.num(1 - b / 100, 4) + ' = ' + fmt.num((1 + a / 100) * (1 - b / 100), 4) + ', i.e. ' + spct(net) + '.', 'Итоговый коэффициент = ' + fmt.num(1 + a / 100, 4) + ' × ' + fmt.num(1 - b / 100, 4) + ' = ' + fmt.num((1 + a / 100) * (1 - b / 100), 4) + ', то есть ' + spct(net) + '.',
          [['Take the original price as 100.', 'Примем исходную цену за 100.'], ['After the +' + a + '% change: 100 × ' + fmt.num(1 + a / 100, 4) + ' = ' + fmt.num(100 + a, 2) + '.', 'После +' + a + '%: 100 × ' + fmt.num(1 + a / 100, 4) + ' = ' + fmt.num(100 + a, 2) + '.'], ['After the −' + b + '% change: ' + fmt.num(100 + a, 2) + ' × ' + fmt.num(1 - b / 100, 4) + ' = ' + fmt.num(100 + net, 2) + '.', 'После −' + b + '%: ' + fmt.num(100 + a, 2) + ' × ' + fmt.num(1 - b / 100, 4) + ' = ' + fmt.num(100 + net, 2) + '.'], ['Net change = ' + fmt.num(100 + net, 2) + ' − 100 = ' + spct(net) + '.', 'Итоговое изменение = ' + fmt.num(100 + net, 2) + ' − 100 = ' + spct(net) + '.']],
          [['The second percentage is taken of the NEW price, not of the original one, so the two percentages cannot simply be added or subtracted.', 'Второй процент берётся от НОВОЙ цены, а не от исходной, поэтому проценты нельзя просто складывать или вычитать.'], ['In general (1 + x)(1 + y) = 1 + x + y + xy: the cross term xy is exactly what the shortcut "a − b" misses (here ' + fmt.num((a * -b) / 100, 2) + ' percentage points).', 'В общем виде (1 + x)(1 + y) = 1 + x + y + xy: именно перекрёстное слагаемое xy теряется при подсчёте «a − b» (здесь ' + fmt.num((a * -b) / 100, 2) + ' п.п.).']]);
      } else if (kind === 1) {
        const a = r.pick(PS), b = r.pick(PS);
        stem = r.pick(['A coat is discounted by ' + a + '%, and the sale price is then reduced by a further ' + b + '%. What single discount on the original price gives the same final price?',
          'Two successive discounts of ' + a + '% and ' + b + '% are applied to a product. The equivalent single discount is:',
          'A voucher takes ' + a + '% off a price, and a loyalty card then takes ' + b + '% off the reduced price. In total the customer saves:']);
        const s = 100 - ((100 - a) * (100 - b)) / 100;
        ans = s; show = upct; params = { kind, a, b }; step = 2;
        list = [{ v: a + b, tag: 'pcs_add' }, { v: (a + b) / 2, tag: 'pcs_avg' }, { v: ((100 + a) * (100 + b)) / 100 - 100, tag: 'pcs_treat_up' }, { v: Math.max(a, b), tag: 'pcs_one' }];
        hint = T('Multiply what is left after each discount, then see what has been taken off in total.', 'Перемножьте то, что остаётся после каждой скидки, затем найдите, сколько снято в сумме.');
        sol = sl('Remaining = ' + fmt.num((100 - a) / 100, 4) + ' × ' + fmt.num((100 - b) / 100, 4) + ' = ' + fmt.num(((100 - a) * (100 - b)) / 10000, 4) + ', so the discount is ' + upct(s) + '.', 'Остаётся ' + fmt.num((100 - a) / 100, 4) + ' × ' + fmt.num((100 - b) / 100, 4) + ' = ' + fmt.num(((100 - a) * (100 - b)) / 10000, 4) + ', значит скидка ' + upct(s) + '.',
          [['After the first discount ' + (100 - a) + '% of the price remains.', 'После первой скидки остаётся ' + (100 - a) + '% цены.'], ['After the second one ' + (100 - b) + '% of that remains: ' + fmt.num(((100 - a) * (100 - b)) / 100, 2) + '% of the original.', 'После второй остаётся ' + (100 - b) + '% от этого: ' + fmt.num(((100 - a) * (100 - b)) / 100, 2) + '% от исходной цены.'], ['The single equivalent discount is 100% − ' + fmt.num(((100 - a) * (100 - b)) / 100, 2) + '% = ' + upct(s) + '.', 'Эквивалентная скидка: 100% − ' + fmt.num(((100 - a) * (100 - b)) / 100, 2) + '% = ' + upct(s) + '.']],
          [['Two discounts never add up to their sum: the second works on a smaller price. The total discount is always a little below a + b.', 'Две скидки не дают сумму: вторая действует на уже меньшую цену. Общая скидка всегда немного меньше a + b.'], ['Quick check: ' + a + '% + ' + b + '% = ' + (a + b) + '%, minus the overlap ' + a + '% × ' + b + '% = ' + fmt.num((a * b) / 100, 2) + '% gives ' + upct(s) + '.', 'Быстрая проверка: ' + a + '% + ' + b + '% = ' + (a + b) + '%, минус пересечение ' + a + '% × ' + b + '% = ' + fmt.num((a * b) / 100, 2) + '% даёт ' + upct(s) + '.']]);
      } else if (kind === 2) {
        const p = r.pick([10, 20, 30, 40, 50]);
        const up = r.chance(0.5);
        stem = up ? r.pick(['A share price rises by ' + p + '% on Monday and falls by ' + p + '% on Tuesday. Compared with Sunday, the price is:', 'The rent of a flat is increased by ' + p + '% and, a year later, decreased by ' + p + '%. Overall the rent has changed by:'])
          : r.pick(['A share price falls by ' + p + '% on Monday and rises by ' + p + '% on Tuesday. Compared with Sunday, the price is:', 'The number of subscribers drops by ' + p + '% in one month and grows by ' + p + '% in the next. Overall it has changed by:']);
        const net = -(p * p) / 100;
        ans = net; show = spct; params = { kind, p, up }; step = Math.max(1, Math.round((p * p) / 400));
        list = [{ v: 0, tag: 'pcs_add' }, { v: -net, tag: 'pcs_flip' }, { v: up ? -p : p, tag: 'pcs_one' }, { v: (up ? 1 : -1) * (2 * p + (p * p) / 100) * (up ? 1 : 1), tag: 'pcs_treat_up' }];
        if (!up) list[3].v = ((100 - p) * (100 - p)) / 100 - 100;
        hint = T('The two changes have the same percentage but not the same base.', 'Проценты одинаковые, но базы разные.');
        sol = sl('(1 ' + (up ? '+' : '−') + ' ' + p / 100 + ')(1 ' + (up ? '−' : '+') + ' ' + p / 100 + ') = 1 − ' + fmt.num((p * p) / 10000, 4) + ', i.e. ' + spct(net) + '.', '(1 ' + (up ? '+' : '−') + ' ' + p / 100 + ')(1 ' + (up ? '−' : '+') + ' ' + p / 100 + ') = 1 − ' + fmt.num((p * p) / 10000, 4) + ', то есть ' + spct(net) + '.',
          [['Start with 100.', 'Начнём со 100.'], ['After the first change: ' + fmt.num(up ? 100 + p : 100 - p, 2) + '.', 'После первого изменения: ' + fmt.num(up ? 100 + p : 100 - p, 2) + '.'], ['After the second: ' + fmt.num(((up ? 100 + p : 100 - p) * (up ? 100 - p : 100 + p)) / 100, 2) + '.', 'После второго: ' + fmt.num(((up ? 100 + p : 100 - p) * (up ? 100 - p : 100 + p)) / 100, 2) + '.'], ['Net change: ' + spct(net) + '.', 'Итог: ' + spct(net) + '.']],
          [['A rise and a fall of the same percentage do NOT cancel: the second change is applied to a different amount. (1 + x)(1 − x) = 1 − x², so the result is always a small loss.', 'Рост и падение на один и тот же процент НЕ компенсируют друг друга: второе изменение применяется к другой величине. (1 + x)(1 − x) = 1 − x², поэтому итог — всегда небольшой убыток.'], ['Difference of squares is the shortcut: x = ' + p / 100 + ', x² = ' + fmt.num((p * p) / 10000, 4) + '.', 'Быстрый путь — разность квадратов: x = ' + p / 100 + ', x² = ' + fmt.num((p * p) / 10000, 4) + '.']]);
      } else if (kind === 3) {
        let V, a, b, fin;
        for (let i = 0; i < 200; i++) { V = r.pick([200, 400, 500, 800, 1000, 1200, 2000, 2400, 2500]); a = r.pick(PS); b = r.pick(PS); fin = (V * (100 + a) * (100 - b)) / 10000; if (M.isInt(fin * 100)) break; }
        const item = r.pick(['A phone', 'A pair of skis', 'A sofa', 'A watch']);
        stem = r.pick([item + ' costs ' + eurS(V) + '. Its price is increased by ' + a + '% and the new price is then reduced by ' + b + '%. What is the final price?', item + ' is listed at ' + eurS(V) + '. After a ' + a + '% rise and a following ' + b + '% discount, it costs:']);
        ans = fin; show = eurS; params = { kind, V, a, b }; step = Math.max(5, Math.round(V * 0.02));
        list = [{ v: (V * (100 + a - b)) / 100, tag: 'pcs_add' }, { v: (V * (100 + a) * (100 + b)) / 10000, tag: 'pcs_treat_up' }, { v: (V * (100 - a) * (100 + b)) / 10000, tag: 'pcs_swap' }, { v: (V * (100 + a)) / 100, tag: 'pcs_one' }];
        hint = T('Apply the two changes one after the other to the running price.', 'Применяйте изменения по очереди к текущей цене.');
        const mid = (V * (100 + a)) / 100;
        sol = sl(eurS(V) + ' × ' + fmt.num(1 + a / 100, 4) + ' × ' + fmt.num(1 - b / 100, 4) + ' = ' + eurS(fin) + '.', eurS(V) + ' × ' + fmt.num(1 + a / 100, 4) + ' × ' + fmt.num(1 - b / 100, 4) + ' = ' + eurS(fin) + '.',
          [['After the rise: ' + eurS(V) + ' × ' + fmt.num(1 + a / 100, 4) + ' = ' + eurS(mid) + '.', 'После повышения: ' + eurS(V) + ' × ' + fmt.num(1 + a / 100, 4) + ' = ' + eurS(mid) + '.'], ['The discount is ' + b + '% of ' + eurS(mid) + ' = ' + eurS((mid * b) / 100) + '.', 'Скидка составляет ' + b + '% от ' + eurS(mid) + ' = ' + eurS((mid * b) / 100) + '.'], ['Final price: ' + eurS(mid) + ' − ' + eurS((mid * b) / 100) + ' = ' + eurS(fin) + '.', 'Итоговая цена: ' + eurS(mid) + ' − ' + eurS((mid * b) / 100) + ' = ' + eurS(fin) + '.']],
          [['The discount is a percentage of the already raised price (' + eurS(mid) + '), not of ' + eurS(V) + '. That is why the answer is not ' + eurS((V * (100 + a - b)) / 100) + '.', 'Скидка считается от уже повышенной цены (' + eurS(mid) + '), а не от ' + eurS(V) + '. Поэтому ответ не ' + eurS((V * (100 + a - b)) / 100) + '.'], ['Order does not matter for the final price (multiplication commutes), but the intermediate prices do differ.', 'Порядок не влияет на итоговую цену (умножение коммутативно), но промежуточные цены различаются.']]);
      } else if (kind === 4) {
        const p = r.pick(diff === 1 ? [10, 20, 50] : [10, 20, 25, 30, 50, 5]);
        const n = diff === 3 ? 3 : r.pick([2, 3]);
        const pn = Math.pow(1 + p / 100, n);
        stem = r.pick(['The population of a town grows by ' + p + '% every year. After ' + n + ' years it has grown, in total, by:', 'A fund gains ' + p + '% each year, with gains reinvested. Over ' + n + ' years the total gain, as a percentage of the initial amount, is:', 'Sales increase by ' + p + '% per year for ' + n + ' consecutive years. The total percentage increase over the period is:']);
        ans = (pn - 1) * 100; show = spct; params = { kind, p, n }; step = Math.max(1, Math.round(p / 4));
        list = [{ v: n * p, tag: 'pcs_lin' }, { v: (Math.pow(1 + p / 100, n - 1) - 1) * 100, tag: 'pcs_nminus1' }, { v: pn * 100, tag: 'pcs_mult_pct' }, { v: (Math.pow(1 + p / 100, n + 1) - 1) * 100, tag: 'pcs_nplus1' }];
        hint = T('Each year multiplies the amount by the same factor. Raise it to the power ' + n + '.', 'Каждый год сумма умножается на один и тот же коэффициент. Возведите его в степень ' + n + '.');
        sol = sl(fmt.num(1 + p / 100, 4) + '^' + n + ' = ' + fmt.num(pn, 6) + ', so the total change is ' + spct(ans) + '.', fmt.num(1 + p / 100, 4) + '^' + n + ' = ' + fmt.num(pn, 6) + ', значит общий рост ' + spct(ans) + '.',
          [['One year multiplies by ' + fmt.num(1 + p / 100, 4) + '.', 'Один год умножает на ' + fmt.num(1 + p / 100, 4) + '.'], [n + ' years multiply by ' + fmt.num(1 + p / 100, 4) + '^' + n + ' = ' + fmt.num(pn, 6) + '.', n + ' лет умножают на ' + fmt.num(1 + p / 100, 4) + '^' + n + ' = ' + fmt.num(pn, 6) + '.'], ['Total change = ' + fmt.num(pn, 6) + ' − 1 = ' + fmt.num(pn - 1, 6) + ', i.e. ' + spct(ans) + '.', 'Общее изменение = ' + fmt.num(pn, 6) + ' − 1 = ' + fmt.num(pn - 1, 6) + ', то есть ' + spct(ans) + '.']],
          [['Growth is compound: each year the ' + p + '% is taken of a larger amount, so the total is more than ' + n + ' × ' + p + '% = ' + n * p + '%.', 'Рост сложный: каждый год ' + p + '% берутся от большей суммы, поэтому итог больше ' + n + ' × ' + p + '% = ' + n * p + '%.'], ['By hand: expand (1 + x)^' + n + ' = 1 + ' + n + 'x + ' + (n === 2 ? 'x²' : '3x² + x³') + ' with x = ' + p / 100 + '.', 'Вручную: раскройте (1 + x)^' + n + ' = 1 + ' + n + 'x + ' + (n === 2 ? 'x²' : '3x² + x³') + ' при x = ' + p / 100 + '.']]);
      } else {
        const d = r.pick([20, 60, 75, 80]);
        const x = (d / (100 - d)) * 100;
        stem = r.pick(['A product is discounted by ' + d + '%. By what percentage must the sale price be increased to return to the original price?', 'After a pay cut of ' + d + '%, a salary needs a raise of what percentage to be back at its previous level?', 'The value of a stock fell by ' + d + '%. What percentage gain is needed to recover the loss completely?']);
        ans = x; show = upct; params = { kind, d }; step = 5;
        list = [{ v: d, tag: 'pcs_same' }, { v: 10000 / (100 - d), tag: 'pcs_mult_pct' }, { v: 100 - d, tag: 'pcs_remain' }, { v: ((100 - d) / d) * 100, tag: 'pcs_inverted' }];
        hint = T('The gain is a percentage of the REDUCED price. Compare the lost amount with what is left.', 'Рост считается от УМЕНЬШЕННОЙ цены. Сравните потерянную часть с тем, что осталось.');
        sol = sl('Lost ' + d + ' out of ' + (100 - d) + ' remaining: ' + d + '/' + (100 - d) + ' = ' + upct(x) + '.', 'Потеряно ' + d + ' от оставшихся ' + (100 - d) + ': ' + d + '/' + (100 - d) + ' = ' + upct(x) + '.',
          [['Take the original price as 100; after the cut it is ' + (100 - d) + '.', 'Примем исходную цену за 100; после снижения она равна ' + (100 - d) + '.'], ['To get back to 100 we need to add ' + d + '.', 'Чтобы вернуться к 100, нужно добавить ' + d + '.'], ['Percentage gain = ' + d + ' ÷ ' + (100 - d) + ' × 100% = ' + upct(x) + '.', 'Процент роста = ' + d + ' ÷ ' + (100 - d) + ' × 100% = ' + upct(x) + '.']],
          [['The same ' + d + ' points are a different percentage of different bases: ' + d + '% of 100 but ' + upct(x) + ' of ' + (100 - d) + '.', 'Одни и те же ' + d + ' пунктов — разные проценты от разных баз: ' + d + '% от 100, но ' + upct(x) + ' от ' + (100 - d) + '.'], ['Check: ' + (100 - d) + ' × ' + fmt.num(1 + x / 100, 4) + ' = 100.', 'Проверка: ' + (100 - d) + ' × ' + fmt.num(1 + x / 100, 4) + ' = 100.']]);
      }
      return { params, stem: T(stem), choices: mkNum(r, ans, list, show, step), hint, sol };
    },
    check: wrapCheck((p) => {
      const sim = (fs) => { let x = 100000; for (const f of fs) x *= f; return x; };
      const pc = (x) => (x / 100000 - 1) * 100;
      if (p.kind === 0) {
        const { a, b } = p;
        return { answer: pc(sim([1 + a / 100, 1 - b / 100])), mistakes: { pcs_add: a - b, pcs_treat_up: pc(sim([1 + a / 100, 1 + b / 100])), pcs_flip: -pc(sim([1 + a / 100, 1 - b / 100])), pcs_one: a } };
      }
      if (p.kind === 1) {
        const { a, b } = p;
        return { answer: -pc(sim([1 - a / 100, 1 - b / 100])), mistakes: { pcs_add: a + b, pcs_avg: (a + b) / 2, pcs_treat_up: pc(sim([1 + a / 100, 1 + b / 100])), pcs_one: Math.max(a, b) } };
      }
      if (p.kind === 2) {
        const { p: q, up } = p;
        const f = up ? [1 + q / 100, 1 - q / 100] : [1 - q / 100, 1 + q / 100];
        return { answer: pc(sim(f)), mistakes: { pcs_add: 0, pcs_flip: -pc(sim(f)), pcs_one: up ? -q : q, pcs_treat_up: up ? pc(sim([1 + q / 100, 1 + q / 100])) : pc(sim([1 - q / 100, 1 - q / 100])) } };
      }
      if (p.kind === 3) {
        const { V, a, b } = p;
        return { answer: V * (1 + a / 100) * (1 - b / 100), mistakes: { pcs_add: V * (1 + (a - b) / 100), pcs_treat_up: V * (1 + a / 100) * (1 + b / 100), pcs_swap: V * (1 - a / 100) * (1 + b / 100), pcs_one: V * (1 + a / 100) } };
      }
      if (p.kind === 4) {
        const { p: q, n } = p;
        let x = 1; for (let i = 0; i < n; i++) x *= 1 + q / 100;
        return { answer: (x - 1) * 100, mistakes: { pcs_lin: n * q, pcs_nminus1: (x / (1 + q / 100) - 1) * 100, pcs_mult_pct: x * 100, pcs_nplus1: (x * (1 + q / 100) - 1) * 100 } };
      }
      // kind 5: find the rise x with (1 - d)(1 + x) = 1 by search on a fine grid
      const d = p.d;
      let best = 0, bd = 1e9;
      for (let x = 0; x <= 600; x += 0.05) { const e = Math.abs((1 - d / 100) * (1 + x / 100) - 1); if (e < bd) { bd = e; best = x; } }
      return { answer: Math.round(best * 100) / 100, mistakes: { pcs_same: d, pcs_mult_pct: 10000 / (100 - d), pcs_remain: 100 - d, pcs_inverted: ((100 - d) / d) * 100 } };
    }),
  });

  // ---------- Percentage change between two values; percentage points ----------
  BP.mistake('pcc_base', 'divided the change by the new value instead of the original one', 'делили изменение на новое значение вместо исходного');
  BP.mistake('pcc_abs', 'gave the absolute difference instead of the percentage', 'дали абсолютную разность вместо процента');
  BP.mistake('pcc_ratio', 'gave one value as a percentage of the other (without taking the gap)', 'дали одну величину в процентах от другой (не взяв разницу)');
  BP.mistake('pcc_ratio2', 'gave the other value as a percentage of the first (without taking the gap)', 'дали обратное отношение величин в процентах (не взяв разницу)');
  BP.mistake('pcc_sign', 'reversed the direction of the change', 'перепутали направление изменения');
  BP.mistake('pcc_unit', 'answered the other quantity (percent instead of percentage points, or vice versa)', 'ответили на другой вопрос (проценты вместо процентных пунктов или наоборот)');
  BP.mistake('pcc_same', 'reused the given percentage for the reverse comparison', 'взяли для обратного сравнения тот же процент');
  BP.mistake('pcc_inv', 'divided by the wrong quantity when reversing the comparison', 'при обратном сравнении поделили не на ту величину');
  BP.mistake('pcc_whole', 'divided the whole by the part instead of the part by the whole', 'поделили целое на часть вместо части на целое');
  BP.mistake('pcc_compl', 'gave the complementary percentage (what is left)', 'дали дополнительный процент (то, что осталось)');
  BP.mistake('pcc_rest', 'divided the part by the remaining part instead of by the whole', 'поделили часть на остаток вместо целого');
  BP.mistake('pcc_diff', 'subtracted the percentages instead of comparing the quantities', 'вычли проценты вместо сравнения самих величин');

  BP.register({
    id: 'num.pct_change',
    topic: 'numbers',
    type: T('Percentage change, percentage points, comparing two quantities', 'Процентное изменение, процентные пункты, сравнение двух величин'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? [0, 3] : diff === 2 ? [0, 1, 2, 3] : [1, 2, 2, 0]);
      let params, stem, ans, list, show, hint, sol, step = 2;
      if (kind === 0) {
        const k = r.pick([1.25, 1.6, 2, 2.5, 0.8, 0.5, 0.4, 4]);
        const A = r.int(2, 20) * 20, B = A * k;
        const ch = ((B - A) / A) * 100;
        const subj = r.pick([['The number of visitors to a museum', 'visitors', 'people'], ['A company\'s monthly orders', 'orders', 'orders'], ['The monthly rent of a student flat', 'rent', '€']]);
        const unit = subj[2] === '€' ? '€' : '';
        const fa = unit + fmt.int(A) + (unit ? '' : ' ' + subj[2]), fb = unit + fmt.int(B) + (unit ? '' : ' ' + subj[2]);
        stem = r.pick([subj[0] + ' went from ' + fa + ' to ' + fb + '. What is the percentage change?', 'Between two consecutive years ' + subj[0].toLowerCase().replace('the ', 'the ') + ' changed from ' + fa + ' to ' + fb + '. The percentage change is:', 'The ' + subj[1] + ' changed from ' + fa + ' to ' + fb + '. Expressed as a percentage of the initial value, the change is:']);
        ans = ch; show = spct; params = { kind, A, B };
        list = [{ v: ((B - A) / B) * 100, tag: 'pcc_base' }, { v: B - A, tag: 'pcc_abs' }, { v: (B / A) * 100, tag: 'pcc_ratio' }, { v: -ch, tag: 'pcc_sign' }];
        hint = T('Percentage change = (new − old) ÷ OLD × 100%.', 'Процентное изменение = (новое − старое) ÷ СТАРОЕ × 100%.');
        sol = sl('(' + fmt.int(B) + ' − ' + fmt.int(A) + ') ÷ ' + fmt.int(A) + ' = ' + fmt.num((B - A) / A, 4) + ' = ' + spct(ch) + '.', '(' + fmt.int(B) + ' − ' + fmt.int(A) + ') ÷ ' + fmt.int(A) + ' = ' + fmt.num((B - A) / A, 4) + ' = ' + spct(ch) + '.',
          [['Difference: ' + fmt.int(B) + ' − ' + fmt.int(A) + ' = ' + fmt.int(B - A) + '.', 'Разность: ' + fmt.int(B) + ' − ' + fmt.int(A) + ' = ' + fmt.int(B - A) + '.'], ['Divide by the initial value ' + fmt.int(A) + ': ' + fmt.num((B - A) / A, 4) + '.', 'Делим на начальное значение ' + fmt.int(A) + ': ' + fmt.num((B - A) / A, 4) + '.'], ['As a percentage: ' + spct(ch) + '.', 'В процентах: ' + spct(ch) + '.']],
          [['The base of a percentage change is always the starting value, even when the quantity ends up much larger or smaller.', 'База процентного изменения — всегда начальное значение, даже если величина сильно выросла или упала.'], ['Dividing by the final value (' + fmt.int(B) + ') would give ' + fmt.num(((B - A) / B) * 100, 2) + '%, a typical trap.', 'Деление на конечное значение (' + fmt.int(B) + ') дало бы ' + fmt.num(((B - A) / B) * 100, 2) + '% — типичная ловушка.']]);
      } else if (kind === 1) {
        const k = r.pick([1.25, 1.6, 2, 0.8, 0.5]);
        const r1c = k === 1.6 ? r.pick([5, 10, 15]) : k === 1.25 ? r.pick([4, 8, 12, 16, 20]) : k === 0.8 ? r.pick([5, 10, 15, 20, 25]) : k === 2 ? r.pick([4, 6, 8, 10, 12, 15]) : r.pick([4, 8, 10, 12, 16, 20]);
        const R1 = r1c, R2 = M.round(r1c * k, 6);
        const pp = R2 - R1, rel = (pp / R1) * 100;
        const askPP = r.chance(0.5);
        const what = r.pick([['The unemployment rate', 'rate'], ['The interest rate on a savings account', 'rate'], ['The share of students taking part in a survey', 'share']]);
        const verb = pp > 0 ? 'rose' : 'fell';
        const base = what[0] + ' ' + verb + ' from ' + R1 + '% to ' + R2 + '%. ';
        stem = askPP ? base + r.pick(['By how many percentage points did it ' + (pp > 0 ? 'rise' : 'fall') + '?', 'What is the change, in percentage points?'])
          : base + r.pick(['By what percentage did the ' + what[1] + ' ' + (pp > 0 ? 'increase' : 'decrease') + ' relative to its initial value?', 'What is the relative change of the ' + what[1] + ', as a percentage of its initial value?']);
        params = { kind, R1, R2, askPP };
        if (askPP) {
          show = (v) => fmt.num(v, 2) + ' pp'; ans = pp;
          list = [{ v: rel, tag: 'pcc_unit' }, { v: ((R2 - R1) / R2) * 100, tag: 'pcc_base' }, { v: (R2 / R1) * 100, tag: 'pcc_ratio' }, { v: -pp, tag: 'pcc_sign' }];
        } else {
          show = spct; ans = rel;
          list = [{ v: pp, tag: 'pcc_unit' }, { v: ((R2 - R1) / R2) * 100, tag: 'pcc_base' }, { v: (R2 / R1) * 100, tag: 'pcc_ratio' }, { v: -rel, tag: 'pcc_sign' }];
        }
        hint = T('Percentage points compare two percentages by subtraction; a percentage change compares them by division.', 'Процентные пункты — это разность двух процентов; процентное изменение — это их отношение.');
        sol = sl(askPP ? R2 + '% − ' + R1 + '% = ' + fmt.num(pp, 2) + ' percentage points.' : '(' + R2 + ' − ' + R1 + ') ÷ ' + R1 + ' = ' + spct(rel) + '.', askPP ? R2 + '% − ' + R1 + '% = ' + fmt.num(pp, 2) + ' процентного пункта.' : '(' + R2 + ' − ' + R1 + ') ÷ ' + R1 + ' = ' + spct(rel) + '.',
          askPP ? [['Both numbers are already percentages: ' + R2 + ' − ' + R1 + ' = ' + fmt.num(pp, 2) + '.', 'Оба числа уже проценты: ' + R2 + ' − ' + R1 + ' = ' + fmt.num(pp, 2) + '.'], ['The difference of two percentages is measured in percentage points (pp).', 'Разность двух процентов измеряется в процентных пунктах (п.п.).']]
            : [['Change in points: ' + R2 + ' − ' + R1 + ' = ' + fmt.num(pp, 2) + '.', 'Изменение в пунктах: ' + R2 + ' − ' + R1 + ' = ' + fmt.num(pp, 2) + '.'], ['Relative to the initial rate ' + R1 + ': ' + fmt.num(pp, 2) + ' ÷ ' + R1 + ' = ' + fmt.num(pp / R1, 4) + '.', 'Относительно начального значения ' + R1 + ': ' + fmt.num(pp, 2) + ' ÷ ' + R1 + ' = ' + fmt.num(pp / R1, 4) + '.'], ['Answer: ' + spct(rel) + '.', 'Ответ: ' + spct(rel) + '.']],
          [['A move from ' + R1 + '% to ' + R2 + '% is ' + fmt.num(pp, 2) + ' percentage points but ' + spct(rel) + ' in relative terms: the two statements are both correct and mean different things.', 'Переход с ' + R1 + '% на ' + R2 + '% — это ' + fmt.num(pp, 2) + ' п.п., но ' + spct(rel) + ' в относительном выражении: оба утверждения верны, но говорят о разном.'], ['Always check whether the question asks for "points" or for a "percentage" before computing.', 'Всегда проверяйте, спрашивают «пункты» или «проценты».']]);
      } else if (kind === 2) {
        const up = r.chance(0.5);
        const p = up ? r.pick([25, 60, 100, 150, 300, 400]) : r.pick([20, 60, 75, 80, 37.5]);
        const names = r.pick([['Anna', 'Marco'], ['Lucia', 'Paolo'], ['The red car', 'the blue car'], ['Company A', 'company B']]);
        const x = up ? (p / (100 + p)) * 100 : (p / (100 - p)) * 100;
        const wrong = up ? (p < 100 ? (p / (100 - p)) * 100 : NaN) : (p / (100 + p)) * 100;
        const quantity = r.pick(['salary', 'height of building', 'annual revenue']);
        stem = up ? r.pick([names[0] + '\'s ' + quantity + ' is ' + p + '% higher than ' + names[1].toLowerCase().replace(/^the /, '') + '\'s. By what percentage is ' + names[1].toLowerCase() + '\'s lower than ' + names[0] + '\'s?', 'A is ' + p + '% greater than B. B is smaller than A by:'])
          : r.pick([names[0] + '\'s ' + quantity + ' is ' + fmt.num(p, 1) + '% lower than ' + names[1].toLowerCase() + '\'s. By what percentage is ' + names[1].toLowerCase() + '\'s higher than ' + names[0] + '\'s?', 'A is smaller than B by ' + fmt.num(p, 1) + '%. B is greater than A by:']);
        ans = x; show = upct; params = { kind, up, p };
        list = [{ v: p, tag: 'pcc_same' }, { v: wrong, tag: 'pcc_inv' }, { v: up ? 100 - x : 100 + x, tag: 'pcc_ratio' }, { v: up ? 100 + p : 100 - p, tag: 'pcc_ratio2' }];
        hint = T('Fix the base: "p% more than B" means A = B × (1 + p/100). Then compare B with A, using A as the base.', 'Зафиксируйте базу: «на p% больше B» значит A = B × (1 + p/100). Затем сравните B с A, база теперь A.');
        const bigS = up ? 'A' : 'B', smallS = up ? 'B' : 'A';
        sol = sl('Take B = 100: A = ' + fmt.num(up ? 100 + p : 100 - p, 2) + '. The gap ' + p + ' is ' + upct(x) + ' of ' + (up ? 'A' : 'A') + '.', 'Возьмём B = 100: A = ' + fmt.num(up ? 100 + p : 100 - p, 2) + '. Разрыв ' + p + ' составляет ' + upct(x) + ' от ' + 'A.',
          [['Let the reference quantity be 100.', 'Пусть величина-ориентир равна 100.'], ['The other quantity is ' + fmt.num(up ? 100 + p : 100 - p, 2) + ', so the gap is ' + fmt.num(p, 2) + '.', 'Вторая величина равна ' + fmt.num(up ? 100 + p : 100 - p, 2) + ', значит разрыв ' + fmt.num(p, 2) + '.'], ['The new base is ' + (up ? fmt.num(100 + p, 2) : fmt.num(100 - p, 2)) + ': ' + fmt.num(p, 2) + ' ÷ ' + (up ? fmt.num(100 + p, 2) : fmt.num(100 - p, 2)) + ' = ' + upct(x) + '.', 'Новая база ' + (up ? fmt.num(100 + p, 2) : fmt.num(100 - p, 2)) + ': ' + fmt.num(p, 2) + ' ÷ ' + (up ? fmt.num(100 + p, 2) : fmt.num(100 - p, 2)) + ' = ' + upct(x) + '.']],
          [['The same absolute gap is a different percentage when the base changes: "A is p% more than B" and "B is p% less than A" are NOT equivalent statements.', 'Один и тот же разрыв — разные проценты при разной базе: «A на p% больше B» и «B на p% меньше A» — НЕ равнозначные утверждения.'], ['Reverse check: ' + fmt.num(up ? 100 + p : 100 - p, 2) + ' × (1 ' + (up ? '−' : '+') + ' ' + fmt.num(x / 100, 4) + ') = 100.', 'Обратная проверка: ' + fmt.num(up ? 100 + p : 100 - p, 2) + ' × (1 ' + (up ? '−' : '+') + ' ' + fmt.num(x / 100, 4) + ') = 100.']]);
        void bigS; void smallS;
      } else {
        const whole = r.pick([40, 50, 80, 120, 150, 200, 250, 400, 500]);
        const pct = r.pick([5, 10, 12.5, 15, 20, 25, 30, 35, 40, 60, 75]);
        const part = (whole * pct) / 100;
        if (!M.isInt(part)) throw new Error('retry');
        stem = r.pick(['In a survey of ' + whole + ' people, ' + part + ' prefer tea. What percentage prefer tea?', 'A school has ' + whole + ' students and ' + part + ' of them are in the choir. What percentage of the students are in the choir?', 'Out of ' + whole + ' components tested, ' + part + ' were defective. The defect rate is:']);
        ans = pct; show = upct; params = { kind, whole, part };
        list = [{ v: (whole / part) * 100, tag: 'pcc_whole' }, { v: 100 - pct, tag: 'pcc_compl' }, { v: part, tag: 'pcc_abs' }, { v: (part / (whole - part)) * 100, tag: 'pcc_rest' }];
        hint = T('Percentage = part ÷ whole × 100%.', 'Процент = часть ÷ целое × 100%.');
        sol = sl(part + ' ÷ ' + whole + ' × 100% = ' + upct(pct) + '.', part + ' ÷ ' + whole + ' × 100% = ' + upct(pct) + '.',
          [['Part = ' + part + ', whole = ' + whole + '.', 'Часть = ' + part + ', целое = ' + whole + '.'], ['Fraction: ' + part + '/' + whole + ' = ' + fmt.num(part / whole, 4) + '.', 'Доля: ' + part + '/' + whole + ' = ' + fmt.num(part / whole, 4) + '.'], ['Multiply by 100: ' + upct(pct) + '.', 'Умножаем на 100: ' + upct(pct) + '.']],
          [['The whole is always the group that the question refers to ("of the ' + whole + '"), never the remaining part.', 'Целое — всегда та группа, о которой спрашивают («из ' + whole + '»), а не оставшаяся часть.'], ['Estimate first: ' + part + ' is about ' + (part / whole < 0.5 ? 'less' : 'more') + ' than half of ' + whole + ', so the answer must be ' + (part / whole < 0.5 ? 'below' : 'above') + ' 50%.', 'Сначала оцените: ' + part + ' ' + (part / whole < 0.5 ? 'меньше' : 'больше') + ' половины от ' + whole + ', значит ответ ' + (part / whole < 0.5 ? 'меньше' : 'больше') + ' 50%.']]);
      }
      return { params, stem: T(stem), choices: mkNum(r, ans, list, show, step), hint, sol };
    },
    check: wrapCheck((p) => {
      if (p.kind === 0) {
        const { A, B } = p;
        const ch = (B / A - 1) * 100;
        return { answer: ch, mistakes: { pcc_base: ((B - A) / B) * 100, pcc_abs: B - A, pcc_ratio: (B / A) * 100, pcc_sign: -ch } };
      }
      if (p.kind === 1) {
        const { R1, R2, askPP } = p;
        const pp = R2 - R1, rel = (R2 / R1 - 1) * 100;
        if (askPP) return { answer: pp, mistakes: { pcc_unit: rel, pcc_base: ((R2 - R1) / R2) * 100, pcc_ratio: (R2 / R1) * 100, pcc_sign: -pp } };
        return { answer: rel, mistakes: { pcc_unit: pp, pcc_base: ((R2 - R1) / R2) * 100, pcc_ratio: (R2 / R1) * 100, pcc_sign: -rel } };
      }
      if (p.kind === 2) {
        const { up, p: q } = p;
        // B = 100, A = B(1 + q/100) (up) or A = B(1 - q/100) (down); find the requested percentage by comparing quantities
        const B = 100, A = up ? B * (1 + q / 100) : B * (1 - q / 100);
        const ans = up ? ((A - B) / A) * 100 : ((B - A) / A) * 100;
        return { answer: ans, mistakes: { pcc_same: q, pcc_inv: up ? (q < 100 ? (q / (100 - q)) * 100 : NaN) : (q / (100 + q)) * 100, pcc_ratio: (B / A) * 100, pcc_ratio2: (A / B) * 100 } };
      }
      const { whole, part } = p;
      return { answer: (part / whole) * 100, mistakes: { pcc_whole: (whole / part) * 100, pcc_compl: 100 - (part / whole) * 100, pcc_abs: part, pcc_rest: (part / (whole - part)) * 100 } };
    }),
  });

  // ---------- Ratios: sharing a quantity ----------
  BP.mistake('rs_unit', 'gave the value of ONE part of the ratio instead of the requested share', 'дали стоимость ОДНОЙ части вместо нужной доли');
  BP.mistake('rs_equal', 'split the quantity equally, ignoring the ratio', 'разделили поровну, проигнорировав отношение');
  BP.mistake('rs_other', 'gave the share of a different person', 'дали долю другого участника');
  BP.mistake('rs_vs_rest', 'compared the share with the sum of the OTHER parts instead of with the whole', 'сравнивали долю с суммой ОСТАЛЬНЫХ частей вместо целого');
  BP.mistake('rs_x_as_part', 'treated the given amount as one part of the ratio', 'приняли заданную сумму за одну часть отношения');
  BP.mistake('rs_mult_own', 'multiplied the given amount by its own ratio number', 'умножили заданную сумму на её число в отношении');
  BP.mistake('rs_D_as_unit', 'treated the difference as the value of one part', 'приняли разность за стоимость одной части');
  BP.mistake('rs_total', 'gave the sum of both numbers instead of the requested one', 'дали сумму обоих чисел вместо нужного');
  BP.mistake('rs_pct_over_a', 'divided one part by the other part instead of by the whole', 'поделили одну часть на другую вместо целого');
  BP.mistake('rs_pct_other', 'gave the percentage of the other group', 'дали процент другой группы');
  BP.mistake('rs_pct_unit', 'gave the percentage represented by one part (100 ÷ number of parts)', 'дали процент, который составляет одна часть (100 ÷ число частей)');
  BP.mistake('rs_digit_pct', 'read the ratio number as a percentage', 'прочитали число из отношения как процент');
  BP.mistake('rs_third', 'gave the share of yet another person', 'дали долю ещё одного участника');
  BP.mistake('rs_digit', 'used the ratio number itself as the amount', 'взяли само число из отношения как сумму');
  BP.mistake('rs_whole', 'gave the whole amount instead of the share', 'дали всю сумму вместо доли');
  BP.mistake('rs_rest', 'gave the combined amount of all the others', 'дали суммарную долю всех остальных');
  BP.mistake('rs_add_parts', 'added the number of parts to the given amount', 'прибавили число частей к заданной сумме');
  BP.mistake('rs_D_given', 'repeated the difference given in the question', 'повторили разность из условия');
  BP.mistake('rs_diff_as_sum', 'treated the difference as the sum of the two numbers', 'приняли разность за сумму двух чисел');
  BP.mistake('rs_pct_diff', 'compared the difference of the two groups with the whole', 'сравнили разность двух групп с целым');
  BP.mistake('rs_sum_pct', 'gave the total number of parts as a percentage', 'дали общее число частей как процент');
  BP.mistake('rs_smaller', 'gave the smaller number instead of the larger one (or vice versa)', 'дали меньшее число вместо большего (или наоборот)');

  const NAMES3 = [['Anna', 'Luca', 'Marta'], ['Paolo', 'Giulia', 'Sara'], ['Elena', 'Marco', 'Chiara'], ['Davide', 'Irene', 'Matteo']];
  BP.register({
    id: 'num.ratio_share',
    topic: 'numbers',
    type: T('Ratios: sharing, parts and totals', 'Отношения: деление на части, части и целое'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? [0, 3] : diff === 2 ? [0, 1, 2, 3] : [1, 2, 2, 1, 0]);
      let params, stem, ans, list, show, hint, sol, step;
      if (kind === 0 || kind === 1) {
        const n = diff === 1 ? 2 : r.pick([2, 3, 3]);
        let parts;
        for (let k = 0; k < 50; k++) { parts = Array.from({ length: n }, () => r.int(1, 7)); if (new Set(parts).size === n && Math.min(...parts) >= (kind === 1 ? 2 : 1)) break; }
        if (new Set(parts).size !== n) throw new Error('retry');
        const sum = parts.reduce((a, b) => a + b, 0);
        const unit = r.pick([5, 10, 12, 15, 20, 25, 30, 40, 50]);
        const T_ = sum * unit;
        const nm = r.pick(NAMES3).slice(0, n);
        const okI = parts.map((x, k) => k).filter((k) => parts[k] >= 2);
        if (!okI.length) throw new Error('retry');
        const i = r.pick(okI);
        const ratioTxt = parts.join(':');
        const what = [r.pick(['prize money', 'profit', 'inheritance', 'bonus pool'])];
        if (kind === 0) {
          const j = (i + 1) % n;
          stem = r.pick([nm.join(', ').replace(/, ([^,]*)$/, ' and $1') + ' share the ' + what[0] + ' of €' + fmt.int(T_) + ' in the ratio ' + ratioTxt + ' (in the order given). How much does ' + nm[i] + ' receive?',
            'The ' + what[0] + ' of €' + fmt.int(T_) + ' is divided among ' + nm.join(', ').replace(/, ([^,]*)$/, ' and $1') + ' in the ratio ' + ratioTxt + '. ' + nm[i] + '\'s share is:']);
          ans = unit * parts[i]; show = eurS; params = { kind, parts, unit, i };
          list = [{ v: unit, tag: 'rs_unit' }, { v: T_ / n, tag: 'rs_equal' }, { v: unit * parts[j], tag: 'rs_other' }, { v: (T_ * parts[i]) / (sum - parts[i]), tag: 'rs_vs_rest' }, { v: T_ - unit * parts[i], tag: 'rs_rest' }, { v: unit * parts[(i + 2) % n], tag: 'rs_third' }, { v: parts[i], tag: 'rs_digit' }, { v: T_, tag: 'rs_whole' }];
          step = unit;
          hint = T('The ratio ' + ratioTxt + ' means the total is cut into ' + sum + ' equal parts.', 'Отношение ' + ratioTxt + ' означает, что целое делится на ' + sum + ' равных частей.');
          sol = sl('One part = ' + fmt.int(T_) + ' ÷ ' + sum + ' = ' + fmt.int(unit) + '; ' + nm[i] + ' has ' + parts[i] + ' parts = ' + eurS(ans) + '.', 'Одна часть = ' + fmt.int(T_) + ' ÷ ' + sum + ' = ' + fmt.int(unit) + '; у ' + nm[i] + ' ' + parts[i] + ' частей = ' + eurS(ans) + '.',
            [['Total number of parts: ' + parts.join(' + ') + ' = ' + sum + '.', 'Всего частей: ' + parts.join(' + ') + ' = ' + sum + '.'], ['Value of one part: ' + fmt.int(T_) + ' ÷ ' + sum + ' = ' + fmt.int(unit) + '.', 'Стоимость одной части: ' + fmt.int(T_) + ' ÷ ' + sum + ' = ' + fmt.int(unit) + '.'], [nm[i] + ' receives ' + parts[i] + ' × ' + fmt.int(unit) + ' = ' + eurS(ans) + '.', nm[i] + ' получает ' + parts[i] + ' × ' + fmt.int(unit) + ' = ' + eurS(ans) + '.']],
            [['In a ratio problem always add the parts first: the whole corresponds to the SUM of the ratio numbers, not to any single one of them.', 'В задачах на отношения сначала складывайте части: целое соответствует СУММЕ чисел отношения, а не одному из них.'], ['Check: the shares ' + parts.map((x) => fmt.int(x * unit)).join(' + ') + ' add up to ' + fmt.int(T_) + '.', 'Проверка: доли ' + parts.map((x) => fmt.int(x * unit)).join(' + ') + ' в сумме дают ' + fmt.int(T_) + '.']]);
        } else {
          const X = unit * parts[i];
          const names = nm.join(', ').replace(/, ([^,]*)$/, ' and $1');
          stem = r.pick([names + ' share the ' + what[0] + ' in the ratio ' + ratioTxt + '. ' + nm[i] + ' receives €' + fmt.int(X) + '. What was the total amount shared?', 'The ' + what[0] + ' is split among ' + names + ' in the ratio ' + ratioTxt + '. If ' + nm[i] + '\'s share is €' + fmt.int(X) + ', the whole ' + what[0] + ' is:']);
          ans = T_; show = (v) => eurS(v); params = { kind, parts, unit, i };
          list = [{ v: X * sum, tag: 'rs_x_as_part' }, { v: X * n, tag: 'rs_equal' }, { v: (X * sum) / (sum - parts[i]), tag: 'rs_vs_rest' }, { v: X * parts[i], tag: 'rs_mult_own' }, { v: X + sum, tag: 'rs_add_parts' }];
          step = unit;
          hint = T('First find the value of one part from the share you know.', 'Сначала найдите стоимость одной части по известной доле.');
          sol = sl('One part = ' + fmt.int(X) + ' ÷ ' + parts[i] + ' = ' + fmt.int(unit) + '; total = ' + sum + ' × ' + fmt.int(unit) + ' = ' + eurS(T_) + '.', 'Одна часть = ' + fmt.int(X) + ' ÷ ' + parts[i] + ' = ' + fmt.int(unit) + '; всего = ' + sum + ' × ' + fmt.int(unit) + ' = ' + eurS(T_) + '.',
            [[nm[i] + ' has ' + parts[i] + ' parts worth ' + eurS(X) + '.', 'У ' + nm[i] + ' ' + parts[i] + ' частей стоимостью ' + eurS(X) + '.'], ['One part: ' + fmt.int(X) + ' ÷ ' + parts[i] + ' = ' + fmt.int(unit) + '.', 'Одна часть: ' + fmt.int(X) + ' ÷ ' + parts[i] + ' = ' + fmt.int(unit) + '.'], ['All ' + sum + ' parts: ' + sum + ' × ' + fmt.int(unit) + ' = ' + eurS(T_) + '.', 'Все ' + sum + ' частей: ' + sum + ' × ' + fmt.int(unit) + ' = ' + eurS(T_) + '.']],
            [['A known share corresponds to its own number of parts, not to one part. Divide by that number first, then multiply by the total number of parts.', 'Известная доля соответствует своему числу частей, а не одной части. Сначала разделите на это число, потом умножьте на общее число частей.'], ['Check: ' + eurS(T_) + ' × ' + parts[i] + '/' + sum + ' = ' + eurS(X) + '.', 'Проверка: ' + eurS(T_) + ' × ' + parts[i] + '/' + sum + ' = ' + eurS(X) + '.']]);
        }
      } else if (kind === 2) {
        let a, b;
        for (let k = 0; k < 50; k++) { a = r.int(1, 8); b = r.int(a + 1, 9); if (M.gcd(a, b) === 1) break; }
        const unit = r.pick([3, 4, 5, 6, 7, 8, 9, 10, 12]);
        const D = unit * (b - a);
        const larger = r.chance(0.6);
        const what = r.pick([['boys', 'girls'], ['red marbles', 'blue marbles'], ['cats', 'dogs']]);
        stem = r.pick(['The numbers of ' + what[0] + ' and ' + what[1] + ' in a shelter are in the ratio ' + a + ':' + b + ', and there are ' + D + ' more ' + what[1] + ' than ' + what[0] + '. How many ' + (larger ? what[1] : what[0]) + ' are there?',
          'Two positive numbers are in the ratio ' + a + ':' + b + ' and their difference is ' + D + '. The ' + (larger ? 'larger' : 'smaller') + ' number is:']);
        ans = larger ? unit * b : unit * a; show = (v) => fmt.num(v, 2); params = { kind, a, b, D, larger };
        list = [{ v: unit, tag: 'rs_unit' }, { v: larger ? D * b : D * a, tag: 'rs_D_as_unit' }, { v: larger ? unit * a : unit * b, tag: 'rs_smaller' }, { v: unit * (a + b), tag: 'rs_total' }, { v: D, tag: 'rs_D_given' }, { v: (D * (larger ? b : a)) / (a + b), tag: 'rs_diff_as_sum' }];
        step = unit;
        hint = T('The difference ' + D + ' corresponds to ' + (b - a) + ' parts (' + b + ' − ' + a + ').', 'Разность ' + D + ' соответствует ' + (b - a) + ' частям (' + b + ' − ' + a + ').');
        sol = sl('One part = ' + D + ' ÷ ' + (b - a) + ' = ' + unit + '; ' + (larger ? 'larger' : 'smaller') + ' = ' + (larger ? b : a) + ' × ' + unit + ' = ' + ans + '.', 'Одна часть = ' + D + ' ÷ ' + (b - a) + ' = ' + unit + '; ' + (larger ? 'большее' : 'меньшее') + ' = ' + (larger ? b : a) + ' × ' + unit + ' = ' + ans + '.',
          [['The numbers are ' + a + ' and ' + b + ' parts, so the difference is ' + b + ' − ' + a + ' = ' + (b - a) + ' parts.', 'Числа составляют ' + a + ' и ' + b + ' частей, разность — ' + b + ' − ' + a + ' = ' + (b - a) + ' части.'], ['These ' + (b - a) + ' parts equal ' + D + ', so one part is ' + D + ' ÷ ' + (b - a) + ' = ' + unit + '.', 'Эти ' + (b - a) + ' части равны ' + D + ', значит одна часть — ' + D + ' ÷ ' + (b - a) + ' = ' + unit + '.'], ['Larger = ' + b + ' × ' + unit + ' = ' + unit * b + ', smaller = ' + a + ' × ' + unit + ' = ' + unit * a + '.', 'Большее = ' + b + ' × ' + unit + ' = ' + unit * b + ', меньшее = ' + a + ' × ' + unit + ' = ' + unit * a + '.']],
          [['When the DIFFERENCE is given, it equals (b − a) parts; when the SUM is given, it equals (a + b) parts. Do not mix the two.', 'Когда дана РАЗНОСТЬ, она равна (b − a) частям; когда дана СУММА — (a + b) частям. Не путайте.'], ['Check: ' + unit * b + ' − ' + unit * a + ' = ' + D + ' and ' + unit * a + ':' + unit * b + ' = ' + a + ':' + b + '.', 'Проверка: ' + unit * b + ' − ' + unit * a + ' = ' + D + ' и ' + unit * a + ':' + unit * b + ' = ' + a + ':' + b + '.']]);
      } else {
        let a, b;
        for (let k = 0; k < 80; k++) { a = r.int(1, 9); b = r.int(1, 9); if (a !== b && M.gcd(a, b) === 1 && M.isInt(10000 / (a + b))) break; }
        if (!M.isInt(10000 / (a + b))) throw new Error('retry');
        const ctx2 = r.pick([['boys', 'girls', 'students in a class'], ['men', 'women', 'participants in a conference'], ['cars', 'motorbikes', 'vehicles in a car park']]);
        const askB = r.chance(0.5);
        const pct = ((askB ? b : a) / (a + b)) * 100;
        stem = 'The ratio of ' + ctx2[0] + ' to ' + ctx2[1] + ' among the ' + ctx2[2] + ' is ' + a + ':' + b + '. What percentage of them are ' + (askB ? ctx2[1] : ctx2[0]) + '?';
        ans = pct; show = upct; params = { kind, a, b, askB };
        const x = askB ? b : a, y = askB ? a : b;
        list = [{ v: (x / y) * 100, tag: 'rs_pct_over_a' }, { v: (y / (a + b)) * 100, tag: 'rs_pct_other' }, { v: 100 / (a + b), tag: 'rs_pct_unit' }, { v: x, tag: 'rs_digit_pct' }, { v: (Math.abs(a - b) / (a + b)) * 100, tag: 'rs_pct_diff' }, { v: a + b, tag: 'rs_sum_pct' }];
        step = 5;
        hint = T('The whole is ' + (a + b) + ' parts, not ' + y + ' or ' + x + '.', 'Целое — это ' + (a + b) + ' частей, а не ' + y + ' или ' + x + '.');
        sol = sl(x + ' ÷ (' + a + ' + ' + b + ') × 100% = ' + x + '/' + (a + b) + ' × 100% = ' + upct(pct) + '.', x + ' ÷ (' + a + ' + ' + b + ') × 100% = ' + x + '/' + (a + b) + ' × 100% = ' + upct(pct) + '.',
          [['Total parts: ' + a + ' + ' + b + ' = ' + (a + b) + '.', 'Всего частей: ' + a + ' + ' + b + ' = ' + (a + b) + '.'], ['The group asked about has ' + x + ' parts.', 'В искомой группе ' + x + ' частей.'], ['Percentage = ' + x + '/' + (a + b) + ' × 100% = ' + upct(pct) + '.', 'Процент = ' + x + '/' + (a + b) + ' × 100% = ' + upct(pct) + '.']],
          [['A ratio a:b compares the two parts with each other; to get a percentage of the whole you must divide by the SUM a + b.', 'Отношение a:b сравнивает части между собой; чтобы получить процент от целого, делите на СУММУ a + b.'], ['The two percentages must add up to 100%: ' + upct(pct) + ' + ' + upct(100 - pct) + '.', 'Два процента должны давать в сумме 100%: ' + upct(pct) + ' + ' + upct(100 - pct) + '.']]);
      }
      return { params, stem: T(stem), choices: mkNum(r, ans, list, show, step), hint, sol };
    },
    check: wrapCheck((p) => {
      if (p.kind === 0) {
        const { parts, unit, i } = p; const n = parts.length, sum = parts.reduce((a, b) => a + b, 0), T_ = sum * unit;
        return { answer: (T_ * parts[i]) / sum, mistakes: { rs_unit: T_ / sum, rs_equal: T_ / n, rs_other: (T_ * parts[(i + 1) % n]) / sum, rs_vs_rest: (T_ * parts[i]) / (sum - parts[i]), rs_rest: T_ - (T_ * parts[i]) / sum, rs_third: (T_ * parts[(i + 2) % n]) / sum, rs_digit: parts[i], rs_whole: T_ } };
      }
      if (p.kind === 1) {
        const { parts, unit, i } = p; const n = parts.length, sum = parts.reduce((a, b) => a + b, 0), X = parts[i] * unit;
        return { answer: (X / parts[i]) * sum, mistakes: { rs_x_as_part: X * sum, rs_equal: X * n, rs_vs_rest: (X * sum) / (sum - parts[i]), rs_mult_own: X * parts[i], rs_add_parts: X + sum } };
      }
      if (p.a !== undefined && p.D !== undefined) {
        const { a, b, D, larger } = p;
        // brute force: find k with k*(b-a) = D
        let k = 0; for (let t = 1; t <= 1000; t++) if (t * (b - a) === D) k = t;
        return { answer: larger ? k * b : k * a, mistakes: { rs_unit: k, rs_D_as_unit: larger ? D * b : D * a, rs_smaller: larger ? k * a : k * b, rs_total: k * (a + b), rs_D_given: D, rs_diff_as_sum: (D * (larger ? b : a)) / (a + b) } };
      }
      const { a, b, askB } = p;
      const x = askB ? b : a, y = askB ? a : b;
      let pct = 0; for (let t = 0; t <= 10000; t++) if (Math.abs((t / 100) * (a + b) - 100 * x) < 1e-6) pct = t / 100;
      return { answer: pct, mistakes: { rs_pct_over_a: (x / y) * 100, rs_pct_other: (y / (a + b)) * 100, rs_pct_unit: 100 / (a + b), rs_digit_pct: x, rs_pct_diff: (Math.abs(a - b) / (a + b)) * 100, rs_sum_pct: a + b } };
    }),
  });

  // ---------- Combining ratios; proportion ----------
  BP.mistake('rc_no_scale', 'did not rescale the common term, so the two ratios were chained as they are', 'не уравняли общий член, а просто соединили два отношения как есть');
  BP.mistake('rc_cross', 'multiplied the terms crosswise', 'перемножили члены отношений крест-накрест');
  BP.mistake('rc_inv', 'inverted the ratio (wrote it as C:A)', 'перевернули отношение (записали как C:A)');
  BP.mistake('rc_add', 'added the corresponding terms of the two ratios', 'сложили соответствующие члены двух отношений');
  BP.mistake('rc_B_as_C', 'used the value of the middle quantity B instead of C', 'взяли значение средней величины B вместо C');

  BP.register({
    id: 'num.ratio_chain',
    topic: 'numbers',
    type: T('Combining ratios (A:B and B:C)', 'Объединение отношений (A:B и B:C)'),
    make(r, diff) {
      const asValue = diff >= 2 && r.chance(0.5);
      let a, b, p, q;
      for (let k = 0; k < 200; k++) {
        a = r.int(1, 7); b = r.int(2, 9); p = r.int(2, 9); q = r.int(1, 9);
        if (b === p || M.gcd(a, b) !== 1 || M.gcd(p, q) !== 1) continue;
        const g = M.gcd(a * p, b * q);
        if (g > 1 || a * p <= 1) continue;
        if (a * p === b * q) continue;
        if (a * q === b * p) continue;
        break;
      }
      const [n1, n2, n3] = r.pick([['A', 'B', 'C'], ['X', 'Y', 'Z']]);
      const nameSet = r.pick([['Anna', 'Bruno', 'Carlo'], ['the first tank', 'the second tank', 'the third tank'], ['red paint', 'blue paint', 'white paint']]);
      let params, stem, ans, choices, hint, sol;
      const ac = [a * p, b * q];
      if (!asValue) {
        stem = r.pick(['In a company, ' + n1 + ':' + n2 + ' = ' + a + ':' + b + ' and ' + n2 + ':' + n3 + ' = ' + p + ':' + q + '. What is ' + n1 + ':' + n3 + '?', 'Three quantities satisfy ' + n1 + ' : ' + n2 + ' = ' + a + ' : ' + b + ' and ' + n2 + ' : ' + n3 + ' = ' + p + ' : ' + q + '. Then ' + n1 + ' : ' + n3 + ' equals:']);
        const cor = ratioStr(ac[0], ac[1]);
        const cands = [{ v: ratioStr(a, q), tag: 'rc_no_scale' }, { v: ratioStr(a * q, b * p), tag: 'rc_cross' }, { v: ratioStr(ac[1], ac[0]), tag: 'rc_inv' }, { v: ratioStr(a + p, b + q), tag: 'rc_add' }].map((x) => Object.assign(x, { text: x.v }));
        const c = { v: cor, text: cor };
        choices = [c, ...BP.pickDistractors(r, c, cands, 4, (rr) => { const t = rr.int(1, 12), u = rr.int(1, 12); return { v: ratioStr(t, u), text: ratioStr(t, u) }; })];
        params = { a, b, p, q, asValue };
        hint = T('Make the middle term equal in both ratios (use ' + b + ' × ' + p + ').', 'Сделайте средний член одинаковым в обоих отношениях (используйте ' + b + ' × ' + p + ').');
        sol = sl(n1 + ':' + n2 + ':' + n3 + ' = ' + a * p + ':' + b * p + ':' + b * q + ', so ' + n1 + ':' + n3 + ' = ' + cor + '.', n1 + ':' + n2 + ':' + n3 + ' = ' + a * p + ':' + b * p + ':' + b * q + ', значит ' + n1 + ':' + n3 + ' = ' + cor + '.',
          [['Scale ' + n1 + ':' + n2 + ' = ' + a + ':' + b + ' by ' + p + ': ' + a * p + ':' + b * p + '.', 'Умножим ' + n1 + ':' + n2 + ' = ' + a + ':' + b + ' на ' + p + ': ' + a * p + ':' + b * p + '.'], ['Scale ' + n2 + ':' + n3 + ' = ' + p + ':' + q + ' by ' + b + ': ' + b * p + ':' + b * q + '.', 'Умножим ' + n2 + ':' + n3 + ' = ' + p + ':' + q + ' на ' + b + ': ' + b * p + ':' + b * q + '.'], ['Now ' + n2 + ' = ' + b * p + ' in both, so ' + n1 + ':' + n2 + ':' + n3 + ' = ' + a * p + ':' + b * p + ':' + b * q + ' and ' + n1 + ':' + n3 + ' = ' + cor + '.', 'Теперь ' + n2 + ' = ' + b * p + ' в обоих, значит ' + n1 + ':' + n2 + ':' + n3 + ' = ' + a * p + ':' + b * p + ':' + b * q + ' и ' + n1 + ':' + n3 + ' = ' + cor + '.']],
          [['Two ratios sharing a middle quantity can be chained only after the middle terms are made equal (least common multiple of ' + b + ' and ' + p + ').', 'Два отношения с общей средней величиной можно соединить только после уравнивания средних членов (НОК чисел ' + b + ' и ' + p + ').'], ['Simply dropping the middle term gives ' + ratioStr(a, q) + ', which is a classic trap.', 'Просто отбросить средний член — получится ' + ratioStr(a, q) + ', классическая ловушка.']]);
      } else {
        const g0 = ac[0] / M.gcd(ac[0], ac[1]);
        const X = g0 * r.int(1, 5) * (diff === 3 ? 1 : 1);
        const k = X / ac[0];
        const C = k * ac[1];
        stem = r.pick([nameSet[0] + ' to ' + nameSet[1] + ' is ' + a + ':' + b + ' and ' + nameSet[1] + ' to ' + nameSet[2] + ' is ' + p + ':' + q + '. If there are ' + X + ' units of ' + nameSet[0] + ', how many units of ' + nameSet[2] + ' are there?',
          'The ratio ' + n1 + ':' + n2 + ' is ' + a + ':' + b + ' and the ratio ' + n2 + ':' + n3 + ' is ' + p + ':' + q + '. If ' + n1 + ' = ' + X + ', then ' + n3 + ' =']);
        ans = C;
        const cands = [{ v: (X * q) / a, tag: 'rc_no_scale' }, { v: (X * b * p) / (a * q), tag: 'rc_cross' }, { v: (X * ac[0]) / ac[1], tag: 'rc_inv' }, { v: (X * b) / a, tag: 'rc_B_as_C' }];
        choices = mkNum(r, ans, cands, (v) => fmt.num(v, 2), Math.max(1, Math.round(C * 0.1)), 1);
        params = { a, b, p, q, X, asValue };
        hint = T('First combine the ratios into A:B:C, then scale to the known value.', 'Сначала объедините отношения в A:B:C, затем масштабируйте по известному значению.');
        sol = sl('A:B:C = ' + a * p + ':' + b * p + ':' + b * q + '; ' + X + ' ↔ ' + a * p + ' gives C = ' + X + ' × ' + b * q + '/' + a * p + ' = ' + C + '.', 'A:B:C = ' + a * p + ':' + b * p + ':' + b * q + '; ' + X + ' ↔ ' + a * p + ' даёт C = ' + X + ' × ' + b * q + '/' + a * p + ' = ' + C + '.',
          [['Scale to a common middle term: A:B:C = ' + a * p + ':' + b * p + ':' + b * q + '.', 'Приведём к общему среднему члену: A:B:C = ' + a * p + ':' + b * p + ':' + b * q + '.'], ['One part of A corresponds to ' + X + ' ÷ ' + a * p + ' = ' + fmt.num(X / (a * p), 4) + ' units.', 'Одна часть A соответствует ' + X + ' ÷ ' + a * p + ' = ' + fmt.num(X / (a * p), 4) + ' ед.'], ['C has ' + b * q + ' parts: ' + b * q + ' × ' + fmt.num(X / (a * p), 4) + ' = ' + C + '.', 'У C ' + b * q + ' частей: ' + b * q + ' × ' + fmt.num(X / (a * p), 4) + ' = ' + C + '.']],
          [['A and C are not neighbours in the two given ratios, so the middle quantity B has to be used as a bridge with equal values in both ratios.', 'A и C не соседи в двух заданных отношениях, поэтому средняя величина B служит «мостом» и должна иметь одинаковое значение в обоих отношениях.'], ['Using only ' + a + ':' + b + ' would give B = ' + fmt.num((X * b) / a, 2) + ', not C.', 'Использование одного лишь ' + a + ':' + b + ' даст B = ' + fmt.num((X * b) / a, 2) + ', а не C.']]);
      }
      return { params, stem: T(stem.charAt(0).toUpperCase() + stem.slice(1)), choices, hint, sol };
    },
    check: (p) => {
      const { a, b, p: pp, q } = p;
      if (!p.asValue) {
        // brute force: find the smallest integer triple (A,B,C) with A:B=a:b and B:C=p:q, then reduce A:C
        let found = null;
        for (let B = 1; B <= 2000 && !found; B++) { if ((B * a) % b === 0 && (B * q) % pp === 0) found = [(B * a) / b, B, (B * q) / pp]; }
        const g = M.gcd(found[0], found[2]);
        return { answer: found[0] / g + ':' + found[2] / g, mistakes: { rc_no_scale: ratioStr(a, q), rc_cross: ratioStr(a * q, b * pp), rc_inv: ratioStr(found[2], found[0]), rc_add: ratioStr(a + pp, b + q) } };
      }
      let found = null;
      for (let B = 1; B <= 2000 && !found; B++) { if ((B * a) % b === 0 && (B * q) % pp === 0) found = [(B * a) / b, B, (B * q) / pp]; }
      const X = p.X;
      const R = (v) => M.round(v, 2);
      return { answer: R((X * found[2]) / found[0]), mistakes: { rc_no_scale: R((X * q) / a), rc_cross: R((X * b * pp) / (a * q)), rc_inv: R((X * found[0]) / found[2]), rc_B_as_C: R((X * b) / a) } };
    },
  });

  // ---------- Direct / inverse proportion, work rates ----------
  BP.mistake('pr_direct', 'treated an inverse relationship as direct (more workers, more time)', 'приняли обратную пропорциональность за прямую (больше рабочих — больше времени)');
  BP.mistake('pr_diff', 'adjusted the time by the difference in workers instead of using proportion', 'изменили время на разность числа рабочих вместо пропорции');
  BP.mistake('pr_total', 'gave the total amount of work (workers × time)', 'дали общий объём работы (рабочие × время)');
  BP.mistake('pr_same', 'left the time unchanged', 'оставили время без изменений');
  BP.mistake('pr_no_m', 'ignored the change in the number of machines', 'не учли изменение числа машин');
  BP.mistake('pr_no_t', 'ignored the change in time', 'не учли изменение времени');
  BP.mistake('pr_inv_m', 'treated machines and output as inversely proportional', 'сочли число машин и выпуск обратно пропорциональными');
  BP.mistake('pr_inv_t', 'treated time and output as inversely proportional', 'сочли время и выпуск обратно пропорциональными');
  BP.mistake('pr_inv_both', 'treated both machines and time as inversely proportional to output', 'сочли и число машин, и время обратно пропорциональными выпуску');
  BP.mistake('pr_unit_rate', 'gave the output of one machine in one hour', 'дали выпуск одной машины за один час');
  BP.mistake('pr_add_diff', 'added the extra machines and hours to the output', 'прибавили дополнительные машины и часы к выпуску');
  BP.mistake('pr_avg', 'averaged the two times', 'усреднили два времени');
  BP.mistake('pr_sum', 'added the two times', 'сложили два времени');
  BP.mistake('pr_faster', 'gave the time of the faster tap only', 'дали время только более быстрого крана');
  BP.mistake('pr_half', 'halved the time of the faster tap', 'поделили пополам время более быстрого крана');
  BP.mistake('pr_inv', 'inverted the proportion', 'перевернули пропорцию');
  BP.mistake('pr_unit', 'gave the price of a single item', 'дали цену одной штуки');
  BP.mistake('pr_add_items', 'added the extra items to the price', 'прибавили дополнительные штуки к цене');
  BP.mistake('pr_mult', 'multiplied the price by the number of items', 'умножили цену на число штук');

  BP.register({
    id: 'num.proportion',
    topic: 'numbers',
    type: T('Direct and inverse proportion, work rates', 'Прямая и обратная пропорциональность, совместная работа'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? [0, 3, 3] : diff === 2 ? [0, 1, 2, 3] : [1, 2, 1, 0]);
      let params, stem, ans, list, show, hint, sol, step;
      if (kind === 0) {
        let w, d, w2;
        for (let k = 0; k < 100; k++) { w = r.pick([3, 4, 6, 8, 9, 10, 12, 15]); d = r.pick([6, 8, 9, 10, 12, 15, 18, 20, 24, 30]); w2 = r.pick([2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24]); if (w2 !== w && (w * d) % w2 === 0 && (w * d) / w2 !== d && (w * d) / w2 < 120) break; }
        if ((w * d) % w2 !== 0) throw new Error('retry');
        const x = (w * d) / w2;
        const c = r.int(0, 2);
        const u = c === 2 ? 'hours' : 'days';
        stem = c === 0 ? w + ' workers, all working at the same rate, can complete a job in ' + d + ' days. How many days would ' + w2 + ' such workers need for the same job?'
          : c === 1 ? 'A stock of food lasts ' + d + ' days for ' + w + ' people. For how many days would the same stock last ' + w2 + ' people eating the same daily amount?'
            : w + ' identical pumps empty a reservoir in ' + d + ' hours. How long would ' + w2 + ' of these pumps need?';
        ans = x; show = (v) => fmt.num(v, 2) + ' ' + u; params = { kind, w, d, w2, u }; step = 2;
        list = [{ v: (d * w2) / w, tag: 'pr_direct' }, { v: d - (w2 - w), tag: 'pr_diff' }, { v: w * d, tag: 'pr_total' }, { v: d, tag: 'pr_same' }];
        list = list.filter((e) => e.v > 0);
        hint = T('The total amount of work (workers × time) does not change.', 'Общий объём работы (рабочие × время) не меняется.');
        sol = sl(w + ' × ' + d + ' = ' + w * d + ' worker-' + u + '; ' + w * d + ' ÷ ' + w2 + ' = ' + fmt.num(x, 2) + ' ' + u + '.', w + ' × ' + d + ' = ' + w * d + ' «рабочих-' + (u === 'days' ? 'дней' : 'часов') + '»; ' + w * d + ' ÷ ' + w2 + ' = ' + fmt.num(x, 2) + ' ' + (u === 'days' ? 'дн.' : 'ч') + '.',
          [['Total work = ' + w + ' × ' + d + ' = ' + w * d + ' worker-' + u + '.', 'Общий объём = ' + w + ' × ' + d + ' = ' + w * d + ' «рабочих-' + (u === 'days' ? 'дней' : 'часов') + '».'], ['With ' + w2 + ' workers the same amount takes ' + w * d + ' ÷ ' + w2 + '.', 'Для ' + w2 + ' рабочих тот же объём занимает ' + w * d + ' ÷ ' + w2 + '.'], ['Time = ' + fmt.num(x, 2) + ' ' + u + '.', 'Время = ' + fmt.num(x, 2) + ' ' + (u === 'days' ? 'дн.' : 'ч') + '.']],
          [['More workers means LESS time: the product workers × time is constant (inverse proportion).', 'Больше рабочих — МЕНЬШЕ времени: произведение рабочие × время постоянно (обратная пропорциональность).'], ['Sanity check: ' + w2 + ' is ' + (w2 > w ? 'more' : 'fewer') + ' than ' + w + ', so the answer must be ' + (w2 > w ? 'smaller' : 'larger') + ' than ' + d + '.', 'Проверка здравым смыслом: ' + w2 + ' ' + (w2 > w ? 'больше' : 'меньше') + ', чем ' + w + ', значит ответ должен быть ' + (w2 > w ? 'меньше' : 'больше') + ', чем ' + d + '.']]);
      } else if (kind === 1) {
        let m, t, m2, t2, rho;
        for (let k = 0; k < 100; k++) { rho = r.pick([5, 6, 8, 10, 12, 15, 20, 25]); m = r.pick([2, 3, 4, 5, 6]); t = r.pick([2, 3, 4, 5, 6]); m2 = r.pick([2, 3, 4, 5, 6, 8, 10]); t2 = r.pick([2, 3, 4, 5, 6, 8, 10]); if (m2 !== m && t2 !== t) break; }
        const n = rho * m * t, x = rho * m2 * t2;
        const it = r.pick(['bottles', 'parts', 'pages']);
        stem = r.pick([m + ' identical machines produce ' + fmt.int(n) + ' ' + it + ' in ' + t + ' hours. How many ' + it + ' do ' + m2 + ' of these machines produce in ' + t2 + ' hours?', 'In a factory ' + m + ' machines of the same type make ' + fmt.int(n) + ' ' + it + ' in ' + t + ' hours. Working ' + t2 + ' hours, ' + m2 + ' such machines make:']);
        ans = x; show = (v) => fmt.int(v); params = { kind, m, t, m2, t2, n }; step = Math.max(1, Math.round(x * 0.1));
        list = [{ v: (n * t2) / t, tag: 'pr_no_m' }, { v: (n * m2) / m, tag: 'pr_no_t' }, { v: (((n * m) / m2) * t2) / t, tag: 'pr_inv_m' }, { v: (((n * m2) / m) * t) / t2, tag: 'pr_inv_t' }, { v: (n * m * t) / (m2 * t2), tag: 'pr_inv_both' }, { v: rho, tag: 'pr_unit_rate' }, { v: n + rho * (m2 - m) + rho * (t2 - t), tag: 'pr_add_diff' }];
        list.forEach((e) => { if (!M.isInt(e.v)) e.v = NaN; });
        hint = T('Output is proportional to BOTH the number of machines and the time. Find the output of one machine in one hour.', 'Выпуск пропорционален И числу машин, И времени. Найдите выпуск одной машины за час.');
        sol = sl('Per machine-hour: ' + fmt.int(n) + ' ÷ (' + m + ' × ' + t + ') = ' + rho + '; ' + rho + ' × ' + m2 + ' × ' + t2 + ' = ' + fmt.int(x) + '.', 'За машино-час: ' + fmt.int(n) + ' ÷ (' + m + ' × ' + t + ') = ' + rho + '; ' + rho + ' × ' + m2 + ' × ' + t2 + ' = ' + fmt.int(x) + '.',
          [['Machine-hours in the first case: ' + m + ' × ' + t + ' = ' + m * t + '.', 'Машино-часы в первом случае: ' + m + ' × ' + t + ' = ' + m * t + '.'], ['Output per machine-hour: ' + fmt.int(n) + ' ÷ ' + m * t + ' = ' + rho + '.', 'Выпуск за машино-час: ' + fmt.int(n) + ' ÷ ' + m * t + ' = ' + rho + '.'], ['Second case: ' + m2 + ' × ' + t2 + ' = ' + m2 * t2 + ' machine-hours, so ' + m2 * t2 + ' × ' + rho + ' = ' + fmt.int(x) + '.', 'Второй случай: ' + m2 + ' × ' + t2 + ' = ' + m2 * t2 + ' машино-часов, значит ' + m2 * t2 + ' × ' + rho + ' = ' + fmt.int(x) + '.']],
          [['Two quantities (machines and time) both act in the same direction on the output, so their ratios multiply: ×' + m2 + '/' + m + ' and ×' + t2 + '/' + t + '.', 'Две величины (машины и время) действуют на выпуск в одну сторону, поэтому их отношения перемножаются: ×' + m2 + '/' + m + ' и ×' + t2 + '/' + t + '.'], ['Reducing to one unit (one machine, one hour) avoids deciding "direct or inverse" at each step.', 'Приведение к единице (одна машина, один час) избавляет от выбора «прямо или обратно» на каждом шаге.']]);
      } else if (kind === 2) {
        let a, b;
        for (let k = 0; k < 200; k++) { a = r.pick([3, 4, 6, 8, 10, 12, 15, 20, 24, 30]); b = r.pick([3, 4, 6, 8, 10, 12, 15, 20, 24, 30, 60]); if (a < b && M.isInt((a * b) / (a + b))) break; }
        if (!(a < b && M.isInt((a * b) / (a + b)))) throw new Error('retry');
        const x = (a * b) / (a + b);
        stem = r.pick(['One tap fills a tank in ' + a + ' hours and another tap fills it in ' + b + ' hours. With both taps open, how many hours does it take to fill the tank?', 'Anna can paint a fence in ' + a + ' hours, Luca in ' + b + ' hours. Working together at their usual speeds they need:', 'Pipe A alone fills a pool in ' + a + ' hours; pipe B alone needs ' + b + ' hours. Together the two pipes fill it in:']);
        ans = x; show = (v) => fmt.num(v, 2) + (v === 1 ? ' hour' : ' hours'); params = { kind, a, b }; step = 1;
        list = [{ v: (a + b) / 2, tag: 'pr_avg' }, { v: a + b, tag: 'pr_sum' }, { v: a, tag: 'pr_faster' }, { v: a / 2, tag: 'pr_half' }];
        hint = T('Add the RATES (jobs per hour), not the times.', 'Складывайте СКОРОСТИ (работа в час), а не время.');
        sol = sl('Rates: 1/' + a + ' + 1/' + b + ' = ' + (a + b) + '/' + a * b + ' per hour, so time = ' + a * b + '/' + (a + b) + ' = ' + fmt.num(x, 2) + ' h.', 'Скорости: 1/' + a + ' + 1/' + b + ' = ' + (a + b) + '/' + a * b + ' в час, значит время = ' + a * b + '/' + (a + b) + ' = ' + fmt.num(x, 2) + ' ч.',
          [['In one hour the first fills 1/' + a + ' of the job, the second 1/' + b + '.', 'За час первый выполняет 1/' + a + ' работы, второй — 1/' + b + '.'], ['Together: 1/' + a + ' + 1/' + b + ' = ' + (a + b) + '/' + a * b + ' of the job per hour.', 'Вместе: 1/' + a + ' + 1/' + b + ' = ' + (a + b) + '/' + a * b + ' работы в час.'], ['Time for the whole job: ' + a * b + '/' + (a + b) + ' = ' + fmt.num(x, 2) + ' hours.', 'Время на всю работу: ' + a * b + '/' + (a + b) + ' = ' + fmt.num(x, 2) + ' ч.']],
          [['Speeds add, times do not. The combined time is always shorter than the shortest individual time (' + a + ' h here).', 'Скорости складываются, время — нет. Совместное время всегда меньше наименьшего из индивидуальных (здесь ' + a + ' ч).'], ['Shortcut for two workers: (a × b) ÷ (a + b) = ' + a * b + ' ÷ ' + (a + b) + '.', 'Короткая формула для двух исполнителей: (a × b) ÷ (a + b) = ' + a * b + ' ÷ ' + (a + b) + '.']]);
      } else {
        const n = r.pick([3, 4, 5, 6, 8, 10, 12]), m = r.pick([2, 7, 9, 10, 15, 20]);
        const u = r.pick([0.5, 0.75, 1.2, 1.5, 2.5, 3.2, 4]);
        if (m === n) throw new Error('retry');
        const c = n * u, x = m * u;
        const it = r.pick(['notebooks', 'tickets', 'pens']);
        stem = r.pick([n + ' ' + it + ' cost ' + eurS(c) + '. How much do ' + m + ' ' + it + ' of the same kind cost?', 'If ' + n + ' ' + it + ' cost ' + eurS(c) + ', then ' + m + ' ' + it + ' cost:']);
        ans = x; show = eurS; params = { kind, n, m, c }; step = Math.max(1, Math.round(x * 0.1));
        list = [{ v: (c * n) / m, tag: 'pr_inv' }, { v: c / n, tag: 'pr_unit' }, { v: c + m - n, tag: 'pr_add_items' }, { v: c * m, tag: 'pr_mult' }];
        hint = T('Find the price of one item first.', 'Сначала найдите цену одной штуки.');
        sol = sl(eurS(c) + ' ÷ ' + n + ' = ' + eurS(u) + ' each; ' + m + ' × ' + eurS(u) + ' = ' + eurS(x) + '.', eurS(c) + ' ÷ ' + n + ' = ' + eurS(u) + ' за штуку; ' + m + ' × ' + eurS(u) + ' = ' + eurS(x) + '.',
          [['Price of one: ' + eurS(c) + ' ÷ ' + n + ' = ' + eurS(u) + '.', 'Цена одной: ' + eurS(c) + ' ÷ ' + n + ' = ' + eurS(u) + '.'], [m + ' items: ' + m + ' × ' + eurS(u) + ' = ' + eurS(x) + '.', m + ' штук: ' + m + ' × ' + eurS(u) + ' = ' + eurS(x) + '.']],
          [['Unitary method: reduce to ONE item, then scale up. Price and quantity are in direct proportion: ' + m + ' is ' + (m > n ? 'more' : 'fewer') + ' than ' + n + ', so the price must ' + (m > n ? 'rise' : 'fall') + '.', 'Метод приведения к единице: найдите цену ОДНОЙ штуки и масштабируйте. Цена и количество прямо пропорциональны: ' + m + (m > n ? ' больше' : ' меньше') + ', чем ' + n + ', значит цена ' + (m > n ? 'вырастет' : 'снизится') + '.']]);
      }
      return { params, stem: T(stem), choices: mkNum(r, ans, list, show, step, 1), hint, sol };
    },
    check: wrapCheck((p) => {
      if (p.kind === 0) {
        const { w, d, w2 } = p;
        let x = 0; for (let t = 1; t <= 2000; t++) if (w2 * t === w * d) x = t;
        return { answer: x, mistakes: { pr_direct: (d * w2) / w, pr_diff: d - (w2 - w), pr_total: w * d, pr_same: d } };
      }
      if (p.kind === 1) {
        const { m, t, m2, t2, n } = p;
        const rho = n / (m * t);
        const g = (v) => (M.isInt(v) ? v : NaN);
        return { answer: rho * m2 * t2, mistakes: { pr_no_m: g((n * t2) / t), pr_no_t: g((n * m2) / m), pr_inv_m: g((n * m * t2) / (m2 * t)), pr_inv_t: g((n * m2 * t) / (m * t2)), pr_inv_both: g((n * m * t) / (m2 * t2)), pr_unit_rate: rho, pr_add_diff: n + rho * (m2 - m) + rho * (t2 - t) } };
      }
      if (p.kind === 2) {
        const { a, b } = p;
        let x = 0; for (let t = 0.25; t <= 200; t += 0.25) if (Math.abs(t / a + t / b - 1) < 1e-9) x = t;
        return { answer: x, mistakes: { pr_avg: (a + b) / 2, pr_sum: a + b, pr_faster: Math.min(a, b), pr_half: Math.min(a, b) / 2 } };
      }
      const { n, m, c } = p;
      return { answer: (c / n) * m, mistakes: { pr_inv: (c * n) / m, pr_unit: c / n, pr_add_items: c + m - n, pr_mult: c * m } };
    }),
  });

  // ---------- Unit conversions ----------
  BP.mistake('un_inv', 'multiplied where you had to divide (or the other way round) when converting', 'умножили там, где нужно делить (или наоборот), при переводе единиц');
  BP.mistake('un_perMin', 'converted to metres per minute instead of per second', 'перевели в метры в минуту вместо метров в секунду');
  BP.mistake('un_tenth', 'used the rule of thumb "divide by 10"', 'применили «правило» делить на 10');
  BP.mistake('un_x1000', 'converted km to m but forgot to convert hours to seconds', 'перевели километры в метры, но не перевели часы в секунды');
  BP.mistake('un_nokm', 'converted seconds to hours but forgot to convert metres to kilometres', 'перевели секунды в часы, но не перевели метры в километры');
  BP.mistake('un_round3', 'used the rounded factor 3 instead of 3.6', 'взяли округлённый множитель 3 вместо 3,6');
  BP.mistake('un_round4', 'used the rounded factor 4 instead of 3.6', 'взяли округлённый множитель 4 вместо 3,6');
  BP.mistake('un_dec', 'read the decimal part of the hours as minutes (0.4 h = 40 min)', 'прочитали десятичную часть часа как минуты (0,4 ч = 40 мин)');
  BP.mistake('un_digit', 'wrote the decimal digit as the number of minutes (0.4 h = 4 min)', 'записали десятичную цифру как число минут (0,4 ч = 4 мин)');
  BP.mistake('un_floor', 'dropped the fractional part of the hours', 'отбросили дробную часть часов');
  BP.mistake('un_up', 'rounded the hours up to the next whole hour', 'округлили часы вверх до целого');
  BP.mistake('un_borrow100', 'borrowed 100 minutes instead of 60 when subtracting', 'при вычитании «заняли» 100 минут вместо 60');
  BP.mistake('un_abs', 'subtracted the minutes the wrong way round (smaller from larger)', 'вычли минуты в обратном порядке (из большего меньшее)');
  BP.mistake('un_hours_only', 'compared the hours only and ignored the minutes', 'сравнили только часы и проигнорировали минуты');
  BP.mistake('un_add_min', 'added the minutes of the two times instead of subtracting', 'сложили минуты двух моментов времени вместо вычитания');
  BP.mistake('un_sq100', 'used 1 m² = 100 cm² instead of 10,000 cm²', 'взяли 1 м² = 100 см² вместо 10 000 см²');
  BP.mistake('un_nosq', 'forgot to square the tile side when computing its area', 'забыли возвести сторону плитки в квадрат при подсчёте площади');
  BP.mistake('un_area_cm', 'gave the area in cm² instead of the number of tiles', 'дали площадь в см² вместо числа плиток');
  BP.mistake('un_lin100', 'used the linear factor 100 for both the area and the tile', 'применили линейный множитель 100 и к площади, и к плитке');
  BP.mistake('un_cu100', 'used 1 m³ = 100 litres', 'взяли 1 м³ = 100 литров');
  BP.mistake('un_cu10k', 'used 1 m³ = 10,000 litres', 'взяли 1 м³ = 10 000 литров');
  BP.mistake('un_m3', 'gave the volume in m³ instead of litres', 'дали объём в м³ вместо литров');
  BP.mistake('un_cm3', 'gave the volume in cm³ instead of litres', 'дали объём в см³ вместо литров');
  BP.mistake('un_cur_op', 'multiplied by the rate where you had to divide (or vice versa)', 'умножили на курс там, где нужно делить (или наоборот)');
  BP.mistake('un_cur_same', 'ignored the exchange rate', 'проигнорировали курс');
  BP.mistake('un_cur_twice', 'applied the exchange rate twice', 'применили курс дважды');
  BP.mistake('un_cur_dec', 'multiplied by the decimal part of the rate only', 'умножили только на дробную часть курса');
  BP.mistake('un_cur_one', 'stopped after the first conversion', 'остановились после первого перевода');
  BP.mistake('un_cur_second_inv', 'inverted the second exchange rate', 'перевернули второй курс');
  BP.mistake('un_cur_both_inv', 'inverted both exchange rates', 'перевернули оба курса');

  const fmtDur = (m) => Math.floor(m / 60) + ' h ' + (m % 60) + ' min';
  const fmtClock = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  BP.register({
    id: 'num.units',
    topic: 'numbers',
    type: T('Unit conversions (speed, time, area, volume, currency)', 'Перевод единиц (скорость, время, площадь, объём, валюта)'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? [0, 1, 4] : diff === 2 ? [0, 1, 2, 3, 4] : [2, 3, 5, 4, 5]);
      let params, stem, ans, list, show, hint, sol, step = 2;
      if (kind === 0) {
        const down = r.chance(0.5);
        if (down) {
          const v = 18 * r.int(1, 8), u = v / 3.6;
          stem = r.pick(['A cyclist travels at ' + v + ' km/h. What is the speed in metres per second?', 'A train runs at ' + v + ' km/h. Expressed in m/s, its speed is:', 'A runner covers the 100 m in a time that corresponds to an average speed of ' + v + ' km/h. In m/s this is:']);
          ans = u; show = (x) => fmt.num(x, 2) + ' m/s'; params = { kind, down, v };
          list = [{ v: v * 3.6, tag: 'un_inv' }, { v: (v * 1000) / 60, tag: 'un_perMin' }, { v: v / 10, tag: 'un_tenth' }, { v: v * 1000, tag: 'un_x1000' }];
          hint = T('1 km/h = 1000 m per 3600 s.', '1 км/ч = 1000 м за 3600 с.');
          sol = sl(v + ' × 1000 ÷ 3600 = ' + v + ' ÷ 3.6 = ' + fmt.num(u, 2) + ' m/s.', v + ' × 1000 ÷ 3600 = ' + v + ' ÷ 3,6 = ' + fmt.num(u, 2) + ' м/с.',
            [['1 km = 1000 m and 1 h = 3600 s.', '1 км = 1000 м и 1 ч = 3600 с.'], [v + ' km/h = ' + v * 1000 + ' m per 3600 s.', v + ' км/ч = ' + v * 1000 + ' м за 3600 с.'], ['Divide: ' + v * 1000 + ' ÷ 3600 = ' + fmt.num(u, 2) + ' m/s.', 'Делим: ' + v * 1000 + ' ÷ 3600 = ' + fmt.num(u, 2) + ' м/с.']],
            [['The factor between the two units is 3.6: m/s are the smaller-looking numbers, km/h the bigger ones. Going from km/h to m/s you DIVIDE by 3.6.', 'Множитель между единицами — 3,6: числа в м/с «меньше», в км/ч — «больше». Переходя от км/ч к м/с, мы ДЕЛИМ на 3,6.'], ['Easy values to remember: 36 km/h = 10 m/s, 18 km/h = 5 m/s, 72 km/h = 20 m/s.', 'Удобно помнить: 36 км/ч = 10 м/с, 18 км/ч = 5 м/с, 72 км/ч = 20 м/с.']]);
        } else {
          const u = 5 * r.int(1, 8), v = u * 3.6;
          stem = r.pick(['A car moves at ' + u + ' m/s. What is its speed in km/h?', 'A drone flies at ' + u + ' metres per second. In kilometres per hour that is:']);
          ans = v; show = (x) => fmt.num(x, 2) + ' km/h'; params = { kind, down, v: u };
          list = [{ v: u * 60, tag: 'un_perMin' }, { v: u * 3600, tag: 'un_nokm' }, { v: u * 3, tag: 'un_round3' }, { v: u * 4, tag: 'un_round4' }, { v: u / 3.6, tag: 'un_inv' }];
          hint = T('1 m/s = 3.6 km/h.', '1 м/с = 3,6 км/ч.');
          sol = sl(u + ' × 3.6 = ' + fmt.num(v, 2) + ' km/h.', u + ' × 3,6 = ' + fmt.num(v, 2) + ' км/ч.',
            [['In one hour (3600 s) the object covers ' + u + ' × 3600 = ' + fmt.int(u * 3600) + ' m.', 'За час (3600 с) объект проходит ' + u + ' × 3600 = ' + fmt.int(u * 3600) + ' м.'], ['That is ' + fmt.num((u * 3600) / 1000, 2) + ' km.', 'Это ' + fmt.num((u * 3600) / 1000, 2) + ' км.'], ['Speed = ' + fmt.num(v, 2) + ' km/h.', 'Скорость = ' + fmt.num(v, 2) + ' км/ч.']],
            [['Going from m/s to km/h you MULTIPLY by 3.6 (3600 seconds per hour ÷ 1000 metres per km).', 'Переходя от м/с к км/ч, мы УМНОЖАЕМ на 3,6 (3600 секунд в часе ÷ 1000 метров в километре).'], ['Rounding 3.6 to 3 or 4 changes the answer by 17% or 11%: too much when the options are close.', 'Округление 3,6 до 3 или 4 меняет ответ на 17% или 11%: это слишком много, когда варианты близки.']]);
        }
      } else if (kind === 1) {
        const h = r.int(1, 5), f = r.pick([1, 2, 3, 4, 6, 7, 8, 9]);
        const dec = h + f / 10, mins = h * 60 + f * 6;
        stem = r.pick(['A journey lasts ' + dec + ' hours. Expressed in hours and minutes, this is:', 'A lecture lasts ' + fmt.num(dec, 1) + ' hours. How long is that in hours and minutes?', 'A flight takes ' + fmt.num(dec, 1) + ' hours. Written as hours and minutes, the duration is:']);
        ans = mins; show = fmtDur; params = { kind, h, f }; step = 6;
        list = [{ v: h * 60 + f * 10, tag: 'un_dec' }, { v: h * 60 + f, tag: 'un_digit' }, { v: h * 60, tag: 'un_floor' }, { v: (h + 1) * 60, tag: 'un_up' }];
        hint = T('1 hour = 60 minutes; 0.1 h = 6 minutes.', '1 час = 60 минут; 0,1 ч = 6 минут.');
        sol = sl(h + ' h + 0.' + f + ' × 60 min = ' + h + ' h + ' + f * 6 + ' min.', h + ' ч + 0,' + f + ' × 60 мин = ' + h + ' ч + ' + f * 6 + ' мин.',
          [['The whole hours are ' + h + '.', 'Целых часов: ' + h + '.'], ['0.' + f + ' hours = 0.' + f + ' × 60 = ' + f * 6 + ' minutes.', '0,' + f + ' часа = 0,' + f + ' × 60 = ' + f * 6 + ' минут.'], ['Total: ' + fmtDur(mins) + '.', 'Итого: ' + fmtDur(mins) + '.']],
          [['Time is NOT decimal: the digits after the point are fractions of an hour (of 60 minutes), not minutes.', 'Время — не десятичная система: цифры после запятой — доли часа (то есть 60 минут), а не минуты.'], ['Handy: 0.25 h = 15 min, 0.5 h = 30 min, 0.75 h = 45 min, 0.1 h = 6 min.', 'Удобно помнить: 0,25 ч = 15 мин, 0,5 ч = 30 мин, 0,75 ч = 45 мин, 0,1 ч = 6 мин.']]);
      } else if (kind === 2) {
        const h1 = r.int(8, 19), m1 = r.pick([35, 40, 45, 50, 55]), dh = r.pick([2, 3, 4]), m2 = r.pick([5, 10, 15, 20, 25]);
        const h2 = h1 + dh, dur = dh * 60 + m2 - m1;
        const it = r.pick(['A film', 'A train journey', 'A football match', 'A meeting']);
        stem = it + ' starts at ' + fmtClock(h1 * 60 + m1) + ' and ends at ' + fmtClock(h2 * 60 + m2) + '. How long does it last?';
        ans = dur; show = fmtDur; params = { kind, h1, m1, h2, m2 }; step = 5;
        list = [{ v: (dh - 1) * 60 + 100 + m2 - m1, tag: 'un_borrow100' }, { v: dh * 60 + (m1 - m2), tag: 'un_abs' }, { v: dh * 60, tag: 'un_hours_only' }, { v: dh * 60 + m1 + m2, tag: 'un_add_min' }];
        hint = T('Go to the next full hour first, then add the remaining minutes.', 'Сначала дойдите до ближайшего полного часа, затем добавьте оставшиеся минуты.');
        sol = sl(fmtClock(h1 * 60 + m1) + ' → ' + fmtClock((h1 + 1) * 60) + ' is ' + (60 - m1) + ' min; then ' + (dh - 1) + ' h and ' + m2 + ' min more: ' + fmtDur(dur) + '.', fmtClock(h1 * 60 + m1) + ' → ' + fmtClock((h1 + 1) * 60) + ' — это ' + (60 - m1) + ' мин; затем ещё ' + (dh - 1) + ' ч и ' + m2 + ' мин: ' + fmtDur(dur) + '.',
          [['Minutes to the next full hour: 60 − ' + m1 + ' = ' + (60 - m1) + '.', 'Минуты до ближайшего полного часа: 60 − ' + m1 + ' = ' + (60 - m1) + '.'], ['Whole hours from ' + fmtClock((h1 + 1) * 60) + ' to ' + fmtClock(h2 * 60) + ': ' + (dh - 1) + '.', 'Целых часов от ' + fmtClock((h1 + 1) * 60) + ' до ' + fmtClock(h2 * 60) + ': ' + (dh - 1) + '.'], ['Plus ' + m2 + ' minutes: ' + (60 - m1) + ' + ' + m2 + ' + ' + (dh - 1) * 60 + ' = ' + dur + ' min = ' + fmtDur(dur) + '.', 'Плюс ' + m2 + ' минут: ' + (60 - m1) + ' + ' + m2 + ' + ' + (dh - 1) * 60 + ' = ' + dur + ' мин = ' + fmtDur(dur) + '.']],
          [['When the minutes of the end are smaller than those of the start you must borrow ONE hour = 60 minutes, not 100.', 'Если минут в конце меньше, чем в начале, нужно «занять» ОДИН час = 60 минут, а не 100.'], ['Check by adding: ' + fmtClock(h1 * 60 + m1) + ' + ' + fmtDur(dur) + ' = ' + fmtClock(h2 * 60 + m2) + '.', 'Проверка сложением: ' + fmtClock(h1 * 60 + m1) + ' + ' + fmtDur(dur) + ' = ' + fmtClock(h2 * 60 + m2) + '.']]);
      } else if (kind === 3) {
        const tile = r.chance(0.5);
        if (tile) {
          let n, c;
          for (let k = 0; k < 100; k++) { n = r.pick([6, 9, 12, 15, 18, 24, 30, 36]); c = r.pick([20, 25, 30, 40, 50]); if (M.isInt((n * 10000) / (c * c))) break; }
          if (!M.isInt((n * 10000) / (c * c))) throw new Error('retry');
          const x = (n * 10000) / (c * c);
          stem = r.pick(['A room has a floor area of ' + n + ' m². How many square tiles of side ' + c + ' cm are needed to cover it exactly?', 'A terrace of ' + n + ' m² is paved with square slabs of side ' + c + ' cm, with no gaps. How many slabs are used?']);
          ans = x; show = (v) => fmt.num(v, 2); params = { kind, tile, n, c }; step = Math.max(1, Math.round(x * 0.1));
          list = [{ v: (n * 100) / (c * c), tag: 'un_sq100' }, { v: (n * 10000) / c, tag: 'un_nosq' }, { v: n * 10000, tag: 'un_area_cm' }, { v: (n * 100) / c, tag: 'un_lin100' }];
          hint = T('Convert everything to cm²: 1 m² = 100 cm × 100 cm.', 'Переведите всё в см²: 1 м² = 100 см × 100 см.');
          sol = sl(n + ' m² = ' + fmt.int(n * 10000) + ' cm²; one tile is ' + c + ' × ' + c + ' = ' + c * c + ' cm²; ' + fmt.int(n * 10000) + ' ÷ ' + c * c + ' = ' + fmt.int(x) + '.', n + ' м² = ' + fmt.int(n * 10000) + ' см²; одна плитка ' + c + ' × ' + c + ' = ' + c * c + ' см²; ' + fmt.int(n * 10000) + ' ÷ ' + c * c + ' = ' + fmt.int(x) + '.',
            [['1 m = 100 cm, so 1 m² = 100 × 100 = 10,000 cm².', '1 м = 100 см, значит 1 м² = 100 × 100 = 10 000 см².'], ['Floor: ' + n + ' × 10,000 = ' + fmt.int(n * 10000) + ' cm².', 'Пол: ' + n + ' × 10 000 = ' + fmt.int(n * 10000) + ' см².'], ['Tile: ' + c + ' × ' + c + ' = ' + c * c + ' cm²; number of tiles ' + fmt.int(n * 10000) + ' ÷ ' + c * c + ' = ' + fmt.int(x) + '.', 'Плитка: ' + c + ' × ' + c + ' = ' + c * c + ' см²; число плиток ' + fmt.int(n * 10000) + ' ÷ ' + c * c + ' = ' + fmt.int(x) + '.']],
            [['Areas convert with the SQUARE of the length factor: 100² = 10,000. Volumes with the cube: 100³ = 1,000,000.', 'Площади переводятся с КВАДРАТОМ линейного множителя: 100² = 10 000. Объёмы — с кубом: 100³ = 1 000 000.'], ['Alternative: tiles per metre = 100 ÷ ' + c + ' = ' + fmt.num(100 / c, 2) + '; per m² = ' + fmt.num((100 / c) * (100 / c), 2) + '; × ' + n + ' = ' + fmt.int(x) + '.', 'Другой путь: плиток на метр = 100 ÷ ' + c + ' = ' + fmt.num(100 / c, 2) + '; на м² = ' + fmt.num((100 / c) * (100 / c), 2) + '; × ' + n + ' = ' + fmt.int(x) + '.']]);
        } else {
          const a = r.pick([1, 2, 3]), b = r.pick([40, 50, 60, 80]), c = r.pick([20, 25, 30, 40, 50]);
          const x = (a * b * c) / 10;
          if (!M.isInt(x)) throw new Error('retry');
          stem = r.pick(['A rectangular tank is ' + a + ' m long, ' + b + ' cm wide and ' + c + ' cm deep. How many litres of water does it hold when full?', 'An aquarium measures ' + a + ' m × ' + b + ' cm × ' + c + ' cm. Its capacity in litres is:']);
          ans = x; show = (v) => fmt.num(v, 2); params = { kind, tile, a, b, c }; step = Math.max(1, Math.round(x * 0.1));
          list = [{ v: x * 10, tag: 'un_cu100' }, { v: x * 100, tag: 'un_cu10k' }, { v: x / 1000, tag: 'un_m3' }, { v: a * 100 * b * c, tag: 'un_cm3' }];
          hint = T('1 litre = 1 dm³ = 1000 cm³; 1 m³ = 1000 litres.', '1 литр = 1 дм³ = 1000 см³; 1 м³ = 1000 литров.');
          sol = sl(a + ' m = ' + a * 10 + ' dm, ' + b + ' cm = ' + b / 10 + ' dm, ' + c + ' cm = ' + c / 10 + ' dm; ' + a * 10 + ' × ' + b / 10 + ' × ' + c / 10 + ' = ' + fmt.num(x, 2) + ' dm³ = ' + fmt.num(x, 2) + ' L.', a + ' м = ' + a * 10 + ' дм, ' + b + ' см = ' + b / 10 + ' дм, ' + c + ' см = ' + c / 10 + ' дм; ' + a * 10 + ' × ' + b / 10 + ' × ' + c / 10 + ' = ' + fmt.num(x, 2) + ' дм³ = ' + fmt.num(x, 2) + ' л.',
            [['Convert all sides to decimetres: ' + a * 10 + ', ' + b / 10 + ', ' + c / 10 + '.', 'Переведём все стороны в дециметры: ' + a * 10 + ', ' + b / 10 + ', ' + c / 10 + '.'], ['Volume: ' + a * 10 + ' × ' + b / 10 + ' × ' + c / 10 + ' = ' + fmt.num(x, 2) + ' dm³.', 'Объём: ' + a * 10 + ' × ' + b / 10 + ' × ' + c / 10 + ' = ' + fmt.num(x, 2) + ' дм³.'], ['1 dm³ = 1 litre, so the capacity is ' + fmt.num(x, 2) + ' L.', '1 дм³ = 1 литр, значит вместимость ' + fmt.num(x, 2) + ' л.']],
            [['Decimetres are the natural unit for litres, because a cube of 10 cm × 10 cm × 10 cm is exactly one litre.', 'Дециметры — удобная единица для литров: куб 10 см × 10 см × 10 см — это ровно один литр.'], ['Check via m³: ' + a + ' × ' + fmt.num(b / 100, 2) + ' × ' + fmt.num(c / 100, 2) + ' = ' + fmt.num((a * b * c) / 10000, 4) + ' m³ = ' + fmt.num(x, 2) + ' L.', 'Проверка через м³: ' + a + ' × ' + fmt.num(b / 100, 2) + ' × ' + fmt.num(c / 100, 2) + ' = ' + fmt.num((a * b * c) / 10000, 4) + ' м³ = ' + fmt.num(x, 2) + ' л.']]);
        }
      } else if (kind === 4) {
        const rate = r.pick([1.25, 1.2, 1.5, 0.8, 1.6, 1.1]);
        const mult = { 1.25: 4, 1.2: 5, 1.5: 2, 0.8: 5, 1.6: 5, 1.1: 10 }[rate];
        const X = mult * r.int(2, 30);
        const toForeign = r.chance(0.5);
        const f = toForeign ? X * rate : X / rate;
        if (!M.isInt(f * 100)) throw new Error('retry');
        stem = toForeign ? r.pick(['The exchange rate is 1 euro = ' + rate + ' dollars. How many dollars do you get for €' + fmt.int(X) + '?', 'At a rate of €1 = $' + rate + ', a traveller exchanges €' + fmt.int(X) + '. How many dollars does he receive?'])
          : r.pick(['The exchange rate is 1 euro = ' + rate + ' dollars. How many euros is an item worth if it costs $' + fmt.int(X) + '?', 'At a rate of €1 = $' + rate + ', a jacket costs $' + fmt.int(X) + '. Its price in euros is:']);
        ans = f; show = (v) => (toForeign ? '$' : '€') + fmt.num(v, 2); params = { kind, rate, X, toForeign }; step = Math.max(1, Math.round(f * 0.1));
        list = [{ v: toForeign ? X / rate : X * rate, tag: 'un_cur_op' }, { v: X, tag: 'un_cur_same' }, { v: toForeign ? X * rate * rate : X / (rate * rate), tag: 'un_cur_twice' }, { v: X * (rate - 1), tag: 'un_cur_dec' }];
        hint = T('Which currency is worth more? The amount in the more valuable currency is the smaller number.', 'Какая валюта дороже? Сумма в более дорогой валюте — это меньшее число.');
        sol = sl(toForeign ? fmt.int(X) + ' × ' + rate + ' = $' + fmt.num(f, 2) + '.' : '$' + fmt.int(X) + ' ÷ ' + rate + ' = €' + fmt.num(f, 2) + '.', toForeign ? fmt.int(X) + ' × ' + rate + ' = $' + fmt.num(f, 2) + '.' : '$' + fmt.int(X) + ' ÷ ' + rate + ' = €' + fmt.num(f, 2) + '.',
          [['1 euro = ' + rate + ' dollars.', '1 евро = ' + rate + ' доллара.'], [toForeign ? 'Euros → dollars: multiply by ' + rate + '.' : 'Dollars → euros: divide by ' + rate + '.', toForeign ? 'Евро → доллары: умножаем на ' + rate + '.' : 'Доллары → евро: делим на ' + rate + '.'], ['Result: ' + (toForeign ? '$' : '€') + fmt.num(f, 2) + '.', 'Результат: ' + (toForeign ? '$' : '€') + fmt.num(f, 2) + '.']],
          [['Write the rate as "1 unit of A = r units of B". To convert from A to B multiply by r; from B to A divide by r.', 'Запишите курс как «1 единица A = r единиц B». Из A в B умножаем на r, из B в A — делим на r.'], ['Estimate: a euro is worth ' + (rate > 1 ? 'more' : 'less') + ' than a dollar here, so the number of dollars is ' + (rate > 1 ? 'larger' : 'smaller') + ' than the number of euros.', 'Оценка: евро здесь ' + (rate > 1 ? 'дороже' : 'дешевле') + ' доллара, значит число долларов ' + (rate > 1 ? 'больше' : 'меньше') + ' числа евро.']]);
      } else {
        const a = r.pick([1.2, 1.5, 0.8, 1.25]), b = r.pick([1.1, 1.2, 0.5, 1.5, 2]);
        const X = r.pick([10, 20, 50, 100, 200, 40, 60]);
        const ans0 = X * a * b;
        if (!M.isInt(ans0 * 100)) throw new Error('retry');
        stem = r.pick(['The exchange rates are 1 GBP = ' + a + ' EUR and 1 EUR = ' + b + ' USD. How many USD do you get for ' + X + ' GBP?', 'A traveller changes ' + X + ' pounds into euros at 1 GBP = ' + a + ' EUR and then all the euros into dollars at 1 EUR = ' + b + ' USD. How many dollars does he end up with?']);
        ans = ans0; show = (v) => fmt.num(v, 2) + ' USD'; params = { kind, a, b, X }; step = Math.max(1, Math.round(ans0 * 0.1));
        list = [{ v: X * a, tag: 'un_cur_one' }, { v: (X * a) / b, tag: 'un_cur_second_inv' }, { v: X / (a * b), tag: 'un_cur_both_inv' }, { v: X * (a + b), tag: 'un_cur_op' }];
        hint = T('Convert in two steps, keeping track of the currency after each step.', 'Переводите в два шага, следя за валютой после каждого шага.');
        sol = sl(X + ' × ' + a + ' = ' + fmt.num(X * a, 2) + ' EUR; ' + fmt.num(X * a, 2) + ' × ' + b + ' = ' + fmt.num(ans0, 2) + ' USD.', X + ' × ' + a + ' = ' + fmt.num(X * a, 2) + ' EUR; ' + fmt.num(X * a, 2) + ' × ' + b + ' = ' + fmt.num(ans0, 2) + ' USD.',
          [['GBP → EUR: ' + X + ' × ' + a + ' = ' + fmt.num(X * a, 2) + ' EUR.', 'GBP → EUR: ' + X + ' × ' + a + ' = ' + fmt.num(X * a, 2) + ' EUR.'], ['EUR → USD: ' + fmt.num(X * a, 2) + ' × ' + b + ' = ' + fmt.num(ans0, 2) + ' USD.', 'EUR → USD: ' + fmt.num(X * a, 2) + ' × ' + b + ' = ' + fmt.num(ans0, 2) + ' USD.']],
          [['Chained rates multiply: 1 GBP = ' + a + ' × ' + b + ' = ' + fmt.num(a * b, 4) + ' USD.', 'Цепочка курсов перемножается: 1 GBP = ' + a + ' × ' + b + ' = ' + fmt.num(a * b, 4) + ' USD.'], ['Never add exchange rates; each rate is a multiplier for one step.', 'Курсы никогда не складываются; каждый курс — множитель для одного шага.']]);
      }
      return { params, stem: T(stem), choices: mkNum(r, ans, list, show, step, 1), hint, sol };
    },
    check: wrapCheck((p) => {
      if (p.kind === 0) {
        const v = p.v;
        if (p.down) { const u = (v * 1000) / 3600; return { answer: u, mistakes: { un_inv: v * 3.6, un_perMin: (v * 1000) / 60, un_tenth: v / 10, un_x1000: v * 1000 } }; }
        return { answer: (v * 3600) / 1000, mistakes: { un_perMin: v * 60, un_nokm: v * 3600, un_round3: v * 3, un_round4: v * 4, un_inv: v / 3.6 } };
      }
      if (p.kind === 1) {
        const { h, f } = p;
        const dec = h + f / 10; const m = Math.round(dec * 60);
        return { answer: m, mistakes: { un_dec: h * 60 + f * 10, un_digit: h * 60 + f, un_floor: Math.floor(dec) * 60, un_up: Math.ceil(dec) * 60 } };
      }
      if (p.kind === 2) {
        const { h1, m1, h2, m2 } = p;
        const dur = h2 * 60 + m2 - (h1 * 60 + m1);
        const dh = h2 - h1;
        return { answer: dur, mistakes: { un_borrow100: (dh - 1) * 60 + 100 + m2 - m1, un_abs: dh * 60 + (m1 - m2), un_hours_only: dh * 60, un_add_min: dh * 60 + m1 + m2 } };
      }
      if (p.kind === 3) {
        if (p.tile) { const { n, c } = p; return { answer: (n * 10000) / (c * c), mistakes: { un_sq100: (n * 100) / (c * c), un_nosq: (n * 10000) / c, un_area_cm: n * 10000, un_lin100: (n * 100) / c } }; }
        const { a, b, c } = p;
        const cm3 = a * 100 * b * c;
        return { answer: cm3 / 1000, mistakes: { un_cu100: (cm3 / 1000) * 10, un_cu10k: (cm3 / 1000) * 100, un_m3: cm3 / 1e6, un_cm3: cm3 } };
      }
      if (p.kind === 4) {
        const { rate, X, toForeign } = p;
        return { answer: toForeign ? X * rate : X / rate, mistakes: { un_cur_op: toForeign ? X / rate : X * rate, un_cur_same: X, un_cur_twice: toForeign ? X * rate * rate : X / (rate * rate), un_cur_dec: X * (rate - 1) } };
      }
      const { a, b, X } = p;
      return { answer: X * a * b, mistakes: { un_cur_one: X * a, un_cur_second_inv: (X * a) / b, un_cur_both_inv: X / (a * b), un_cur_op: X * (a + b) } };
    }),
  });

  // ---------- Comparing and ordering numbers ----------
  BP.mistake('cmp_a', 'picked the option with the most extreme leading number (base, coefficient or numerator) without comparing the actual values', 'выбрали вариант с самым крайним первым числом (основанием, коэффициентом или числителем), не сравнивая сами значения');
  BP.mistake('cmp_b', 'picked the option with the most extreme second number (exponent, radicand or denominator) without comparing the actual values', 'выбрали вариант с самым крайним вторым числом (показателем, подкоренным числом или знаменателем), не сравнивая сами значения');
  BP.mistake('cmp_second', 'compared roughly and picked the runner-up', 'сравнили приблизительно и выбрали второй по порядку вариант');
  BP.mistake('cmp_rev', 'found the opposite extreme (the smallest instead of the largest, or vice versa)', 'нашли противоположную крайность (наименьшее вместо наибольшего или наоборот)');

  const radT = (a, b) => (b === 1 ? String(a) : a === 1 ? '√' + b : a + '√' + b);
  const isSq = (n) => Number.isInteger(Math.sqrt(n));
  const cmpExact = {
    pow: (x, y) => { const X = BigInt(x.a) ** BigInt(x.b), Y = BigInt(y.a) ** BigInt(y.b); return X < Y ? -1 : X > Y ? 1 : 0; },
    root: (x, y) => { const X = x.a * x.a * x.b, Y = y.a * y.a * y.b; return X < Y ? -1 : X > Y ? 1 : 0; },
    frac: (x, y) => { const X = x.a * y.b, Y = y.a * x.b; return X < Y ? -1 : X > Y ? 1 : 0; },
  };
  const cmpText = { pow: (x) => x.a + fmt.sup(x.b), root: (x) => radT(x.a, x.b), frac: (x) => x.a + '/' + x.b };
  const cmpFloat = { pow: (x) => x.b * Math.log(x.a), root: (x) => Math.log(x.a) + 0.5 * Math.log(x.b), frac: (x) => Math.log(x.a) - Math.log(x.b) };

  BP.register({
    id: 'num.compare',
    topic: 'numbers',
    type: T('Comparing numbers (powers, roots, fractions)', 'Сравнение чисел (степени, корни, дроби)'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['frac', 'root'] : diff === 2 ? ['pow', 'root', 'frac'] : ['pow', 'pow', 'root']);
      const askMax = r.chance(0.6);
      let items = null;
      for (let t = 0; t < 400 && !items; t++) {
        let cand;
        if (kind === 'pow') {
          const k = r.pick(diff === 3 ? [6, 10, 12] : [2, 3, 4, 5, 6, 10]);
          const bases = r.sample([2, 3, 4, 5, 6, 7, 8, 9], 5);
          cand = bases.map((b) => ({ a: b, b: k * r.int(1, 3) }));
          if (new Set(cand.map((x) => x.b)).size < 2) continue;
        } else if (kind === 'root') {
          const pool = r.sample([2, 3, 5, 6, 7, 10, 11, 13], 5);
          cand = pool.map((b) => ({ a: r.int(1, 6), b }));
          if (new Set(cand.map((x) => x.a)).size < 3) continue;
        } else {
          cand = Array.from({ length: 5 }, () => { const d = r.int(3, 16); return { a: r.int(1, d - 1), b: d }; });
          if (cand.some((x) => M.gcd(x.a, x.b) !== 1)) continue;
        }
        // distinct values (by float with tolerance) and distinct texts
        const fv = cand.map(cmpFloat[kind]);
        const sorted = fv.slice().sort((x, y) => x - y);
        let ok = true;
        for (let i = 1; i < 5; i++) if (sorted[i] - sorted[i - 1] < 1e-6) ok = false;
        if (!ok) continue;
        if (new Set(cand.map(cmpText[kind])).size < 5) continue;
        // order for the question
        const idx = cand.map((_, i) => i).sort((i, j) => (askMax ? fv[j] - fv[i] : fv[i] - fv[j]));
        const best = idx[0], second = idx[1], opposite = idx[4];
        const byA = cand.map((_, i) => i).sort((i, j) => (askMax ? cand[j].a - cand[i].a : cand[i].a - cand[j].a))[0];
        const byB = cand.map((_, i) => i).sort((i, j) => (askMax ? cand[j].b - cand[i].b : cand[i].b - cand[j].b))[0];
        const aTies = cand.filter((x) => x.a === cand[byA].a).length > 1, bTies = cand.filter((x) => x.b === cand[byB].b).length > 1;
        if (aTies || bTies) continue;
        if (new Set([best, second, opposite, byA, byB]).size < 5) continue;
        items = { cand, best, second, opposite, byA, byB };
      }
      if (!items) throw new Error('retry');
      const { cand, best, second, opposite, byA, byB } = items;
      const tx = cmpText[kind];
      const word = askMax ? 'largest' : 'smallest';
      const stem = kind === 'pow' ? r.pick(['Which of the following numbers is the ' + word + '?', 'Among the five powers below, which one is the ' + word + '?'])
        : kind === 'root' ? r.pick(['Which of the following numbers is the ' + word + '?', 'Which of these numbers has the ' + word + ' value?'])
          : r.pick(['Which of the following fractions is the ' + word + '?', 'Among these five fractions, the ' + word + ' is:']);
      const c = { v: tx(cand[best]), text: tx(cand[best]) };
      const mk = (i, tag) => ({ v: tx(cand[i]), text: tx(cand[i]), tag });
      const cands = [mk(byA, 'cmp_a'), mk(byB, 'cmp_b'), mk(second, 'cmp_second'), mk(opposite, 'cmp_rev')];
      const choices = [c, ...BP.pickDistractors(r, c, cands, 4, null)];
      const how = kind === 'pow'
        ? ['Bring the exponents to a common value: write each power as (base^m)^k, where k is the greatest common divisor of the exponents, and compare the numbers base^m.', 'Приведите показатели к общему множителю: запишите каждую степень как (основание^m)^k, где k — НОД показателей, и сравните числа основание^m.']
        : kind === 'root'
          ? ['Move the coefficient under the root: a√b = √(a²b), then compare the radicands.', 'Внесите коэффициент под корень: a√b = √(a²b), затем сравните подкоренные выражения.']
          : ['Bring the fractions to a common denominator (or compare numerator × other denominator crosswise).', 'Приведите дроби к общему знаменателю (или сравните числитель × чужой знаменатель крест-накрест).'];
      const vals = cand.map((x, i) => ({ t: tx(x), i }));
      const keyOf = (x) => (kind === 'pow' ? 'base^m comparison' : kind === 'root' ? '√(a²b) = ' : '');
      void keyOf;
      let line;
      if (kind === 'pow') { const g = cand.reduce((acc, x) => M.gcd(acc, x.b), 0); line = cand.map((x) => tx(x) + ' = ' + Math.pow(x.a, x.b / g) + fmt.sup(g)).join(';  '); }
      else if (kind === 'root') line = cand.map((x) => tx(x) + ' = √' + x.a * x.a * x.b).join(';  ');
      else { const L = cand.reduce((acc, x) => M.lcm(acc, x.b), 1); line = cand.map((x) => tx(x) + ' = ' + (x.a * L) / x.b + '/' + L).join(';  '); }
      void vals;
      return {
        params: { kind, askMax, cand },
        stem: T(stem),
        choices,
        hint: T(how[0], how[1]),
        sol: sl('The ' + word + ' is ' + tx(cand[best]) + '.', (askMax ? 'Наибольшее' : 'Наименьшее') + ' число — ' + tx(cand[best]) + '.',
          [[how[0], how[1]], ['Rewritten: ' + line + '.', 'После преобразования: ' + line + '.'], ['The ' + word + ' of these is ' + tx(cand[best]) + '.', (askMax ? 'Наибольшее' : 'Наименьшее') + ' из них — ' + tx(cand[best]) + '.']],
          [['Comparing the "look" of two numbers (big base, big exponent, big numerator) is unreliable: the result depends on both parts together. Always bring the numbers to a common form first.', 'Сравнивать числа «на вид» (большое основание, большой показатель, большой числитель) ненадёжно: результат зависит от обеих частей сразу. Сначала приведите числа к общему виду.'], ['No calculator is needed: after the rewriting only small whole numbers have to be compared.', 'Калькулятор не нужен: после преобразования сравниваются лишь небольшие целые числа.']]),
      };
    },
    check(p) {
      const { kind, askMax, cand } = p;
      const cmp = cmpExact[kind];
      const idx = cand.map((_, i) => i).sort((i, j) => (askMax ? -cmp(cand[i], cand[j]) : cmp(cand[i], cand[j])));
      const tx = cmpText[kind];
      const pickBy = (f) => idx.slice().sort((i, j) => (askMax ? f(cand[j]) - f(cand[i]) : f(cand[i]) - f(cand[j])))[0];
      return { answer: tx(cand[idx[0]]), mistakes: { cmp_a: tx(cand[pickBy((x) => x.a)]), cmp_b: tx(cand[pickBy((x) => x.b)]), cmp_second: tx(cand[idx[1]]), cmp_rev: tx(cand[idx[4]]) } };
    },
  });

  // ---------- Powers and radicals ----------
  BP.mistake('rad_base1', 'treated the first composite base (4, 9, 8 ...) as if it were the prime base itself when adding exponents', 'считали первое составное основание (4, 9, 8 ...) равным простому, складывая показатели');
  BP.mistake('rad_base2', 'treated the second composite base (4, 8, 9 ...) as if it were the prime base itself when subtracting exponents', 'считали второе составное основание (4, 8, 9 ...) равным простому, вычитая показатели');
  BP.mistake('rad_base12', 'treated both composite bases as the prime base itself', 'считали оба составных основания равными простому');
  BP.mistake('rad_expval', 'gave the exponent of the result instead of its value', 'дали показатель результата вместо его значения');
  BP.mistake('rad_inside', 'added the radicands under one root instead of combining like roots', 'сложили подкоренные числа под одним корнем вместо сложения подобных корней');
  BP.mistake('rad_signs', 'ignored the minus signs in front of the radicals', 'проигнорировали знаки «минус» перед корнями');
  BP.mistake('rad_midsign', 'flipped the sign of the middle term', 'поменяли знак среднего слагаемого');
  BP.mistake('rad_two', 'ignored the last term', 'проигнорировали последнее слагаемое');
  BP.mistake('rad_sqcoef', 'combined the squares of the coefficients instead of the coefficients', 'сложили квадраты коэффициентов вместо самих коэффициентов');
  BP.mistake('rad_negsum', 'got the sign of the whole sum wrong', 'ошиблись в знаке всей суммы');
  BP.mistake('rad_conj_sign', 'used the wrong sign in the numerator after multiplying by the conjugate', 'при умножении на сопряжённое поставили не тот знак в числителе');
  BP.mistake('rad_den_plus', 'added the radicands in the denominator instead of subtracting them', 'сложили подкоренные числа в знаменателе вместо вычитания');
  BP.mistake('rad_no_den', 'forgot to divide by the new denominator', 'забыли поделить на новый знаменатель');
  BP.mistake('rad_den_sqrt', 'left a square root in the new denominator', 'оставили корень в новом знаменателе');
  BP.mistake('rad_nocross', 'dropped the middle term of the square (a + b only)', 'отбросили средний член квадрата (только a + b)');
  BP.mistake('rad_halfcross', 'used half of the middle term of the square', 'взяли половину среднего члена квадрата');
  BP.mistake('rad_signcross', 'subtracted the middle term instead of adding it', 'вычли средний член вместо сложения');
  BP.mistake('rad_sqrad', 'squared the radicands instead of the roots', 'возвели в квадрат подкоренные числа вместо корней');
  BP.mistake('rad_rootonly', 'took only the root and ignored the numerator of the exponent', 'взяли только корень и проигнорировали числитель показателя');
  BP.mistake('rad_poweronly', 'applied only the numerator of the exponent and ignored the root', 'применили только числитель показателя и проигнорировали корень');
  BP.mistake('rad_fracmult', 'multiplied the base by the exponent', 'умножили основание на показатель');
  BP.mistake('rad_recip', 'inverted the result (sign of the exponent mixed up)', 'перевернули результат (перепутали знак показателя)');

  const radNum = (k, m) => k * Math.sqrt(m);
  const simplifyRad = (N) => { let a = 1, b = N; for (let f = 2; f * f <= b; f++) while (b % (f * f) === 0) { b /= f * f; a *= f; } return [a, b]; };
  const radSigned = (k, m) => (k < 0 ? fmt.MINUS : '') + radT(Math.abs(k), m);
  const fracT = (n, d) => BP.F(n, d).toString();

  BP.register({
    id: 'num.powers_radicals',
    topic: 'numbers',
    type: T('Powers and radicals: simplification', 'Степени и корни: упрощение'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? [0, 4] : diff === 2 ? [0, 1, 4, 3] : [1, 2, 3, 0, 4]);
      let params, stem, choices, hint, sol;
      if (kind === 0) {
        if (!BP._radTuples) {
          const tl = [];
          for (const [p, ms] of [[2, [2, 3, 4]], [3, [2, 3]], [5, [2, 3]]]) for (const m1 of ms) for (const m2 of ms) { if (m1 === m2) continue;
            for (let a = 1; a <= 7; a++) for (let b = 1; b <= 4; b++) for (let c = 1; c <= 4; c++) {
              const k = a + m1 * b - m2 * c, e1 = a + b - m2 * c, e2 = a + m1 * b - c, e3 = a + b - c;
              const lim = p === 2 ? 6 : p === 3 ? 4 : 3;
              if (k < 1 || k > lim) continue;
              const es = [k, e1, e2, e3];
              if (es.some((e) => e < 0 || e > (p === 2 ? 9 : p === 3 ? 6 : 4)) || new Set(es).size < 4) continue;
              tl.push({ p, m1, m2, a, b, c });
            } }
          BP._radTuples = tl;
        }
        const tup = r.pick(BP._radTuples);
        const { p, m1, m2, a, b, c } = tup;
        const k = a + m1 * b - m2 * c;
        const B1 = Math.pow(p, m1), B2 = Math.pow(p, m2);
        const expr = p + fmt.sup(a) + ' · ' + B1 + fmt.sup(b) + ' ÷ ' + B2 + fmt.sup(c);
        stem = r.pick(['What is the value of ' + expr + '?', 'Compute ' + expr + '.', 'The expression ' + expr + ' is equal to:']);
        const val = Math.pow(p, k);
        const ok = (e) => e >= 0 && e <= 14;
        const cands = [{ e: a + b - m2 * c, tag: 'rad_base1' }, { e: a + m1 * b - c, tag: 'rad_base2' }, { e: a + b - c, tag: 'rad_base12' }, { v: k, tag: 'rad_expval' }].map((x) => (x.v !== undefined ? x : ok(x.e) ? { v: Math.pow(p, x.e), tag: x.tag } : { v: NaN, tag: x.tag }));
        const c0 = { v: val, text: fmt.int(val) };
        choices = [c0, ...BP.pickDistractors(r, c0, cands.filter((x) => Number.isFinite(x.v)).map((x) => Object.assign(x, { text: fmt.int(x.v) })), 4, BP.nearFiller(val, fmt.int, { step: Math.max(1, Math.round(val * 0.25)), min: 1, integer: true }))];
        params = { kind, p, m1, m2, a, b, c };
        hint = T('Write every power with the same base ' + p + '.', 'Запишите все степени с одним и тем же основанием ' + p + '.');
        sol = sl(expr + ' = ' + p + fmt.sup(a) + ' · ' + p + fmt.sup(m1 * b) + ' ÷ ' + p + fmt.sup(m2 * c) + ' = ' + p + fmt.sup(k) + ' = ' + fmt.int(val) + '.', expr + ' = ' + p + fmt.sup(a) + ' · ' + p + fmt.sup(m1 * b) + ' ÷ ' + p + fmt.sup(m2 * c) + ' = ' + p + fmt.sup(k) + ' = ' + fmt.int(val) + '.',
          [[B1 + ' = ' + p + fmt.sup(m1) + ', so ' + B1 + fmt.sup(b) + ' = ' + p + fmt.sup(m1 * b) + '.', B1 + ' = ' + p + fmt.sup(m1) + ', значит ' + B1 + fmt.sup(b) + ' = ' + p + fmt.sup(m1 * b) + '.'], [B2 + ' = ' + p + fmt.sup(m2) + ', so ' + B2 + fmt.sup(c) + ' = ' + p + fmt.sup(m2 * c) + '.', B2 + ' = ' + p + fmt.sup(m2) + ', значит ' + B2 + fmt.sup(c) + ' = ' + p + fmt.sup(m2 * c) + '.'], ['Multiply = add exponents, divide = subtract: ' + a + ' + ' + m1 * b + ' − ' + m2 * c + ' = ' + k + '.', 'Умножение — показатели складываются, деление — вычитаются: ' + a + ' + ' + m1 * b + ' − ' + m2 * c + ' = ' + k + '.'], ['Value: ' + p + fmt.sup(k) + ' = ' + fmt.int(val) + '.', 'Значение: ' + p + fmt.sup(k) + ' = ' + fmt.int(val) + '.']],
          [['The laws of exponents (a^m · a^n = a^(m+n), (a^m)^n = a^(mn), a^m ÷ a^n = a^(m−n)) only work when the bases are EQUAL. First rewrite every base as a power of the same prime.', 'Законы степеней (a^m · a^n = a^(m+n), (a^m)^n = a^(mn), a^m ÷ a^n = a^(m−n)) работают только при РАВНЫХ основаниях. Сначала запишите все основания как степени одного простого числа.'], ['Never compute the huge numbers: the exponents are all you need.', 'Никогда не считайте огромные числа: нужны только показатели.']]);
      } else if (kind === 1) {
        const m = r.pick([2, 3, 5, 6, 7]);
        const cs = [r.int(1, 6), r.int(1, 6), r.int(1, 6)];
        const sgn = r.pick([[1, -1, 1], [1, 1, -1], [1, -1, -1]]);
        let k = 0; cs.forEach((c, i) => (k += sgn[i] * c));
        if (k === 0 || cs.some((c) => c === 1) || new Set(cs).size < 3) throw new Error('retry');
        const ns = cs.map((c) => c * c * m);
        const expr = ns.map((n, i) => (i === 0 ? (sgn[i] < 0 ? fmt.MINUS : '') : sgn[i] < 0 ? ' ' + fmt.MINUS + ' ' : ' + ') + '√' + n).join('');
        stem = r.pick(['Simplify ' + expr + '.', 'The expression ' + expr + ' is equal to:', 'Which of the following equals ' + expr + '?']);
        const inside = ns.reduce((acc, n, i) => acc + sgn[i] * n, 0);
        const lst = [];
        if (inside > 0) { const [ia, ib] = simplifyRad(inside); lst.push({ v: radNum(ia, ib), text: radSigned(ia, ib), tag: 'rad_inside' }); }
        const kAll = cs.reduce((a, b) => a + b, 0), kSq = cs.reduce((acc, c, i) => acc + sgn[i] * c * c, 0);
        const kMid = cs[0] - sgn[1] * cs[1] + sgn[2] * cs[2], kTwo = cs[0] + sgn[1] * cs[1];
        lst.push({ v: radNum(kMid, m), text: radSigned(kMid, m), tag: 'rad_midsign' }, { v: radNum(kTwo, m), text: radSigned(kTwo, m), tag: 'rad_two' }, { v: radNum(kAll, m), text: radSigned(kAll, m), tag: 'rad_signs' }, { v: radNum(kSq, m), text: radSigned(kSq, m), tag: 'rad_sqcoef' }, { v: radNum(-k, m), text: radSigned(-k, m), tag: 'rad_negsum' });
        const c0 = { v: radNum(k, m), text: radSigned(k, m) };
        choices = [c0, ...BP.pickDistractors(r, c0, lst, 4, (rr) => { let kk = k + rr.int(-3, 3); if (kk === 0) kk = k + 4; return { v: radNum(kk, m), text: radSigned(kk, m) }; })];
        params = { kind, m, cs, sgn };
        hint = T('Write each root as (integer)·√' + m + ' by pulling out perfect squares.', 'Запишите каждый корень как (целое)·√' + m + ', вынеся полные квадраты.');
        const terms = cs.map((c, i) => (i === 0 ? (sgn[i] < 0 ? fmt.MINUS : '') : sgn[i] < 0 ? ' ' + fmt.MINUS + ' ' : ' + ') + radT(c, m)).join('');
        const signedList = cs.map((c, i) => (i === 0 ? (sgn[i] < 0 ? fmt.MINUS : '') : sgn[i] < 0 ? ' ' + fmt.MINUS + ' ' : ' + ') + c).join('');
        const pulled = ns.map((n, i) => '√' + n + ' = ' + radT(cs[i], m)).join(', ') + '.';
        sol = sl(expr + ' = ' + terms + ' = ' + radSigned(k, m) + '.', expr + ' = ' + terms + ' = ' + radSigned(k, m) + '.',
          [[pulled, pulled], ['Now the roots are alike: ' + terms + '.', 'Теперь корни подобны: ' + terms + '.'], ['Coefficients: ' + signedList + ' = ' + k + ', so the result is ' + radSigned(k, m) + '.', 'Коэффициенты: ' + signedList + ' = ' + k + ', значит результат ' + radSigned(k, m) + '.']],
          [['Like roots (same radicand) are added like like terms: 3√' + m + ' + 2√' + m + ' = 5√' + m + '. Roots with different radicands cannot be merged under one root: √a + √b ≠ √(a + b).', 'Подобные корни (одинаковое подкоренное) складываются как подобные слагаемые: 3√' + m + ' + 2√' + m + ' = 5√' + m + '. Корни с разными подкоренными нельзя объединить под одним знаком корня: √a + √b ≠ √(a + b).'], ['Pulling out squares: look for 4, 9, 16, 25, 36 inside each radicand.', 'Вынесение квадратов: ищите 4, 9, 16, 25, 36 внутри каждого подкоренного числа.']]);
      } else if (kind === 2) {
        let a, b, d;
        for (let t = 0; t < 200; t++) { b = r.pick([2, 3, 5, 6, 7, 10, 11, 13]); d = r.pick([2, 3, 4]); a = b + d; if (!isSq(a) && !isSq(b) && a < 20) break; a = -1; }
        if (a < 0) throw new Error('retry');
        stem = r.pick(['Rationalise the denominator: 1 / (√' + a + ' ' + fmt.MINUS + ' √' + b + ').', 'Which expression is equal to 1 / (√' + a + ' ' + fmt.MINUS + ' √' + b + ')?', 'The number 1 / (√' + a + ' ' + fmt.MINUS + ' √' + b + ') is equal to:']);
        const f = (num, den) => '(' + num + ')/' + den;
        const plus = '√' + a + ' + √' + b, minus = '√' + a + ' ' + fmt.MINUS + ' √' + b;
        const val = 1 / (Math.sqrt(a) - Math.sqrt(b));
        const c0 = { v: val, text: f(plus, d) };
        const cands = [{ v: (Math.sqrt(a) - Math.sqrt(b)) / d, text: f(minus, d), tag: 'rad_conj_sign' }, { v: (Math.sqrt(a) + Math.sqrt(b)) / (a + b), text: f(plus, a + b), tag: 'rad_den_plus' }, { v: Math.sqrt(a) + Math.sqrt(b), text: plus, tag: 'rad_no_den' }, { v: (Math.sqrt(a) + Math.sqrt(b)) / Math.sqrt(d), text: f(plus, '√' + d), tag: 'rad_den_sqrt' }];
        choices = [c0, ...BP.pickDistractors(r, c0, cands, 4, null)];
        params = { kind, a, b, d };
        hint = T('Multiply top and bottom by the conjugate √' + a + ' + √' + b + '.', 'Умножьте числитель и знаменатель на сопряжённое √' + a + ' + √' + b + '.');
        sol = sl('1/(√' + a + ' − √' + b + ') = (√' + a + ' + √' + b + ')/(' + a + ' − ' + b + ') = (√' + a + ' + √' + b + ')/' + d + '.', '1/(√' + a + ' − √' + b + ') = (√' + a + ' + √' + b + ')/(' + a + ' − ' + b + ') = (√' + a + ' + √' + b + ')/' + d + '.',
          [['Multiply numerator and denominator by √' + a + ' + √' + b + '.', 'Умножим числитель и знаменатель на √' + a + ' + √' + b + '.'], ['Denominator: (√' + a + ' − √' + b + ')(√' + a + ' + √' + b + ') = ' + a + ' − ' + b + ' = ' + d + '.', 'Знаменатель: (√' + a + ' − √' + b + ')(√' + a + ' + √' + b + ') = ' + a + ' − ' + b + ' = ' + d + '.'], ['Result: (√' + a + ' + √' + b + ')/' + d + '.', 'Результат: (√' + a + ' + √' + b + ')/' + d + '.']],
          [['The product (x − y)(x + y) = x² − y² makes the square roots disappear from the denominator. The conjugate flips ONLY the sign between the terms.', 'Произведение (x − y)(x + y) = x² − y² убирает корни из знаменателя. Сопряжённое меняет знак ТОЛЬКО между слагаемыми.'], ['Numeric check: 1/(' + fmt.num(Math.sqrt(a), 3) + ' − ' + fmt.num(Math.sqrt(b), 3) + ') ≈ ' + fmt.num(val, 3) + '.', 'Числовая проверка: 1/(' + fmt.num(Math.sqrt(a), 3) + ' − ' + fmt.num(Math.sqrt(b), 3) + ') ≈ ' + fmt.num(val, 3) + '.']]);
      } else if (kind === 3) {
        const m = r.pick([2, 3, 5]);
        let x = r.int(1, 3), y = r.int(1, 3);
        if (x === y) y = x + 1;
        const a = m * x * x, b = m * y * y;
        const tot = m * (x + y) * (x + y), cr = Math.sqrt(a * b);
        stem = r.pick(['What is the value of (√' + a + ' + √' + b + ')²?', 'Compute (√' + a + ' + √' + b + ')².', 'The number (√' + a + ' + √' + b + ')² is equal to:']);
        const c0 = { v: tot, text: fmt.int(tot) };
        const cands = [{ v: a + b, tag: 'rad_nocross' }, { v: a + b + cr, tag: 'rad_halfcross' }, { v: a + b - 2 * cr, tag: 'rad_signcross' }, { v: a * a + b * b, tag: 'rad_sqrad' }].map((q) => Object.assign(q, { text: fmt.int(q.v) }));
        choices = [c0, ...BP.pickDistractors(r, c0, cands, 4, BP.nearFiller(tot, fmt.int, { step: m, min: 1, integer: true }))];
        params = { kind, a, b };
        hint = T('(u + v)² = u² + 2uv + v². Here (√a)² = a and √a · √b = √(ab).', '(u + v)² = u² + 2uv + v². Здесь (√a)² = a и √a · √b = √(ab).');
        sol = sl('(√' + a + ' + √' + b + ')² = ' + a + ' + 2√' + a * b + ' + ' + b + ' = ' + (a + b) + ' + ' + 2 * cr + ' = ' + tot + '.', '(√' + a + ' + √' + b + ')² = ' + a + ' + 2√' + a * b + ' + ' + b + ' = ' + (a + b) + ' + ' + 2 * cr + ' = ' + tot + '.',
          [['Squares: (√' + a + ')² = ' + a + ' and (√' + b + ')² = ' + b + '.', 'Квадраты: (√' + a + ')² = ' + a + ' и (√' + b + ')² = ' + b + '.'], ['Middle term: 2 · √' + a + ' · √' + b + ' = 2√' + a * b + ' = 2 · ' + cr + ' = ' + 2 * cr + '.', 'Средний член: 2 · √' + a + ' · √' + b + ' = 2√' + a * b + ' = 2 · ' + cr + ' = ' + 2 * cr + '.'], ['Total: ' + a + ' + ' + b + ' + ' + 2 * cr + ' = ' + tot + '.', 'Итого: ' + a + ' + ' + b + ' + ' + 2 * cr + ' = ' + tot + '.']],
          [['The most common trap is (u + v)² = u² + v². The cross term 2uv never disappears.', 'Самая частая ловушка — (u + v)² = u² + v². Удвоенное произведение 2uv никогда не пропадает.'], ['Alternative: √' + a + ' = ' + radT(x, m) + ' and √' + b + ' = ' + radT(y, m) + ', so the sum is ' + radT(x + y, m) + ' and its square is ' + (x + y) * (x + y) + ' · ' + m + ' = ' + tot + '.', 'Другой путь: √' + a + ' = ' + radT(x, m) + ' и √' + b + ' = ' + radT(y, m) + ', сумма ' + radT(x + y, m) + ', её квадрат ' + (x + y) * (x + y) + ' · ' + m + ' = ' + tot + '.']]);
      } else {
        const bp = r.pick([[4, 2], [8, 3], [16, 4], [9, 2], [27, 3], [81, 4], [25, 2], [125, 3], [64, 3], [64, 2], [32, 5]]);
        const base = bp[0], q = bp[1];
        const root = Math.round(Math.pow(base, 1 / q));
        const ps = [1, 2, 3, 4, -1, -2, -3].filter((x) => M.gcd(Math.abs(x), q) === 1 && (Math.abs(x) !== 1 || true));
        const p = r.pick(ps);
        if (Math.abs(p) === 1 && r.chance(0.5)) throw new Error('retry');
        const sign = p < 0 ? fmt.MINUS : '';
        const ex = '^(' + sign + Math.abs(p) + '/' + q + ')';
        stem = r.pick(['What is ' + base + ex + '?', 'The value of ' + base + ex + ' is:', 'Evaluate ' + base + ex + '.']);
        const F = BP.F;
        const val = p > 0 ? F(Math.pow(root, p), 1) : F(1, Math.pow(root, -p));
        const c0 = { v: val.val(), text: val.toString() };
        const to = (fr, tag) => ({ v: fr.val(), text: fr.toString(), tag });
        const cands = [to(F(root), 'rad_rootonly'), to(F(Math.pow(base, Math.abs(p)), 1), 'rad_poweronly'), to(F(base * p, q), 'rad_fracmult'), to(p > 0 ? F(1, Math.pow(root, p)) : F(Math.pow(root, -p)), 'rad_recip')];
        choices = [c0, ...BP.pickDistractors(r, c0, cands, 4, (rr) => { const f2 = F(rr.int(1, 30), rr.pick([1, 1, 2, 3])); return { v: f2.val(), text: f2.toString() }; })];
        params = { kind, base, q, p };
        hint = T('a^(p/q) means: take the q-th root first, then raise to the power p.', 'a^(p/q) означает: сначала корень q-й степени, потом степень p.');
        sol = sl(base + ex + ' = (' + base + '^(1/' + q + '))^' + p + ' = ' + root + (p < 0 ? '^(' + p + ')' : fmt.sup(p)) + ' = ' + val.toString() + '.', base + ex + ' = (' + base + '^(1/' + q + '))^' + p + ' = ' + root + (p < 0 ? '^(' + p + ')' : fmt.sup(p)) + ' = ' + val.toString() + '.',
          [['The denominator ' + q + ' of the exponent is a root: ' + base + '^(1/' + q + ') = ' + root + ' (because ' + root + fmt.sup(q) + ' = ' + base + ').', 'Знаменатель ' + q + ' показателя — это корень: ' + base + '^(1/' + q + ') = ' + root + ' (так как ' + root + fmt.sup(q) + ' = ' + base + ').'], ['The numerator ' + p + ' of the exponent is a power: ' + root + '^(' + p + ').', 'Числитель ' + p + ' показателя — это степень: ' + root + '^(' + p + ').'], ['Result: ' + val.toString() + '.', 'Результат: ' + val.toString() + '.']],
          [['A negative exponent means "reciprocal": a^(−n) = 1/a^n. A fractional exponent means "root": a^(1/q) = the q-th root.', 'Отрицательный показатель означает «обратное число»: a^(−n) = 1/a^n. Дробный показатель — «корень»: a^(1/q) — корень q-й степени.'], ['Do the root first: it keeps the numbers small.', 'Сначала берите корень: числа остаются небольшими.']]);
      }
      return { params, stem: T(stem), choices, hint, sol };
    },
    check(p) {
      if (p.kind === 0) {
        const { p: pp, m1, m2, a, b, c } = p;
        // brute force: evaluate with floats via logs, then round
        const logv = a * Math.log(pp) + b * Math.log(Math.pow(pp, m1)) - c * Math.log(Math.pow(pp, m2));
        const val = Math.round(Math.exp(logv));
        const k = Math.round(logv / Math.log(pp));
        const f = (e) => (e >= 0 && e <= 14 ? Math.pow(pp, e) : NaN);
        return { answer: val, mistakes: { rad_base1: f(a + b - m2 * c), rad_base2: f(a + m1 * b - c), rad_base12: f(a + b - c), rad_expval: k } };
      }
      if (p.kind === 1) {
        const { m, cs, sgn } = p;
        const ns = cs.map((c) => c * c * m);
        let ans = 0; ns.forEach((n, i) => (ans += sgn[i] * Math.sqrt(n)));
        const inside = ns.reduce((acc, n, i) => acc + sgn[i] * n, 0);
        const kAll = cs.reduce((a, b) => a + b, 0), kSq = cs.reduce((acc, c, i) => acc + sgn[i] * c * c, 0);
        return { answer: ans, mistakes: { rad_inside: inside > 0 ? Math.sqrt(inside) : NaN, rad_midsign: (cs[0] - sgn[1] * cs[1] + sgn[2] * cs[2]) * Math.sqrt(m), rad_two: (cs[0] + sgn[1] * cs[1]) * Math.sqrt(m), rad_signs: kAll * Math.sqrt(m), rad_sqcoef: kSq * Math.sqrt(m), rad_negsum: -ans } };
      }
      if (p.kind === 2) {
        const { a, b, d } = p;
        return { answer: 1 / (Math.sqrt(a) - Math.sqrt(b)), mistakes: { rad_conj_sign: (Math.sqrt(a) - Math.sqrt(b)) / d, rad_den_plus: (Math.sqrt(a) + Math.sqrt(b)) / (a + b), rad_no_den: Math.sqrt(a) + Math.sqrt(b), rad_den_sqrt: (Math.sqrt(a) + Math.sqrt(b)) / Math.sqrt(d) } };
      }
      if (p.kind === 3) {
        const { a, b } = p;
        const v = Math.pow(Math.sqrt(a) + Math.sqrt(b), 2);
        return { answer: Math.round(v), mistakes: { rad_nocross: a + b, rad_halfcross: a + b + Math.sqrt(a * b), rad_signcross: a + b - 2 * Math.sqrt(a * b), rad_sqrad: a * a + b * b } };
      }
      const { base, q, p: pw } = p;
      const v = Math.pow(base, pw / q);
      const root = Math.pow(base, 1 / q);
      return { answer: v, mistakes: { rad_rootonly: Math.round(root), rad_poweronly: Math.pow(base, Math.abs(pw)), rad_fracmult: (base * pw) / q, rad_recip: 1 / v } };
    },
  });

  // ---------- Divisibility, primes, gcd and lcm ----------
  BP.mistake('dv_product', 'multiplied the two numbers instead of taking the least common multiple', 'перемножили числа вместо наименьшего общего кратного');
  BP.mistake('dv_gcd', 'used the greatest common divisor where the least common multiple was needed (or the reverse)', 'взяли НОД там, где нужно НОК (или наоборот)');
  BP.mistake('dv_sum', 'added the two numbers', 'сложили два числа');
  BP.mistake('dv_max', 'took the larger of the two numbers only', 'взяли только большее из двух чисел');
  BP.mistake('dv_no_start', 'did not count the starting moment', 'не посчитали начальный момент');
  BP.mistake('dv_one', 'counted the events of one line only', 'посчитали события только одной линии');
  BP.mistake('dv_lcm', 'gave the least common multiple instead of the greatest common divisor', 'дали НОК вместо НОД');
  BP.mistake('dv_min', 'gave the smaller of the two numbers', 'дали меньшее из двух чисел');
  BP.mistake('dv_diff', 'gave the difference of the two numbers', 'дали разность двух чисел');
  BP.mistake('dv_half', 'gave a common divisor that is not the greatest one', 'дали общий делитель, но не наибольший');
  BP.mistake('dv_half_len', 'used a shorter common length and got too many pieces', 'взяли более короткий общий кусок и получили слишком много кусков');
  BP.mistake('dv_next', 'took the second number of the sequence instead of the smallest', 'взяли второе число последовательности вместо наименьшего');
  BP.mistake('dv_extra_two', 'counted two composite numbers as primes', 'посчитали два составных числа простыми');
  BP.mistake('dv_miss_two', 'missed two primes', 'пропустили два простых числа');
  BP.mistake('dv_comp', 'used 9 minus the correct digit', 'взяли 9 минус верная цифра');
  BP.mistake('dv_lastdigit', 'used the last digit of the digit sum', 'взяли последнюю цифру суммы цифр');
  BP.mistake('dv_off3', 'was off by 3 (confused the rule for 9 with the rule for 3)', 'ошиблись на 3 (перепутали признак на 9 с признаком на 3)');
  BP.mistake('dv_len', 'gave the length of one piece instead of the number of pieces', 'дали длину одного куска вместо числа кусков');
  BP.mistake('dv_plus1', 'added one extra piece (counted cuts and pieces alike)', 'прибавили лишний кусок (перепутали разрезы и куски)');
  BP.mistake('dv_pieces_one', 'counted the pieces of only one ribbon', 'посчитали куски только одной ленты');
  BP.mistake('dv_pieces_sum_min', 'divided the total by the shorter length', 'поделили общую длину на меньшую длину');
  BP.mistake('dv_lcm_only', 'gave the least common multiple (forgot to add the remainder)', 'дали НОК (забыли прибавить остаток)');
  BP.mistake('dv_prod_r', 'used the product of the divisors plus the remainder', 'взяли произведение делителей плюс остаток');
  BP.mistake('dv_short', 'subtracted the remainder from the least common multiple', 'вычли остаток из НОК');
  BP.mistake('dv_times_r', 'multiplied the least common multiple by the remainder', 'умножили НОК на остаток');
  BP.mistake('dv_rem', 'gave the remainder of the digit sum itself', 'дали остаток от суммы цифр');
  BP.mistake('dv_by3', 'found the digit that makes the number divisible by 3 only', 'нашли цифру, при которой число делится только на 3');
  BP.mistake('dv_zero', 'assumed the unknown digit is 0', 'решили, что неизвестная цифра равна 0');
  BP.mistake('dv_alt', 'used the rule for 11 (alternating sum) instead of the rule for 9', 'применили признак делимости на 11 вместо признака на 9');
  BP.mistake('dv_sum_exp', 'added the exponents', 'сложили показатели степеней');
  BP.mistake('dv_prod_exp', 'multiplied the exponents (without adding 1)', 'перемножили показатели (не прибавив 1)');
  BP.mistake('dv_nprimes', 'counted the distinct prime factors', 'посчитали различные простые множители');
  BP.mistake('dv_sum_plus1', 'added the exponents plus 1 instead of multiplying', 'сложили (показатели + 1) вместо перемножения');
  BP.mistake('dv_forgot7', 'treated multiples of 7 as primes', 'приняли кратные 7 за простые');
  BP.mistake('dv_odd_not3', 'counted every odd number not divisible by 3', 'посчитали все нечётные числа, не делящиеся на 3');
  BP.mistake('dv_miss_one', 'missed one prime', 'пропустили одно простое число');
  BP.mistake('dv_extra_one', 'counted one composite number as prime', 'посчитали одно составное число простым');

  const isPrime = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
  BP.register({
    id: 'num.divisibility',
    topic: 'numbers',
    type: T('Divisibility, primes, gcd and lcm', 'Делимость, простые числа, НОД и НОК'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? [0, 1, 5] : diff === 2 ? [0, 1, 2, 5] : [2, 3, 4, 0, 1]);
      let params, stem, ans, list, show = (v) => fmt.num(v, 2), hint, sol, step = 2, choices;
      if (kind === 0) {
        const pr = r.pick([[12, 18], [18, 24], [15, 20], [20, 30], [8, 12], [10, 25], [14, 21], [16, 24], [9, 15], [12, 20], [6, 8], [30, 45]]);
        const [a, b] = r.chance(0.5) ? pr : [pr[1], pr[0]];
        const g = M.gcd(a, b), L = (a * b) / g;
        const ask = r.pick(['min', 'time', 'count']);
        if (ask === 'min') {
          stem = r.pick(['Two buses leave the station together. The first leaves every ' + a + ' minutes and the second every ' + b + ' minutes. After how many minutes do they next leave together?', 'A lighthouse flashes every ' + a + ' seconds and another one every ' + b + ' seconds. They have just flashed together. After how many seconds will they flash together again?']);
          ans = L; show = (v) => fmt.num(v, 2); params = { kind, a, b, ask };
          list = [{ v: a * b, tag: 'dv_product' }, { v: g, tag: 'dv_gcd' }, { v: a + b, tag: 'dv_sum' }, { v: Math.max(a, b), tag: 'dv_max' }];
        } else if (ask === 'time') {
          const t0 = r.int(6, 9) * 60 + r.pick([0, 15, 30, 45]);
          stem = 'Two bus lines start from the same stop at ' + fmtClock(t0) + '. Line 1 runs every ' + a + ' minutes, line 2 every ' + b + ' minutes. At what time do two buses next leave the stop together?';
          ans = t0 + L; show = fmtClock; params = { kind, a, b, ask, t0 };
          list = [{ v: t0 + a * b, tag: 'dv_product' }, { v: t0 + g, tag: 'dv_gcd' }, { v: t0 + a + b, tag: 'dv_sum' }, { v: t0 + Math.max(a, b), tag: 'dv_max' }];
        } else {
          const H = r.pick([3, 4, 6]);
          const tot = H * 60;
          stem = 'Two lights blink together at the start of a ' + H + '-hour show. One blinks every ' + a + ' minutes, the other every ' + b + ' minutes. How many times do they blink together during the show, counting the start (' + H + ' hours = ' + tot + ' minutes, both lights stop at the end)?';
          ans = Math.floor(tot / L) + 1; show = (v) => fmt.num(v, 2); params = { kind, a, b, ask, H };
          list = [{ v: Math.floor(tot / L), tag: 'dv_no_start' }, { v: Math.floor(tot / a) + 1, tag: 'dv_one' }, { v: Math.floor(tot / (a * b)) + 1, tag: 'dv_product' }, { v: Math.floor(tot / g) + 1, tag: 'dv_gcd' }];
        }
        hint = T('"Together again" means a common multiple; the first time is the LEAST common multiple.', '«Снова вместе» — это общее кратное; первый раз — НАИМЕНЬШЕЕ общее кратное.');
        sol = sl('lcm(' + a + ', ' + b + ') = ' + L + '.', 'НОК(' + a + ', ' + b + ') = ' + L + '.',
          [['Factorise: ' + a + ' and ' + b + ' have gcd ' + g + '.', 'Разложим: НОД(' + a + ', ' + b + ') = ' + g + '.'], ['lcm = ' + a + ' × ' + b + ' ÷ ' + g + ' = ' + L + '.', 'НОК = ' + a + ' × ' + b + ' ÷ ' + g + ' = ' + L + '.'], [ask === 'min' ? 'They coincide again after ' + L + ' units.' : ask === 'time' ? 'Add ' + L + ' minutes to the start time.' : 'Coincidences occur at 0, ' + L + ', ' + 2 * L + ', ... up to the end: ' + ans + ' times.', ask === 'min' ? 'Они совпадут снова через ' + L + ' ед.' : ask === 'time' ? 'Прибавьте ' + L + ' минут ко времени старта.' : 'Совпадения в моменты 0, ' + L + ', ' + 2 * L + ', ... до конца: ' + ans + ' раз.']],
          [['Product of two numbers = gcd × lcm, so lcm = product ÷ gcd. The product itself is only a common multiple, not the least one.', 'Произведение двух чисел = НОД × НОК, значит НОК = произведение ÷ НОД. Само произведение — лишь общее кратное, но не наименьшее.'], ['Check: ' + L + ' ÷ ' + a + ' = ' + L / a + ' and ' + L + ' ÷ ' + b + ' = ' + L / b + ' are whole numbers.', 'Проверка: ' + L + ' ÷ ' + a + ' = ' + L / a + ' и ' + L + ' ÷ ' + b + ' = ' + L / b + ' — целые.']]);
        choices = mkNum(r, ans, list, show, ask === 'time' ? 5 : 3, 1);
      } else if (kind === 1) {
        const pr = r.pick([[84, 126], [48, 72], [60, 90], [120, 180], [72, 108], [96, 144], [45, 75], [64, 96], [150, 210]]);
        const [a, b] = pr; const g = M.gcd(a, b);
        const askLen = r.chance(0.5);
        const item = r.pick(['ribbons', 'planks', 'ropes']);
        if (askLen) {
          stem = 'Two ' + item + ' of ' + a + ' cm and ' + b + ' cm are cut, without waste, into pieces of equal length, as long as possible. What is the length of each piece, in cm?';
          ans = g; list = [{ v: (a * b) / g, tag: 'dv_lcm' }, { v: Math.min(a, b), tag: 'dv_min' }, { v: Math.abs(a - b), tag: 'dv_diff' }, { v: a + b, tag: 'dv_sum' }, { v: g / 2, tag: 'dv_half' }];
        } else {
          stem = 'Two ' + item + ' of ' + a + ' cm and ' + b + ' cm are cut, without waste, into pieces of equal length, as long as possible. How many pieces are obtained in total?';
          ans = (a + b) / g; list = [{ v: a / g, tag: 'dv_pieces_one' }, { v: (a + b) / Math.min(a, b), tag: 'dv_pieces_sum_min' }, { v: (a * b) / g / g, tag: 'dv_product' }, { v: g, tag: 'dv_len' }, { v: (a + b) / g + 1, tag: 'dv_plus1' }, { v: (a + b) / (g / 2), tag: 'dv_half_len' }];
        }
        params = { kind, a, b, askLen };
        hint = T('The piece length must divide both lengths exactly: it is a common divisor.', 'Длина куска должна нацело делить обе длины: это общий делитель.');
        sol = sl('gcd(' + a + ', ' + b + ') = ' + g + (askLen ? ' cm.' : '; pieces = ' + a / g + ' + ' + b / g + ' = ' + (a + b) / g + '.'), 'НОД(' + a + ', ' + b + ') = ' + g + (askLen ? ' см.' : '; кусков = ' + a / g + ' + ' + b / g + ' = ' + (a + b) / g + '.'),
          [['Factorise both numbers and keep the common prime factors: gcd = ' + g + '.', 'Разложите оба числа и оставьте общие простые множители: НОД = ' + g + '.'], ['Longest equal piece = ' + g + ' cm.', 'Самый длинный равный кусок = ' + g + ' см.'], [askLen ? 'Check: ' + a + ' ÷ ' + g + ' = ' + a / g + ' and ' + b + ' ÷ ' + g + ' = ' + b / g + '.' : 'Pieces: ' + a + ' ÷ ' + g + ' = ' + a / g + ' and ' + b + ' ÷ ' + g + ' = ' + b / g + ', total ' + (a + b) / g + '.', askLen ? 'Проверка: ' + a + ' ÷ ' + g + ' = ' + a / g + ' и ' + b + ' ÷ ' + g + ' = ' + b / g + '.' : 'Куски: ' + a + ' ÷ ' + g + ' = ' + a / g + ' и ' + b + ' ÷ ' + g + ' = ' + b / g + ', всего ' + (a + b) / g + '.']],
          [['"Cut into equal pieces" asks for a common DIVISOR (gcd); "meet again" asks for a common MULTIPLE (lcm). Decide which one before computing.', '«Разрезать на равные части» — это общий ДЕЛИТЕЛЬ (НОД); «снова встретятся» — общее КРАТНОЕ (НОК). Определите, что нужно, до вычислений.'], ['Euclid: gcd(' + a + ', ' + b + ') = gcd(' + Math.min(a, b) + ', ' + Math.abs(a - b) + ') ... until it stops at ' + g + '.', 'Евклид: НОД(' + a + ', ' + b + ') = НОД(' + Math.min(a, b) + ', ' + Math.abs(a - b) + ') ... пока не дойдём до ' + g + '.']]);
        choices = mkNum(r, ans, list, (v) => fmt.num(v, 2), 3, 1);
      } else if (kind === 2) {
        const ds = r.pick([[4, 6], [4, 6, 10], [6, 8], [5, 6, 8], [3, 4, 5], [6, 9], [8, 12], [4, 10, 15]]);
        const rem = r.int(1, Math.min(...ds) - 1);
        const L = ds.reduce((x, y) => M.lcm(x, y), 1);
        stem = r.pick(['What is the smallest positive integer that leaves remainder ' + rem + ' when divided by each of ' + ds.join(', ') + '?', 'The smallest number greater than ' + rem + ' that gives remainder ' + rem + ' when divided by ' + ds.slice(0, -1).join(', ') + ' and by ' + ds[ds.length - 1] + ' is:']);
        ans = L + rem; params = { kind, ds, rem };
        list = [{ v: L, tag: 'dv_lcm_only' }, { v: ds.reduce((x, y) => x * y, 1) + rem, tag: 'dv_prod_r' }, { v: L - rem, tag: 'dv_short' }, { v: L * rem, tag: 'dv_times_r' }, { v: 2 * L + rem, tag: 'dv_next' }];
        hint = T('Subtract the remainder: n − ' + rem + ' must be a common multiple.', 'Вычтите остаток: n − ' + rem + ' должно быть общим кратным.');
        sol = sl('n − ' + rem + ' = lcm(' + ds.join(', ') + ') = ' + L + ', so n = ' + (L + rem) + '.', 'n − ' + rem + ' = НОК(' + ds.join(', ') + ') = ' + L + ', значит n = ' + (L + rem) + '.',
          [['If n leaves remainder ' + rem + ' for each divisor, then n − ' + rem + ' is divisible by all of them.', 'Если n даёт остаток ' + rem + ' при делении на каждый делитель, то n − ' + rem + ' делится на все они.'], ['The smallest such multiple is lcm(' + ds.join(', ') + ') = ' + L + '.', 'Наименьшее такое кратное — НОК(' + ds.join(', ') + ') = ' + L + '.'], ['n = ' + L + ' + ' + rem + ' = ' + (L + rem) + '.', 'n = ' + L + ' + ' + rem + ' = ' + (L + rem) + '.']],
          [['The remainder must be smaller than every divisor, which holds here (' + rem + ' < ' + Math.min(...ds) + ').', 'Остаток должен быть меньше каждого делителя, и здесь это так (' + rem + ' < ' + Math.min(...ds) + ').'], ['Check: ' + ds.map((d) => (L + rem) + ' = ' + d + ' × ' + Math.floor((L + rem) / d) + ' + ' + rem).join('; ') + '.', 'Проверка: ' + ds.map((d) => (L + rem) + ' = ' + d + ' × ' + Math.floor((L + rem) / d) + ' + ' + rem).join('; ') + '.']]);
        choices = mkNum(r, ans, list, (v) => fmt.num(v, 2), Math.max(2, Math.round(L * 0.1)), 1);
      } else if (kind === 3) {
        let digs, pos, d0;
        for (let t = 0; t < 100; t++) { digs = [r.int(1, 9), 0, r.int(0, 9), r.int(0, 9)]; pos = 1; const s = digs[0] + digs[2] + digs[3]; if (s % 9 !== 0) { d0 = (9 - (s % 9)) % 9; break; } d0 = -1; }
        if (d0 < 0) throw new Error('retry');
        const s = digs[0] + digs[2] + digs[3];
        const numStr = digs[0] + 'd' + digs[2] + digs[3];
        stem = r.pick(['For which digit d is the four-digit number ' + numStr + ' divisible by 9?', 'The digit d makes the number ' + numStr + ' a multiple of 9. Then d =']);
        ans = d0; params = { kind, digs };
        const mk3 = []; for (let d = 0; d <= 9; d++) if ((s + d) % 3 === 0) { mk3.push(d); }
        const alt = []; for (let d = 0; d <= 9; d++) if ((digs[0] - d + digs[2] - digs[3]) % 11 === 0) alt.push(d);
        list = [{ v: s % 9, tag: 'dv_rem' }, { v: mk3[0], tag: 'dv_by3' }, { v: 0, tag: 'dv_zero' }, { v: alt.length ? alt[0] : NaN, tag: 'dv_alt' }, { v: 9 - d0, tag: 'dv_comp' }, { v: s % 10, tag: 'dv_lastdigit' }, { v: (d0 + 3) % 9, tag: 'dv_off3' }];
        hint = T('A number is divisible by 9 when the sum of its digits is.', 'Число делится на 9, если на 9 делится сумма его цифр.');
        sol = sl('Digit sum = ' + s + ' + d must be a multiple of 9, so d = ' + d0 + '.', 'Сумма цифр = ' + s + ' + d должна делиться на 9, значит d = ' + d0 + '.',
          [['Known digits add up to ' + digs[0] + ' + ' + digs[2] + ' + ' + digs[3] + ' = ' + s + '.', 'Известные цифры дают ' + digs[0] + ' + ' + digs[2] + ' + ' + digs[3] + ' = ' + s + '.'], ['We need ' + s + ' + d to be a multiple of 9: the next multiple is ' + (s + d0) + '.', 'Нужно, чтобы ' + s + ' + d делилось на 9: ближайшее кратное — ' + (s + d0) + '.'], ['d = ' + (s + d0) + ' − ' + s + ' = ' + d0 + '.', 'd = ' + (s + d0) + ' − ' + s + ' = ' + d0 + '.']],
          [['The rule for 9 uses the digit sum; for 3 the same sum must be a multiple of 3; for 11 the alternating sum of digits is used.', 'Признак на 9 использует сумму цифр; на 3 та же сумма должна делиться на 3; на 11 берётся знакочередующаяся сумма.'], ['Check: ' + numStr.replace('d', d0) + ' ÷ 9 = ' + Number(numStr.replace('d', d0)) / 9 + '.', 'Проверка: ' + numStr.replace('d', d0) + ' ÷ 9 = ' + Number(numStr.replace('d', d0)) / 9 + '.']]);
        choices = (() => { const c = { v: d0, text: 'd = ' + d0 }; const cs = list.filter((x) => Number.isFinite(x.v) && x.v >= 0 && x.v <= 9).map((x) => Object.assign(x, { text: 'd = ' + x.v })); return [c, ...BP.pickDistractors(r, c, cs, 4, (rr) => { const q = rr.int(0, 9); return { v: q, text: 'd = ' + q }; })]; })();
      } else if (kind === 4) {
        const ex = r.pick([[3, 2, 0], [2, 2, 1], [3, 1, 1], [4, 2, 0], [2, 1, 2], [3, 2, 1], [5, 1, 0], [1, 2, 2], [4, 1, 1], [2, 3, 0]]);
        const [a, b, c] = ex; const N = Math.pow(2, a) * Math.pow(3, b) * Math.pow(5, c);
        stem = r.pick(['How many positive divisors does ' + N + ' have?', 'The number of positive integers that divide ' + N + ' exactly is:']);
        const es = [a, b, c].filter((x) => x > 0);
        ans = es.reduce((x, y) => x * (y + 1), 1); params = { kind, N };
        list = [{ v: es.reduce((x, y) => x + y, 0), tag: 'dv_sum_exp' }, { v: es.reduce((x, y) => x * y, 1), tag: 'dv_prod_exp' }, { v: es.length, tag: 'dv_nprimes' }, { v: es.reduce((x, y) => x + y + 1, 0), tag: 'dv_sum_plus1' }];
        hint = T('Factorise into primes, then add 1 to each exponent and multiply.', 'Разложите на простые множители, прибавьте 1 к каждому показателю и перемножьте.');
        const fac = [a ? '2' + fmt.sup(a) : '', b ? '3' + fmt.sup(b) : '', c ? '5' + fmt.sup(c) : ''].filter(Boolean).join(' · ');
        sol = sl(N + ' = ' + fac + ', so the number of divisors is ' + es.map((e) => '(' + e + ' + 1)').join(' × ') + ' = ' + ans + '.', N + ' = ' + fac + ', значит число делителей ' + es.map((e) => '(' + e + ' + 1)').join(' × ') + ' = ' + ans + '.',
          [['Prime factorisation: ' + N + ' = ' + fac + '.', 'Разложение на простые: ' + N + ' = ' + fac + '.'], ['A divisor chooses an exponent from 0 to e for each prime: e + 1 choices.', 'Делитель выбирает для каждого простого показатель от 0 до e: e + 1 вариант.'], ['Total: ' + es.map((e) => e + 1).join(' × ') + ' = ' + ans + '.', 'Итого: ' + es.map((e) => e + 1).join(' × ') + ' = ' + ans + '.']],
          [['The "+1" accounts for the exponent 0 (the prime is not used). Forgetting it gives the number of non-trivial prime-power choices, not divisors.', '«+1» учитывает показатель 0 (простое число не используется). Без него получается не число делителей.'], ['1 and N itself are included in the count.', '1 и само N входят в подсчёт.']]);
        choices = mkNum(r, ans, list, (v) => fmt.num(v, 2), 2, 1);
      } else {
        const lo = r.pick([10, 20, 30, 40, 50, 60, 70, 80]), hi = lo + r.pick([20, 30]);
        const pr = []; for (let n = lo + 1; n < hi; n++) if (isPrime(n)) pr.push(n);
        const cnt = pr.length;
        let f7 = 0, on3 = 0; for (let n = lo + 1; n < hi; n++) { if (n % 2 && n % 3 && n % 5) f7++; if (n % 2 && n % 3) on3++; }
        stem = r.pick(['How many prime numbers are there between ' + lo + ' and ' + hi + '?', 'The number of primes strictly between ' + lo + ' and ' + hi + ' is:']);
        ans = cnt; params = { kind, lo, hi };
        list = [{ v: f7, tag: 'dv_forgot7' }, { v: on3, tag: 'dv_odd_not3' }, { v: cnt - 1, tag: 'dv_miss_one' }, { v: cnt + 1, tag: 'dv_extra_one' }, { v: cnt + 2, tag: 'dv_extra_two' }, { v: cnt - 2, tag: 'dv_miss_two' }];
        hint = T('Cross out multiples of 2, 3, 5 and 7: any composite number below 100 has a prime factor of at most 7.', 'Вычеркните кратные 2, 3, 5 и 7: у составного числа до 100 есть простой делитель не больше 7.');
        sol = sl('The primes are ' + pr.join(', ') + ': ' + cnt + ' of them.', 'Простые числа: ' + pr.join(', ') + ' — всего ' + cnt + '.',
          [['Candidates are odd numbers not divisible by 3 or 5.', 'Кандидаты — нечётные числа, не делящиеся на 3 и на 5.'], ['Remove multiples of 7 (e.g. 49, 77, 91).', 'Уберите кратные 7 (например, 49, 77, 91).'], ['What remains: ' + pr.join(', ') + ' → ' + cnt + '.', 'Остаются: ' + pr.join(', ') + ' → ' + cnt + '.']],
          [['Up to 100 it is enough to test divisibility by 2, 3, 5, 7, because 11² = 121 > 100.', 'До 100 достаточно проверить делимость на 2, 3, 5, 7, так как 11² = 121 > 100.'], ['The usual trap is leaving 49, 77 or 91 in the list.', 'Типичная ловушка — оставить в списке 49, 77 или 91.']]);
        choices = mkNum(r, ans, list, (v) => fmt.num(v, 2), 1, 0);
      }
      return { params, stem: T(stem), choices, hint, sol };
    },
    check: wrapCheck((p) => {
      const R = (o) => o;
      if (p.kind === 0) {
        const { a, b, ask } = p;
        let L = 0; for (let t = 1; t <= a * b; t++) if (t % a === 0 && t % b === 0) { L = t; break; }
        let g = 0; for (let t = 1; t <= Math.min(a, b); t++) if (a % t === 0 && b % t === 0) g = t;
        if (ask === 'min') return R({ answer: L, mistakes: { dv_product: a * b, dv_gcd: g, dv_sum: a + b, dv_max: Math.max(a, b) } });
        if (ask === 'time') return R({ answer: p.t0 + L, mistakes: { dv_product: p.t0 + a * b, dv_gcd: p.t0 + g, dv_sum: p.t0 + a + b, dv_max: p.t0 + Math.max(a, b) } });
        const tot = p.H * 60; let n = 0; for (let t = 0; t <= tot; t++) if (t % a === 0 && t % b === 0) n++;
        return { answer: n, mistakes: { dv_no_start: n - 1, dv_one: Math.floor(tot / a) + 1, dv_product: Math.floor(tot / (a * b)) + 1, dv_gcd: Math.floor(tot / g) + 1 } };
      }
      if (p.kind === 1) {
        const { a, b, askLen } = p;
        let g = 0; for (let t = 1; t <= Math.min(a, b); t++) if (a % t === 0 && b % t === 0) g = t;
        const L = (a * b) / g;
        if (askLen) return { answer: g, mistakes: { dv_lcm: L, dv_min: Math.min(a, b), dv_diff: Math.abs(a - b), dv_sum: a + b, dv_half: g / 2 } };
        return { answer: (a + b) / g, mistakes: { dv_pieces_one: a / g, dv_pieces_sum_min: (a + b) / Math.min(a, b), dv_product: (a * b) / g / g, dv_len: g, dv_plus1: (a + b) / g + 1, dv_half_len: (a + b) / (g / 2) } };
      }
      if (p.kind === 2) {
        const { ds, rem } = p;
        let n = rem + 1; while (!ds.every((d) => n % d === rem)) n++;
        const L = n - rem;
        return { answer: n, mistakes: { dv_lcm_only: L, dv_prod_r: ds.reduce((x, y) => x * y, 1) + rem, dv_short: L - rem, dv_times_r: L * rem, dv_next: 2 * L + rem } };
      }
      if (p.kind === 3) {
        const { digs } = p;
        const val = (d) => Number('' + digs[0] + d + digs[2] + digs[3]);
        let d0 = -1; for (let d = 0; d <= 9; d++) if (val(d) % 9 === 0) d0 = d;
        const s = digs[0] + digs[2] + digs[3];
        let b3 = -1; for (let d = 9; d >= 0; d--) if (val(d) % 3 === 0) b3 = d;
        let a11 = NaN; for (let d = 9; d >= 0; d--) if (val(d) % 11 === 0) a11 = d;
        return { answer: d0, mistakes: { dv_rem: s % 9, dv_by3: b3, dv_zero: 0, dv_alt: a11, dv_comp: 9 - d0, dv_lastdigit: s % 10, dv_off3: (d0 + 3) % 9 } };
      }
      if (p.kind === 4) {
        const N = p.N; let cnt = 0; for (let d = 1; d <= N; d++) if (N % d === 0) cnt++;
        const ex = []; let m = N; for (const q of [2, 3, 5]) { let e = 0; while (m % q === 0) { m /= q; e++; } if (e) ex.push(e); }
        return { answer: cnt, mistakes: { dv_sum_exp: ex.reduce((x, y) => x + y, 0), dv_prod_exp: ex.reduce((x, y) => x * y, 1), dv_nprimes: ex.length, dv_sum_plus1: ex.reduce((x, y) => x + y + 1, 0) } };
      }
      const { lo, hi } = p;
      let cnt = 0, f7 = 0, on3 = 0;
      for (let n = lo + 1; n < hi; n++) { let pr = n > 1; for (let d = 2; d < n; d++) if (n % d === 0) { pr = false; break; } if (pr) cnt++; if (n % 2 && n % 3 && n % 5) f7++; if (n % 2 && n % 3) on3++; }
      return { answer: cnt, mistakes: { dv_forgot7: f7, dv_odd_not3: on3, dv_miss_one: cnt - 1, dv_extra_one: cnt + 1, dv_extra_two: cnt + 2, dv_miss_two: cnt - 2 } };
    }),
  });
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
