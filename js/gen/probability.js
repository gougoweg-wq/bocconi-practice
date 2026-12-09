/* Probability templates: dice, draws without replacement, adding balls to reach a target, independent events,
   conditional probability from a two-way table, Bayes with a base rate, binomial, union rule.
   Fractions are canonical numbers (v = n/d) displayed through BP.F(n, d).toString(). Answers are recomputed in
   check() by exhaustive enumeration with exact fractions. */
(function (BP) {
  'use strict';
  const { T, fmt, S, F } = BP;
  const { fact, nCr } = BP.m;
  const sol = (sh, st, de) => S(T(sh[0], sh[1]), st.map((x) => T(x[0], x[1])), de.map((x) => T(x[0], x[1])));
  const N = fmt.int;
  const okNum = (v) => typeof v !== 'number' || (isFinite(v) && v >= 0 && Number.isInteger(v));
  function pack(r, ans, cands, show, opts = {}) {
    const ok = opts.ok || okNum;
    const c = { v: ans, text: show(ans) };
    const cs = cands.filter(([v]) => v !== undefined && v !== null && ok(v)).map(([v, tag]) => ({ v, tag, text: show(v) }));
    const filler = opts.filler || BP.nearFiller(ans, show, { step: opts.step || Math.max(1, Math.round(Math.abs(ans) * 0.1)), min: 0, integer: true });
    return [c, ...BP.pickDistractors(r, c, cs, 4, filler)];
  }
  function packF(r, ans, cands) {
    const c = { v: ans.val(), text: ans.toString() };
    const cs = cands.filter(([f]) => f && f.d > 0 && f.n > 0 && f.n <= f.d).map(([f, tag]) => ({ v: f.val(), tag, text: f.toString() }));
    const filler = (rr, k) => {
      const dd = ans.d * (k > 30 ? 2 : 1);
      const nn = Math.round(ans.val() * dd) + rr.intNot(-3, 3, [0]);
      if (nn <= 0 || nn >= dd) return null;
      const f = F(nn, dd);
      return { v: f.val(), text: f.toString() };
    };
    return [c, ...BP.pickDistractors(r, c, cs, 4, filler)];
  }
  const fromObjF = (o) => Object.entries(o).map(([tag, f]) => [f, tag]);
  const valsF = (o) => { const out = {}; for (const [k, f] of Object.entries(o)) out[k] = f.val(); return out; };

  BP.mistake('pr_unordered_36', 'counted unordered pairs (a, b) = (b, a) as one outcome but kept 36 as the total', 'считали пары (a, b) и (b, a) одним исходом, но оставили в знаменателе 36');
  BP.mistake('pr_unordered_all', 'counted only unordered outcomes in both the favourable cases and the total', 'считали только неупорядоченные исходы и в благоприятных, и во всех');
  BP.mistake('pr_sums_equal', 'treated all possible sums as equally likely', 'считали все возможные суммы равновероятными');
  BP.mistake('pr_added_faces', 'used the number of faces of both dice added (12) as the total', 'взяли в знаменателе сумму числа граней двух кубиков (12)');
  BP.mistake('pr_complement', 'gave the probability of the opposite event', 'дали вероятность противоположного события');
  BP.mistake('pr_with_repl', 'treated the draws as with replacement', 'считали извлечения с возвращением');
  BP.mistake('pr_forgot_other', 'counted only one of the favourable colour combinations', 'учли только одну из благоприятных комбинаций цветов');
  BP.mistake('pr_one_order', 'counted only one order of the colours (red then blue) and forgot the other', 'учли только один порядок цветов (сначала красный, потом синий) и забыли другой');
  BP.mistake('pr_first_only', 'used only the probability of the first draw', 'взяли только вероятность первого извлечения');
  BP.mistake('pr_added_probs', 'added the probabilities instead of multiplying them', 'сложили вероятности вместо того, чтобы перемножить');
  BP.mistake('pr_unordered_comb', 'used combinations in the favourable cases but ordered draws in the total', 'взяли сочетания в числителе, а упорядоченные выборки в знаменателе');
  BP.mistake('pr_shrinking_third', 'let the probability of the third draw shrink as if the first two were known to be red', 'уменьшали вероятность третьего извлечения так, будто первые два шара красные');
  BP.mistake('pr_counts_not_prob', 'gave the number of favourable objects instead of the probability', 'дали число благоприятных объектов вместо вероятности');
  BP.mistake('pr_denominator_fixed', 'forgot that the total number of balls also changes', 'забыли, что общее число шаров тоже меняется');
  BP.mistake('pr_final_red', 'gave the final number of red balls instead of the number added', 'дали итоговое число красных шаров вместо числа добавленных');
  BP.mistake('pr_final_total', 'gave the final total number of balls instead of the number added', 'дали итоговое общее число шаров вместо числа добавленных');
  BP.mistake('pr_wrong_colour', 'solved the problem for adding/removing the other colour', 'решили задачу для добавления/удаления шаров другого цвета');
  BP.mistake('pr_target_complement', 'used the complementary target probability', 'взяли дополнительную целевую вероятность');
  BP.mistake('pr_added', 'added the probabilities of events that are not mutually exclusive', 'сложили вероятности событий, которые не исключают друг друга');
  BP.mistake('pr_product_only', 'multiplied the probabilities and stopped (missed the other cases)', 'перемножили вероятности и остановились (пропустили остальные случаи)');
  BP.mistake('pr_gave_none', 'gave the probability that none of the events happens', 'дали вероятность того, что не случится ни одно из событий');
  BP.mistake('pr_all', 'gave the probability that all events happen', 'дали вероятность того, что произойдут все события');
  BP.mistake('pr_gave_exactly_one', 'gave the probability of exactly one event', 'дали вероятность ровно одного события');
  BP.mistake('pr_gave_both', 'gave the probability of both events', 'дали вероятность обоих событий');
  BP.mistake('pr_union_for_indep', 'forgot to subtract the overlap in the union', 'не вычли пересечение в объединении');
  BP.mistake('pr_reverse_cond', 'reversed the condition (answered P(B | A) instead of P(A | B))', 'перепутали условие (дали P(B | A) вместо P(A | B))');
  BP.mistake('pr_joint', 'divided by the grand total instead of the conditioning group', 'разделили на общее число вместо числа в условной группе');
  BP.mistake('pr_marginal', 'gave the unconditional probability of the event', 'дали безусловную вероятность события');
  BP.mistake('pr_wrong_group', 'divided by the wrong row or column total', 'разделили на итог не той строки или столбца');
  BP.mistake('pr_union_sum', 'added the two marginal probabilities without removing the overlap', 'сложили две маргинальные вероятности и не вычли пересечение');
  BP.mistake('pr_sensitivity', 'gave the test sensitivity (probability of a positive test given the condition)', 'дали чувствительность теста (вероятность положительного результата при наличии состояния)');
  BP.mistake('pr_tp_over_all', 'divided the true positives by everyone, not only by those who tested positive', 'разделили истинно положительных на всех, а не только на получивших положительный результат');
  BP.mistake('pr_prevalence', 'gave the base rate (proportion with the condition in the population)', 'дали долю носителей в популяции (базовую частоту)');
  BP.mistake('pr_ignore_base', 'ignored the base rate and compared the rates only', 'проигнорировали базовую частоту и сравнили только проценты');
  BP.mistake('pr_rates_added', 'added the two rates instead of weighting them by group size', 'сложили две доли вместо взвешивания по размерам групп');
  BP.mistake('pr_false_share', 'gave the share of false positives among positives', 'дали долю ложноположительных среди положительных');
  BP.mistake('pr_final_other', 'gave the final number of balls of the other colour', 'дали итоговое число шаров другого цвета');
  BP.mistake('pr_original_other', 'gave the number of balls of the other colour', 'дали число шаров другого цвета');
  BP.mistake('pr_single', 'gave the probability for a single trial', 'дали вероятность для одного испытания');
  BP.mistake('pr_marginal_col', 'gave the unconditional probability of the other category', 'дали безусловную вероятность другой категории');
  BP.mistake('pr_inverse_ncr', 'took 1 divided by the number of arrangements', 'взяли 1, делённую на число расстановок');
  BP.mistake('pr_forgot_success', 'forgot the final success and counted only the failures before it', 'забыли финальный успех и учли только неудачи перед ним');
  BP.mistake('pr_by_trial_k', 'gave the probability that the first success occurs by trial k at the latest', 'дали вероятность того, что первый успех случится не позже k-го испытания');
  BP.mistake('pr_equalize', 'made the numbers of the two colours equal instead of reaching the target probability', 'уравняли числа шаров двух цветов вместо достижения нужной вероятности');
  BP.mistake('pr_no_ncr', 'forgot the number of ways to place the successes (the binomial coefficient)', 'забыли число способов расположить успехи (биномиальный коэффициент)');
  BP.mistake('pr_only_pk', 'used only the probability of the successes (forgot the failures)', 'взяли только вероятность успехов (забыли про неудачи)');
  BP.mistake('pr_k_over_n', 'used k/n as the probability', 'взяли k/n в качестве вероятности');
  BP.mistake('pr_wrong_power', 'divided the number of favourable sequences by the wrong number of sequences', 'разделили число благоприятных последовательностей не на то число последовательностей');
  BP.mistake('pr_exact_for_atleast', 'computed only the case "exactly k" although "at least k" was asked', 'посчитали только случай «ровно k», хотя спрашивали «не менее k»');
  BP.mistake('pr_exact_plus_one', 'dropped the cases with more than k successes by one term', 'потеряли одно слагаемое из случаев с числом успехов, большим k');
  BP.mistake('pr_gave_first', 'ignored the earlier failures and gave the probability of one trial', 'не учли предыдущие неудачи и дали вероятность одного испытания');
  BP.mistake('pr_independence', 'multiplied P(A) and P(B) although the events are not independent', 'перемножили P(A) и P(B), хотя события не независимы');
  BP.mistake('pr_gave_overlap', 'gave the overlap probability P(A and B)', 'дали вероятность пересечения P(A и B)');
  BP.mistake('pr_gave_A', 'gave P(A) unchanged', 'дали P(A) без изменений');
  BP.mistake('pr_wrong_cond_denominator', 'divided the overlap by P(A) instead of P(B)', 'разделили пересечение на P(A) вместо P(B)');
  BP.mistake('pr_neg_swapped', 'used the sensitivity or specificity for the wrong group', 'использовали чувствительность или специфичность не для той группы');
  BP.mistake('pr_gave_specificity', 'gave the proportion of correct negative results among the healthy', 'дали долю верных отрицательных результатов среди здоровых');
  BP.mistake('pr_gave_fn_rate', 'gave the false-negative rate among those with the condition', 'дали долю ложноотрицательных среди больных');

  // =====================================================================================
  // pr.dice
  // =====================================================================================
  const ways2 = (s) => (s < 2 || s > 12 ? 0 : 6 - Math.abs(s - 7));
  const ways3 = (s) => { let c = 0; for (let x = 1; x <= 6; x++) c += ways2(s - x); return c; };
  const PRIMES = [2, 3, 5, 7, 11];
  function enumDice(nd, pred) {
    let f = 0, tot = 0, u = 0, totU = 0;
    const seen = new Set(), seenAll = new Set(), sumsSat = new Set(), sumsAll = new Set();
    const rec = (arr) => {
      if (arr.length === nd) {
        tot++;
        const sum = arr.reduce((a, b) => a + b, 0), key = arr.slice().sort().join();
        sumsAll.add(sum);
        if (!seenAll.has(key)) { seenAll.add(key); totU++; }
        if (pred(arr)) { f++; sumsSat.add(sum); if (!seen.has(key)) { seen.add(key); u++; } }
        return;
      }
      for (let v = 1; v <= 6; v++) { arr.push(v); rec(arr); arr.pop(); }
    };
    rec([]);
    return { f, tot, u, totU, ns: sumsSat.size, nsAll: sumsAll.size };
  }
  const dicePred = (p) => {
    const { kind, s, k } = p;
    return {
      sum_eq: (a) => a[0] + a[1] === s, sum_ge: (a) => a[0] + a[1] >= s, sum_le: (a) => a[0] + a[1] <= s,
      prime: (a) => PRIMES.includes(a[0] + a[1]), prod_even: (a) => (a[0] * a[1]) % 2 === 0, diff: (a) => Math.abs(a[0] - a[1]) === k,
      first_gt: (a) => a[0] > a[1], max_is: (a) => Math.max(a[0], a[1]) === s, three_sum: (a) => a[0] + a[1] + a[2] === s,
    }[kind];
  };
  function mDice(p, e) {
    const nd = p.kind === 'three_sum' ? 3 : 2;
    const pr = F(e.f, e.tot);
    const uAll = nd === 2 ? 21 : 56;
    return {
      pr_unordered_36: F(e.u, e.tot), pr_unordered_all: F(e.u, uAll), pr_sums_equal: F(e.ns, e.nsAll), pr_added_faces: F(e.f, 6 * nd), pr_complement: F(1, 1).sub(pr),
    };
  }
  BP.register({
    id: 'pr.dice',
    topic: 'probability',
    type: T('Dice probabilities (sums and events)', 'Вероятности с кубиками (суммы и события)'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['sum_eq', 'sum_ge', 'prod_even'] : diff === 2 ? ['sum_eq', 'sum_ge', 'sum_le', 'prime', 'diff', 'max_is', 'first_gt'] : ['prime', 'diff', 'max_is', 'three_sum', 'sum_ge', 'first_gt', 'three_sum']);
      let s = 0, k = 0;
      if (kind === 'sum_eq') s = r.int(2, 12); else if (kind === 'sum_ge') s = r.int(8, 11); else if (kind === 'sum_le') s = r.int(3, 6);
      else if (kind === 'max_is') s = r.int(2, 5); else if (kind === 'diff') k = r.int(1, 3); else if (kind === 'three_sum') s = r.int(5, 15);
      const p = { kind, s, k };
      // closed-form answer
      let fav, tot = 36;
      if (kind === 'sum_eq') fav = ways2(s);
      else if (kind === 'sum_ge') { fav = 0; for (let t = s; t <= 12; t++) fav += ways2(t); }
      else if (kind === 'sum_le') { fav = 0; for (let t = 2; t <= s; t++) fav += ways2(t); }
      else if (kind === 'prime') fav = PRIMES.reduce((a, t) => a + ways2(t), 0);
      else if (kind === 'prod_even') fav = 36 - 9;
      else if (kind === 'diff') fav = 2 * (6 - k);
      else if (kind === 'first_gt') fav = 15;
      else if (kind === 'max_is') fav = 2 * s - 1;
      else { fav = ways3(s); tot = 216; }
      const ans = F(fav, tot);
      const e = enumDice(kind === 'three_sum' ? 3 : 2, dicePred(p));
      const cands = fromObjF(mDice(p, e));
      const dd = kind === 'three_sum' ? 'three fair six-sided dice are rolled' : r.pick(['two fair six-sided dice are rolled', 'a red die and a blue die (both fair, six-sided) are rolled', 'two fair dice are thrown']);
      const stem = {
        sum_eq: 'When ' + dd + ', what is the probability that the sum of the numbers is ' + s + '?',
        sum_ge: 'When ' + dd + ', what is the probability that the sum is at least ' + s + '?',
        sum_le: 'When ' + dd + ', what is the probability that the sum is at most ' + s + '?',
        prime: 'When ' + dd + ', what is the probability that the sum is a prime number?',
        prod_even: 'When ' + dd + ', what is the probability that the product of the two numbers is even?',
        diff: 'When ' + dd + ', what is the probability that the two numbers differ by exactly ' + k + '?',
        first_gt: 'When ' + dd + ', what is the probability that the first number is larger than the second?',
        max_is: 'When ' + dd + ', what is the probability that the larger of the two numbers is exactly ' + s + '? (If the numbers are equal, that number counts as the larger.)',
        three_sum: 'When ' + dd + ', what is the probability that the three numbers add up to ' + s + '?',
      }[kind];
      return {
        params: p, stem: T(stem), choices: packF(r, ans, cands),
        hint: T('List the equally likely outcomes as ordered pairs (first die, second die) and count the favourable ones.', 'Перечислите равновероятные исходы как упорядоченные пары (первый кубик, второй кубик) и сосчитайте благоприятные.'),
        sol: sol([`${fav}/${tot} = ${ans.toString()}.`, `${fav}/${tot} = ${ans.toString()}.`],
          [[`Equally likely outcomes: ${tot} ordered ${tot === 36 ? 'pairs' : 'triples'}.`, `Равновероятные исходы: ${tot} упорядоченных ${tot === 36 ? 'пар' : 'троек'}.`], [`Favourable outcomes: ${fav}.`, `Благоприятные исходы: ${fav}.`], [`Probability: ${fav}/${tot} = ${ans.toString()}.`, `Вероятность: ${fav}/${tot} = ${ans.toString()}.`]],
          [['Different sums are NOT equally likely: 7 can be made in six ways (1+6, 2+5, …) while 2 or 12 can be made in one way only. Always count ordered pairs, because (1, 6) and (6, 1) are different outcomes of two different dice.', 'Разные суммы НЕ равновероятны: 7 получается шестью способами (1+6, 2+5, …), а 2 и 12 — одним. Всегда считайте упорядоченные пары: (1, 6) и (6, 1) — разные исходы двух разных кубиков.'], ['Check with the complement or symmetry: sums s and 14 − s are equally likely.', 'Проверка по дополнению или симметрии: суммы s и 14 − s равновероятны.']]),
      };
    },
    check(p) {
      const e = enumDice(p.kind === 'three_sum' ? 3 : 2, dicePred(p));
      return { answer: e.f / e.tot, mistakes: valsF(mDice(p, e)) };
    },
  });

  // =====================================================================================
  // pr.draws
  // =====================================================================================
  function mDraws(p) {
    const { kind, r: rr, b, n } = p;
    const R = rr, B = b;
    if (kind === 'both_red') return { pr_with_repl: F(R * R, n * n), pr_first_only: F(R, n), pr_added_probs: F(R, n).add(F(R - 1, n - 1)), pr_unordered_comb: F(nCr(R, 2), n * (n - 1)), pr_complement: F(n * (n - 1) - R * (R - 1), n * (n - 1)) };
    if (kind === 'diff') return { pr_one_order: F(R * B, n * (n - 1)), pr_with_repl: F(2 * R * B, n * n), pr_added_probs: F(R, n).add(F(B, n - 1)), pr_first_only: F(R, n), pr_complement: F(R * (R - 1) + B * (B - 1), n * (n - 1)) };
    if (kind === 'same') return { pr_forgot_other: F(R * (R - 1), n * (n - 1)), pr_with_repl: F(R * R + B * B, n * n), pr_added_probs: F(R, n).add(F(B, n)), pr_complement: F(2 * R * B, n * (n - 1)) };
    if (kind === 'third') return { pr_shrinking_third: F(R * (R - 1) * (R - 2), n * (n - 1) * (n - 2)), pr_first_only: F(R * (R - 1), n * (n - 1)), pr_complement: F(B, n), pr_with_repl: F(R * R * R, n * n * n) };
    if (kind === 'card_two') return {
      pr_with_repl: F(p.k * p.k, 52 * 52), pr_first_only: F(p.k, 52), pr_added_probs: F(p.k, 52).add(F(p.k - 1, 51)), pr_unordered_comb: F(nCr(p.k, 2), 52 * 51),
    };
    return { pr_added: F(p.k1 + p.k2, 52), pr_product_only: F(p.k1 * p.k2, 52 * 52), pr_complement: F(52 - p.k1 - p.k2 + p.over, 52), pr_gave_A: F(p.k1, 52) };
  }
  BP.register({
    id: 'pr.draws',
    topic: 'probability',
    type: T('Draws from an urn or a deck (without replacement)', 'Выбор из урны или колоды (без возвращения)'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['both_red', 'card_one', 'diff'] : diff === 2 ? ['both_red', 'diff', 'same', 'card_one', 'card_two'] : ['same', 'third', 'card_two', 'diff', 'card_one', 'third']);
      const R = r.int(3, diff === 1 ? 6 : 8), B = r.int(2, diff === 1 ? 5 : 8), n = R + B;
      const p = { kind, r: R, b: B, n };
      let ans, stem, st;
      const col = r.pick([['red', 'blue'], ['white', 'black'], ['green', 'yellow']]);
      const cont = r.pick(['A bag contains', 'An urn contains', 'A box contains']);
      const base = cont + ' ' + R + ' ' + col[0] + ' and ' + B + ' ' + col[1] + ' balls.';
      if (kind === 'both_red') { ans = F(R * (R - 1), n * (n - 1)); stem = base + ' Two balls are drawn at random, one after the other, without replacement. What is the probability that both are ' + col[0] + '?'; st = [[`First ${col[0]}: ${R}/${n}.`, `Первый ${col[0]}: ${R}/${n}.`], [`Second ${col[0]} (one ${col[0]} and one ball gone): ${R - 1}/${n - 1}.`, `Второй ${col[0]} (ушёл один шар): ${R - 1}/${n - 1}.`], [`Multiply: ${R * (R - 1)}/${n * (n - 1)} = ${ans.toString()}.`, `Перемножим: ${R * (R - 1)}/${n * (n - 1)} = ${ans.toString()}.`]]; }
      else if (kind === 'diff') { ans = F(2 * R * B, n * (n - 1)); stem = base + ' Two balls are drawn at random without replacement. What is the probability that they have different colours?'; st = [[`${col[0]} then ${col[1]}: ${R}/${n} × ${B}/${n - 1} = ${F(R * B, n * (n - 1)).toString()}.`, `${col[0]}, затем ${col[1]}: ${R}/${n} × ${B}/${n - 1} = ${F(R * B, n * (n - 1)).toString()}.`], [`${col[1]} then ${col[0]}: the same value.`, `${col[1]}, затем ${col[0]}: то же значение.`], [`Add both orders: ${ans.toString()}.`, `Складываем оба порядка: ${ans.toString()}.`]]; }
      else if (kind === 'same') { ans = F(R * (R - 1) + B * (B - 1), n * (n - 1)); stem = base + ' Two balls are drawn at random without replacement. What is the probability that both have the same colour?'; st = [[`Both ${col[0]}: ${R * (R - 1)}/${n * (n - 1)}.`, `Оба ${col[0]}: ${R * (R - 1)}/${n * (n - 1)}.`], [`Both ${col[1]}: ${B * (B - 1)}/${n * (n - 1)}.`, `Оба ${col[1]}: ${B * (B - 1)}/${n * (n - 1)}.`], [`Add (exclusive cases): ${ans.toString()}.`, `Складываем (несовместные случаи): ${ans.toString()}.`]]; }
      else if (kind === 'third') { ans = F(R, n); stem = base + ' Three balls are drawn one after the other without replacement and put aside without looking. What is the probability that the THIRD ball drawn is ' + col[0] + '?'; st = [[`By symmetry every position in the sequence is equally likely to hold any particular ball.`, `По симметрии любой шар с равной вероятностью оказывается на любой позиции.`], [`P(third is ${col[0]}) = ${R}/${n} = ${ans.toString()}.`, `P(третий ${col[0]}) = ${R}/${n} = ${ans.toString()}.`]]; }
      else if (kind === 'card_one') {
        const opts = [['a heart or a king', 16, 13, 4, 1], ['a spade or an ace', 16, 13, 4, 1], ['a red card or a queen', 28, 26, 4, 2], ['a face card (jack, queen or king) or a heart', 22, 12, 13, 3], ['a diamond or a number card from 2 to 5', 13 + 12, 13, 16, 4]];
        const [d, fv, k1, k2, over] = r.pick(opts);
        p.k1 = k1; p.k2 = k2; p.over = over; p.cardDesc = d; p.fv = fv;
        ans = F(fv, 52); stem = 'One card is drawn at random from a standard deck of 52 cards. What is the probability of drawing ' + d + '?';
        st = [[`Count the favourable cards without counting any card twice: ${fv}.`, `Считаем благоприятные карты, не считая ни одну дважды: ${fv}.`], [`Probability = ${fv}/52 = ${ans.toString()}.`, `Вероятность = ${fv}/52 = ${ans.toString()}.`]];
      } else {
        const opts = [['hearts', 13], ['aces', 4], ['red cards', 26], ['face cards', 12], ['kings or queens', 8]];
        const [nm, kk] = r.pick(opts); p.k = kk; p.nm = nm;
        ans = F(kk * (kk - 1), 52 * 51); stem = 'Two cards are drawn at random, without replacement, from a standard deck of 52 cards. What is the probability that both are ' + nm + '?';
        st = [[`First card: ${kk}/52.`, `Первая карта: ${kk}/52.`], [`Second card: ${kk - 1}/51.`, `Вторая карта: ${kk - 1}/51.`], [`Multiply: ${ans.toString()}.`, `Перемножим: ${ans.toString()}.`]];
      }
      const cands = fromObjF(mDraws(p));
      return {
        params: p, stem: T(stem), choices: packF(r, ans, cands),
        hint: T('Without replacement the second probability uses the reduced numbers. Multiply for "and", add for exclusive "or".', 'Без возвращения вторая вероятность считается по уменьшенным числам. «И» — умножаем, несовместное «или» — складываем.'),
        sol: sol([`Answer: ${ans.toString()}.`, `Ответ: ${ans.toString()}.`], st, [['Without replacement the draws are dependent: after removing a ball both the number of favourable balls and the total change. With replacement the draws would be independent and you could just square the single-draw probability, which is the trap.', 'Без возвращения извлечения зависимы: после удаления шара меняются и число благоприятных, и общее число. При возвращении извлечения независимы, и можно просто возвести вероятность в степень — в этом ловушка.'], ['For "exactly one of each colour" remember both orders. For "the k-th draw is red" symmetry says the answer is the same as for the first draw.', 'Для «по одному каждого цвета» не забывайте оба порядка. Для «k-й шар красный» по симметрии ответ тот же, что для первого.']]),
      };
    },
    check(p) {
      const { kind } = p;
      let f = 0, tot = 0;
      if (kind === 'card_one') {
        // enumerate a real deck
        const d = p.cardDesc; const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], suits = ['S', 'H', 'D', 'C'];
        for (const s of suits) for (const rk of ranks) {
          tot++;
          const red = s === 'H' || s === 'D', face = ['J', 'Q', 'K'].includes(rk), num25 = ['2', '3', '4', '5'].includes(rk);
          const ok = d === 'a heart or a king' ? s === 'H' || rk === 'K' : d === 'a spade or an ace' ? s === 'S' || rk === 'A' : d === 'a red card or a queen' ? red || rk === 'Q' : d === 'a face card (jack, queen or king) or a heart' ? face || s === 'H' : s === 'D' || num25;
          if (ok) f++;
        }
        return { answer: f / tot, mistakes: valsF(mDraws(p)) };
      }
      if (kind === 'card_two') {
        const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], suits = ['S', 'H', 'D', 'C'];
        const deck = []; for (const s of suits) for (const rk of ranks) deck.push({ s, rk });
        const is = (c) => ({ hearts: c.s === 'H', aces: c.rk === 'A', 'red cards': c.s === 'H' || c.s === 'D', 'face cards': ['J', 'Q', 'K'].includes(c.rk), 'kings or queens': c.rk === 'K' || c.rk === 'Q' }[p.nm]);
        for (let i = 0; i < 52; i++) for (let j = 0; j < 52; j++) if (i !== j) { tot++; if (is(deck[i]) && is(deck[j])) f++; }
        return { answer: f / tot, mistakes: valsF(mDraws(p)) };
      }
      const balls = []; for (let i = 0; i < p.r; i++) balls.push(1); for (let i = 0; i < p.b; i++) balls.push(0);
      const n = balls.length;
      if (kind === 'third') {
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) if (i !== j && j !== k && i !== k) { tot++; if (balls[k]) f++; }
      } else {
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) { tot++; const a = balls[i], b = balls[j]; if (kind === 'both_red' ? a && b : kind === 'diff' ? a !== b : a === b) f++; }
      }
      return { answer: f / tot, mistakes: valsF(mDraws(p)) };
    },
  });

  // =====================================================================================
  // pr.add_balls  (official style: how many balls must be added so that P(red) = target)
  // =====================================================================================
  function mAdd(p) {
    const { kind, r: rr, b, p: pn, q, x } = p, n = rr + b;
    const t = pn / q;
    const R9 = (v) => (Math.abs(v - Math.round(v)) < 1e-9 ? Math.round(v) : v);
    const out = {};
    out.pr_final_red = kind === 'add_red' ? rr + x : kind === 'rem_red' ? rr - x : rr;
    out.pr_final_total = kind === 'add_red' || kind === 'add_other' ? n + x : n - x;
    out.pr_final_other = kind === 'add_other' ? b + x : kind === 'rem_other' ? b - x : b;
    out.pr_original_other = b;
    out.pr_equalize = Math.abs(b - rr);
    if (kind === 'add_red') { out.pr_wrong_colour = rr / t - n; out.pr_denominator_fixed = t * n - rr; out.pr_target_complement = ((1 - t) * n - rr) / t; }
    else if (kind === 'add_other') { out.pr_wrong_colour = (t * n - rr) / (1 - t); out.pr_denominator_fixed = rr / t - b; out.pr_target_complement = rr / (1 - t) - n; }
    else if (kind === 'rem_other') { out.pr_wrong_colour = (rr - t * n) / (1 - t); out.pr_target_complement = n - rr / (1 - t); }
    else { out.pr_wrong_colour = n - rr / t; out.pr_denominator_fixed = rr - t * n; out.pr_target_complement = (rr - (1 - t) * n) / t; }
    for (const k of Object.keys(out)) out[k] = R9(out[k]);
    return out;
  }
  BP.register({
    id: 'pr.add_balls',
    topic: 'probability',
    type: T('Changing a bag to reach a target probability', 'Как изменить урну, чтобы получить нужную вероятность'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['add_red', 'add_other'] : diff === 2 ? ['add_red', 'add_other', 'rem_other'] : ['add_red', 'add_other', 'rem_other', 'rem_red', 'add_red']);
      const targets = diff === 1 ? [[1, 2], [2, 3], [3, 4], [1, 3]] : [[1, 2], [2, 3], [3, 4], [1, 3], [3, 5], [2, 5], [3, 7], [4, 5], [1, 4]];
      let [pn, q] = r.pick(targets);
      let rr, b, x, tries = 0;
      // build a consistent instance: final composition (pn*k red of q*k total)
      for (;;) {
        tries++;
        const k = r.int(2, diff === 1 ? 5 : 8);
        x = r.int(1, diff === 1 ? 6 : 12);
        const Rf = pn * k, Tf = q * k;
        if (kind === 'add_red') { rr = Rf - x; b = Tf - Rf; }
        else if (kind === 'add_other') { rr = Rf; b = Tf - Rf - x; }
        else if (kind === 'rem_other') { rr = Rf; b = Tf - Rf + x; }
        else { rr = Rf + x; b = Tf - Rf; }
        if (rr >= 1 && b >= 1 && F(rr, rr + b).d !== 1 && !(F(rr, rr + b).eq(F(pn, q))) && tries < 200) break;
        if (tries >= 200) return null;
      }
      const p = { kind, r: rr, b, p: pn, q, x };
      const tgt = F(pn, q).toString();
      const col = r.pick(['red', 'green', 'white']), oth = r.pick(['blue', 'yellow', 'black']);
      const base = r.pick(['A bag contains ', 'An urn contains ', 'A box holds ']) + rr + ' ' + col + ' and ' + b + ' ' + oth + ' balls.';
      const stem = {
        add_red: base + ' How many ' + col + ' balls must be added so that the probability of drawing a ' + col + ' ball at random becomes ' + tgt + '?',
        add_other: base + ' How many ' + oth + ' balls must be added so that the probability of drawing a ' + col + ' ball at random becomes ' + tgt + '?',
        rem_other: base + ' How many ' + oth + ' balls must be removed so that the probability of drawing a ' + col + ' ball at random becomes ' + tgt + '?',
        rem_red: base + ' How many ' + col + ' balls must be removed so that the probability of drawing a ' + col + ' ball at random becomes ' + tgt + '?',
      }[kind];
      const eq = { add_red: `(${rr} + x)/(${rr + b} + x) = ${tgt}`, add_other: `${rr}/(${rr + b} + x) = ${tgt}`, rem_other: `${rr}/(${rr + b} − x) = ${tgt}`, rem_red: `(${rr} − x)/(${rr + b} − x) = ${tgt}` }[kind];
      const choices = pack(r, x, Object.entries(mAdd(p)).map(([tag, v]) => [v, tag]), N);
      return {
        params: p, stem: T(stem), choices,
        hint: T('Let x be the number of balls changed. Both the favourable and the total number can change: set up the equation (favourable)/(total) = target.', 'Пусть x — число добавленных (убранных) шаров. Могут измениться и благоприятные, и общее число: составьте уравнение (благоприятные)/(всего) = цель.'),
        sol: sol([`x = ${x}.`, `x = ${x}.`], [[`Let x be the number of balls: ${eq}.`, `Пусть x — число шаров: ${eq}.`], [`Cross-multiply and solve for x.`, `Перемножим крест-накрест и решим относительно x.`], [`x = ${x}. Check: the new bag has ${kind === 'add_red' ? rr + x : kind === 'rem_red' ? rr - x : rr} ${col} out of ${kind === 'add_red' || kind === 'add_other' ? rr + b + x : rr + b - x} balls = ${tgt}.`, `x = ${x}. Проверка: в новой урне ${kind === 'add_red' ? rr + x : kind === 'rem_red' ? rr - x : rr} шаров цвета ${col} из ${kind === 'add_red' || kind === 'add_other' ? rr + b + x : rr + b - x} = ${tgt}.`]],
          [['The key is that adding balls changes the total as well. If only the favourable balls are added to the numerator, the denominator must grow by the same amount.', 'Главное — при добавлении шаров меняется и общее число. Если красные добавляются, то знаменатель растёт на столько же.'], ['A faster way when the other colour is untouched: the number of non-' + col + ' balls stays the same, and it must make up the fraction (1 − target) of the new total.', 'Быстрее, если другой цвет не трогаем: число шаров другого цвета остаётся прежним и должно составлять долю (1 − цель) нового общего числа.']]),
      };
    },
    check(p) {
      const { kind, r: rr, b, p: pn, q } = p;
      let found = null;
      for (let x = 0; x <= 2000; x++) {
        const red = kind === 'add_red' ? rr + x : kind === 'rem_red' ? rr - x : rr;
        const tot = kind === 'add_red' ? rr + b + x : kind === 'add_other' ? rr + b + x : rr + b - x;
        if (tot > 0 && red >= 0 && red * q === pn * tot) { found = x; break; }
      }
      return { answer: found, mistakes: mAdd(p) };
    },
  });

  // =====================================================================================
  // pr.indep  (independent events, at least one)
  // =====================================================================================
  const PROBS = [F(1, 2), F(1, 3), F(1, 4), F(1, 6), F(2, 3), F(3, 4), F(1, 5), F(2, 5), F(3, 5), F(1, 10)];
  function mInd(p) {
    const ps = p.ps.map((x) => F(x[0], x[1]));
    const one = F(1, 1);
    const neither = ps.reduce((a, x) => a.mul(one.sub(x)), one);
    const all = ps.reduce((a, x) => a.mul(x), one);
    const sum = ps.reduce((a, x) => a.add(x), F(0, 1));
    let exactly1 = F(0, 1);
    ps.forEach((x, i) => { let w = x; ps.forEach((y, j) => { if (j !== i) w = w.mul(one.sub(y)); }); exactly1 = exactly1.add(w); });
    if (p.kind === 'at_least') return { pr_added: sum, pr_gave_none: neither, pr_all: all, pr_gave_exactly_one: exactly1, pr_single: ps[0] };
    if (p.kind === 'union') return { pr_added: sum, pr_product_only: all, pr_gave_none: neither, pr_gave_exactly_one: exactly1, pr_single: ps[0] };
    if (p.kind === 'both') return { pr_added: sum, pr_union_for_indep: one.sub(neither), pr_gave_none: neither, pr_gave_exactly_one: exactly1, pr_single: ps[0] };
    if (p.kind === 'neither') return { pr_added: one.sub(sum), pr_all: all, pr_union_for_indep: one.sub(neither), pr_gave_exactly_one: exactly1, pr_single: ps[0] };
    return { pr_added: sum, pr_union_for_indep: one.sub(neither), pr_all: all, pr_gave_none: neither, pr_product_only: ps[0].mul(one.sub(ps[1])) };
  }
  BP.register({
    id: 'pr.indep',
    topic: 'probability',
    type: T('Independent events and "at least one"', 'Независимые события и «хотя бы одно»'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['both', 'neither', 'at_least'] : diff === 2 ? ['at_least', 'at_least', 'union', 'exactly_one', 'both'] : ['at_least', 'exactly_one', 'union', 'at_least', 'neither']);
      let ps;
      if (kind === 'at_least') {
        if (r.chance(0.5)) { const pp = r.pick(diff === 1 ? [[1, 2], [1, 3], [1, 4]] : [[1, 2], [1, 3], [1, 6], [1, 4], [2, 3]]); const n = r.int(2, diff === 1 ? 3 : 4); ps = Array(n).fill(pp); }
        else ps = r.sample(PROBS.filter((x) => x.d <= 6), r.int(2, 3)).map((x) => [x.n, x.d]);
      } else ps = r.sample(PROBS.filter((x) => x.d <= (diff === 1 ? 4 : 6)), 2).map((x) => [x.n, x.d]);
      const p = { kind: kind === 'union' ? 'union' : kind, ps };
      const fr = ps.map((x) => F(x[0], x[1]));
      const one = F(1, 1);
      const neither = fr.reduce((a, x) => a.mul(one.sub(x)), one);
      const ans = kind === 'at_least' || kind === 'union' ? one.sub(neither) : kind === 'both' ? fr[0].mul(fr[1]) : kind === 'neither' ? neither : fr[0].mul(one.sub(fr[1])).add(fr[1].mul(one.sub(fr[0])));
      if (ans.n === 0 || ans.eq(one)) return null;
      const names = r.pick([['Anna', 'Ben', 'Carla'], ['Marco', 'Sofia', 'Luca'], ['Elena', 'Paolo', 'Giulia']]);
      const same = fr.length > 1 && fr.every((x) => x.eq(fr[0]));
      const ev = r.pick(['hits a target', 'solves a puzzle', 'arrives on time']);
      let stem;
      if (kind === 'at_least' && same) stem = r.pick(['A fair-weather forecast is wrong with probability ' + fr[0].toString() + ' each day, independently from day to day. What is the probability that it is wrong on at least one of ' + fr.length + ' consecutive days?', fr.length + ' independent attempts are made, each succeeding with probability ' + fr[0].toString() + '. What is the probability that at least one attempt succeeds?', 'A die-like spinner lands on "win" with probability ' + fr[0].toString() + ' on each spin. What is the probability of at least one win in ' + fr.length + ' spins?']);
      else if (kind === 'at_least') stem = fr.length + ' people (' + names.slice(0, fr.length).join(', ') + ') each independently ' + ev + ' with probabilities ' + fr.map((x) => x.toString()).join(', ') + ' respectively. What is the probability that at least one of them ' + ev.replace('hits', 'hit').replace('solves', 'solve').replace('arrives', 'arrive') + '?';
      else if (kind === 'union') stem = 'Events A and B are independent with P(A) = ' + fr[0].toString() + ' and P(B) = ' + fr[1].toString() + '. What is the probability that at least one of A, B occurs?';
      else if (kind === 'both') stem = names[0] + ' and ' + names[1] + ' independently ' + ev + ' with probabilities ' + fr[0].toString() + ' and ' + fr[1].toString() + '. What is the probability that both of them ' + ev.replace('hits', 'hit').replace('solves', 'solve').replace('arrives', 'arrive') + '?';
      else if (kind === 'neither') stem = names[0] + ' and ' + names[1] + ' independently ' + ev + ' with probabilities ' + fr[0].toString() + ' and ' + fr[1].toString() + '. What is the probability that neither of them ' + ev.replace('hits', 'hit').replace('solves', 'solve').replace('arrives', 'arrive') + '?';
      else stem = 'Two independent events have probabilities ' + fr[0].toString() + ' and ' + fr[1].toString() + '. What is the probability that exactly one of them occurs?';
      const nl = fr.map((x) => '(1 − ' + x.toString() + ')').join(' × ');
      const st = kind === 'at_least' || kind === 'union' ? [[`Complement: P(none) = ${nl} = ${neither.toString()}.`, `Дополнение: P(ни одного) = ${nl} = ${neither.toString()}.`], [`P(at least one) = 1 − ${neither.toString()} = ${ans.toString()}.`, `P(хотя бы одно) = 1 − ${neither.toString()} = ${ans.toString()}.`]]
        : kind === 'both' ? [[`Independent: multiply: ${fr[0].toString()} × ${fr[1].toString()} = ${ans.toString()}.`, `Независимые: перемножаем: ${fr[0].toString()} × ${fr[1].toString()} = ${ans.toString()}.`]]
          : kind === 'neither' ? [[`Neither: ${nl} = ${ans.toString()}.`, `Ни один: ${nl} = ${ans.toString()}.`]]
            : [[`A only: ${fr[0].toString()} × ${one.sub(fr[1]).toString()}; B only: ${fr[1].toString()} × ${one.sub(fr[0]).toString()}.`, `Только A: ${fr[0].toString()} × ${one.sub(fr[1]).toString()}; только B: ${fr[1].toString()} × ${one.sub(fr[0]).toString()}.`], [`Add: ${ans.toString()}.`, `Складываем: ${ans.toString()}.`]];
      return {
        params: p, stem: T(stem), choices: packF(r, ans, fromObjF(mInd(p))),
        hint: T('For independent events multiply. For "at least one" compute the probability of "none" and subtract it from 1.', 'Для независимых событий перемножаем. Для «хотя бы одно» найдите вероятность «ни одного» и вычтите из 1.'),
        sol: sol([`Answer: ${ans.toString()}.`, `Ответ: ${ans.toString()}.`], st, [['Probabilities of events that can happen together must NOT simply be added: the overlap would be counted twice. The complement trick avoids that: P(at least one) = 1 − P(none).', 'Вероятности событий, которые могут произойти вместе, НЕЛЬЗЯ просто складывать: пересечение будет посчитано дважды. Дополнение этого избегает: P(хотя бы одно) = 1 − P(ни одного).'], ['Independence means P(A and B) = P(A) × P(B). The probability that independent events all fail is the product of the failure probabilities.', 'Независимость означает P(A и B) = P(A) × P(B). Вероятность того, что независимые события все не наступят, — произведение вероятностей неудач.']]),
      };
    },
    check(p) {
      // enumerate every success/failure pattern with exact fractions
      const fr = p.ps.map((x) => F(x[0], x[1]));
      const n = fr.length;
      let total = F(0, 1);
      for (let mask = 0; mask < 1 << n; mask++) {
        let w = F(1, 1), succ = 0;
        for (let i = 0; i < n; i++) { if (mask >> i & 1) { w = w.mul(fr[i]); succ++; } else w = w.mul(F(1, 1).sub(fr[i])); }
        const ok = p.kind === 'at_least' || p.kind === 'union' ? succ >= 1 : p.kind === 'both' ? succ === 2 : p.kind === 'neither' ? succ === 0 : succ === 1;
        if (ok) total = total.add(w);
      }
      return { answer: total.val(), mistakes: valsF(mInd(p)) };
    },
  });

  // =====================================================================================
  // pr.cond_table
  // =====================================================================================
  function mCond(p, rowTot, colTot, n) {
    const { kind, ri, ci, rj, cj } = p;
    const cell = p.cells;
    const a = cell[ri][ci];
    const F_ = F;
    if (kind === 'row_given_col') return { pr_reverse_cond: F_(a, rowTot[ri]), pr_joint: F_(a, n), pr_marginal: F_(rowTot[ri], n), pr_wrong_group: F_(a, colTot[(ci + 1) % colTot.length]), pr_marginal_col: F_(colTot[ci], n) };
    if (kind === 'col_given_row') return { pr_reverse_cond: F_(a, colTot[ci]), pr_joint: F_(a, n), pr_marginal: F_(colTot[ci], n), pr_wrong_group: F_(a, rowTot[(ri + 1) % rowTot.length]), pr_marginal_col: F_(rowTot[ri], n) };
    if (kind === 'joint') return { pr_reverse_cond: F_(a, rowTot[ri]), pr_wrong_group: F_(a, colTot[ci]), pr_union_sum: F_(rowTot[ri] + colTot[ci], n), pr_marginal: F_(rowTot[ri], n), pr_marginal_col: F_(colTot[ci], n) };
    if (kind === 'union') return { pr_union_sum: F_(rowTot[ri] + colTot[ci], n), pr_joint: F_(a, n), pr_reverse_cond: F_(rowTot[ri] + colTot[ci] - a, rowTot[ri]), pr_marginal: F_(rowTot[ri], n), pr_marginal_col: F_(colTot[ci], n) };
    return { pr_reverse_cond: F_(rowTot[ri] - a, rowTot[ri]) , pr_joint: F_(colTot[ci] - a, n), pr_complement: F_(a, colTot[ci]), pr_wrong_group: F_(colTot[ci] - a, rowTot[ri]), pr_marginal_col: F_(colTot[ci], n) };
  }
  BP.register({
    id: 'pr.cond_table',
    topic: 'probability',
    type: T('Conditional probability from a two-way table', 'Условная вероятность по таблице сопряжённости'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const sets = [
        { rows: ['Men', 'Women'], cols: ['Bus', 'Bike', 'Walk'], title: 'Table 1. Employees by sex and way of commuting', who: 'employee', rowNoun: ['a man', 'a woman'], colNoun: ['commutes by bus', 'commutes by bike', 'walks to work'] },
        { rows: ['Year 1', 'Year 2'], cols: ['Pass', 'Fail'], title: 'Table 1. Exam results by year of study', who: 'student', rowNoun: ['in year 1', 'in year 2'], colNoun: ['passed', 'failed'] },
        { rows: ['Under 30', '30 and over'], cols: ['Tea', 'Coffee', 'Juice'], title: 'Table 1. Customers by age group and drink', who: 'customer', rowNoun: ['under 30', 'aged 30 or over'], colNoun: ['ordered tea', 'ordered coffee', 'ordered juice'] },
        { rows: ['Online', 'In store'], cols: ['Returned', 'Kept'], title: 'Table 1. Orders by channel and outcome', who: 'order', rowNoun: ['placed online', 'placed in store'], colNoun: ['returned', 'kept'] },
      ];
      const sc = r.pick(sets);
      const nc = diff === 1 ? 2 : sc.cols.length, nr = 2;
      const cols = sc.cols.slice(0, nc), cn = sc.colNoun.slice(0, nc);
      const cells = []; for (let i = 0; i < nr; i++) { cells.push([]); for (let j = 0; j < nc; j++) cells[i].push(r.int(diff === 1 ? 4 : 5, diff === 1 ? 20 : 40)); }
      const rowTot = cells.map((row) => row.reduce((a, b) => a + b, 0)), colTot = cols.map((_, j) => cells.reduce((a, row) => a + row[j], 0)), n = rowTot[0] + rowTot[1];
      const kind = r.pick(diff === 1 ? ['row_given_col', 'col_given_row', 'joint'] : ['row_given_col', 'col_given_row', 'joint', 'union', 'not_given']);
      const ri = r.int(0, nr - 1), ci = r.int(0, nc - 1);
      const p = { kind, ri, ci, cells, rj: -1, cj: -1 };
      if (kind === 'not_given') p.cj = ci;
      let hide = null;
      const showTotals = diff < 3 || r.chance(0.3);
      const head = [''].concat(cols).concat(['Total']);
      const bodyRows = cells.map((row, i) => [sc.rows[i]].concat(row.map(String)).concat([String(rowTot[i])]));
      if (diff === 3) { hide = [r.int(0, nr - 1), r.int(0, nc - 1)]; bodyRows[hide[0]][1 + hide[1]] = '?'; }
      const totRow = ['Total'].concat(colTot.map(String)).concat([String(n)]);
      const fig = { title: sc.title, html: BP.chart.table(head, bodyRows.concat([totRow])) };
      let ans, stem, st;
      const a = cells[ri][ci];
      const rn = sc.rowNoun[ri], cnn = cn[ci];
      if (kind === 'row_given_col') { ans = F(a, colTot[ci]); stem = 'A ' + sc.who + ' is chosen at random from those in the table. Given that the ' + sc.who + ' ' + cnn + ', what is the probability that the ' + sc.who + ' is ' + rn + '?'; st = [[`Condition: those who ${cnn}: column total ${colTot[ci]}.`, `Условие: ${cnn}: итог столбца ${colTot[ci]}.`], [`Of them ${rn}: ${a}.`, `Из них ${rn}: ${a}.`], [`${a}/${colTot[ci]} = ${ans.toString()}.`, `${a}/${colTot[ci]} = ${ans.toString()}.`]]; }
      else if (kind === 'col_given_row') { ans = F(a, rowTot[ri]); stem = 'A ' + sc.who + ' is chosen at random from those in the table. Given that the ' + sc.who + ' is ' + rn + ', what is the probability that the ' + sc.who + ' ' + cnn + '?'; st = [[`Condition: ${rn}: row total ${rowTot[ri]}.`, `Условие: ${rn}: итог строки ${rowTot[ri]}.`], [`Of them who ${cnn}: ${a}.`, `Из них, кто ${cnn}: ${a}.`], [`${a}/${rowTot[ri]} = ${ans.toString()}.`, `${a}/${rowTot[ri]} = ${ans.toString()}.`]]; }
      else if (kind === 'joint') { ans = F(a, n); stem = 'A ' + sc.who + ' is chosen at random from all those in the table. What is the probability that the ' + sc.who + ' is ' + rn + ' and ' + cnn + '?'; st = [[`Favourable: ${a}; total: ${n}.`, `Благоприятных: ${a}; всего: ${n}.`], [`${a}/${n} = ${ans.toString()}.`, `${a}/${n} = ${ans.toString()}.`]]; }
      else if (kind === 'union') { ans = F(rowTot[ri] + colTot[ci] - a, n); stem = 'A ' + sc.who + ' is chosen at random from all those in the table. What is the probability that the ' + sc.who + ' is ' + rn + ' or ' + cnn + ' (or both)?'; st = [[`${rn}: ${rowTot[ri]}; ${cnn}: ${colTot[ci]}; both: ${a}.`, `${rn}: ${rowTot[ri]}; ${cnn}: ${colTot[ci]}; оба: ${a}.`], [`Union: ${rowTot[ri]} + ${colTot[ci]} − ${a} = ${rowTot[ri] + colTot[ci] - a}.`, `Объединение: ${rowTot[ri]} + ${colTot[ci]} − ${a} = ${rowTot[ri] + colTot[ci] - a}.`], [`${rowTot[ri] + colTot[ci] - a}/${n} = ${ans.toString()}.`, `${rowTot[ri] + colTot[ci] - a}/${n} = ${ans.toString()}.`]]; }
      else { ans = F(colTot[ci] - a, colTot[ci]); stem = 'A ' + sc.who + ' who ' + cnn + ' is chosen at random. What is the probability that the ' + sc.who + ' is NOT ' + rn + '?'; st = [[`Group: those who ${cnn}: ${colTot[ci]}.`, `Группа: ${cnn}: ${colTot[ci]}.`], [`Not ${rn}: ${colTot[ci]} − ${a} = ${colTot[ci] - a}.`, `Не ${rn}: ${colTot[ci]} − ${a} = ${colTot[ci] - a}.`], [`${colTot[ci] - a}/${colTot[ci]} = ${ans.toString()}.`, `${colTot[ci] - a}/${colTot[ci]} = ${ans.toString()}.`]]; }
      if (ans.eq(F(1, 1))) return null;
      p.hide = hide;
      if (hide) { const hv = cells[hide[0]][hide[1]]; st.unshift([`First recover the missing cell "?" from the totals: it is ${hv}.`, `Сначала восстановим пропущенную клетку «?» по итогам: она равна ${hv}.`]); }
      const cands = fromObjF(mCond(p, rowTot, colTot, n));
      return {
        params: p, stem: T(stem), fig, choices: packF(r, ans, cands),
        hint: T('The word "given" tells you which group is the new total: divide by the size of that group only.', 'Слово «при условии» показывает, какая группа становится новым целым: делите только на размер этой группы.'),
        sol: sol([`Answer: ${ans.toString()}.`, `Ответ: ${ans.toString()}.`], st, [['A conditional probability P(A | B) = (number in both) / (number in B). The condition B shrinks the sample space to the group B, so the denominator is that group\'s total, not the grand total.', 'Условная вероятность P(A | B) = (число в обоих) / (число в B). Условие B сужает пространство исходов до группы B, поэтому в знаменателе итог этой группы, а не общий итог.'], ['Read the question carefully: P(A | B) and P(B | A) share the same numerator but have different denominators.', 'Внимательно читайте вопрос: у P(A | B) и P(B | A) один числитель, но разные знаменатели.']]),
      };
    },
    check(p) {
      const people = [];
      p.cells.forEach((row, i) => row.forEach((c, j) => { for (let k = 0; k < c; k++) people.push([i, j]); }));
      const n = people.length;
      const rowTot = p.cells.map((row) => row.reduce((a, b) => a + b, 0)), colTot = p.cells[0].map((_, j) => p.cells.reduce((a, row) => a + row[j], 0));
      const A = (x) => x[0] === p.ri, B = (x) => x[1] === p.ci;
      const cnt = (f) => people.filter(f).length;
      let ans;
      if (p.kind === 'row_given_col') ans = cnt((x) => A(x) && B(x)) / cnt(B);
      else if (p.kind === 'col_given_row') ans = cnt((x) => A(x) && B(x)) / cnt(A);
      else if (p.kind === 'joint') ans = cnt((x) => A(x) && B(x)) / n;
      else if (p.kind === 'union') ans = cnt((x) => A(x) || B(x)) / n;
      else ans = cnt((x) => B(x) && !A(x)) / cnt(B);
      return { answer: ans, mistakes: valsF(mCond(p, rowTot, colTot, n)) };
    },
  });

  // =====================================================================================
  // pr.bayes
  // =====================================================================================
  function mBayes(p) {
    const { kind, D, s10, f20, Ntot } = p; // D = people with the condition, s = TP/D, f = FP/H
    const H = Ntot - D, TP = (D * s10) / 10, FP = (H * f20) / 20, FN = D - TP, TN = H - FP;
    const sens = F(s10, 10), fpr = F(f20, 20);
    if (kind === 'post') return { pr_sensitivity: sens, pr_tp_over_all: F(TP, Ntot), pr_prevalence: F(D, Ntot), pr_ignore_base: sens.div(sens.add(fpr)), pr_false_share: F(FP, TP + FP) };
    if (kind === 'total') return { pr_sensitivity: sens, pr_rates_added: sens.add(fpr), pr_tp_over_all: F(TP, Ntot), pr_false_share: F(FP, Ntot), pr_ignore_base: sens.add(fpr).div(F(2, 1)) };
    return { pr_gave_fn_rate: F(FN, D), pr_tp_over_all: F(FN, Ntot), pr_prevalence: F(D, Ntot), pr_gave_specificity: F(TN, H), pr_ignore_base: F(FN, D).div(F(FN, D).add(F(TN, H))) };
  }
  BP.register({
    id: 'pr.bayes',
    topic: 'probability',
    type: T('Bayes with a base rate (natural frequencies)', 'Формула Байеса с базовой частотой'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['total', 'post'] : diff === 2 ? ['post', 'total', 'post'] : ['post', 'neg', 'post', 'total']);
      const Dc = r.pick([20, 40, 50, 60, 100, 80]);
      const Ntot = 1000;
      const s10 = r.pick([6, 7, 8, 9]), f20 = r.pick([1, 2, 3, 4]); // false positive rate f20/20 = 5%,10%,15%,20%
      const D = Dc, H = Ntot - D, TP = (D * s10) / 10, FP = (H * f20) / 20, FN = D - TP, TN = H - FP;
      if (![TP, FP, FN, TN].every(Number.isInteger)) return null;
      const p = { kind, D, s10, f20, Ntot };
      const ans = kind === 'post' ? F(TP, TP + FP) : kind === 'total' ? F(TP + FP, Ntot) : F(FN, FN + TN);
      if (ans.d === 1) return null;
      const sc = r.pick([
        { pop: 'people', noun: 'person', intro: (x) => x + ' of the people in a town have a certain disease.', have: 'have the disease', has: 'has the disease', test: 'A medical test', posRes: 'a positive result', pos: 'tests positive', neg: 'tests negative' },
        { pop: 'e-mails', noun: 'e-mail', intro: (x) => x + ' of all incoming e-mails are spam.', have: 'are spam', has: 'is spam', test: 'A spam filter', posRes: 'a "spam" flag', pos: 'is flagged as spam', neg: 'is not flagged as spam' },
        { pop: 'items', noun: 'item', intro: (x) => x + ' of the items made by a machine are defective.', have: 'are defective', has: 'is defective', test: 'An automatic inspection', posRes: 'a "reject" signal', pos: 'is rejected', neg: 'is accepted' },
      ]);
      const pct = (x, tot) => fmt.num((x / tot) * 100, 1) + '%';
      const qs = {
        post: 'One of the ' + sc.pop + ', chosen at random, ' + sc.pos + '. What is the probability that this ' + sc.noun + ' really ' + sc.has.replace(/^(has|is) /, '$1 ').replace(/^has/, 'has').replace(/^is/, 'is') + '?',
        total: 'What is the probability that one of the ' + sc.pop + ', chosen at random, ' + sc.pos + '?',
        neg: 'One of the ' + sc.pop + ', chosen at random, ' + sc.neg + '. What is the probability that this ' + sc.noun + ' nevertheless ' + sc.has + '?',
      };
      const stem = sc.intro(pct(D, Ntot)) + ' ' + sc.test + ' gives ' + sc.posRes + ' for ' + s10 * 10 + '% of those that ' + sc.have + ' and for ' + f20 * 5 + '% of those that do not. ' + qs[kind];
      const st = [[`Take ${N(Ntot)} ${sc.pop}: ${D} with the condition, ${H} without.`, `Возьмём ${N(Ntot)}: ${D} с признаком, ${H} без.`], [`With the condition and a positive signal: ${s10 * 10}% of ${D} = ${TP}; without the condition and a positive signal: ${f20 * 5}% of ${H} = ${FP}.`, `С признаком и положительным сигналом: ${s10 * 10}% от ${D} = ${TP}; без признака и с положительным сигналом: ${f20 * 5}% от ${H} = ${FP}.`], kind === 'post' ? [`P = ${TP}/(${TP} + ${FP}) = ${ans.toString()}.`, `P = ${TP}/(${TP} + ${FP}) = ${ans.toString()}.`] : kind === 'total' ? [`P = (${TP} + ${FP})/${N(Ntot)} = ${ans.toString()}.`, `P = (${TP} + ${FP})/${N(Ntot)} = ${ans.toString()}.`] : [`Negative signal: with the condition ${FN}, without ${TN}: P = ${FN}/(${FN} + ${TN}) = ${ans.toString()}.`, `Отрицательный сигнал: с признаком ${FN}, без ${TN}: P = ${FN}/(${FN} + ${TN}) = ${ans.toString()}.`]];
      return {
        params: p, stem: T(stem), choices: packF(r, ans, fromObjF(mBayes(p))),
        hint: T('Imagine 1,000 cases and count the groups instead of multiplying percentages.', 'Представьте 1000 случаев и считайте группы, а не перемножайте проценты.'),
        sol: sol([`Answer: ${ans.toString()}.`, `Ответ: ${ans.toString()}.`], st, [['The probability of the condition GIVEN a result is not the same as the probability of the result given the condition. The base rate matters: a rare condition produces many false alarms from the large healthy group, so even an accurate test can have a low posterior probability.', 'Вероятность признака ПРИ ДАННОМ результате — не то же самое, что вероятность результата при признаке. Важна базовая частота: редкий признак даёт много ложных тревог из большой «здоровой» группы, поэтому даже точный тест может иметь низкую апостериорную вероятность.'], ['Natural frequencies (counts in a population of 1,000) make Bayes\' rule a simple fraction: part / (part + part).', 'Естественные частоты (числа в выборке 1000) превращают формулу Байеса в простую дробь: часть / (часть + часть).']]),
      };
    },
    check(p) {
      const { D, s10, f20, Ntot } = p;
      const pop = [];
      for (let i = 0; i < Ntot; i++) { const has = i < D; const idx = has ? i : i - D; const pos = has ? idx < (D * s10) / 10 : idx < ((Ntot - D) * f20) / 20; pop.push({ has, pos }); }
      const cnt = (f) => pop.filter(f).length;
      const ans = p.kind === 'post' ? cnt((x) => x.has && x.pos) / cnt((x) => x.pos) : p.kind === 'total' ? cnt((x) => x.pos) / Ntot : cnt((x) => x.has && !x.pos) / cnt((x) => !x.pos);
      return { answer: ans, mistakes: valsF(mBayes(p)) };
    },
  });

  // =====================================================================================
  // pr.binomial
  // =====================================================================================
  function mBin(p) {
    const { kind, n, k } = p;
    const pp = F(p.pn, p.pd), qq = F(1, 1).sub(pp);
    const pw = (x, e) => { let o = F(1, 1); for (let i = 0; i < e; i++) o = o.mul(x); return o; };
    const exact = (j) => pw(pp, j).mul(pw(qq, n - j)).mul(F(nCr(n, j), 1));
    if (kind === 'exactly') return { pr_no_ncr: pw(pp, k).mul(pw(qq, n - k)), pr_only_pk: pw(pp, k), pr_k_over_n: F(k, n), pr_wrong_power: F(nCr(n, k), Math.pow(pp.d, n - 1)), pr_inverse_ncr: F(1, nCr(n, k)) };
    if (kind === 'at_least') { const e = exact(k); let tot = F(0, 1); for (let j = k; j <= n; j++) tot = tot.add(exact(j)); return { pr_exact_for_atleast: e, pr_exact_plus_one: tot.sub(exact(n)), pr_no_ncr: pw(pp, k), pr_complement: F(1, 1).sub(tot), pr_k_over_n: F(k, n) }; }
    return { pr_gave_first: pp, pr_gave_none: pw(qq, k), pr_all: pw(pp, k), pr_forgot_success: pw(qq, k - 1), pr_by_trial_k: F(1, 1).sub(pw(qq, k)) };
  }
  BP.register({
    id: 'pr.binomial',
    topic: 'probability',
    type: T('Repeated trials (binomial)', 'Повторные испытания (биномиальная схема)'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['exactly'] : diff === 2 ? ['exactly', 'exactly', 'at_least', 'geometric'] : ['exactly', 'at_least', 'at_least', 'geometric', 'exactly']);
      let pn = 1, pd = 2, n, k;
      if (diff >= 2 && r.chance(0.4)) { [pn, pd] = r.pick([[1, 6], [1, 3], [1, 4]]); }
      if (kind === 'exactly') { n = r.int(3, diff === 1 ? 5 : 6); k = r.int(1, n - 1); if (pd > 2) { n = r.int(3, 4); k = r.int(1, 2); } }
      else if (kind === 'at_least') { n = r.int(3, pd > 2 ? 4 : 5); k = r.int(2, n - 1); }
      else { n = 0; k = r.int(2, 4); }
      const p = { kind, n, k, pn, pd };
      const pp = F(pn, pd), qq = F(1, 1).sub(pp);
      const pw = (x, e) => { let o = F(1, 1); for (let i = 0; i < e; i++) o = o.mul(x); return o; };
      const exact = (j) => pw(pp, j).mul(pw(qq, n - j)).mul(F(nCr(n, j), 1));
      let ans;
      if (kind === 'exactly') ans = exact(k); else if (kind === 'at_least') { ans = F(0, 1); for (let j = k; j <= n; j++) ans = ans.add(exact(j)); } else ans = pw(qq, k - 1).mul(pp);
      if (ans.d === 1) return null;
      const ev = pd === 2 ? r.pick([['a fair coin is tossed', 'lands heads', 'heads'], ['two players of equal strength play chess games and no game is drawn, so each game is won by either player with probability 1/2. The first player plays', 'wins', 'wins'], ['a fair coin is flipped', 'shows tails', 'tails']]) : pd === 6 ? [['a fair die is rolled', 'shows a six', 'sixes']][0] : pd === 3 ? ['a spinner with three equal sectors is spun', 'stops on the red sector', 'red results'] : ['a card is drawn with replacement from a deck of 52 and its suit noted, hence', 'is a heart', 'hearts'];
      let stem;
      if (kind === 'exactly') stem = ev[0].replace(/^./, (c) => c.toUpperCase()) + (ev[0].includes('chess') ? ' ' : ' ') + n + ' times. What is the probability that it ' + ev[1].replace('wins', 'wins') + ' exactly ' + k + (k === 1 ? ' time' : ' times') + '?';
      else if (kind === 'at_least') stem = ev[0].replace(/^./, (c) => c.toUpperCase()) + ' ' + n + ' times. What is the probability that it ' + ev[1] + ' at least ' + k + ' times?';
      else stem = 'Each trial succeeds with probability ' + pp.toString() + ', independently of the others. What is the probability that the first success occurs exactly on trial number ' + k + '?';
      if (kind === 'exactly' && ev[0].includes('chess')) stem = 'Two players of equal strength play ' + n + ' chess games; no game ends in a draw, so each game is won by either player with probability 1/2, independently. What is the probability that the first player wins exactly ' + k + (k === 1 ? ' game' : ' games') + '?';
      if (kind === 'at_least' && ev[0].includes('chess')) stem = 'Two players of equal strength play ' + n + ' chess games; no game ends in a draw, so each game is won by either player with probability 1/2, independently. What is the probability that the first player wins at least ' + k + ' games?';
      const st = kind === 'geometric' ? [[`First ${k - 1} trials must fail: (${qq.toString()})^${k - 1} = ${pw(qq, k - 1).toString()}.`, `Первые ${k - 1} испытаний — неудачи: (${qq.toString()})^${k - 1} = ${pw(qq, k - 1).toString()}.`], [`Then success: × ${pp.toString()} = ${ans.toString()}.`, `Затем успех: × ${pp.toString()} = ${ans.toString()}.`]]
        : kind === 'exactly' ? [[`One particular sequence with ${k} successes: (${pp.toString()})^${k} × (${qq.toString()})^${n - k} = ${pw(pp, k).mul(pw(qq, n - k)).toString()}.`, `Одна конкретная последовательность с ${k} успехами: (${pp.toString()})^${k} × (${qq.toString()})^${n - k} = ${pw(pp, k).mul(pw(qq, n - k)).toString()}.`], [`Number of such sequences: C(${n}, ${k}) = ${nCr(n, k)}.`, `Число таких последовательностей: C(${n}, ${k}) = ${nCr(n, k)}.`], [`Multiply: ${ans.toString()}.`, `Перемножаем: ${ans.toString()}.`]]
          : [[`Add the probabilities of ${k}, …, ${n} successes: ${Array.from({ length: n - k + 1 }, (_, i) => exact(k + i).toString()).join(' + ')}.`, `Сложим вероятности ${k}, …, ${n} успехов: ${Array.from({ length: n - k + 1 }, (_, i) => exact(k + i).toString()).join(' + ')}.`], [`Total: ${ans.toString()}.`, `Итого: ${ans.toString()}.`]];
      return {
        params: p, stem: T(stem), choices: packF(r, ans, fromObjF(mBin(p))),
        hint: T('Count the sequences with the right number of successes, and multiply by the probability of each sequence.', 'Сосчитайте последовательности с нужным числом успехов и умножьте на вероятность каждой из них.'),
        sol: sol([`Answer: ${ans.toString()}.`, `Ответ: ${ans.toString()}.`], st, [['For n independent trials with success probability p: P(exactly k) = C(n, k) p^k (1 − p)^(n − k). The binomial coefficient counts WHICH trials are the successes; forgetting it is the classic mistake.', 'Для n независимых испытаний с вероятностью успеха p: P(ровно k) = C(n, k) p^k (1 − p)^(n − k). Биномиальный коэффициент считает, КАКИЕ испытания успешны; его забывают чаще всего.'], ['With p = 1/2 all 2^n sequences are equally likely, so the answer is simply C(n, k)/2^n.', 'При p = 1/2 все 2^n последовательностей равновероятны, поэтому ответ просто C(n, k)/2^n.']]),
      };
    },
    check(p) {
      const { kind, n, k, pn, pd } = p;
      const pp = F(pn, pd), qq = F(1, 1).sub(pp);
      if (kind === 'geometric') { let w = F(1, 1); for (let i = 0; i < k - 1; i++) w = w.mul(qq); return { answer: w.mul(pp).val(), mistakes: valsF(mBin(p)) }; }
      let tot = F(0, 1);
      for (let mask = 0; mask < 1 << n; mask++) {
        let w = F(1, 1), succ = 0;
        for (let i = 0; i < n; i++) { if (mask >> i & 1) { w = w.mul(pp); succ++; } else w = w.mul(qq); }
        if (kind === 'exactly' ? succ === k : succ >= k) tot = tot.add(w);
      }
      return { answer: tot.val(), mistakes: valsF(mBin(p)) };
    },
  });

  // =====================================================================================
  // pr.union_rule
  // =====================================================================================
  function mUn(p, c) {
    const { kind } = p;
    const n = c.n, A = c.ab + c.a, B = c.ab + c.b, pa = F(A, n), pb = F(B, n), pab = F(c.ab, n);
    if (kind === 'union') return { pr_added: pa.add(pb), pr_independence: pa.add(pb).sub(pa.mul(pb)), pr_gave_overlap: pab, pr_gave_A: pa, pr_complement: F(c.none, n) };
    if (kind === 'neither') return { pr_added: F(1, 1).sub(pa.add(pb)), pr_independence: F(1, 1).sub(pa).mul(F(1, 1).sub(pb)), pr_complement: F(n - c.none, n), pr_gave_overlap: pab };
    if (kind === 'exactly_one') return { pr_union_for_indep: F(c.ab + c.a + c.b, n), pr_added: pa.add(pb), pr_gave_overlap: pab, pr_independence: pa.mul(F(1, 1).sub(pb)).add(pb.mul(F(1, 1).sub(pa))) };
    if (kind === 'only_a') return { pr_gave_A: pa, pr_gave_overlap: pab, pr_independence: pa.mul(F(1, 1).sub(pb)), pr_union_for_indep: F(c.ab + c.a + c.b, n) };
    return { pr_wrong_cond_denominator: F(c.ab, A), pr_gave_overlap: pab, pr_independence: pa, pr_marginal: pb, pr_added: pab.div(pa.add(pb)) };
  }
  BP.register({
    id: 'pr.union_rule',
    topic: 'probability',
    type: T('Addition rule and conditional probability from P(A), P(B), P(A and B)', 'Правило сложения и условная вероятность по P(A), P(B), P(A и B)'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['union', 'neither'] : diff === 2 ? ['union', 'neither', 'only_a', 'exactly_one'] : ['neither', 'exactly_one', 'cond', 'cond', 'only_a']);
      const n = r.pick([20, 24, 30, 36, 40, 60]);
      const ab = r.int(2, Math.floor(n / 6)), a = r.int(2, Math.floor(n / 4)), b = r.int(2, Math.floor(n / 4));
      const none = n - ab - a - b;
      if (none < 2) return null;
      const c = { n, ab, a, b, none };
      const p = { kind, c };
      const pa = F(ab + a, n), pb = F(ab + b, n), pab = F(ab, n);
      const ans = kind === 'union' ? F(ab + a + b, n) : kind === 'neither' ? F(none, n) : kind === 'exactly_one' ? F(a + b, n) : kind === 'only_a' ? F(a, n) : F(ab, ab + b);
      if (ans.d === 1 || [pa, pb, pab].some((x) => x.d === 1)) return null;
      const A = r.pick([['A', 'B'], ['E', 'F']]);
      const stem = `For two events ${A[0]} and ${A[1]} it is known that P(${A[0]}) = ${pa.toString()}, P(${A[1]}) = ${pb.toString()} and P(${A[0]} and ${A[1]}) = ${pab.toString()}. ` + { union: `What is the probability that at least one of ${A[0]}, ${A[1]} occurs?`, neither: `What is the probability that neither ${A[0]} nor ${A[1]} occurs?`, exactly_one: `What is the probability that exactly one of the two events occurs?`, only_a: `What is the probability that ${A[0]} occurs but ${A[1]} does not?`, cond: `What is P(${A[0]} | ${A[1]}), the probability of ${A[0]} given that ${A[1]} has occurred?` }[kind];
      const st = {
        union: [[`P(A or B) = P(A) + P(B) − P(A and B).`, `P(A или B) = P(A) + P(B) − P(A и B).`], [`= ${pa.toString()} + ${pb.toString()} − ${pab.toString()} = ${ans.toString()}.`, `= ${pa.toString()} + ${pb.toString()} − ${pab.toString()} = ${ans.toString()}.`]],
        neither: [[`P(A or B) = ${pa.toString()} + ${pb.toString()} − ${pab.toString()} = ${F(n - none, n).toString()}.`, `P(A или B) = ${pa.toString()} + ${pb.toString()} − ${pab.toString()} = ${F(n - none, n).toString()}.`], [`Neither = 1 − ${F(n - none, n).toString()} = ${ans.toString()}.`, `Ни A, ни B = 1 − ${F(n - none, n).toString()} = ${ans.toString()}.`]],
        exactly_one: [[`P(A or B) − P(A and B) = (${pa.toString()} + ${pb.toString()} − ${pab.toString()}) − ${pab.toString()}.`, `P(A или B) − P(A и B) = (${pa.toString()} + ${pb.toString()} − ${pab.toString()}) − ${pab.toString()}.`], [`= ${ans.toString()}.`, `= ${ans.toString()}.`]],
        only_a: [[`P(A but not B) = P(A) − P(A and B) = ${pa.toString()} − ${pab.toString()} = ${ans.toString()}.`, `P(A, но не B) = P(A) − P(A и B) = ${pa.toString()} − ${pab.toString()} = ${ans.toString()}.`]],
        cond: [[`P(A | B) = P(A and B) / P(B) = ${pab.toString()} ÷ ${pb.toString()} = ${ans.toString()}.`, `P(A | B) = P(A и B) / P(B) = ${pab.toString()} ÷ ${pb.toString()} = ${ans.toString()}.`]],
      }[kind];
      return {
        params: p, stem: T(stem), choices: packF(r, ans, fromObjF(mUn(p, c))),
        hint: T('Imagine a population of equal individuals and split it into the four Venn regions.', 'Представьте совокупность одинаковых объектов и разбейте её на четыре области диаграммы Венна.'),
        sol: sol([`Answer: ${ans.toString()}.`, `Ответ: ${ans.toString()}.`], st, [['The addition rule P(A or B) = P(A) + P(B) − P(A and B) removes the overlap that is counted twice. Only for mutually exclusive events is the overlap zero.', 'Правило сложения P(A или B) = P(A) + P(B) − P(A и B) убирает пересечение, посчитанное дважды. Только для несовместных событий пересечение равно нулю.'], ['Nothing is said about independence, so P(A and B) is given and cannot be replaced by P(A)·P(B).', 'О независимости ничего не сказано, поэтому P(A и B) дано и не заменяется на P(A)·P(B).']]),
      };
    },
    check(p) {
      const { c } = p;
      const pop = [];
      for (let i = 0; i < c.ab; i++) pop.push([1, 1]); for (let i = 0; i < c.a; i++) pop.push([1, 0]); for (let i = 0; i < c.b; i++) pop.push([0, 1]); for (let i = 0; i < c.none; i++) pop.push([0, 0]);
      const cnt = (f) => pop.filter(f).length, n = pop.length;
      const ans = p.kind === 'union' ? cnt((x) => x[0] || x[1]) / n : p.kind === 'neither' ? cnt((x) => !x[0] && !x[1]) / n : p.kind === 'exactly_one' ? cnt((x) => x[0] !== x[1]) / n : p.kind === 'only_a' ? cnt((x) => x[0] && !x[1]) / n : cnt((x) => x[0] && x[1]) / cnt((x) => x[1]);
      return { answer: ans, mistakes: valsF(mUn(p, c)) };
    },
  });
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
