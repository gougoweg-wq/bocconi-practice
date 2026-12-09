/* Counting (combinatorics) templates: codes/plates, arrangements, anagrams, committees, handshakes/matches,
   multiplication-principle paths, numbers built from digits. Answers are recomputed in check() by brute-force
   enumeration; distractor values come from a shared per-template mistake table. */
(function (BP) {
  'use strict';
  const { T, fmt, S } = BP;
  const N = fmt.int;
  const { fact, nCr, nPr } = BP.m;
  const sol = (sh, st, de) => S(T(sh[0], sh[1]), st.map((x) => T(x[0], x[1])), de.map((x) => T(x[0], x[1])));
  const okNum = (v) => typeof v !== 'number' || (isFinite(v) && v >= 0 && Number.isInteger(v));
  function pack(r, ans, cands, show, opts = {}) {
    const ok = opts.ok || okNum;
    const c = { v: ans, text: show(ans) };
    const cs = cands.filter(([v]) => v !== undefined && v !== null && ok(v)).map(([v, tag]) => ({ v, tag, text: show(v) }));
    const filler = opts.filler || (typeof ans === 'number' ? BP.nearFiller(ans, show, { step: opts.step || Math.max(1, Math.round(Math.abs(ans) * 0.1)), min: 0, integer: true }) : null);
    return [c, ...BP.pickDistractors(r, c, cs, 4, filler)];
  }
  const fromObj = (o) => Object.entries(o).map(([tag, v]) => [v, tag]);

  BP.mistake('cnt_ignore_norep', 'allowed repetition although it was forbidden', 'разрешили повторы, хотя они были запрещены');
  BP.mistake('cnt_extra_norep', 'also forbade repetition where it was allowed', 'запретили повторы там, где они были разрешены');
  BP.mistake('cnt_add', 'added the numbers of possibilities instead of multiplying them', 'сложили числа вариантов вместо того, чтобы перемножить');
  BP.mistake('cnt_unordered', 'ignored the order (used combinations instead of arrangements)', 'не учли порядок (взяли сочетания вместо размещений)');
  BP.mistake('cnt_forgot_part', 'forgot one part of the code (counted only one block)', 'забыли одну часть кода (посчитали только один блок)');
  BP.mistake('cnt_zero', 'ignored the restriction on the first digit', 'не учли ограничение на первую цифру');
  BP.mistake('cnt_forgot_internal', 'forgot the internal order of the group that stays together', 'забыли порядок внутри группы, которая стоит вместе');
  BP.mistake('cnt_ignore_restriction', 'ignored the restriction and counted all arrangements', 'проигнорировали условие и посчитали все расстановки');
  BP.mistake('cnt_apart_wrong', 'subtracted only one of the two orders of the pair when removing arrangements with the pair together', 'вычли только один из двух порядков пары, когда убирали расстановки с парой рядом');
  BP.mistake('cnt_round_as_row', 'counted the round table like a row (rotations treated as different)', 'считали круглый стол как ряд (повороты считали разными)');
  BP.mistake('cnt_ignore_repeat', 'treated identical letters as different', 'считали одинаковые буквы разными');
  BP.mistake('cnt_div_sum', 'divided by the sum of the repetition counts instead of the product of factorials', 'делили на сумму числа повторов вместо произведения факториалов');
  BP.mistake('cnt_fixed_not_reduced', 'fixed the letter but ignored the repeated letters among the others', 'зафиксировали букву, но не учли повторы среди остальных');
  BP.mistake('cnt_div_wrong_letter', 'divided by the repetitions of the original word without adjusting for the fixed letter', 'делили на повторы исходного слова, не поправив их на зафиксированную букву');
  BP.mistake('cnt_ordered', 'counted ordered selections (order matters)', 'считали упорядоченные выборки (учли порядок)');
  BP.mistake('cnt_overcount', 'picked the required member first and the rest freely, counting some groups several times', 'сначала выбрали обязательного человека, потом остальных свободно, посчитав некоторые группы несколько раз');
  BP.mistake('cnt_only_exact', 'counted only the groups with exactly the minimum number instead of at least that many', 'посчитали только группы ровно с минимальным числом, а не «не меньше»');
  BP.mistake('cnt_ignore_condition', 'ignored the condition and counted all selections', 'проигнорировали условие и посчитали все выборки');
  BP.mistake('cnt_wrong_complement', 'subtracted the wrong complement', 'вычли не то дополнение');
  BP.mistake('cnt_double_count', 'counted every pair twice (order of the two matters)', 'посчитали каждую пару дважды (учли порядок двух)');
  BP.mistake('cnt_square', 'squared the number of people', 'возвели число людей в квадрат');
  BP.mistake('cnt_forgot_sides', 'forgot to remove the sides (or adjacent pairs)', 'забыли исключить стороны (соседние пары)');
  BP.mistake('cnt_sides_only_once', 'removed the neighbours only once from the pairs', 'исключили соседей из пар лишь один раз');
  BP.mistake('cnt_triples_ordered', 'counted ordered triples', 'считали упорядоченные тройки');
  BP.mistake('cnt_pairs_for_triples', 'used pairs instead of triples', 'взяли пары вместо троек');
  BP.mistake('cnt_knockout_pairs', 'counted every possible pairing instead of the matches actually played', 'посчитали все возможные пары вместо реально сыгранных матчей');
  BP.mistake('cnt_forgot_restriction', 'ignored the "not the same" restriction', 'не учли ограничение «не тот же самый»');
  BP.mistake('cnt_one_way', 'counted only one direction of the trip', 'посчитали только один путь, а не туда и обратно');
  BP.mistake('cnt_lattice_prod', 'multiplied the two side lengths', 'перемножили длины сторон');
  BP.mistake('cnt_lattice_perm', 'forgot that moves of the same type are interchangeable', 'забыли, что одинаковые шаги взаимозаменяемы');
  BP.mistake('cnt_ignore_obstacle', 'ignored the blocked point', 'не учли запрещённую точку');
  BP.mistake('cnt_obstacle_once', 'subtracted only the paths to the blocked point', 'вычли только пути до запрещённой точки');
  BP.mistake('cnt_pow', 'used a power of 2 instead of the recurrence', 'взяли степень двойки вместо рекуррентного правила');
  BP.mistake('cnt_ignore_distinct', 'allowed repeated digits although they had to be different', 'разрешили повторяющиеся цифры, хотя они должны быть разными');
  BP.mistake('cnt_ignore_digit_cond', 'ignored the condition on the number and counted all numbers', 'проигнорировали условие на число и посчитали все числа');
  BP.mistake('cnt_forgot_case', 'ignored the case split caused by the digit 0 (or by a digit used twice)', 'не разобрали случаи, возникающие из-за цифры 0 (или уже использованной цифры)');
  BP.mistake('cnt_gave_together', 'gave the number of arrangements in which the pair IS together', 'дали число расстановок, где пара как раз стоит рядом');
  BP.mistake('cnt_half', 'assumed that exactly half of all arrangements satisfy the condition', 'решили, что условию удовлетворяет ровно половина всех расстановок');
  BP.mistake('cnt_reflection', 'also treated mirror images as the same seating', 'посчитали одинаковыми ещё и зеркальные рассадки');
  BP.mistake('cnt_two_fixed', 'fixed two people instead of one', 'зафиксировали двух человек вместо одного');
  BP.mistake('cnt_pattern', 'got the number of alternating patterns wrong (forgot or doubled the swap of the two groups)', 'ошиблись в числе чередующихся шаблонов (забыли или удвоили обмен групп)');
  BP.mistake('cnt_choose_positions', 'only chose the positions of the repeated letter', 'выбрали только места для повторяющейся буквы');
  BP.mistake('cnt_div_k', 'divided by the repeat count instead of its factorial', 'делили на число повторов вместо его факториала');
  BP.mistake('cnt_subtract_instead', 'subtracted the repeat factorials instead of dividing', 'вычли факториалы повторов вместо деления');
  BP.mistake('cnt_equal_share', 'divided the total by the number of letters (forgetting that a repeated letter starts more words)', 'разделили общее число на число букв (забыв, что повторяющаяся буква начинает больше слов)');
  BP.mistake('cnt_strict', 'excluded the boundary digit', 'исключили граничную цифру');
  BP.mistake('cnt_fraction', 'assumed a fixed fraction of all numbers satisfies the condition', 'решили, что условию удовлетворяет фиксированная доля всех чисел');
  BP.mistake('cnt_distinct_only', 'arranged only the different letters and dropped the repeats', 'расставили только различные буквы, отбросив повторы');
  BP.mistake('cnt_one_each', 'counted the handshakes (pairs) of just one person', 'посчитали только рукопожатия (пары) одного человека');
  BP.mistake('cnt_subset_only', 'counted subsets of digits instead of numbers', 'посчитали наборы цифр вместо чисел');

  // =====================================================================================
  // cnt.codes
  // =====================================================================================
  const seqCount = (size, len, rep, noZero) => { let c = 1; for (let i = 0; i < len; i++) { let ch = rep ? size : size - i; if (i === 0 && noZero) ch -= 1; c *= ch; } return c; };
  const enumCount = (size, len, rep, noZero) => {
    let cnt = 0;
    const rec = (pos, used) => {
      if (pos === len) { cnt++; return; }
      for (let d = 0; d < size; d++) { if (!rep && used.includes(d)) continue; if (pos === 0 && noZero && d === 0) continue; used.push(d); rec(pos + 1, used); used.pop(); }
    };
    rec(0, []);
    return cnt;
  };
  function mCodes(p) {
    const { L, k, repL, D, m, repD, noZero } = p;
    const sL = seqCount(L, k, repL, false), sD = seqCount(D, m, repD, noZero);
    return {
      cnt_ignore_norep: Math.pow(L, k) * Math.pow(D, m),
      cnt_add: sL + sD,
      cnt_unordered: (repL ? sL : nCr(L, k)) * (repD ? sD : nCr(D, m) * (noZero ? 1 : 1)),
      cnt_forgot_part: sL,
      cnt_extra_norep: seqCount(L, k, false, false) * seqCount(D, m, false, noZero),
      cnt_zero: sL * seqCount(D, m, repD, false),
    };
  }
  BP.register({
    id: 'cnt.codes',
    topic: 'counting',
    type: T('Codes and licence plates (multiplication principle)', 'Коды и номера (правило умножения)'),
    diffs: [1, 2, 3],
    make(r, diff) {
      let L, k, m, D, repL, repD, noZero = false;
      if (diff === 1) { L = r.pick([26, 26, 6, 8, 10]); k = L === 26 ? 2 : 2; m = 1; D = 10; [repL, repD] = r.pick([[false, true], [true, false]]); if (m === 1) repD = true; if (repL && repD) repL = false; }
      else if (diff === 2) { L = r.pick([26, 5, 6, 7, 8]); k = L === 26 ? 2 : r.int(2, 3); m = r.int(1, 2); D = r.pick([10, 10, 5, 6]); [repL, repD] = r.pick([[false, true], [true, false], [false, false]]); }
      else { L = r.pick([26, 5, 6, 7, 8]); k = L === 26 ? 2 : r.int(2, 3); m = r.int(2, 3); D = r.pick([10, 10, 10, 9, 6]); [repL, repD] = r.pick([[false, true], [true, false], [false, false]]); noZero = D === 10 && r.chance(0.6); }
      if (L === 26 && m > 2) m = 2;
      if (D === 9) D = 9;
      const p = { L, k, repL, D, m, repD, noZero };
      const ans = seqCount(L, k, repL, false) * seqCount(D, m, repD, noZero);
      const alphabet = L === 26 ? 'the 26 letters of the English alphabet' : 'the letters ' + String.fromCharCode(65) + '–' + String.fromCharCode(64 + L) + ' (' + L + ' letters)';
      const digs = D === 10 ? 'the digits 0–9' : D === 9 ? 'the digits 1–9' : 'the digits 1–' + D;
      const ctx = r.pick([['A licence plate', 'plates'], ['A locker code', 'codes'], ['A password', 'passwords'], ['A ticket code', 'codes']]);
      const order = r.chance(0.8) ? 'LD' : 'DL';
      const part = (n, what, pool, rep) => n + ' ' + what + (n > 1 ? 's' : '') + ' from ' + pool + (n > 1 ? (rep ? ' (repetition allowed)' : ' (all different)') : '');
      const lt = part(k, 'letter', alphabet, repL), dt = part(m, 'digit', digs, repD);
      const stem = ctx[0] + ' consists of ' + (order === 'LD' ? lt + ', followed by ' + dt : dt + ', followed by ' + lt) + '.' + (noZero ? ' The first digit cannot be 0.' : '') + ' How many different ' + ctx[1] + ' are possible?';
      const sL = seqCount(L, k, repL, false), sD = seqCount(D, m, repD, noZero);
      const slots = (size, len, rep, nz) => { const a = []; for (let i = 0; i < len; i++) { let ch = rep ? size : size - i; if (i === 0 && nz) ch -= 1; a.push(ch); } return a.join(' × '); };
      return {
        params: p, stem: T(stem), choices: pack(r, ans, fromObj(mCodes(p)), N),
        hint: T('Fill the positions one by one: how many symbols are available for each position, given what was already used?', 'Заполняйте позиции по очереди: сколько символов доступно на каждую, с учётом уже использованных?'),
        sol: sol([`${slots(L, k, repL, false)} × ${slots(D, m, repD, noZero)} = ${N(ans)}.`, `${slots(L, k, repL, false)} × ${slots(D, m, repD, noZero)} = ${N(ans)}.`],
          [[`Letters: ${slots(L, k, repL, false)} = ${N(sL)} ways.`, `Буквы: ${slots(L, k, repL, false)} = ${N(sL)} способов.`], [`Digits: ${slots(D, m, repD, noZero)} = ${N(sD)} ways.`, `Цифры: ${slots(D, m, repD, noZero)} = ${N(sD)} способов.`], [`The parts are independent, so multiply: ${N(sL)} × ${N(sD)} = ${N(ans)}.`, `Части независимы, значит перемножаем: ${N(sL)} × ${N(sD)} = ${N(ans)}.`]],
          [['Multiplication principle: if a choice is made in stages and each stage has a fixed number of options, multiply. With "all different", every earlier pick removes one symbol from the later positions.', 'Правило умножения: если выбор делается по этапам и на каждом этапе число вариантов определено, их перемножают. При «все разные» каждый предыдущий выбор убирает один символ из последующих позиций.'], ['Order matters in a code, so this is an arrangement, not a combination. If the first digit may not be 0, count that position first (it has one option fewer).', 'В коде порядок важен, поэтому это размещение, а не сочетание. Если первая цифра не может быть 0, считайте эту позицию первой (у неё на один вариант меньше).']]),
      };
    },
    check(p) {
      const { L, k, repL, D, m, repD, noZero } = p;
      return { answer: enumCount(L, k, repL, false) * enumCount(D, m, repD, noZero), mistakes: mCodes(p) };
    },
  });

  // =====================================================================================
  // cnt.arrange
  // =====================================================================================
  function perms(n) {
    const out = [];
    const a = [...Array(n).keys()];
    const rec = (i) => { if (i === n) { out.push(a.slice()); return; } for (let j = i; j < n; j++) { [a[i], a[j]] = [a[j], a[i]]; rec(i + 1); [a[i], a[j]] = [a[j], a[i]]; } };
    rec(0);
    return out;
  }
  function mArr(p) {
    const { kind, n, g, m, w } = p;
    if (kind === 'together') return { cnt_forgot_internal: fact(n - g + 1), cnt_ignore_restriction: fact(n), cnt_apart_wrong: fact(n) - fact(n - g + 1) * fact(g), cnt_add: fact(n - g + 1) + fact(g), cnt_half: fact(n) / 2 };
    if (kind === 'apart') return { cnt_ignore_restriction: fact(n), cnt_apart_wrong: fact(n) - fact(n - 1), cnt_gave_together: 2 * fact(n - 1), cnt_half: fact(n) / 2 };
    if (kind === 'end') return { cnt_ignore_restriction: fact(n), cnt_forgot_internal: fact(n - 1), cnt_unordered: 2 * fact(n - 1) - fact(n - 2), cnt_add: 2 + fact(n - 1), cnt_half: fact(n) / 2 };
    if (kind === 'round') return { cnt_round_as_row: fact(n), cnt_reflection: fact(n - 1) / 2, cnt_two_fixed: fact(n - 2), cnt_half: fact(n) / 2 };
    if (kind === 'round_adj') return { cnt_round_as_row: 2 * fact(n - 1), cnt_forgot_internal: fact(n - 2), cnt_ignore_restriction: fact(n - 1), cnt_unordered: fact(n) };
    return { cnt_ignore_restriction: fact(m + w), cnt_add: fact(m) + fact(w), cnt_pattern: m === w ? fact(m) * fact(w) : 2 * fact(m) * fact(w), cnt_half: fact(m + w) / 2 };
  }
  BP.register({
    id: 'cnt.arrange',
    topic: 'counting',
    type: T('Arrangements with restrictions', 'Расстановки с ограничениями'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['together', 'end', 'apart'] : diff === 2 ? ['together', 'apart', 'end', 'round', 'alternate'] : ['together', 'apart', 'round_adj', 'alternate', 'together', 'round']);
      let n = r.int(diff === 1 ? 4 : 5, diff === 1 ? 5 : 7), g = 2, m = 0, w = 0;
      if (kind === 'together' && diff >= 2) g = r.int(2, 3);
      if (kind === 'round' || kind === 'round_adj') n = r.int(5, 7);
      if (kind === 'alternate') { m = r.int(2, 3); w = r.chance(0.5) ? m : m - 1; if (w < 1) w = m; n = m + w; }
      const p = { kind, n, g, m, w };
      let ans;
      if (kind === 'together') ans = fact(g) * fact(n - g + 1);
      else if (kind === 'apart') ans = fact(n) - 2 * fact(n - 1);
      else if (kind === 'end') ans = 2 * fact(n - 1);
      else if (kind === 'round') ans = fact(n - 1);
      else if (kind === 'round_adj') ans = 2 * fact(n - 2);
      else ans = (m === w ? 2 : 1) * fact(m) * fact(w);
      const things = r.pick([['people', 'a bench', 'seats'], ['books', 'a shelf', 'places'], ['flags', 'a pole', 'positions'], ['runners', 'a starting line', 'lanes']]);
      const names = 'ABCDEFG'.slice(0, n).split('');
      let stem;
      const nm = (kind === 'together' || kind === 'apart' || kind === 'end' || kind === 'round_adj') ? names : [];
      if (kind === 'together') stem = n + ' ' + things[0] + ' (' + names.join(', ') + ') are placed in a row on ' + things[1] + '. In how many ways can this be done if ' + (g === 2 ? names[0] + ' and ' + names[1] : 'the first ' + g + ' of them (' + names.slice(0, g).join(', ') + ')') + ' must be next to each other?';
      else if (kind === 'apart') stem = n + ' ' + things[0] + ' are placed in a row. Two of them, ' + names[0] + ' and ' + names[1] + ', must NOT be next to each other. How many arrangements are possible?';
      else if (kind === 'end') stem = n + ' ' + things[0] + ' are placed in a row. ' + names[0] + ' must be at one of the two ends of the row. How many arrangements are possible?';
      else if (kind === 'round') stem = n + ' ' + things[0].replace('runners', 'friends').replace('flags', 'guests').replace('books', 'guests') + ' sit around a round table. Two seatings are the same if one can be turned into the other by rotating everybody. How many different seatings exist?';
      else if (kind === 'round_adj') stem = n + ' friends sit around a round table (seatings that differ only by a rotation are considered the same). Two of them, ' + names[0] + ' and ' + names[1] + ', want to sit side by side. How many different seatings are possible?';
      else stem = m + ' men and ' + w + ' women are to stand in a row so that men and women alternate (no two men and no two women are adjacent). In how many ways can they be placed? (All people are different.)';
      const st = {
        together: [[`Glue the ${g} people into one block: ${n - g + 1} objects to arrange: ${fact(n - g + 1)} ways.`, `Склеим ${g} человек в один блок: нужно расставить ${n - g + 1} объектов: ${fact(n - g + 1)} способов.`], [`Inside the block: ${g}! = ${fact(g)} orders.`, `Внутри блока: ${g}! = ${fact(g)} порядков.`], [`Total ${fact(n - g + 1)} × ${fact(g)} = ${ans}.`, `Итого ${fact(n - g + 1)} × ${fact(g)} = ${ans}.`]],
        apart: [[`All arrangements: ${n}! = ${fact(n)}.`, `Все расстановки: ${n}! = ${fact(n)}.`], [`Pair together: 2 × ${n - 1}! = ${2 * fact(n - 1)}.`, `Пара рядом: 2 × ${n - 1}! = ${2 * fact(n - 1)}.`], [`Apart: ${fact(n)} − ${2 * fact(n - 1)} = ${ans}.`, `Не рядом: ${fact(n)} − ${2 * fact(n - 1)} = ${ans}.`]],
        end: [[`Choose the end: 2 ways.`, `Выберем край: 2 способа.`], [`Arrange the other ${n - 1}: ${n - 1}! = ${fact(n - 1)}.`, `Остальных ${n - 1} расставим: ${n - 1}! = ${fact(n - 1)}.`], [`Total 2 × ${fact(n - 1)} = ${ans}.`, `Итого 2 × ${fact(n - 1)} = ${ans}.`]],
        round: [[`Fix one person to remove rotations.`, `Зафиксируем одного человека, чтобы убрать повороты.`], [`Arrange the other ${n - 1}: ${n - 1}! = ${ans}.`, `Остальных ${n - 1} расставим: ${n - 1}! = ${ans}.`]],
        round_adj: [[`Glue the pair: ${n - 1} objects around the table: (${n - 1} − 1)! = ${fact(n - 2)} seatings.`, `Склеим пару: ${n - 1} объектов вокруг стола: (${n - 1} − 1)! = ${fact(n - 2)} рассадок.`], [`The pair can be in 2 orders: 2 × ${fact(n - 2)} = ${ans}.`, `Пара может сидеть в 2 порядках: 2 × ${fact(n - 2)} = ${ans}.`]],
        alternate: [[`The pattern is fixed up to ${m === w ? 'which sex starts: 2 patterns' : 'the larger group at both ends: 1 pattern'}.`, `Шаблон задан с точностью до ${m === w ? 'того, кто начинает: 2 шаблона' : 'того, что большая группа стоит с краёв: 1 шаблон'}.`], [`Men: ${m}! = ${fact(m)}, women: ${w}! = ${fact(w)}.`, `Мужчины: ${m}! = ${fact(m)}, женщины: ${w}! = ${fact(w)}.`], [`Total ${(m === w ? '2 × ' : '')}${fact(m)} × ${fact(w)} = ${ans}.`, `Итого ${(m === w ? '2 × ' : '')}${fact(m)} × ${fact(w)} = ${ans}.`]],
      }[kind];
      return {
        params: p, stem: T(stem), choices: pack(r, ans, fromObj(mArr(p)), N),
        hint: T('For "together" glue the people into one block; for "apart" subtract the "together" case from all arrangements.', 'Для «рядом» склейте людей в один блок; для «не рядом» вычтите случай «рядом» из всех расстановок.'),
        sol: sol([`Answer: ${N(ans)}.`, `Ответ: ${N(ans)}.`], st, [['A group that must stay together is treated as one object, but the people inside it can still be ordered in k! ways. Forgetting the inside order is the classic mistake.', 'Группа, которая должна стоять вместе, считается одним объектом, но люди внутри неё могут меняться местами k! способами. Забыть про порядок внутри — классическая ошибка.'], ['"Not together" is easiest as a complement: all arrangements minus the arrangements where they are together. At a round table fix one person first: rotations are not new seatings.', '«Не рядом» проще считать как дополнение: все расстановки минус расстановки, где они рядом. За круглым столом сначала зафиксируйте одного человека: повороты не дают новых рассадок.']]),
      };
    },
    check(p) {
      const { kind, n, g, m, w } = p;
      let c = 0;
      if (kind === 'alternate') {
        const tot = m + w;
        for (const pm of perms(tot)) { // persons 0..m-1 men, rest women
          let ok = true;
          for (let i = 0; i + 1 < tot; i++) if ((pm[i] < m) === (pm[i + 1] < m)) { ok = false; break; }
          if (ok) c++;
        }
        return { answer: c, mistakes: mArr(p) };
      }
      for (const pm of perms(n)) {
        const pos = []; pm.forEach((person, i) => { pos[person] = i; });
        if (kind === 'together') { const ps = []; for (let i = 0; i < g; i++) ps.push(pos[i]); if (Math.max(...ps) - Math.min(...ps) === g - 1) c++; }
        else if (kind === 'apart') { if (Math.abs(pos[0] - pos[1]) !== 1) c++; }
        else if (kind === 'end') { if (pos[0] === 0 || pos[0] === n - 1) c++; }
        else if (kind === 'round') { if (pos[0] === 0) c++; }
        else if (kind === 'round_adj') { if (pos[0] === 0) { const d = Math.abs(pos[0] - pos[1]); if (d === 1 || d === n - 1) c++; } }
      }
      return { answer: c, mistakes: mArr(p) };
    },
  });

  // =====================================================================================
  // cnt.anagrams
  // =====================================================================================
  const WORDS = ['ANNA', 'BOOK', 'LEVEL', 'RADAR', 'TOOTH', 'APPLE', 'BANANA', 'PEPPER', 'LETTER', 'STATUS', 'COOKIE', 'PARROT', 'BALLOON', 'SUMMER', 'MAMMAL'];
  const multi = (letters) => { const c = {}; for (const ch of letters) c[ch] = (c[ch] || 0) + 1; return c; };
  const arrCount = (letters) => { let d = 1; for (const v of Object.values(multi(letters))) d *= fact(v); return fact(letters.length) / d; };
  function mAna(p) {
    const { kind, word, letter } = p;
    const n = word.length, rep = Object.values(multi(word)).filter((v) => v > 1);
    const kmax = Math.max(...rep), prodF = rep.reduce((a, b) => a * fact(b), 1);
    const distinctN = Object.keys(multi(word)).length;
    if (kind === 'all') return { cnt_ignore_repeat: fact(n), cnt_div_sum: fact(n) / rep.reduce((a, b) => a + b, 0), cnt_choose_positions: nCr(n, kmax), cnt_div_k: fact(n) / kmax, cnt_subtract_instead: fact(n) - prodF, cnt_distinct_only: fact(distinctN) };
    if (kind === 'start') return { cnt_ignore_restriction: arrCount(word), cnt_fixed_not_reduced: fact(n - 1), cnt_div_wrong_letter: fact(n - 1) / prodF, cnt_div_sum: fact(n - 1) / rep.reduce((a, b) => a + b, 0), cnt_equal_share: arrCount(word) / distinctN };
    const vow = word.split('').filter((c) => 'AEIOU'.includes(c)), con = word.split('').filter((c) => !'AEIOU'.includes(c));
    return { cnt_ignore_restriction: arrCount(word), cnt_forgot_internal: arrCount(con.concat(['#'])), cnt_ignore_repeat: fact(con.length + 1) * fact(vow.length), cnt_div_sum: arrCount(con.concat(['#'])) * (fact(vow.length) / (Object.values(multi(vow)).reduce((a, b) => a + b, 0) || 1)), cnt_fixed_not_reduced: fact(con.length + 1) };
  }
  BP.register({
    id: 'cnt.anagrams',
    topic: 'counting',
    type: T('Anagrams with repeated letters', 'Анаграммы с повторяющимися буквами'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const pool = diff === 1 ? ['ANNA', 'BOOK', 'LEVEL', 'RADAR', 'TOOTH'] : diff === 2 ? ['APPLE', 'BANANA', 'PEPPER', 'TOOTH', 'LEVEL', 'MAMMAL'] : ['LETTER', 'STATUS', 'COOKIE', 'PARROT', 'BALLOON', 'SUMMER', 'BANANA', 'PEPPER'];
      const word = r.pick(pool);
      const kind = r.pick(diff === 1 ? ['all'] : diff === 2 ? ['all', 'start'] : ['start', 'vowels', 'all', 'vowels']);
      let letter = null;
      if (kind === 'start') { const cs = word.split(''); letter = r.pick(cs); }
      if (kind === 'vowels') { const v = word.split('').filter((c) => 'AEIOU'.includes(c)); if (v.length < 2 || v.length > 3) return null; }
      const p = { kind, word, letter };
      let ans;
      const rest = word.split(''); if (letter) rest.splice(rest.indexOf(letter), 1);
      if (kind === 'all') ans = arrCount(word);
      else if (kind === 'start') ans = arrCount(rest);
      else { const vow = word.split('').filter((c) => 'AEIOU'.includes(c)), con = word.split('').filter((c) => !'AEIOU'.includes(c)); ans = arrCount(con.concat(['#'])) * arrCount(vow); }
      const n = word.length, mult = Object.entries(multi(word)).filter(([, v]) => v > 1);
      const den = mult.map(([, v]) => v + '!').join(' × ');
      const stem = kind === 'all' ? r.pick(['How many different arrangements of all the letters of the word ' + word + ' are there? (Arrangements need not be real words.)', 'How many distinct "words" (meaningful or not) can be made by rearranging all the letters of ' + word + '?'])
        : kind === 'start' ? 'How many distinct arrangements of all the letters of ' + word + ' begin with the letter ' + letter + '?'
          : 'How many distinct arrangements of all the letters of ' + word + ' have all the vowels (A, E, I, O, U) next to each other, forming one block?';
      const st = kind === 'all' ? [[`${n} letters, with repeats: ${mult.map(([c, v]) => c + ' appears ' + v + ' times').join(', ')}.`, `${n} букв, есть повторы: ${mult.map(([c, v]) => c + ' встречается ' + v + ' р.').join(', ')}.`], [`If all were different: ${n}! = ${fact(n)}.`, `Если бы все были разными: ${n}! = ${fact(n)}.`], [`Divide by ${den}: ${fact(n)} ÷ ${fact(n) / ans} = ${ans}.`, `Делим на ${den}: ${fact(n)} ÷ ${fact(n) / ans} = ${ans}.`]]
        : kind === 'start' ? [[`Fix ${letter} in the first place; ${n - 1} letters remain: ${rest.join('')}.`, `Ставим ${letter} на первое место; остаётся ${n - 1} букв: ${rest.join('')}.`], [`Arrange them: (${n - 1})! divided by the factorials of the repeats among them = ${ans}.`, `Расставляем их: (${n - 1})!, делённое на факториалы повторов среди них = ${ans}.`]]
          : [[`Glue the vowels into one block; the block can be arranged inside in ${arrCount(word.split('').filter((c) => 'AEIOU'.includes(c)))} ways.`, `Склеим гласные в блок; внутри блока ${arrCount(word.split('').filter((c) => 'AEIOU'.includes(c)))} порядков.`], [`Arrange block + consonants (${word.split('').filter((c) => !'AEIOU'.includes(c)).join('')}): ${arrCount(word.split('').filter((c) => !'AEIOU'.includes(c)).concat(['#']))} ways.`, `Расставим блок и согласные (${word.split('').filter((c) => !'AEIOU'.includes(c)).join('')}): ${arrCount(word.split('').filter((c) => !'AEIOU'.includes(c)).concat(['#']))} способов.`], [`Multiply: ${ans}.`, `Перемножаем: ${ans}.`]];
      return {
        params: p, stem: T(stem), choices: pack(r, ans, fromObj(mAna(p)), N),
        hint: T('Identical letters cannot be told apart, so divide the count for distinct letters by k! for each letter repeated k times.', 'Одинаковые буквы неразличимы, поэтому число расстановок разных букв делят на k! для каждой буквы, повторённой k раз.'),
        sol: sol([`Answer: ${N(ans)}.`, `Ответ: ${N(ans)}.`], st, [['Swapping two identical letters does not create a new arrangement, so every arrangement was counted k! times when the letters were treated as different. Divide by the product of the factorials of the repeat counts (not their sum).', 'Перестановка двух одинаковых букв не даёт новой расстановки, поэтому при подсчёте «как разных» каждая расстановка посчитана k! раз. Делим на произведение факториалов чисел повторов (а не на их сумму).'], ['With a fixed first letter, recompute the repeats of the remaining letters: removing one copy of a repeated letter lowers its count.', 'Если первая буква зафиксирована, заново найдите повторы среди оставшихся букв: убрав одну копию повторяющейся буквы, вы уменьшаете её счёт.']]),
      };
    },
    check(p) {
      const { kind, word, letter } = p;
      const set = new Set();
      const a = word.split('');
      const rec = (i) => { if (i === a.length) { set.add(a.join('')); return; } for (let j = i; j < a.length; j++) { [a[i], a[j]] = [a[j], a[i]]; rec(i + 1); [a[i], a[j]] = [a[j], a[i]]; } };
      rec(0);
      let c = 0;
      for (const w of set) {
        if (kind === 'all') c++;
        else if (kind === 'start') { if (w[0] === letter) c++; }
        else { const idx = w.split('').map((ch, i) => ('AEIOU'.includes(ch) ? i : -1)).filter((i) => i >= 0); if (idx[idx.length - 1] - idx[0] === idx.length - 1) c++; }
      }
      return { answer: c, mistakes: mAna(p) };
    },
  });

  // =====================================================================================
  // cnt.committee
  // =====================================================================================
  function mCom(p) {
    const { kind, m, w, k, j } = p, n = m + w;
    if (kind === 'at_least') { const tot = nCr(n, k); let below = 0; for (let x = 0; x < j; x++) below += nCr(w, x) * nCr(m, k - x); return { cnt_overcount: nCr(w, 1) * nCr(n - 1, k - 1), cnt_only_exact: nCr(w, j) * nCr(m, k - j), cnt_ignore_condition: tot, cnt_ordered: nPr(n, k) - nPr(m, k), cnt_wrong_complement: tot - nCr(m, k - 1) }; }
    if (kind === 'exactly') return { cnt_ignore_condition: nCr(n, k), cnt_add: nCr(w, j) + nCr(m, k - j), cnt_ordered: nPr(w, j) * nPr(m, k - j), cnt_overcount: nCr(w, j) * nCr(n - j, k - j) };
    if (kind === 'must_in') return { cnt_ignore_condition: nCr(n, k), cnt_ordered: nPr(n - 1, k - 1), cnt_overcount: k * nCr(n - 1, k - 1), cnt_wrong_complement: nCr(n, k) - nCr(n - 1, k) - 1 };
    if (kind === 'two_apart') return { cnt_ignore_condition: nCr(n, k), cnt_wrong_complement: nCr(n, k) - nCr(n - 2, k), cnt_double_count: nCr(n, k) - 2 * nCr(n - 2, k - 2), cnt_ordered: nPr(n, k) - nPr(n - 2, k - 2) * k * (k - 1) };
    return { cnt_unordered: nCr(n, k), cnt_add: n * k, cnt_forgot_part: n, cnt_double_count: nPr(n, k) / 2 };
  }
  BP.register({
    id: 'cnt.committee',
    topic: 'counting',
    type: T('Committees and selections with conditions', 'Выбор комиссии с условиями'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['at_least', 'exactly', 'roles'] : diff === 2 ? ['at_least', 'exactly', 'must_in', 'roles', 'two_apart'] : ['at_least', 'at_least', 'exactly', 'two_apart', 'must_in', 'roles']);
      const m = r.int(3, diff === 1 ? 5 : 7), w = r.int(2, diff === 1 ? 4 : 5);
      let k = r.int(2, Math.min(4, m + w - 1)), j = 1;
      if (kind === 'roles') k = 3;
      if (kind === 'exactly') { j = r.int(1, Math.min(w, k - 1)); }
      if (kind === 'at_least') { j = diff === 3 && w >= 3 && k >= 3 ? r.int(1, 2) : 1; if (j > k) j = 1; }
      if (kind === 'two_apart' || kind === 'must_in') k = r.int(3, 4);
      const n = m + w;
      if (k > n - 1) return null;
      const p = { kind, m, w, k, j };
      let ans;
      if (kind === 'at_least') { ans = 0; for (let x = j; x <= Math.min(w, k); x++) ans += nCr(w, x) * nCr(m, k - x); }
      else if (kind === 'exactly') ans = nCr(w, j) * nCr(m, k - j);
      else if (kind === 'must_in') ans = nCr(n - 1, k - 1);
      else if (kind === 'two_apart') ans = nCr(n, k) - nCr(n - 2, k - 2);
      else ans = nPr(n, 3);
      const grp = r.pick([['men', 'women', 'committee'], ['boys', 'girls', 'team'], ['teachers', 'students', 'panel']]);
      const base = 'From ' + m + ' ' + grp[0] + ' and ' + w + ' ' + grp[1] + ', a ' + grp[2] + ' of ' + k + ' people is chosen.';
      const plural = j === 1 ? grp[1].slice(0, -1) : grp[1];
      const stem = kind === 'at_least' ? base + ' How many ' + grp[2] + 's include at least ' + (j === 1 ? 'one ' + grp[1].replace(/men$/, 'man').replace(/s$/, '').replace('wom', 'wom') : j + ' ' + grp[1]) + '?'.replace('woman', 'woman')
        : kind === 'exactly' ? base + ' How many ' + grp[2] + 's contain exactly ' + j + ' of the ' + grp[1] + '?'
          : kind === 'must_in' ? base + ' One particular person among the ' + n + ' must be on the ' + grp[2] + '. How many ' + grp[2] + 's are possible?'
            : kind === 'two_apart' ? base + ' Two particular people among the ' + n + ' refuse to serve together (either may serve alone). How many ' + grp[2] + 's are possible?'
              : 'A club has ' + n + ' members. A president, a secretary and a treasurer are chosen (nobody holds two posts). In how many ways can this be done?';
      const fixed = stem.replace('one woman', 'one woman').replace('one men', 'one man').replace('one boys', 'one boy').replace('one girls', 'one girl').replace('one teachers', 'one teacher').replace('one students', 'one student').replace('one women', 'one woman');
      const st = {
        at_least: [[`All ${k}-person ${grp[2]}s: C(${n}, ${k}) = ${nCr(n, k)}.`, `Все ${grp[2]} из ${k} человек: C(${n}, ${k}) = ${nCr(n, k)}.`], [`Bad ones (fewer than ${j} of the second kind, i.e. almost only the first kind): ${nCr(n, k) - ans}.`, `Плохие (меньше ${j} представителей второй группы): ${nCr(n, k) - ans}.`], [`Answer: ${nCr(n, k)} − ${nCr(n, k) - ans} = ${ans}.`, `Ответ: ${nCr(n, k)} − ${nCr(n, k) - ans} = ${ans}.`]],
        exactly: [[`Choose ${j} of ${w}: C(${w}, ${j}) = ${nCr(w, j)}.`, `Выберем ${j} из ${w}: C(${w}, ${j}) = ${nCr(w, j)}.`], [`Choose the other ${k - j} of ${m}: C(${m}, ${k - j}) = ${nCr(m, k - j)}.`, `Остальных ${k - j} из ${m}: C(${m}, ${k - j}) = ${nCr(m, k - j)}.`], [`Multiply: ${ans}.`, `Перемножаем: ${ans}.`]],
        must_in: [[`The required person is in; choose the other ${k - 1} from ${n - 1}: C(${n - 1}, ${k - 1}) = ${ans}.`, `Обязательный человек уже в составе; остальных ${k - 1} выбираем из ${n - 1}: C(${n - 1}, ${k - 1}) = ${ans}.`]],
        two_apart: [[`All: C(${n}, ${k}) = ${nCr(n, k)}.`, `Все: C(${n}, ${k}) = ${nCr(n, k)}.`], [`Both together: choose the other ${k - 2} from ${n - 2}: C(${n - 2}, ${k - 2}) = ${nCr(n - 2, k - 2)}.`, `Оба вместе: остальных ${k - 2} из ${n - 2}: C(${n - 2}, ${k - 2}) = ${nCr(n - 2, k - 2)}.`], [`${nCr(n, k)} − ${nCr(n - 2, k - 2)} = ${ans}.`, `${nCr(n, k)} − ${nCr(n - 2, k - 2)} = ${ans}.`]],
        roles: [[`Order matters: ${n} × ${n - 1} × ${n - 2} = ${ans}.`, `Порядок важен: ${n} × ${n - 1} × ${n - 2} = ${ans}.`]],
      }[kind];
      return {
        params: p, stem: T(fixed), choices: pack(r, ans, fromObj(mCom(p)), N),
        hint: T('Does the order of choosing matter? For "at least one" try the complement.', 'Важен ли порядок выбора? Для «хотя бы один» попробуйте дополнение.'),
        sol: sol([`Answer: ${N(ans)}.`, `Ответ: ${N(ans)}.`], st, [['A committee is a set: order does not matter, so use combinations C(n, k). Posts such as president or secretary make order matter, so there use n(n−1)(n−2).', 'Комиссия — это множество: порядок не важен, значит, сочетания C(n, k). Должности (председатель, секретарь) делают порядок важным, поэтому там n(n−1)(n−2).'], ['"At least one" is usually easiest as total minus "none". Picking the required person first and then the others freely overcounts groups that contain several such people.', '«Хотя бы один» проще как «все минус ни одного». Выбор обязательного человека первым с последующим свободным выбором остальных считает некоторые составы несколько раз.']]),
      };
    },
    check(p) {
      const { kind, m, w, k, j } = p, n = m + w;
      // people 0..m-1 are of the first kind, m..n-1 the second kind; person 0 and 1 are the special ones
      let c = 0;
      if (kind === 'roles') { for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) for (let d = 0; d < n; d++) if (a !== b && b !== d && a !== d) c++; return { answer: c, mistakes: mCom(p) }; }
      for (let mask = 0; mask < 1 << n; mask++) {
        let pc = 0, fw = 0;
        for (let i = 0; i < n; i++) if (mask >> i & 1) { pc++; if (i >= m) fw++; }
        if (pc !== k) continue;
        if (kind === 'at_least' ? fw >= j : kind === 'exactly' ? fw === j : kind === 'must_in' ? (mask & 1) === 1 : !((mask & 1) && (mask & 2))) c++;
      }
      return { answer: c, mistakes: mCom(p) };
    },
  });

  // =====================================================================================
  // cnt.handshake
  // =====================================================================================
  function mHs(p) {
    const { kind, n } = p;
    if (kind === 'handshake' || kind === 'lines') return { cnt_one_each: n - 1, cnt_double_count: n * (n - 1), cnt_square: n * n, cnt_add: n * (n - 1) / 2 + n, cnt_forgot_sides: n * (n - 1) / 2 - 1 };
    if (kind === 'home_away') return { cnt_one_each: n - 1, cnt_unordered: n * (n - 1) / 2, cnt_square: n * n, cnt_add: n * (n - 1) / 2 + n };
    if (kind === 'diagonals') return { cnt_forgot_sides: n * (n - 1) / 2, cnt_sides_only_once: n * (n - 1) / 2 - n / 2, cnt_double_count: n * (n - 3), cnt_square: n * n };
    if (kind === 'triangles') return { cnt_triples_ordered: n * (n - 1) * (n - 2), cnt_pairs_for_triples: n * (n - 1) / 2, cnt_add: n * 3, cnt_half: n * (n - 1) * (n - 2) / 2 };
    return { cnt_knockout_pairs: n * (n - 1) / 2, cnt_double_count: n * (n - 1), cnt_square: n, cnt_add: n / 2 };
  }
  BP.register({
    id: 'cnt.handshake',
    topic: 'counting',
    type: T('Handshakes, matches, diagonals', 'Рукопожатия, матчи, диагонали'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['handshake', 'home_away'] : diff === 2 ? ['handshake', 'home_away', 'lines', 'knockout', 'diagonals'] : ['diagonals', 'triangles', 'knockout', 'home_away', 'lines']);
      let n = diff === 1 ? r.int(5, 10) : diff === 2 ? r.int(6, 12) : r.int(7, 14);
      if (kind === 'knockout') n = r.pick([8, 16, 32, 12, 20]);
      if (kind === 'triangles') n = r.int(5, 10);
      const p = { kind, n };
      const ans = kind === 'handshake' || kind === 'lines' ? n * (n - 1) / 2 : kind === 'home_away' ? n * (n - 1) : kind === 'diagonals' ? n * (n - 3) / 2 : kind === 'triangles' ? nCr(n, 3) : n - 1;
      const stem = {
        handshake: r.pick(['At a meeting ' + n + ' people each shake hands exactly once with every other person. How many handshakes take place?', 'In a group of ' + n + ' friends everyone sends a greeting card to ... no: each pair of friends has exactly one chess game. How many games are played in total if there are ' + n + ' friends?']),
        home_away: r.pick(['In a league ' + n + ' teams play each other twice (once at home and once away). How many matches are played in total?', n + ' teams take part in a tournament in which every team plays every other team twice, once on each ground. How many matches are played?']),
        lines: n + ' points are drawn on a plane, no three on one line. How many different straight lines pass through at least two of them?',
        knockout: n + ' teams play a knockout tournament: in each match the loser is eliminated, until one team remains (byes are used when needed). How many matches are played in total?',
        diagonals: 'How many diagonals does a convex polygon with ' + n + ' sides have?',
        triangles: n + ' points lie on a circle. How many triangles can be formed with vertices among these points?',
      }[kind].replace('In a group of ' + n + ' friends everyone sends a greeting card to ... no: each pair of friends has exactly one chess game. How many games are played in total if there are ' + n + ' friends?', n + ' friends play chess so that every two of them play exactly one game. How many games are played in total?');
      const st = {
        handshake: [[`Each of the ${n} people shakes ${n - 1} hands: ${n} × ${n - 1} = ${n * (n - 1)}.`, `Каждый из ${n} человек жмёт ${n - 1} рук: ${n} × ${n - 1} = ${n * (n - 1)}.`], [`Each handshake is counted twice: ${n * (n - 1)} ÷ 2 = ${ans}.`, `Каждое рукопожатие посчитано дважды: ${n * (n - 1)} ÷ 2 = ${ans}.`]],
        home_away: [[`Pairs of teams: ${n} × ${n - 1} ÷ 2 = ${n * (n - 1) / 2}.`, `Пар команд: ${n} × ${n - 1} ÷ 2 = ${n * (n - 1) / 2}.`], [`Each pair plays twice: ${n * (n - 1)}.`, `Каждая пара играет дважды: ${n * (n - 1)}.`]],
        knockout: [[`Each match eliminates exactly one team.`, `Каждый матч выбывает ровно одну команду.`], [`${n} − 1 teams must be eliminated: ${ans} matches.`, `Нужно выбить ${n} − 1 команду: ${ans} матчей.`]],
        diagonals: [[`Segments between any two vertices: C(${n}, 2) = ${n * (n - 1) / 2}.`, `Отрезков между любыми двумя вершинами: C(${n}, 2) = ${n * (n - 1) / 2}.`], [`${n} of them are sides: ${n * (n - 1) / 2} − ${n} = ${ans}.`, `${n} из них — стороны: ${n * (n - 1) / 2} − ${n} = ${ans}.`]],
        triangles: [[`Choose 3 of ${n} points, order does not matter: C(${n}, 3) = ${ans}.`, `Выберем 3 из ${n} точек, порядок неважен: C(${n}, 3) = ${ans}.`]],
      };
      st.lines = st.handshake;
      const stp = st[kind];
      return {
        params: p, stem: T(stem), choices: pack(r, ans, fromObj(mHs(p)), N),
        hint: T('Count the objects (pairs, triples) rather than the people: does the order inside a pair matter?', 'Считайте объекты (пары, тройки), а не людей: важен ли порядок внутри пары?'),
        sol: sol([`Answer: ${N(ans)}.`, `Ответ: ${N(ans)}.`], stp, [['A handshake or a single game involves an unordered pair, so the number is C(n, 2) = n(n−1)/2. Home-and-away matches are ordered pairs: n(n−1).', 'Рукопожатие или одна партия — неупорядоченная пара, поэтому ответ C(n, 2) = n(n−1)/2. Матчи «дома и в гостях» — упорядоченные пары: n(n−1).'], ['Knockout tournaments need a different idea: every match removes exactly one team, so the number of matches is always n − 1.', 'Турниры на вылет решаются иначе: каждый матч убирает ровно одну команду, поэтому матчей всегда n − 1.']]),
      };
    },
    check(p) {
      const { kind, n } = p;
      let c = 0;
      if (kind === 'handshake' || kind === 'lines') { for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) c++; }
      else if (kind === 'home_away') { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) c++; }
      else if (kind === 'diagonals') { for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const d = j - i; if (d !== 1 && d !== n - 1) c++; } }
      else if (kind === 'triangles') { for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) c++; }
      else { let alive = n; while (alive > 1) { const matches = Math.floor(alive / 2); c += matches; alive -= matches; } }
      return { answer: c, mistakes: mHs(p) };
    },
  });

  // =====================================================================================
  // cnt.paths  (multiplication principle: menus, routes, lattice paths, stairs)
  // =====================================================================================
  const latticeCount = (a, b, bx, by) => {
    const g = []; for (let i = 0; i <= a; i++) { g.push([]); for (let j = 0; j <= b; j++) g[i].push(0); }
    for (let i = 0; i <= a; i++) for (let j = 0; j <= b; j++) {
      if (i === bx && j === by) { g[i][j] = 0; continue; }
      g[i][j] = i === 0 && j === 0 ? 1 : (i ? g[i - 1][j] : 0) + (j ? g[i][j - 1] : 0);
    }
    return g[a][b];
  };
  function mPa(p) {
    const { kind } = p;
    if (kind === 'menu') return { cnt_add: p.s + p.mn + p.d, cnt_forgot_part: p.s * p.mn, cnt_ordered: p.s * p.mn * p.d * 2, cnt_square: (p.s + p.mn + p.d) * (p.s + p.mn + p.d) };
    if (kind === 'menu_or') return { cnt_add: p.s * p.mn + p.mn + p.d, cnt_forgot_restriction: p.s * p.mn * p.d, cnt_forgot_part: p.s * p.mn, cnt_ordered: (p.s + p.d) * p.mn * 2 };
    if (kind === 'routes') return { cnt_forgot_restriction: p.p1 * p.q * p.p1 * p.q, cnt_one_way: p.p1 * p.q, cnt_add: p.p1 + p.q + p.p1 - 1 + p.q - 1, cnt_ordered: p.p1 * p.q * (p.p1 - 1) };
    if (kind === 'outfit') return { cnt_ignore_restriction: p.s * p.t * p.h, cnt_add: p.s + p.t + p.h, cnt_wrong_complement: p.s * p.t * p.h - p.s * p.h - p.t * p.h * 0 - 1, cnt_forgot_part: p.s * p.t - 1 };
    if (kind === 'lattice') return { cnt_lattice_prod: p.a * p.b, cnt_lattice_perm: fact(p.a + p.b), cnt_add: p.a + p.b, cnt_ordered: nPr(p.a + p.b, p.a) };
    if (kind === 'lattice_block') return { cnt_ignore_obstacle: nCr(p.a + p.b, p.a), cnt_obstacle_once: nCr(p.a + p.b, p.a) - nCr(p.bx + p.by, p.bx), cnt_lattice_prod: p.a * p.b, cnt_add: nCr(p.a + p.b, p.a) - nCr(p.a + p.b - p.bx - p.by, p.a - p.bx) };
    return { cnt_pow: Math.pow(2, p.steps - 1), cnt_add: p.steps, cnt_square: p.steps * p.steps, cnt_forgot_part: Math.floor(p.steps / 2) + 1 };
  }
  BP.register({
    id: 'cnt.paths',
    topic: 'counting',
    type: T('Choices and paths (multiplication principle)', 'Выборы и маршруты (правило умножения)'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['menu', 'routes', 'lattice'] : diff === 2 ? ['menu_or', 'routes', 'lattice', 'outfit', 'stairs'] : ['routes', 'lattice_block', 'outfit', 'stairs', 'menu_or', 'lattice_block']);
      const p = { kind };
      let ans, stem, st;
      if (kind === 'menu') {
        p.s = r.int(2, 5); p.mn = r.int(2, 6); p.d = r.int(2, 4); ans = p.s * p.mn * p.d;
        stem = r.pick(['A restaurant offers ' + p.s + ' starters, ' + p.mn + ' main courses and ' + p.d + ' desserts. A full meal consists of one starter, one main course and one dessert. How many different full meals can be ordered?', 'A cafe sells ' + p.s + ' kinds of sandwich, ' + p.mn + ' kinds of drink and ' + p.d + ' kinds of cake. A combo contains one of each. How many different combos exist?', 'To build a bicycle a customer picks one of ' + p.s + ' frames, one of ' + p.mn + ' colours and one of ' + p.d + ' saddles. How many different bicycles can be configured?']);
        st = [[`Choices: ${p.s}, ${p.mn}, ${p.d}.`, `Выборы: ${p.s}, ${p.mn}, ${p.d}.`], [`Multiply: ${p.s} × ${p.mn} × ${p.d} = ${ans}.`, `Перемножаем: ${p.s} × ${p.mn} × ${p.d} = ${ans}.`]];
      } else if (kind === 'menu_or') {
        p.s = r.int(2, 4); p.mn = r.int(3, 5); p.d = r.int(2, 4); ans = p.s * p.mn + p.mn * p.d - 0 * 1;
        ans = (p.s + p.d) * p.mn;
        p.menuKind = 1;
        stem = 'A set menu consists of one main course (' + p.mn + ' to choose from) together with EITHER a starter (' + p.s + ' to choose from) OR a dessert (' + p.d + ' to choose from), but not both. How many different set menus are possible?';
        ans = p.mn * (p.s + p.d);
        st = [[`Main course: ${p.mn} ways.`, `Основное блюдо: ${p.mn} способов.`], [`Starter or dessert (exclusive): ${p.s} + ${p.d} = ${p.s + p.d} ways.`, `Закуска или десерт (одно из двух): ${p.s} + ${p.d} = ${p.s + p.d} способов.`], [`Multiply: ${p.mn} × ${p.s + p.d} = ${ans}.`, `Перемножаем: ${p.mn} × ${p.s + p.d} = ${ans}.`]];
      } else if (kind === 'routes') {
        p.p1 = r.int(3, 5); p.q = r.int(2, 4); ans = p.p1 * p.q * (p.p1 - 1) * (p.q - 1);
        stem = r.pick(['There are ' + p.p1 + ' roads from town A to town B and ' + p.q + ' roads from B to C. A traveller goes from A to C via B and returns to A the same way (via B), but never uses the same road twice. How many different round trips are possible?', 'Between city X and city Y there are ' + p.p1 + ' railway lines, and between Y and Z there are ' + p.q + ' lines. A commuter travels X to Z through Y and back, and on the way back takes a different line on each leg than on the way out. How many different round trips can the commuter make?']);
        st = [[`Outward: ${p.p1} × ${p.q} = ${p.p1 * p.q}.`, `Туда: ${p.p1} × ${p.q} = ${p.p1 * p.q}.`], [`Return: ${p.q - 1} roads C→B and ${p.p1 - 1} roads B→A remain: ${(p.p1 - 1) * (p.q - 1)}.`, `Обратно: остаётся ${p.q - 1} дорог C→B и ${p.p1 - 1} дорог B→A: ${(p.p1 - 1) * (p.q - 1)}.`], [`Total ${p.p1 * p.q} × ${(p.p1 - 1) * (p.q - 1)} = ${ans}.`, `Итого ${p.p1 * p.q} × ${(p.p1 - 1) * (p.q - 1)} = ${ans}.`]];
      } else if (kind === 'outfit') {
        p.s = r.int(3, 6); p.t = r.int(2, 5); p.h = r.int(2, 4); ans = (p.s * p.t - 1) * p.h;
        stem = 'Anna has ' + p.s + ' shirts, ' + p.t + ' pairs of trousers and ' + p.h + ' hats. One particular shirt looks bad with one particular pair of trousers, so she never wears that combination. How many different outfits (shirt, trousers, hat) can she wear?';
        st = [[`Shirt and trousers: ${p.s} × ${p.t} = ${p.s * p.t}, minus the bad pair: ${p.s * p.t - 1}.`, `Рубашка и брюки: ${p.s} × ${p.t} = ${p.s * p.t}, минус неудачная пара: ${p.s * p.t - 1}.`], [`Hat: ×${p.h}: ${ans}.`, `Шляпа: ×${p.h}: ${ans}.`]];
      } else if (kind === 'lattice') {
        p.a = r.int(2, diff === 1 ? 4 : 5); p.b = r.int(2, diff === 1 ? 3 : 5); ans = nCr(p.a + p.b, p.a);
        stem = r.pick(['A robot on a grid can only move one step right or one step up. In how many different ways can it go from the bottom-left corner to the corner that is ' + p.a + ' steps to the right and ' + p.b + ' steps up?', 'In a city with a rectangular street grid you walk from the south-west corner to a point ' + p.a + ' blocks east and ' + p.b + ' blocks north, always moving east or north. How many different routes are there?']);
        st = [[`Every path has ${p.a} R-moves and ${p.b} U-moves: ${p.a + p.b} moves in total.`, `В каждом пути ${p.a} шагов вправо и ${p.b} вверх: всего ${p.a + p.b} шагов.`], [`Choose which ${p.a} of the ${p.a + p.b} moves are R: C(${p.a + p.b}, ${p.a}) = ${ans}.`, `Выберем, какие ${p.a} из ${p.a + p.b} шагов — вправо: C(${p.a + p.b}, ${p.a}) = ${ans}.`]];
      } else if (kind === 'lattice_block') {
        p.a = r.int(3, 5); p.b = r.int(3, 4); p.bx = r.int(1, p.a - 1); p.by = r.int(1, p.b - 1); ans = latticeCount(p.a, p.b, p.bx, p.by);
        stem = 'A robot moves only right or up on a grid, from the bottom-left corner to the point ' + p.a + ' steps right and ' + p.b + ' steps up. The crossing ' + p.bx + ' steps right and ' + p.by + ' steps up from the start is blocked. How many routes avoid the blocked crossing?';
        st = [[`All routes: C(${p.a + p.b}, ${p.a}) = ${nCr(p.a + p.b, p.a)}.`, `Все маршруты: C(${p.a + p.b}, ${p.a}) = ${nCr(p.a + p.b, p.a)}.`], [`Routes through the block: C(${p.bx + p.by}, ${p.bx}) × C(${p.a + p.b - p.bx - p.by}, ${p.a - p.bx}) = ${nCr(p.bx + p.by, p.bx) * nCr(p.a + p.b - p.bx - p.by, p.a - p.bx)}.`, `Маршруты через запрещённую точку: C(${p.bx + p.by}, ${p.bx}) × C(${p.a + p.b - p.bx - p.by}, ${p.a - p.bx}) = ${nCr(p.bx + p.by, p.bx) * nCr(p.a + p.b - p.bx - p.by, p.a - p.bx)}.`], [`Difference: ${ans}.`, `Разность: ${ans}.`]];
      } else {
        p.steps = r.int(5, diff === 2 ? 8 : 10); const f = [1, 1]; for (let i = 2; i <= p.steps; i++) f.push(f[i - 1] + f[i - 2]); ans = f[p.steps];
        stem = r.pick(['A child climbs a staircase of ' + p.steps + ' steps, taking either 1 or 2 steps at a time. In how many different ways can the child reach the top?', 'A frog hops along a path of ' + p.steps + ' stones, jumping 1 or 2 stones at a time. In how many different ways can it cover the path (from the start to the last stone)?']);
        st = [[`Let W(k) be the number of ways to reach step k. The last move is 1 or 2 steps: W(k) = W(k−1) + W(k−2).`, `Пусть W(k) — число способов дойти до ступени k. Последний шаг — 1 или 2: W(k) = W(k−1) + W(k−2).`], [`W(0) = 1, W(1) = 1, then ${f.slice(0, p.steps + 1).join(', ')}.`, `W(0) = 1, W(1) = 1, далее ${f.slice(0, p.steps + 1).join(', ')}.`], [`W(${p.steps}) = ${ans}.`, `W(${p.steps}) = ${ans}.`]];
      }
      return {
        params: p, stem: T(stem), choices: pack(r, ans, fromObj(mPa(p)), N),
        hint: T('Independent stages multiply; exclusive alternatives add. Restrictions reduce the options at a later stage.', 'Независимые этапы перемножают; взаимоисключающие варианты складывают. Ограничения уменьшают число вариантов на следующих этапах.'),
        sol: sol([`Answer: ${N(ans)}.`, `Ответ: ${N(ans)}.`], st, [['Multiplication principle: choices made one after another multiply; alternatives of one choice (either/or) add. A "not the same road" rule removes exactly one option at the later stage.', 'Правило умножения: последовательные выборы перемножают; альтернативы внутри одного выбора («или») складывают. Правило «не по той же дороге» убирает ровно один вариант на последующем этапе.'], ['Paths on a grid: the order of the moves is a sequence of R and U, so the answer is a binomial coefficient. A blocked point is handled by subtracting the routes that pass through it.', 'Пути по сетке: порядок шагов — последовательность R и U, поэтому ответ — биномиальный коэффициент. Запрещённая точка учитывается вычитанием маршрутов, проходящих через неё.']]),
      };
    },
    check(p) {
      const { kind } = p;
      let c = 0;
      if (kind === 'menu') { for (let i = 0; i < p.s; i++) for (let j = 0; j < p.mn; j++) for (let k = 0; k < p.d; k++) c++; }
      else if (kind === 'menu_or') { for (let m = 0; m < p.mn; m++) { for (let s = 0; s < p.s; s++) c++; for (let d = 0; d < p.d; d++) c++; } }
      else if (kind === 'routes') { for (let a = 0; a < p.p1; a++) for (let b = 0; b < p.q; b++) for (let b2 = 0; b2 < p.q; b2++) for (let a2 = 0; a2 < p.p1; a2++) if (b2 !== b && a2 !== a) c++; }
      else if (kind === 'outfit') { for (let s = 0; s < p.s; s++) for (let t = 0; t < p.t; t++) for (let h = 0; h < p.h; h++) if (!(s === 0 && t === 0)) c++; }
      else if (kind === 'lattice') c = latticeCount(p.a, p.b, -1, -1);
      else if (kind === 'lattice_block') c = latticeCount(p.a, p.b, p.bx, p.by);
      else { const rec = (k) => (k === 0 ? 1 : k < 0 ? 0 : rec(k - 1) + rec(k - 2)); c = rec(p.steps); }
      return { answer: c, mistakes: mPa(p) };
    },
  });

  // =====================================================================================
  // cnt.digits_numbers
  // =====================================================================================
  function mDg(p) {
    const { S, len, distinct, prop, thr } = p;
    const sz = S.length, z = S.includes(0) ? 1 : 0;
    const slotsAll = (() => { let c = 1; for (let i = 0; i < len; i++) { let ch = distinct ? sz - i : sz; if (i === 0) ch -= z; c *= ch; } return c; })();
    const noLead = (() => { let c = 1; for (let i = 0; i < len; i++) c *= distinct ? sz - i : sz; return c; })();
    const out = { cnt_zero: noLead, cnt_ignore_digit_cond: slotsAll, cnt_subset_only: nCr(sz, len) };
    if (prop === 'any') { out.cnt_ignore_distinct = (sz - z) * Math.pow(sz, len - 1); out.cnt_add = sz * len; return out; }
    if (prop === 'gt') { const bigFirst = S.filter((d) => d >= thr).length; out.cnt_ignore_distinct = bigFirst * Math.pow(sz, len - 1); out.cnt_strict = (bigFirst - 1) * (() => { let c = 1; for (let i = 1; i < len; i++) c *= distinct ? sz - i : sz; return c; })(); out.cnt_fraction = Math.round((slotsAll * bigFirst) / (sz - z)); return out; }
    const R = S.filter((d) => (prop === 'even' ? d % 2 === 0 : d % 5 === 0));
    out.cnt_ignore_distinct = R.length * (sz - z) * Math.pow(sz, len - 2);
    let nv = R.length * (sz - z); for (let i = 2; i < len; i++) nv *= distinct ? sz - i : sz;
    out.cnt_forgot_case = nv;
    out.cnt_fraction = prop === 'even' ? slotsAll / 2 : slotsAll / 5;
    return out;
  }
  BP.register({
    id: 'cnt.digits_numbers',
    topic: 'counting',
    type: T('Numbers formed from digits', 'Числа из цифр'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const len = diff === 1 ? 3 : r.pick([3, 3, 4]);
      const pool = diff === 1 ? [[1, 2, 3, 4, 5], [1, 2, 3, 4, 5, 6], [2, 4, 5, 7, 8]] : [[0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5, 6], [1, 2, 3, 4, 5, 6, 7], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [0, 2, 3, 5, 6, 8], [1, 2, 3, 4, 5]];
      const S_ = r.pick(pool);
      const distinct = diff === 1 ? true : r.chance(0.75);
      const prop = r.pick(diff === 1 ? ['any', 'gt', 'even'] : ['any', 'even', 'mult5', 'gt', 'even', 'mult5']);
      const p = { S: S_, len, distinct, prop, thr: 0 };
      if (prop === 'gt') { const cand = S_.filter((d) => d >= 2 && d < Math.max(...S_)); if (!cand.length) return null; p.thr = r.pick(cand); }
      if (prop === 'mult5' && !S_.some((d) => d % 5 === 0)) return null;
      if (prop === 'even' && !S_.some((d) => d % 2 === 0)) return null;
      // answer by direct enumeration of digit tuples
      let ans = 0;
      const rec = (pos, used, val) => {
        if (pos === len) { const last = val % 10; if (prop === 'even' && last % 2) return; if (prop === 'mult5' && last % 5) return; if (prop === 'gt' && Math.floor(val / Math.pow(10, len - 1)) < p.thr) return; ans++; return; }
        for (const d of S_) { if (distinct && used.includes(d)) continue; if (pos === 0 && d === 0) continue; used.push(d); rec(pos + 1, used, val * 10 + d); used.pop(); }
      };
      rec(0, [], 0);
      const dl = S_.join(', ');
      const sdesc = S_.length === 10 ? 'the digits 0–9' : 'the digits ' + dl;
      const what = len === 3 ? 'three-digit' : 'four-digit';
      const cond = { any: '', even: ' that are even', mult5: ' that are divisible by 5', gt: ' that begin with a digit of at least ' + p.thr }[prop];
      const stem = r.pick(['How many ' + what + ' numbers' + cond + ' can be formed using ' + sdesc + (distinct ? ', if no digit may be used more than once?' : ', if digits may be repeated?'), 'Using only ' + sdesc + (distinct ? ' (each digit at most once in a number)' : ' (repetition allowed)') + ', how many ' + what + ' numbers' + cond + ' can be written?']);
      // solution by groups of last digit
      let st;
      if (prop === 'any' || prop === 'gt') {
        const first = prop === 'gt' ? S_.filter((d) => d >= p.thr).length : S_.length - (S_.includes(0) ? 1 : 0);
        const parts = [first]; for (let i = 1; i < len; i++) parts.push(distinct ? S_.length - i : S_.length);
        st = [[`First digit: ${first} choices${prop === 'gt' ? ' (at least ' + p.thr + ')' : S_.includes(0) ? ' (not 0)' : ''}.`, `Первая цифра: ${first} вариантов${prop === 'gt' ? ' (не меньше ' + p.thr + ')' : S_.includes(0) ? ' (не 0)' : ''}.`], [`The other positions: ${parts.slice(1).join(' × ')}${distinct ? ' (each used digit is removed)' : ''}.`, `Остальные позиции: ${parts.slice(1).join(' × ')}${distinct ? ' (каждая использованная цифра убирается)' : ''}.`], [`Multiply: ${parts.join(' × ')} = ${ans}.`, `Перемножаем: ${parts.join(' × ')} = ${ans}.`]];
      } else {
        const R = S_.filter((d) => (prop === 'even' ? d % 2 === 0 : d % 5 === 0));
        const lines = R.map((d) => { let c = 0; const rr = (pos, used) => { if (pos === len - 1) { c++; return; } for (const x of S_) { if (distinct && (used.includes(x) || x === d)) continue; if (pos === 0 && x === 0) continue; used.push(x); rr(pos + 1, used); used.pop(); } }; rr(0, []); return [d, c]; });
        st = [[`Fix the last digit first (it must be ${prop === 'even' ? 'even' : '0 or 5'}): ${R.join(', ')}.`, `Сначала фиксируем последнюю цифру (она ${prop === 'even' ? 'чётная' : '0 или 5'}): ${R.join(', ')}.`], [`Count the rest for each last digit: ${lines.map(([d, c]) => d + ' → ' + c).join('; ')}.`, `Считаем остальные позиции для каждой последней цифры: ${lines.map(([d, c]) => d + ' → ' + c).join('; ')}.`], [`Sum: ${ans}.`, `Сумма: ${ans}.`]];
      }
      const m = mDg(p);
      const cands = Object.entries(m).filter(([, v]) => v !== undefined && v !== null).map(([tag, v]) => [v, tag]);
      return {
        params: p, stem: T(stem), choices: pack(r, ans, cands, N),
        hint: T('Handle the most restricted position first (the last digit for "even", the first digit for "not 0").', 'Начинайте с самой ограниченной позиции (последняя цифра для «чётное», первая цифра для «не 0»).'),
        sol: sol([`Answer: ${N(ans)}.`, `Ответ: ${N(ans)}.`], st, [['Slot method: for each position count the digits still allowed, starting with the most restricted position, then multiply. If the restricted position can be filled by a digit that also affects another restriction (0 as a last digit versus as a first digit), split into cases.', 'Метод позиций: для каждой позиции считаем ещё допустимые цифры, начиная с самой ограниченной, и перемножаем. Если цифра влияет сразу на два ограничения (0 в конце и 0 в начале), разбираем случаи.'], ['A number cannot start with 0, and with "different digits" each chosen digit disappears from the later positions.', 'Число не может начинаться с 0, а при «разных цифрах» каждая выбранная цифра исчезает из следующих позиций.']]),
      };
    },
    check(p) {
      const { S: S_, len, distinct, prop, thr } = p;
      let c = 0;
      const lo = Math.pow(10, len - 1), hi = Math.pow(10, len);
      for (let v = lo; v < hi; v++) {
        const ds = String(v).split('').map(Number);
        if (!ds.every((d) => S_.includes(d))) continue;
        if (distinct && new Set(ds).size !== ds.length) continue;
        if (prop === 'even' && v % 2) continue;
        if (prop === 'mult5' && v % 5) continue;
        if (prop === 'gt' && ds[0] < thr) continue;
        c++;
      }
      return { answer: c, mistakes: mDg(p) };
    },
  });
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
