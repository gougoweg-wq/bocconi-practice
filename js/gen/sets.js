/* Sets templates: Venn counting (2 and 3 sets), guaranteed overlap, interval operations, Cartesian products / subsets,
   divisibility counting. Answers are recomputed in check() by enumeration; distractor values come from a shared
   per-template mistake table (the same formulas the student would wrongly apply). */
(function (BP) {
  'use strict';
  const { T, fmt, S } = BP;
  const N = fmt.int;
  const sol = (sh, st, de) => S(T(sh[0], sh[1]), st.map((x) => T(x[0], x[1])), de.map((x) => T(x[0], x[1])));
  const okNum = (v) => typeof v !== 'number' || (isFinite(v) && v >= 0);
  function pack(r, ans, cands, show, opts = {}) {
    const ok = opts.ok || okNum;
    const c = { v: ans, text: show(ans) };
    const cs = cands.filter(([v]) => v !== undefined && v !== null && ok(v)).map(([v, tag]) => ({ v, tag, text: show(v) }));
    const filler = opts.filler || (typeof ans === 'number' ? BP.nearFiller(ans, show, { step: opts.step || Math.max(1, Math.round(Math.abs(ans) * 0.1)), min: 0, integer: true }) : null);
    return [c, ...BP.pickDistractors(r, c, cs, 4, filler)];
  }

  // ---------- mistake catalogue ----------
  BP.mistake('set_add', 'added the two group sizes without removing the overlap', 'сложили размеры двух групп и не вычли пересечение');
  BP.mistake('set_forgot_outside', 'forgot the people who belong to neither group (treated the total as the union)', 'забыли тех, кто не входит ни в одну группу (приняли всех за объединение)');
  BP.mistake('set_gave_union', 'gave the size of the union instead of the quantity asked', 'ответили размером объединения вместо того, что спрашивали');
  BP.mistake('set_nested', 'assumed the smaller group lies completely inside the larger one', 'решили, что меньшая группа целиком лежит внутри большей');
  BP.mistake('set_gave_group', 'gave the size of one whole group', 'дали размер одной из групп целиком');
  BP.mistake('set_forgot_addback', 'subtracted the groups from the total without adding the overlap back', 'вычли группы из общего числа и не прибавили пересечение обратно');
  BP.mistake('set_sign_overlap', 'subtracted the overlap instead of adding it back', 'вычли пересечение вместо того, чтобы прибавить его обратно');
  BP.mistake('set_gave_both', 'gave the overlap instead of the quantity asked', 'ответили размером пересечения вместо того, что спрашивали');
  BP.mistake('set_double_sub', 'subtracted the overlap twice', 'вычли пересечение дважды');
  BP.mistake('set_all_not_only', 'gave the whole group instead of only those outside the other group', 'дали всю группу целиком, а не только тех, кто не входит в другую');
  BP.mistake('set_swapped', 'answered for the other group', 'ответили для другой группы');
  BP.mistake('set_exactly_one', 'gave the number of people in exactly one group instead of one particular group', 'дали число входящих ровно в одну группу вместо одной конкретной');
  BP.mistake('set_no_addback', 'subtracted the pairwise overlaps but did not add back the triple overlap', 'вычли попарные пересечения и не прибавили обратно тройное');
  BP.mistake('set_sub_triple', 'subtracted the triple overlap once more instead of adding it back', 'вычли тройное пересечение ещё раз вместо того, чтобы прибавить его');
  BP.mistake('set_add3', 'simply added the three group sizes', 'просто сложили размеры трёх групп');
  BP.mistake('set_triple_twice', 'added the triple overlap twice', 'прибавили тройное пересечение дважды');
  BP.mistake('set_forgot_pairs', 'forgot the pairwise overlaps (used sum of groups minus union as the triple overlap)', 'забыли попарные пересечения (взяли сумму групп минус объединение за тройное)');
  BP.mistake('set_gave_pairs', 'gave the sum of the pairwise overlaps', 'дали сумму попарных пересечений');
  BP.mistake('set_min_pair', 'took the smallest pairwise overlap as the triple overlap', 'приняли наименьшее попарное пересечение за тройное');
  BP.mistake('set_pairs_incl_triple', 'counted people in all three groups as being in exactly two', 'посчитали вошедших во все три группы как вошедших ровно в две');
  BP.mistake('set_sub_once', 'subtracted the triple overlap only once from the pairwise sum', 'вычли тройное пересечение из суммы пар только один раз');
  BP.mistake('set_sub_twice', 'subtracted the triple overlap twice instead of three times', 'вычли тройное пересечение дважды вместо трёх раз');
  BP.mistake('set_gave_triple', 'gave the triple overlap instead of the quantity asked', 'дали тройное пересечение вместо того, что спрашивали');
  BP.mistake('set_one_pair', 'removed only one of the two overlaps', 'вычли только одно из двух пересечений');
  BP.mistake('set_sub_too_few', 'subtracted the total one time too few', 'вычли общее число на один раз меньше, чем нужно');
  BP.mistake('set_gave_smallest', 'took the smallest group as the answer', 'взяли наименьшую группу в качестве ответа');
  BP.mistake('set_sum_missing', 'added up the numbers of people missing from each group', 'сложили числа тех, кто не входит в каждую группу');
  BP.mistake('set_ignore_one', 'ignored one of the groups', 'не учли одну из групп');
  BP.mistake('set_gave_min_instead', 'gave the minimum overlap although the maximum was asked', 'дали минимальное пересечение, хотя спрашивали максимальное');
  BP.mistake('set_gave_larger', 'took the larger group as the answer', 'взяли большую группу в качестве ответа');
  BP.mistake('set_gave_total', 'gave the total number of people', 'дали общее число людей');
  BP.mistake('set_gave_diff', 'took the difference of the group sizes', 'взяли разность размеров групп');
  BP.mistake('set_union_for_inter', 'computed the union instead of the intersection', 'нашли объединение вместо пересечения');
  BP.mistake('set_inter_for_union', 'computed the intersection instead of the union', 'нашли пересечение вместо объединения');
  BP.mistake('set_bracket', 'got the endpoints right but flipped open/closed brackets', 'верно нашли концы, но перепутали открытые и закрытые скобки');
  BP.mistake('set_gave_A', 'gave the first set unchanged', 'дали первое множество без изменений');
  BP.mistake('set_gave_B', 'gave the second set unchanged', 'дали второе множество без изменений');
  BP.mistake('set_hull', 'joined everything into one interval from the smallest to the largest endpoint', 'объединили всё в один промежуток от наименьшего до наибольшего конца');
  BP.mistake('set_sym_diff', 'took the points that belong to exactly one of the sets', 'взяли точки, принадлежащие ровно одному из множеств');
  BP.mistake('set_diff_swapped', 'subtracted in the wrong order', 'вычли в неправильном порядке');
  BP.mistake('set_compl_in_set', 'took the complement inside the other set instead of in the real line', 'взяли дополнение внутри другого множества, а не во всей прямой');
  BP.mistake('set_closed_all', 'counted the endpoints as if all brackets were closed', 'считали все скобки закрытыми');
  BP.mistake('set_open_all', 'excluded the endpoints as if all brackets were open', 'считали все скобки открытыми');
  BP.mistake('set_length', 'used the length of the interval (right end minus left end)', 'взяли длину промежутка (правый конец минус левый)');
  BP.mistake('set_union_count', 'counted the integers of the union', 'посчитали целые числа в объединении');
  BP.mistake('set_power', 'used the first number raised to the power of the second', 'возвели одно число в степень другого');
  BP.mistake('set_unordered_pairs', 'counted unordered pairs of the combined set', 'считали неупорядоченные пары объединённого множества');
  BP.mistake('set_pairs_union_sq', 'squared the number of elements of the combined set', 'возвели в квадрат число элементов объединённого множества');
  BP.mistake('set_double_n', 'doubled the number of elements', 'удвоили число элементов');
  BP.mistake('set_square_n', 'squared the number of elements', 'возвели число элементов в квадрат');
  BP.mistake('set_factorial', 'used the factorial of the number of elements', 'взяли факториал числа элементов');
  BP.mistake('set_forgot_empty', 'forgot to remove the whole set (or the empty set) from the count', 'забыли исключить само множество (или пустое множество)');
  BP.mistake('set_pow_n', 'raised the number of elements to the power of the subset size', 'возвели число элементов в степень размера подмножества');
  BP.mistake('set_ordered', 'counted ordered selections (order matters)', 'считали упорядоченные выборки (учли порядок)');
  BP.mistake('set_pow_sum', 'used 2 to the power of the sum instead of the product', 'взяли 2 в степени суммы вместо произведения');
  BP.mistake('set_sub_counts', 'subtracted the counts of the two kinds of multiples', 'вычли количества кратных друг из друга');
  BP.mistake('set_prod_not_lcm', 'removed multiples of the product instead of multiples of the least common multiple', 'вычли кратные произведения вместо кратных наименьшего общего кратного');
  BP.mistake('set_round_up', 'rounded the counts up instead of down', 'округлили количества вверх вместо вниз');

  // =====================================================================================
  // set.venn2
  // =====================================================================================
  const SC2 = [
    { who: 'members', intro: 'In a sports club with {n} members', introP: 'In a sports club', A: 'play tennis', B: 'play chess', both: 'play both games', neither: 'play neither game', notA: 'do not play tennis', notB: 'do not play chess', one: 'play exactly one of the two games' },
    { who: 'students', intro: 'In a class of {n} students', introP: 'In a class', A: 'study French', B: 'study German', both: 'study both languages', neither: 'study neither language', notA: 'do not study French', notB: 'do not study German', one: 'study exactly one of the two languages' },
    { who: 'customers', intro: 'Of the {n} customers of a cafe', introP: 'Among the customers of a cafe', A: 'bought a coffee', B: 'bought a cake', both: 'bought both items', neither: 'bought neither item', notA: 'did not buy a coffee', notB: 'did not buy a cake', one: 'bought exactly one of the two items' },
    { who: 'employees', intro: 'A company has {n} employees', introP: 'In a company', A: 'use Excel', B: 'use Python', both: 'use both programs', neither: 'use neither program', notA: 'do not use Excel', notB: 'do not use Python', one: 'use exactly one of the two programs' },
    { who: 'guests', intro: 'At a party with {n} guests', introP: 'At a party', A: 'drank tea', B: 'drank juice', both: 'drank both drinks', neither: 'drank neither drink', notA: 'did not drink tea', notB: 'did not drink juice', one: 'drank exactly one of the two drinks' },
    { who: 'residents', intro: 'In a block of {n} flats, one resident per flat is surveyed:', introP: 'In a survey of the residents of a town', A: 'own a car', B: 'own a bicycle', both: 'own both', neither: 'own neither', notA: 'do not own a car', notB: 'do not own a bicycle', one: 'own exactly one of the two' },
  ];
  function m2(p) {
    const { kind, n, a, b, x, ask } = p;
    const u = a + b - x, ao = a - x, bo = b - x;
    if (kind === 'both') return { set_add: a + b, set_forgot_outside: a + b - n, set_gave_union: u, set_nested: Math.min(a, b), set_gave_group: Math.max(a, b) };
    if (kind === 'neither') return { set_forgot_addback: n - a - b, set_sign_overlap: n - a - b - x, set_gave_union: u, set_nested: n - Math.max(a, b), set_gave_both: x };
    if (kind === 'exactly_one') return { set_add: a + b, set_gave_union: u, set_gave_both: x, set_double_sub: u - 2 * x, set_nested: Math.abs(a - b) };
    return { set_all_not_only: ask === 'B' ? b : a, set_swapped: ask === 'B' ? ao : bo, set_gave_both: x, set_exactly_one: ao + bo, set_double_sub: (ask === 'B' ? b : a) - 2 * x };
  }
  BP.register({
    id: 'set.venn2',
    topic: 'sets',
    type: T('Two overlapping groups (Venn counting)', 'Две пересекающиеся группы (круги Эйлера)'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const sc = r.pick(SC2);
      const pct = diff === 3 && r.chance(0.4);
      const kind = r.pick(diff === 1 ? ['both', 'neither'] : diff === 2 ? ['both', 'neither', 'exactly_one', 'only'] : ['both', 'neither', 'exactly_one', 'only', 'both']);
      const ask = r.pick(['A', 'B']);
      let x, ao, bo, z;
      if (pct) {
        do { x = 5 * r.int(1, 8); ao = 5 * r.int(2, 10); bo = 5 * r.int(2, 10); z = 100 - x - ao - bo; } while (z < 5 || z > 35);
      } else {
        const R = diff === 1 ? [3, 12] : diff === 2 ? [4, 30] : [8, 70];
        x = r.int(2, R[0] + 4); ao = r.int(R[0], R[1]); bo = r.int(R[0], R[1]); z = r.int(R[0] - 1, R[1] - 4);
      }
      const n = x + ao + bo + z, a = x + ao, b = x + bo;
      const given = kind === 'neither' ? x : z;
      const ans = kind === 'both' ? x : kind === 'neither' ? z : kind === 'exactly_one' ? ao + bo : ask === 'A' ? ao : bo;
      const p = { kind, n, a, b, x, z, ask, given, pct };
      const show = (v) => (pct ? v + '%' : N(v));
      const cnt = (k) => (pct ? k + '% of the ' + sc.who : k + ' ' + sc.who);
      const intro = pct ? sc.introP : sc.intro.replace('{n}', N(n));
      const gv = kind === 'neither' ? cnt(given) + ' ' + sc.both + '.' : cnt(given) + ' ' + sc.neither + '.';
      const phr = kind === 'both' ? sc.both : kind === 'neither' ? sc.neither : kind === 'exactly_one' ? sc.one : ask === 'A' ? sc.A + ' but ' + sc.notB : sc.B + ' but ' + sc.notA;
      const q = pct ? 'What percentage of the ' + sc.who + ' ' + phr + '?' : 'How many ' + sc.who + ' ' + phr + '?';
      const stem = intro + ', ' + cnt(a) + ' ' + sc.A + ' and ' + cnt(b) + ' ' + sc.B + '. ' + gv + ' ' + q;
      const choices = pack(r, ans, Object.entries(m2(p)).map(([tag, v]) => [v, tag]), show);
      const u = a + b - x;
      const U = (v) => v + (pct ? '%' : '');
      let st, de;
      if (kind === 'both') {
        st = [[`Those in at least one group: ${U(n)} − ${U(z)} = ${U(u)}.`, `Входят хотя бы в одну группу: ${U(n)} − ${U(z)} = ${U(u)}.`], [`Adding the groups counts the overlap twice: ${U(a)} + ${U(b)} = ${U(a + b)}.`, `Если сложить группы, пересечение посчитано дважды: ${U(a)} + ${U(b)} = ${U(a + b)}.`], [`Overlap = ${U(a + b)} − ${U(u)} = ${U(x)}.`, `Пересечение = ${U(a + b)} − ${U(u)} = ${U(x)}.`]];
        de = [['Inclusion-exclusion: |A ∪ B| = |A| + |B| − |A ∩ B|. Here the union is everyone except the people in neither group, so the unknown overlap is |A| + |B| − |A ∪ B|.', 'Включения-исключения: |A ∪ B| = |A| + |B| − |A ∩ B|. Объединение здесь — все, кроме тех, кто не входит ни в одну группу, поэтому неизвестное пересечение равно |A| + |B| − |A ∪ B|.'], ['Common trap: forgetting the "neither" people and using the total as the union. Always ask: is everybody in at least one group?', 'Частая ловушка: забыть про «ни тех, ни других» и считать всех объединением. Всегда спрашивайте: все ли входят хотя бы в одну группу?']];
      } else if (kind === 'neither') {
        st = [[`Union = ${U(a)} + ${U(b)} − ${U(x)} = ${U(u)}.`, `Объединение = ${U(a)} + ${U(b)} − ${U(x)} = ${U(u)}.`], [`Neither = total − union = ${U(n)} − ${U(u)} = ${U(z)}.`, `Ни в одной = всего − объединение = ${U(n)} − ${U(u)} = ${U(z)}.`]];
        de = [['The overlap is counted in both groups, so it must be subtracted once when we build the union. Only then can we subtract the union from the total.', 'Пересечение входит в обе группы, поэтому при подсчёте объединения его вычитают один раз. Только после этого объединение вычитают из общего числа.'], ['Quick check: the union can never be smaller than the larger group and can never exceed the total.', 'Быстрая проверка: объединение не меньше большей группы и не больше общего числа.']];
      } else if (kind === 'exactly_one') {
        st = [[`Overlap = ${U(a)} + ${U(b)} − (${U(n)} − ${U(z)}) = ${U(x)}.`, `Пересечение = ${U(a)} + ${U(b)} − (${U(n)} − ${U(z)}) = ${U(x)}.`], [`Only first: ${U(a)} − ${U(x)} = ${U(ao)}; only second: ${U(b)} − ${U(x)} = ${U(bo)}.`, `Только первая: ${U(a)} − ${U(x)} = ${U(ao)}; только вторая: ${U(b)} − ${U(x)} = ${U(bo)}.`], [`Exactly one: ${U(ao)} + ${U(bo)} = ${U(ao + bo)}.`, `Ровно одна: ${U(ao)} + ${U(bo)} = ${U(ao + bo)}.`]];
        de = [['"Exactly one" excludes the overlap from both sides: |A| + |B| − 2|A ∩ B|. A common error is to subtract the overlap only once (that gives the union).', '«Ровно одна» исключает пересечение с обеих сторон: |A| + |B| − 2|A ∩ B|. Частая ошибка — вычесть пересечение один раз (получится объединение).']];
      } else {
        const g = ask === 'A' ? a : b;
        st = [[`Overlap = ${U(a)} + ${U(b)} − (${U(n)} − ${U(z)}) = ${U(x)}.`, `Пересечение = ${U(a)} + ${U(b)} − (${U(n)} − ${U(z)}) = ${U(x)}.`], [`Only this group: ${U(g)} − ${U(x)} = ${U(ans)}.`, `Только эта группа: ${U(g)} − ${U(x)} = ${U(ans)}.`]];
        de = [['"Only A" means A without the part shared with B: |A| − |A ∩ B|. First find the overlap from the information about the people in neither group.', '«Только A» — это A без части, общей с B: |A| − |A ∩ B|. Сначала находим пересечение по данным о тех, кто не входит ни в одну группу.']];
      }
      return {
        params: p, stem: T(stem), choices,
        hint: T('Draw two overlapping circles and fill in the regions one by one, starting from the one you can compute.', 'Нарисуйте два пересекающихся круга и заполняйте области по очереди, начиная с той, которую можно вычислить.'),
        sol: sol([`Answer: ${U(ans)}.`, `Ответ: ${U(ans)}.`], st, de),
      };
    },
    check(p) {
      let s;
      const { kind, n, a, b, ask } = p;
      for (let x = 0; x <= Math.min(a, b); x++) {
        const ao = a - x, bo = b - x, z = n - (a + b - x);
        if (z < 0) continue;
        if (kind === 'neither' ? x === p.given : z === p.given) s = { x, ao, bo, z };
      }
      const ans = kind === 'both' ? s.x : kind === 'neither' ? s.z : kind === 'exactly_one' ? s.ao + s.bo : ask === 'A' ? s.ao : s.bo;
      return { answer: ans, mistakes: m2(Object.assign({}, p, { x: s.x, z: s.z })) };
    },
  });

  // =====================================================================================
  // set.venn3
  // =====================================================================================
  const SC3 = [
    { who: 'students', intro: 'In a class of {n} students', verb: 'study', names: ['French', 'German', 'Spanish'], noun: 'languages' },
    { who: 'members', intro: 'A club has {n} members', verb: 'play', names: ['tennis', 'football', 'chess'], noun: 'games' },
    { who: 'subscribers', intro: 'A company has {n} subscribers', verb: 'subscribe to', names: ['Netflix', 'Disney+', 'Prime'], noun: 'services' },
    { who: 'households', intro: 'In a survey of {n} households', verb: 'own', names: ['a car', 'a bicycle', 'a scooter'], noun: 'vehicles' },
    { who: 'visitors', intro: 'A museum had {n} visitors, who', verb: 'visited', names: ['the art hall', 'the science hall', 'the history hall'], noun: 'halls' },
  ];
  function m3(p) {
    const { kind, A, B, C, AB, AC, BC, t, n } = p;
    const S1 = A + B + C, P = AB + AC + BC, U = S1 - P + t;
    if (kind === 'union') return { set_no_addback: S1 - P, set_sub_triple: S1 - P - t, set_add3: S1, set_triple_twice: S1 - P + 2 * t, set_gave_pairs: P };
    if (kind === 'neither') return { set_no_addback: n - (S1 - P), set_sub_triple: n - (S1 - P - t), set_add3: n - S1, set_gave_union: U, set_triple_twice: n - (S1 - P + 2 * t) };
    if (kind === 'triple') return { set_forgot_pairs: S1 - U, set_gave_pairs: P, set_gave_union: U, set_min_pair: Math.min(AB, AC, BC), set_sub_triple: U - S1 - P };
    if (kind === 'exactly_two') return { set_pairs_incl_triple: P, set_sub_once: P - t, set_sub_twice: P - 2 * t, set_gave_triple: t };
    return { set_no_addback: A - AB - AC, set_sub_triple: A - AB - AC - t, set_all_not_only: A, set_swapped: B - AB - BC + t, set_one_pair: A - AB };
  }
  BP.register({
    id: 'set.venn3',
    topic: 'sets',
    type: T('Three overlapping groups (inclusion-exclusion)', 'Три пересекающиеся группы (включения-исключения)'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const sc = r.pick(SC3);
      const kind = r.pick(diff === 1 ? ['union', 'neither'] : diff === 2 ? ['union', 'neither', 'exactly_two', 'only_first'] : ['union', 'neither', 'exactly_two', 'only_first', 'triple', 'triple']);
      const R = diff === 1 ? 1 : diff === 2 ? 2 : 3;
      const t = r.int(1, 3 + R), ab = r.int(1, 4 + 2 * R), ac = r.int(1, 4 + 2 * R), bc = r.int(1, 4 + 2 * R);
      const a0 = r.int(3, 8 + 4 * R), b0 = r.int(3, 8 + 4 * R), c0 = r.int(3, 8 + 4 * R), z = r.int(2, 6 + 3 * R);
      const A = a0 + ab + ac + t, B = b0 + ab + bc + t, C = c0 + ac + bc + t;
      const AB = ab + t, AC = ac + t, BC = bc + t;
      const n = a0 + b0 + c0 + ab + ac + bc + t + z;
      const p = { kind, A, B, C, AB, AC, BC, t, n, z };
      const ans = kind === 'union' ? n - z : kind === 'neither' ? z : kind === 'exactly_two' ? ab + ac + bc : kind === 'only_first' ? a0 : t;
      const v = sc.names, vb = (i) => sc.verb + ' ' + v[i], pair = (i, j) => sc.verb + ' both ' + v[i] + ' and ' + v[j];
      const allT = sc.verb + ' all three ' + sc.noun, noneT = sc.verb + ' none of the three ' + sc.noun;
      const intro = sc.intro.replace('{n}', N(n));
      let stem = intro + ', ' + A + ' ' + vb(0) + ', ' + B + ' ' + vb(1) + ' and ' + C + ' ' + vb(2) + '. ' + AB + ' ' + pair(0, 1) + ', ' + AC + ' ' + pair(0, 2) + ' and ' + BC + ' ' + pair(1, 2) + '. ';
      if (kind === 'triple') stem += z + ' ' + noneT + '. How many ' + sc.who + ' ' + allT + '?';
      else {
        stem += t + ' ' + allT + '. ';
        stem += kind === 'union' ? 'How many ' + sc.who + ' ' + sc.verb + ' at least one of the three ' + sc.noun + '?' : kind === 'neither' ? 'How many ' + sc.who + ' ' + noneT + '?' : kind === 'exactly_two' ? 'How many ' + sc.who + ' ' + sc.verb + ' exactly two of the three ' + sc.noun + '?' : 'How many ' + sc.who + ' ' + vb(0) + ' only (and none of the other two)?';
      }
      const S1 = A + B + C, P = AB + AC + BC;
      const st = {
        union: [[`Sum of the groups: ${A} + ${B} + ${C} = ${S1}.`, `Сумма групп: ${A} + ${B} + ${C} = ${S1}.`], [`Subtract the pairwise overlaps: ${S1} − ${P} = ${S1 - P}.`, `Вычитаем попарные пересечения: ${S1} − ${P} = ${S1 - P}.`], [`Add back the triple overlap: ${S1 - P} + ${t} = ${ans}.`, `Прибавляем тройное пересечение: ${S1 - P} + ${t} = ${ans}.`]],
        neither: [[`Union = ${S1} − ${P} + ${t} = ${n - z}.`, `Объединение = ${S1} − ${P} + ${t} = ${n - z}.`], [`None = ${n} − ${n - z} = ${ans}.`, `Ни в одной = ${n} − ${n - z} = ${ans}.`]],
        exactly_two: [[`Each pairwise number includes the ${t} in all three, so exactly two: ${AB} − ${t}, ${AC} − ${t}, ${BC} − ${t}.`, `Каждое попарное число включает ${t} вошедших во все три, поэтому ровно в две: ${AB} − ${t}, ${AC} − ${t}, ${BC} − ${t}.`], [`Total: ${P} − 3·${t} = ${ans}.`, `Всего: ${P} − 3·${t} = ${ans}.`]],
        only_first: [[`Remove the two overlaps of the first group: ${A} − ${AB} − ${AC} = ${A - AB - AC}.`, `Вычтем два пересечения первой группы: ${A} − ${AB} − ${AC} = ${A - AB - AC}.`], [`The ${t} in all three were removed twice, add them back once: ${A - AB - AC} + ${t} = ${ans}.`, `Вошедших во все три (${t}) вычли дважды, вернём их один раз: ${A - AB - AC} + ${t} = ${ans}.`]],
        triple: [[`Union = ${n} − ${z} = ${n - z}.`, `Объединение = ${n} − ${z} = ${n - z}.`], [`Inclusion-exclusion: ${n - z} = ${S1} − ${P} + t.`, `Включения-исключения: ${n - z} = ${S1} − ${P} + t.`], [`t = ${n - z} − ${S1} + ${P} = ${t}.`, `t = ${n - z} − ${S1} + ${P} = ${t}.`]],
      }[kind];
      return {
        params: p, stem: T(stem), choices: pack(r, ans, Object.entries(m3(p)).map(([tag, v]) => [v, tag]), N),
        hint: T('Pairwise numbers include the people in all three groups: split the diagram into 7 regions and work from the centre outwards.', 'Попарные числа включают тех, кто во всех трёх группах: разбейте диаграмму на 7 областей и идите от центра к краям.'),
        sol: sol([`Answer: ${ans}.`, `Ответ: ${ans}.`], st, [['|A ∪ B ∪ C| = |A| + |B| + |C| − |A∩B| − |A∩C| − |B∩C| + |A∩B∩C|. The triple overlap is subtracted three times through the pairs and was added three times through the groups, so it has to be added once more.', '|A ∪ B ∪ C| = |A| + |B| + |C| − |A∩B| − |A∩C| − |B∩C| + |A∩B∩C|. Тройное пересечение трижды входит в группы и трижды вычитается в парах, поэтому его нужно прибавить ещё раз.'], ['Safest method: fill the diagram from the centre (all three), then the pair-only regions (pair number minus centre), then the single-only regions.', 'Самый надёжный способ: заполнять диаграмму от центра (все три), затем области «только пара» (число пары минус центр), затем «только одна».']]),
      };
    },
    check(p) {
      // build the 7 regions and count them directly
      const { kind, A, B, C, AB, AC, BC, n, z } = p;
      let reg = null;
      for (let t = 0; t <= Math.min(AB, AC, BC); t++) {
        const g = { ab: AB - t, ac: AC - t, bc: BC - t, a: A - AB - AC + t, b: B - AB - BC + t, c: C - AC - BC + t, t };
        if (Object.values(g).some((x) => x < 0)) continue;
        const sum = Object.values(g).reduce((s, x) => s + x, 0);
        if (n - sum === z) reg = Object.assign(g, { sum });
      }
      const ans = kind === 'union' ? reg.sum : kind === 'neither' ? n - reg.sum : kind === 'exactly_two' ? reg.ab + reg.ac + reg.bc : kind === 'only_first' ? reg.a : reg.t;
      return { answer: ans, mistakes: m3(Object.assign({}, p, { t: reg.t })) };
    },
  });

  // =====================================================================================
  // set.min_overlap
  // =====================================================================================
  const SCO = [
    { who: 'guests', intro: 'At a conference there are {n} guests', props: ['speak French', 'are men', 'booked a single room', 'came by train'], notP: ['do not speak French', 'are women', 'did not book a single room', 'did not come by train'], pl: 'guests' },
    { who: 'students', intro: 'A school has {n} students', props: ['play an instrument', 'play a sport', 'study Latin', 'are in the choir'], notP: ['do not play an instrument', 'do not play a sport', 'do not study Latin', 'are not in the choir'], pl: 'students' },
    { who: 'households', intro: 'In a survey of {n} households', props: ['own a dog', 'own a cat', 'own a bird', 'own a rabbit'], notP: ['do not own a dog', 'do not own a cat', 'do not own a bird', 'do not own a rabbit'], pl: 'households' },
    { who: 'employees', intro: 'A firm has {n} employees', props: ['have a laptop', 'have a company phone', 'have a parking permit', 'have a gym pass'], notP: ['have no laptop', 'have no company phone', 'have no parking permit', 'have no gym pass'], pl: 'employees' },
  ];
  function mo(p) {
    const { kind, n, s } = p, k = s.length, sum = s.reduce((x, y) => x + y, 0);
    if (kind === 'max') return { set_gave_min_instead: sum - (k - 1) * n, set_add: sum, set_gave_larger: Math.max(...s), set_gave_total: n, set_gave_diff: Math.max(...s) - Math.min(...s) };
    const sorted = s.slice().sort((x, y) => y - x);
    return { set_sub_too_few: sum - (k - 2) * n, set_gave_smallest: Math.min(...s), set_sum_missing: s.reduce((x, y) => x + (n - y), 0), set_ignore_one: sorted.slice(0, k - 1).reduce((x, y) => x + y, 0) - (k - 2) * n, set_gave_larger: Math.max(...s) };
  }
  BP.register({
    id: 'set.min_overlap',
    topic: 'sets',
    type: T('Guaranteed minimum overlap', 'Гарантированное пересечение (минимум)'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const sc = r.pick(SCO);
      let kind = r.pick(diff === 1 ? ['min', 'min', 'max'] : ['min', 'min', 'min', 'max']);
      let k = diff === 1 ? 2 : diff === 2 ? r.pick([2, 3]) : r.pick([3, 3, 4]);
      if (kind === 'max') k = 2;
      const pct = diff >= 2 && r.chance(0.35);
      const n = pct ? 100 : diff === 1 ? r.pick([40, 50, 60, 80, 100]) : r.pick([120, 150, 200, 240, 300, 350, 400]);
      // choose set sizes so that the minimum overlap is positive and moderate
      const unit = pct ? 5 : n / 20;
      let s, guard = 0;
      const lo = k === 2 ? 11 : k === 3 ? 13 : 15;
      do {
        s = [];
        for (let i = 0; i < k; i++) s.push(Math.round(unit * r.int(lo, 19)));
        guard++;
      } while (guard < 80 && !(s.reduce((a, b) => a + b, 0) - (k - 1) * n >= unit && s.every((x) => x < n && x > 0) && (kind === 'min' || s[0] + s[1] - n > 0)));
      const sum = s.reduce((a, b) => a + b, 0);
      const ans = kind === 'max' ? Math.min(...s) : sum - (k - 1) * n;
      const p = { kind, n, s, pct };
      const show = (v) => (pct ? v + '%' : N(v));
      const u = pct ? '%' : '';
      const vs = r.shuffle([0, 1, 2, 3]).slice(0, k);
      const list = vs.map((i, j) => sc.props[i]);
      let stem;
      const style = r.pick(['direct', 'direct', 'compl']);
      if (pct) {
        const phr = kind === 'max' ? 'What is the largest possible percentage' : 'What is the smallest possible percentage';
        stem = 'In a population, ' + s.map((x, i) => x + '% ' + list[i]).join(', ').replace(/, ([^,]*)$/, ' and $1') + '. ' + (kind === 'max' ? 'What is the largest possible percentage of people who ' + (k === 2 ? 'both ' + list[0] + ' and ' + list[1] : 'have all of these properties') + '?' : 'What is the smallest percentage of people who certainly ' + (k === 2 ? 'both ' + list[0] + ' and ' + list[1] : 'have all ' + k + ' of these properties') + '?');
      } else if (style === 'compl' && kind === 'min' && k >= 3) {
        const parts = s.map((x, i) => N(n - x) + ' ' + sc.notP[vs[i]]);
        stem = sc.intro.replace('{n}', N(n)) + '. ' + parts.join(', ').replace(/, ([^,]*)$/, ' and $1') + '. At least how many ' + sc.pl + ' certainly have all ' + k + ' of the opposite properties (' + vs.map((i) => sc.props[i]).join(', ') + ')?';
      } else {
        stem = sc.intro.replace('{n}', N(n)) + '. ' + s.map((x, i) => N(x) + ' ' + list[i]).join(', ').replace(/, ([^,]*)$/, ' and $1') + '. ' + (kind === 'max' ? 'What is the largest possible number of ' + sc.pl + ' who ' + list[0] + ' and also ' + list[1] + '?' : 'How many ' + sc.pl + ' certainly ' + (k === 2 ? list[0] + ' and also ' + list[1] : 'have all ' + k + ' of these properties') + ' (at least)?');
      }
      const miss = s.map((x) => n - x);
      const st = kind === 'max' ? [[`The overlap cannot exceed the smaller group: min(${s.join(', ')}) = ${show(ans)}.`, `Пересечение не больше меньшей группы: min(${s.join(', ')}) = ${show(ans)}.`], [`It is reached when the smaller group lies inside the larger one.`, `Оно достигается, когда меньшая группа целиком лежит внутри большей.`]]
        : [[`People missing from each group: ${miss.map((x) => show(x)).join(' + ')} = ${show(miss.reduce((a, b) => a + b, 0))}.`, `Не входят в группы: ${miss.map((x) => show(x)).join(' + ')} = ${show(miss.reduce((a, b) => a + b, 0))}.`], [`In the worst case these people are all different, so at most ${show(miss.reduce((a, b) => a + b, 0))} are missing something.`, `В худшем случае все они разные, поэтому что-то «недобирают» не более ${show(miss.reduce((a, b) => a + b, 0))}.`], [`Certainly in all: ${show(n)} − ${show(miss.reduce((a, b) => a + b, 0))} = ${show(ans)}.`, `Наверняка во всех: ${show(n)} − ${show(miss.reduce((a, b) => a + b, 0))} = ${show(ans)}.`]];
      return {
        params: p, stem: T(stem), choices: pack(r, ans, Object.entries(mo(p)).map(([tag, v]) => [v, tag]), show),
        hint: kind === 'max' ? T('The overlap of two groups cannot be bigger than the smaller group.', 'Пересечение двух групп не больше меньшей из них.') : T('Count how many people could be missing from at least one group, at most. Everybody else is certainly in all groups.', 'Посчитайте, сколько людей самое большее могут не входить хотя бы в одну группу. Все остальные точно входят во все.'),
        sol: sol([`Answer: ${show(ans)}.`, `Ответ: ${show(ans)}.`], st, kind === 'max' ? [['A set cannot share more elements than it has. The maximum is attained when the smaller set is a subset of the larger one.', 'Множество не может делить больше элементов, чем в нём есть. Максимум достигается, когда меньшее множество — подмножество большего.']] : [['The minimum overlap problem is solved through complements: the people outside group i are n − s_i. They can all be different people, but they cannot be more than the sum of the complements.', 'Задача о минимальном пересечении решается через дополнения: вне группы i находятся n − s_i людей. Они могут быть все разными, но их не больше, чем сумма дополнений.'], ['Formula: smallest overlap = s₁ + … + s_k − (k − 1)·n (never below 0). With two groups it is s₁ + s₂ − n.', 'Формула: наименьшее пересечение = s₁ + … + s_k − (k − 1)·n (не меньше 0). Для двух групп это s₁ + s₂ − n.'], ['The simple sum of the groups minus the total is only right for two groups. Each extra group adds one more n to subtract.', 'Простая сумма групп минус общее число верна только для двух групп. Каждая дополнительная группа добавляет ещё одно n для вычитания.']]),
      };
    },
    check(p) {
      const { kind, n, s } = p;
      let ans;
      if (kind === 'max') ans = Math.min(s[0], s[1]);
      else {
        // spread the "missing" slots as widely as possible around a circle of n people and count who is never missing
        const miss = new Array(n).fill(0);
        let pos = 0;
        for (const x of s) for (let j = 0; j < n - x; j++) { miss[pos % n]++; pos++; }
        ans = miss.filter((c) => c === 0).length;
      }
      return { answer: ans, mistakes: mo(p) };
    },
  });

  // =====================================================================================
  // Interval helpers (grid-based evaluation, half-integer grid, endpoints are integers)
  // =====================================================================================
  const GL = 40; // grid covers [-GL, GL] in steps of 0.5
  const inIv = (iv, x) => (iv.l === -Infinity || (iv.lc ? x >= iv.l : x > iv.l)) && (iv.r === Infinity || (iv.rc ? x <= iv.r : x < iv.r));
  // membership function -> list of runs [{l,lc,r,rc}]
  function runsOf(f) {
    const runs = [];
    let cur = null;
    for (let i = -2 * GL; i <= 2 * GL; i++) {
      const x = i / 2, m = f(x);
      if (m && !cur) cur = { start: x };
      if (!m && cur) { cur.end = (i - 1) / 2; runs.push(cur); cur = null; }
    }
    if (cur) { cur.end = GL; runs.push(cur); }
    return runs.map((c) => {
      const l = c.start === -GL ? -Infinity : Number.isInteger(c.start) ? c.start : c.start - 0.5;
      const lc = c.start === -GL ? false : Number.isInteger(c.start);
      const r = c.end === GL ? Infinity : Number.isInteger(c.end) ? c.end : c.end + 0.5;
      const rc = c.end === GL ? false : Number.isInteger(c.end);
      return { l, lc, r, rc };
    });
  }
  const showRuns = (runs, nm) => {
    if (!runs.length) return '∅';
    return runs.map((u) => {
      const L = u.l === -Infinity ? fmt.MINUS + '∞' : nm(u.l), R = u.r === Infinity ? '∞' : nm(u.r);
      if (u.l === u.r && u.lc && u.rc) return '{' + L + '}';
      return (u.l === -Infinity || !u.lc ? '(' : '[') + L + ', ' + R + (u.r === Infinity || !u.rc ? ')' : ']');
    }).join(' ∪ ');
  };
  const flip = (runs) => runs.map((u) => ({ l: u.l, r: u.r, lc: u.l === -Infinity ? false : !u.lc, rc: u.r === Infinity ? false : !u.rc }));
  const ivStr = (iv, nm) => showRuns(runsOf((x) => inIv(iv, x)), nm);
  const ineq = (iv, nm, v = 'x') => {
    const L = iv.l === -Infinity ? null : nm(iv.l), R = iv.r === Infinity ? null : nm(iv.r);
    if (L !== null && R !== null) return L + (iv.lc ? ' ≤ ' : ' < ') + v + (iv.rc ? ' ≤ ' : ' < ') + R;
    if (L !== null) return v + (iv.lc ? ' ≥ ' : ' > ') + L;
    return v + (iv.rc ? ' ≤ ' : ' < ') + R;
  };
  const nmNum = (x) => fmt.neg(x);
  const randIv = (r, lo, hi, allowRay) => {
    const kind = allowRay ? r.pick(['fin', 'fin', 'fin', 'lray', 'rray']) : 'fin';
    if (kind === 'fin') { const l = r.int(lo, hi - 2), rr = r.int(l + 2, Math.min(hi, l + 8)); return { l, lc: r.chance(0.5), r: rr, rc: r.chance(0.5) }; }
    if (kind === 'lray') return { l: -Infinity, lc: false, r: r.int(lo + 2, hi), rc: r.chance(0.5) };
    return { l: r.int(lo, hi - 2), lc: r.chance(0.5), r: Infinity, rc: false };
  };

  // =====================================================================================
  // set.intervals_num
  // =====================================================================================
  function mIv(p) {
    const { kind, A, B } = p;
    const inA = (x) => inIv(A, x), inB = (x) => inIv(B, x);
    const U = runsOf((x) => inA(x) || inB(x)), I = runsOf((x) => inA(x) && inB(x));
    const out = {};
    if (kind === 'inter') { out.set_union_for_inter = U; out.set_bracket = flip(I); out.set_gave_A = runsOf(inA); out.set_gave_B = runsOf(inB); out.set_sym_diff = runsOf((x) => inA(x) !== inB(x)); }
    else if (kind === 'union') { out.set_inter_for_union = I; out.set_bracket = flip(U); out.set_gave_A = runsOf(inA); out.set_gave_B = runsOf(inB); out.set_hull = runsOf((x) => x >= Math.min(...U.map((u) => (u.l === -Infinity ? -GL : u.l))) && x <= Math.max(...U.map((u) => (u.r === Infinity ? GL : u.r)))); out.set_sym_diff = runsOf((x) => inA(x) !== inB(x)); }
    else if (kind === 'diff') { out.set_diff_swapped = runsOf((x) => inB(x) && !inA(x)); out.set_gave_A = runsOf(inA); out.set_inter_for_union = I; out.set_bracket = flip(runsOf((x) => inA(x) && !inB(x))); out.set_sym_diff = runsOf((x) => inA(x) !== inB(x)); }
    else if (kind === 'compl') { out.set_bracket = flip(runsOf((x) => !inA(x))); out.set_gave_A = runsOf(inA); out.set_compl_in_set = runsOf((x) => inB(x) && !inA(x)); out.set_gave_B = runsOf(inB); out.set_sym_diff = runsOf((x) => !inA(x) && !inB(x)); }
    return out;
  }
  BP.register({
    id: 'set.intervals_num',
    topic: 'sets',
    type: T('Operations on intervals (numbers)', 'Операции с промежутками (числа)'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['inter', 'union'] : diff === 2 ? ['inter', 'union', 'diff', 'compl'] : ['inter', 'union', 'diff', 'compl', 'count']);
      let A, B, tries = 0;
      do {
        A = randIv(r, -7, 9, diff >= 2 && kind !== 'count');
        B = randIv(r, -7, 9, diff >= 2 && kind !== 'count');
        // adjacency trap: sometimes make B start where A ends
        if (diff >= 2 && A.r !== Infinity && B.l !== -Infinity && r.chance(0.3) && kind !== 'count') { B = Object.assign({}, B, { l: A.r, lc: r.chance(0.5) }); if (B.r !== Infinity && B.r <= B.l) B.r = B.l + r.int(2, 4); }
        tries++;
      } while (tries < 40 && (kind === 'count' ? runsOf((x) => inIv(A, x) && inIv(B, x)).length === 0 || (A.r - B.l < 3 && B.r - A.l < 3) : runsOf((x) => inIv(A, x) && inIv(B, x)).length === 0 && r.chance(0.7)));
      const p = { kind, A, B };
      const asIneq = r.chance(0.35);
      const dsc = (iv) => (asIneq ? '{x : ' + ineq(iv, nmNum) + '}' : ivStr(iv, nmNum));
      const head = 'Let A = ' + dsc(A) + ' and B = ' + dsc(B) + '. ';
      const q = { inter: 'Which of the following is A ∩ B?', union: 'Which of the following is A ∪ B?', diff: 'Which of the following is A ∖ B (the elements of A that are not in B)?', compl: 'Which of the following is the complement of A in the real numbers?', count: 'How many integers belong to A ∩ B?' }[kind];
      const stem = head + (kind === 'inter' && r.chance(0.3) ? 'Which set describes the numbers that belong to both A and B?' : q);
      const inA = (x) => inIv(A, x), inB = (x) => inIv(B, x);
      let choices, ans;
      if (kind === 'count') {
        const I = runsOf((x) => inA(x) && inB(x));
        const cnt = (cl, op) => { let c = 0; for (let k = -GL; k <= GL; k++) { if (cl(k)) c++; } return c; };
        ans = cnt((k) => inA(k) && inB(k));
        const lo = Math.max(A.l, B.l), hi = Math.min(A.r, B.r);
        const cands = [[hi - lo + 1, 'set_closed_all'], [Math.max(0, hi - lo - 1), 'set_open_all'], [hi - lo, 'set_length'], [cnt((k) => inA(k) || inB(k)), 'set_union_count']];
        choices = pack(r, ans, cands, N);
        p.cnt = true;
      } else {
        const res = { inter: runsOf((x) => inA(x) && inB(x)), union: runsOf((x) => inA(x) || inB(x)), diff: runsOf((x) => inA(x) && !inB(x)), compl: runsOf((x) => !inA(x)) }[kind];
        ans = showRuns(res, nmNum);
        const cands = Object.entries(mIv(p)).map(([tag, runs]) => [showRuns(runs, nmNum), tag]);
        choices = pack(r, ans, cands, (v) => v, { filler: null, ok: () => true });
      }
      const sA = ivStr(A, nmNum), sB = ivStr(B, nmNum);
      return {
        params: p, stem: T(stem), choices,
        hint: T('Mark both sets on the number line and look carefully at each endpoint: is it included (square bracket) or excluded (round bracket)?', 'Отметьте оба множества на числовой прямой и внимательно проверьте каждый конец: входит он (квадратная скобка) или нет (круглая).'),
        sol: sol([`Answer: ${ans}.`, `Ответ: ${ans}.`],
          [[`Write A = ${sA} and B = ${sB} on one number line.`, `Запишем A = ${sA} и B = ${sB} на одной прямой.`], [kind === 'inter' ? 'Keep only the part covered by both sets.' : kind === 'union' ? 'Keep everything covered by at least one set.' : kind === 'diff' ? 'Keep the part of A that is not covered by B.' : kind === 'compl' ? 'Keep everything on the line that is outside A.' : 'List the integers covered by both sets.', kind === 'inter' ? 'Оставляем только часть, покрытую обоими множествами.' : kind === 'union' ? 'Оставляем всё, что покрыто хотя бы одним множеством.' : kind === 'diff' ? 'Оставляем часть A, не покрытую B.' : kind === 'compl' ? 'Оставляем всё на прямой вне A.' : 'Перечисляем целые числа, покрытые обоими множествами.'], [`Decide each endpoint separately (a point is in the result only if the operation allows it): result ${ans}.`, `Каждый конец проверяем отдельно (точка входит в результат, только если операция это допускает): результат ${ans}.`]],
          [['An endpoint is included in an intersection only if BOTH sets contain it, and in a union if AT LEAST ONE set contains it. In a difference A ∖ B, a point that B contains is removed, so B\'s closed endpoint becomes an open endpoint of the result.', 'Конец входит в пересечение, только если его содержат ОБА множества, и в объединение, если его содержит ХОТЯ БЫ ОДНО. В разности A ∖ B точка, которая есть в B, удаляется, поэтому закрытый конец B даёт открытый конец результата.'], ['Check a touching endpoint by hand: when one interval ends at 4 and the other starts at 4, the point 4 itself decides whether the pieces join or leave a gap, or whether the intersection is a single point or empty.', 'Совпадающие концы проверяйте вручную: если один промежуток заканчивается в 4, а другой начинается в 4, именно точка 4 решает, соединятся ли части, останется ли дыра, будет ли пересечение одной точкой или пустым.']]),
      };
    },
    check(p) {
      const { kind, A, B } = p;
      const inA = (x) => inIv(A, x), inB = (x) => inIv(B, x);
      if (kind === 'count') {
        let c = 0;
        for (let k = -GL; k <= GL; k++) if (inA(k) && inB(k)) c++;
        const lo = Math.max(A.l, B.l), hi = Math.min(A.r, B.r);
        const cnt = (cl) => { let q = 0; for (let k = -GL; k <= GL; k++) if (cl(k)) q++; return q; };
        return { answer: c, mistakes: { set_closed_all: hi - lo + 1, set_open_all: Math.max(0, hi - lo - 1), set_length: hi - lo, set_union_count: cnt((k) => inA(k) || inB(k)) } };
      }
      const f = { inter: (x) => inA(x) && inB(x), union: (x) => inA(x) || inB(x), diff: (x) => inA(x) && !inB(x), compl: (x) => !inA(x) }[kind];
      const out = {};
      for (const [tag, runs] of Object.entries(mIv(p))) out[tag] = showRuns(runs, nmNum);
      return { answer: showRuns(runsOf(f), nmNum), mistakes: out };
    },
  });

  // =====================================================================================
  // set.intervals_sym  (endpoints given as letters with an order of the letters)
  // =====================================================================================
  BP.register({
    id: 'set.intervals_sym',
    topic: 'sets',
    type: T('Operations on intervals (letters, order known)', 'Операции с промежутками (буквенные концы)'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const orders = ['a<c<b<d', 'a<b<c<d', 'a<c<d<b'];
      const ord = r.pick(orders);
      const letters = ord.split('<');
      const pos = {}; letters.forEach((l, i) => { pos[l] = i + 1; });
      const kinds = diff === 1 ? ['inter'] : diff === 2 ? ['inter', 'union'] : ['inter', 'union', 'diff', 'diffB'];
      const kind = r.pick(kinds);
      const open = diff === 1 || r.chance(0.4);
      const A = { l: pos.a, lc: open ? false : r.chance(0.5), r: pos.b, rc: open ? false : r.chance(0.5) };
      const B = { l: pos.c, lc: open ? false : r.chance(0.5), r: pos.d, rc: open ? false : r.chance(0.5) };
      const p = { kind, A, B, ord };
      const nm = (v) => letters[v - 1];
      const sA = ivStr(A, nm).replace(/\(a/, '(a'), sB = ivStr(B, nm);
      const inA = (x) => inIv(A, x), inB = (x) => inIv(B, x);
      const f = { inter: (x) => inA(x) && inB(x), union: (x) => inA(x) || inB(x), diff: (x) => inA(x) && !inB(x), diffB: (x) => inB(x) && !inA(x) }[kind];
      const ans = showRuns(runsOf(f), nm);
      const q = { inter: 'A ∩ B', union: 'A ∪ B', diff: 'A ∖ B', diffB: 'B ∖ A' }[kind];
      const stem = 'Let A = ' + sA + ' and B = ' + sB + ', where ' + ord.replace(/</g, ' < ') + '. Which of the following is ' + q + '?';
      const mk = mIvSym(p);
      const cands = Object.entries(mk).map(([tag, runs]) => [showRuns(runs, nm), tag]);
      // add a generic wrong option: other kinds of results
      const extra = ['inter', 'union', 'diff', 'diffB'].filter((k) => k !== kind).map((k) => [showRuns(runsOf({ inter: (x) => inA(x) && inB(x), union: (x) => inA(x) || inB(x), diff: (x) => inA(x) && !inB(x), diffB: (x) => inB(x) && !inA(x) }[k]), nm), k === 'union' ? 'set_union_for_inter' : k === 'inter' ? 'set_inter_for_union' : 'set_diff_swapped']);
      const choices = pack(r, ans, cands.concat(extra), (v) => v, { filler: null, ok: () => true });
      return {
        params: p, stem: T(stem), choices,
        hint: T('Put the four letters on a number line in the given order and shade each interval.', 'Расставьте четыре буквы на числовой прямой в заданном порядке и заштрихуйте каждый промежуток.'),
        sol: sol([`Answer: ${ans}.`, `Ответ: ${ans}.`], [[`Order the endpoints: ${ord.replace(/</g, ' < ')}.`, `Упорядочим концы: ${ord.replace(/</g, ' < ')}.`], [`A = ${sA}, B = ${sB}: shade both on the line.`, `A = ${sA}, B = ${sB}: заштрихуем оба на прямой.`], [`Apply the operation ${q}: ${ans}.`, `Выполним операцию ${q}: ${ans}.`]],
          [['The relative order of the endpoints decides everything. For the intersection take the larger left endpoint and the smaller right endpoint; for the union of overlapping intervals take the smaller left and the larger right endpoint.', 'Всё решает взаимный порядок концов. Для пересечения берём больший левый и меньший правый конец; для объединения пересекающихся промежутков — меньший левый и больший правый.'], ['If the intervals do not overlap (b < c), the intersection is empty and the union is two separate pieces.', 'Если промежутки не пересекаются (b < c), пересечение пусто, а объединение состоит из двух отдельных кусков.']]),
      };
    },
    check(p) {
      const { kind, A, B } = p;
      const letters = p.ord.split('<');
      const nm = (v) => letters[v - 1];
      const inA = (x) => inIv(A, x), inB = (x) => inIv(B, x);
      const F_ = { inter: (x) => inA(x) && inB(x), union: (x) => inA(x) || inB(x), diff: (x) => inA(x) && !inB(x), diffB: (x) => inB(x) && !inA(x) };
      const out = {};
      for (const [tag, runs] of Object.entries(mIvSym(p))) out[tag] = showRuns(runs, nm);
      for (const k of ['inter', 'union', 'diff', 'diffB']) if (k !== kind) out[k === 'union' ? 'set_union_for_inter' : k === 'inter' ? 'set_inter_for_union' : 'set_diff_swapped'] = showRuns(runsOf(F_[k]), nm);
      return { answer: showRuns(runsOf(F_[kind]), nm), mistakes: out };
    },
  });
  function mIvSym(p) {
    const { kind, A, B } = p;
    const inA = (x) => inIv(A, x), inB = (x) => inIv(B, x);
    const F_ = { inter: (x) => inA(x) && inB(x), union: (x) => inA(x) || inB(x), diff: (x) => inA(x) && !inB(x), diffB: (x) => inB(x) && !inA(x) };
    const out = { set_bracket: flip(runsOf(F_[kind])), set_gave_A: runsOf(inA), set_gave_B: runsOf(inB), set_sym_diff: runsOf((x) => inA(x) !== inB(x)) };
    if (kind === 'union') out.set_hull = runsOf((x) => x >= Math.min(A.l, B.l) && x <= Math.max(A.r, B.r));
    return out;
  }

  // =====================================================================================
  // set.cart_subsets
  // =====================================================================================
  function mCs(p) {
    const { kind, p1, q } = p;
    if (kind === 'cart') return { set_add: p1 + q, set_power: Math.pow(p1, q), set_unordered_pairs: ((p1 + q) * (p1 + q - 1)) / 2, set_pairs_union_sq: (p1 + q) * (p1 + q) };
    if (kind === 'subsets') return { set_double_n: 2 * p1, set_square_n: p1 * p1, set_forgot_empty: Math.pow(2, p1) - 1, set_factorial: BP.m.fact(p1) };
    if (kind === 'proper') return { set_forgot_empty: Math.pow(2, p1), set_double_n: Math.pow(2, p1) - 2, set_square_n: p1 * p1, set_pow_sum: Math.pow(2, p1 - 1) };
    if (kind === 'nonempty_proper') return { set_forgot_empty: Math.pow(2, p1) - 1, set_double_n: Math.pow(2, p1), set_square_n: Math.pow(2, p1) - 3, set_pow_sum: Math.pow(2, p1 - 1) };
    if (kind === 'containing') return { set_forgot_empty: Math.pow(2, p1), set_double_n: Math.pow(2, p1 - 1) - 1, set_square_n: p1, set_ordered: Math.pow(2, p1 - 1) * 2 - 2 };
    if (kind === 'size_k') return { set_pow_n: Math.pow(p1, q), set_ordered: BP.m.nPr(p1, q), set_double_n: Math.pow(2, p1), set_square_n: p1 * q };
    return { set_pow_sum: Math.pow(2, p1 + q), set_double_n: 2 * p1 * q, set_square_n: (p1 * q) * (p1 * q), set_forgot_empty: Math.pow(2, p1 * q) - 1 };
  }
  BP.register({
    id: 'set.cart_subsets',
    topic: 'sets',
    type: T('Cartesian product and number of subsets', 'Декартово произведение и число подмножеств'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['cart', 'subsets', 'proper'] : diff === 2 ? ['cart', 'subsets', 'proper', 'containing', 'size_k'] : ['nonempty_proper', 'containing', 'size_k', 'cart_sub', 'subsets', 'proper']);
      let p1, q = 0;
      if (kind === 'cart') { p1 = r.int(2, diff === 1 ? 5 : 9); q = r.intNot(2, diff === 1 ? 6 : 9, [p1]); }
      else if (kind === 'size_k') { p1 = r.int(5, diff === 2 ? 7 : 8); q = r.int(2, 3); }
      else if (kind === 'cart_sub') { p1 = r.int(2, 3); q = p1 === 2 ? r.int(2, 3) : 2; }
      else p1 = r.int(3, diff === 1 ? 6 : 8);
      const p = { kind, p1, q };
      const names = r.pick([['A', 'B'], ['X', 'Y'], ['P', 'Q']]);
      const elem = r.pick(['elements', 'members']);
      let stem, ans, sh, st;
      if (kind === 'cart') {
        ans = p1 * q; stem = 'Set ' + names[0] + ' has ' + p1 + ' ' + elem + ' and set ' + names[1] + ' has ' + q + ' ' + elem + '. How many ordered pairs (x, y) with x in ' + names[0] + ' and y in ' + names[1] + ' are there, that is, how many elements does ' + names[0] + ' × ' + names[1] + ' have?';
        sh = [`${p1} × ${q} = ${ans}.`, `${p1} × ${q} = ${ans}.`]; st = [[`Choose x in ${p1} ways.`, `x можно выбрать ${p1} способами.`], [`For each x choose y in ${q} ways.`, `Для каждого x есть ${q} вариантов y.`], [`By the multiplication principle: ${p1} × ${q} = ${ans}.`, `По правилу умножения: ${p1} × ${q} = ${ans}.`]];
      } else if (kind === 'subsets') {
        ans = Math.pow(2, p1); stem = 'A set has ' + p1 + ' ' + elem + '. How many subsets does it have (including the empty set and the set itself)?';
        sh = [`2^${p1} = ${ans}.`, `2^${p1} = ${ans}.`]; st = [[`Each element is either in the subset or not: 2 choices.`, `Каждый элемент либо входит в подмножество, либо нет: 2 варианта.`], [`${p1} elements: 2 × 2 × … × 2 (${p1} times) = ${ans}.`, `${p1} элементов: 2 × 2 × … × 2 (${p1} раз) = ${ans}.`]];
      } else if (kind === 'proper') {
        ans = Math.pow(2, p1) - 1; stem = 'A set has ' + p1 + ' ' + elem + '. How many proper subsets does it have? (A proper subset is any subset other than the set itself; the empty set counts.)';
        sh = [`2^${p1} − 1 = ${ans}.`, `2^${p1} − 1 = ${ans}.`]; st = [[`All subsets: 2^${p1} = ${Math.pow(2, p1)}.`, `Все подмножества: 2^${p1} = ${Math.pow(2, p1)}.`], [`Remove the set itself: ${Math.pow(2, p1)} − 1 = ${ans}.`, `Исключаем само множество: ${Math.pow(2, p1)} − 1 = ${ans}.`]];
      } else if (kind === 'nonempty_proper') {
        ans = Math.pow(2, p1) - 2; stem = 'How many subsets of a ' + p1 + '-element set are neither empty nor equal to the whole set?';
        sh = [`2^${p1} − 2 = ${ans}.`, `2^${p1} − 2 = ${ans}.`]; st = [[`All subsets: 2^${p1} = ${Math.pow(2, p1)}.`, `Все подмножества: 2^${p1} = ${Math.pow(2, p1)}.`], [`Remove the empty set and the whole set: ${Math.pow(2, p1)} − 2 = ${ans}.`, `Убираем пустое множество и всё множество: ${Math.pow(2, p1)} − 2 = ${ans}.`]];
      } else if (kind === 'containing') {
        ans = Math.pow(2, p1 - 1); stem = 'How many subsets of a ' + p1 + '-element set contain one particular element?';
        sh = [`2^${p1 - 1} = ${ans}.`, `2^${p1 - 1} = ${ans}.`]; st = [[`That element is fixed inside the subset.`, `Этот элемент зафиксирован внутри подмножества.`], [`The other ${p1 - 1} elements are free: 2^${p1 - 1} = ${ans}.`, `Остальные ${p1 - 1} элементов свободны: 2^${p1 - 1} = ${ans}.`]];
      } else if (kind === 'size_k') {
        ans = BP.m.nCr(p1, q); stem = 'How many subsets with exactly ' + q + ' elements does a ' + p1 + '-element set have?';
        sh = [`C(${p1}, ${q}) = ${ans}.`, `C(${p1}, ${q}) = ${ans}.`]; st = [[`Choose ${q} of ${p1} elements, order does not matter.`, `Выбираем ${q} из ${p1} элементов, порядок не важен.`], [`C(${p1}, ${q}) = ${ans}.`, `C(${p1}, ${q}) = ${ans}.`]];
      } else {
        ans = Math.pow(2, p1 * q); stem = 'Set ' + names[0] + ' has ' + p1 + ' ' + elem + ' and set ' + names[1] + ' has ' + q + '. How many subsets does ' + names[0] + ' × ' + names[1] + ' have?';
        sh = [`|A × B| = ${p1 * q}, so 2^${p1 * q} = ${ans}.`, `|A × B| = ${p1 * q}, значит 2^${p1 * q} = ${ans}.`]; st = [[`A × B has ${p1} × ${q} = ${p1 * q} elements.`, `В A × B ${p1} × ${q} = ${p1 * q} элементов.`], [`A set with ${p1 * q} elements has 2^${p1 * q} = ${ans} subsets.`, `У множества из ${p1 * q} элементов 2^${p1 * q} = ${ans} подмножеств.`]];
      }
      const choices = pack(r, ans, Object.entries(mCs(p)).map(([tag, v]) => [v, tag]), N);
      return {
        params: p, stem: T(stem), choices,
        hint: T('For subsets, think of each element as a yes/no decision.', 'Для подмножеств думайте о каждом элементе как о решении «да/нет».'),
        sol: sol(sh, st, [['The number of subsets doubles with every new element, because a new element can be added to each existing subset or left out. That is why the count is a power of 2, not a multiple of n.', 'Число подмножеств удваивается с каждым новым элементом: его можно добавить к каждому существующему подмножеству или не добавлять. Поэтому ответ — степень двойки, а не кратное n.'], ['For Cartesian products multiply, do not add: every element of the first set is paired with every element of the second.', 'В декартовом произведении числа перемножают, а не складывают: каждый элемент первого множества сочетается с каждым элементом второго.']]),
      };
    },
    check(p) {
      const { kind, p1, q } = p;
      let c = 0;
      if (kind === 'cart') { for (let i = 0; i < p1; i++) for (let j = 0; j < q; j++) c++; }
      else {
        const n = kind === 'cart_sub' ? p1 * q : p1;
        for (let m = 0; m < 1 << n; m++) {
          const pc = m.toString(2).split('1').length - 1;
          if (kind === 'subsets' || kind === 'cart_sub') c++;
          else if (kind === 'proper') { if (m !== (1 << n) - 1) c++; }
          else if (kind === 'nonempty_proper') { if (m !== 0 && m !== (1 << n) - 1) c++; }
          else if (kind === 'containing') { if (m & 1) c++; }
          else if (kind === 'size_k') { if (pc === q) c++; }
        }
      }
      return { answer: c, mistakes: mCs(p) };
    },
  });

  // =====================================================================================
  // set.divisibility
  // =====================================================================================
  function mDv(p) {
    const { kind, n, a, b } = p;
    const l = BP.m.lcm(a, b), fa = Math.floor(n / a), fb = Math.floor(n / b), fl = Math.floor(n / l), fp = Math.floor(n / (a * b));
    const ca = Math.ceil(n / a), cb = Math.ceil(n / b), cl = Math.ceil(n / l);
    if (kind === 'either') return { set_add: fa + fb, set_prod_not_lcm: fa + fb - fp, set_gave_both: fl, set_round_up: ca + cb - cl, set_double_sub: fa + fb - 2 * fl, set_sub_counts: Math.abs(fa - fb) };
    if (kind === 'neither') return { set_forgot_addback: n - fa - fb, set_prod_not_lcm: n - (fa + fb - fp), set_gave_union: fa + fb - fl, set_round_up: n - (ca + cb - cl), set_double_sub: n - (fa + fb - 2 * fl), set_sub_counts: n - Math.abs(fa - fb) };
    return { set_all_not_only: fa, set_sub_counts: fa - fb, set_prod_not_lcm: fa - fp, set_gave_both: fl, set_swapped: fb - fl, set_double_sub: fa - 2 * fl };
  }
  BP.register({
    id: 'set.divisibility',
    topic: 'sets',
    type: T('Counting multiples (inclusion-exclusion)', 'Подсчёт кратных (включения-исключения)'),
    diffs: [1, 2, 3],
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['either', 'neither'] : ['either', 'neither', 'only', 'neither']);
      const pairs = diff === 1 ? [[2, 3], [3, 5], [2, 5], [3, 4]] : [[4, 6], [6, 9], [6, 8], [4, 10], [6, 10], [8, 12], [4, 6], [9, 12], [10, 15]];
      let [a, b] = r.pick(pairs);
      if (r.chance(0.5)) [a, b] = [b, a];
      const n = diff === 1 ? r.pick([30, 60, 100]) : diff === 2 ? r.pick([100, 120, 150, 200]) : r.pick([200, 250, 300, 500, 1000]);
      const p = { kind, n, a, b };
      const ans = (kind === 'either' ? Math.floor(n / a) + Math.floor(n / b) - Math.floor(n / BP.m.lcm(a, b)) : kind === 'neither' ? n - (Math.floor(n / a) + Math.floor(n / b) - Math.floor(n / BP.m.lcm(a, b))) : Math.floor(n / a) - Math.floor(n / BP.m.lcm(a, b)));
      const nn = N(n);
      const stem = {
        either: r.pick(['How many integers from 1 to ' + nn + ' are divisible by ' + a + ' or by ' + b + ' (or by both)?', 'Raffle tickets are numbered from 1 to ' + nn + '. A ticket wins if its number is a multiple of ' + a + ' or of ' + b + '. How many tickets win?', 'The houses on a street are numbered 1 to ' + nn + '. How many house numbers are multiples of ' + a + ' or of ' + b + '?']),
        neither: r.pick(['How many integers from 1 to ' + nn + ' are divisible by neither ' + a + ' nor ' + b + '?', 'Pages of a book are numbered 1 to ' + nn + '. How many page numbers are multiples of neither ' + a + ' nor ' + b + '?', 'In a row of ' + nn + ' lockers numbered 1 to ' + nn + ', every ' + a + 'th and every ' + b + 'th locker is painted (some are painted twice). How many lockers stay unpainted?']),
        only: r.pick(['How many integers from 1 to ' + nn + ' are divisible by ' + a + ' but not by ' + b + '?', 'Of the numbers 1, 2, …, ' + nn + ', how many are multiples of ' + a + ' that are not multiples of ' + b + '?', 'Seats in a hall are numbered 1 to ' + nn + '. Seats with a multiple of ' + a + ' are reserved, except those whose number is also a multiple of ' + b + '. How many seats are reserved?']),
      }[kind];
      const l = BP.m.lcm(a, b);
      const stp = [[`Multiples of ${a}: ⌊${n}/${a}⌋ = ${Math.floor(n / a)}; of ${b}: ⌊${n}/${b}⌋ = ${Math.floor(n / b)}.`, `Кратные ${a}: ⌊${n}/${a}⌋ = ${Math.floor(n / a)}; кратные ${b}: ⌊${n}/${b}⌋ = ${Math.floor(n / b)}.`], [`Multiples of both are multiples of lcm(${a}, ${b}) = ${l}: ⌊${n}/${l}⌋ = ${Math.floor(n / l)}.`, `Кратные обоим — кратные НОК(${a}, ${b}) = ${l}: ⌊${n}/${l}⌋ = ${Math.floor(n / l)}.`], [kind === 'either' ? `Union: ${Math.floor(n / a)} + ${Math.floor(n / b)} − ${Math.floor(n / l)} = ${ans}.` : kind === 'neither' ? `Neither: ${n} − (${Math.floor(n / a)} + ${Math.floor(n / b)} − ${Math.floor(n / l)}) = ${ans}.` : `Only ${a}: ${Math.floor(n / a)} − ${Math.floor(n / l)} = ${ans}.`, kind === 'either' ? `Объединение: ${Math.floor(n / a)} + ${Math.floor(n / b)} − ${Math.floor(n / l)} = ${ans}.` : kind === 'neither' ? `Ни на то, ни на другое: ${n} − (${Math.floor(n / a)} + ${Math.floor(n / b)} − ${Math.floor(n / l)}) = ${ans}.` : `Только на ${a}: ${Math.floor(n / a)} − ${Math.floor(n / l)} = ${ans}.`]];
      return {
        params: p, stem: T(stem), choices: pack(r, ans, Object.entries(mDv(p)).map(([tag, v]) => [v, tag]), N),
        hint: T('Numbers divisible by both are exactly the multiples of the least common multiple, not of the product.', 'Числа, кратные обоим, — это в точности кратные наименьшего общего кратного, а не произведения.'),
        sol: sol([`Answer: ${N(ans)}.`, `Ответ: ${N(ans)}.`], stp, [['This is inclusion-exclusion with sets "multiples of a" and "multiples of b". The overlap consists of the multiples of lcm(a, b). When a and b share a factor (like 4 and 6), lcm ≠ a·b and using the product undercounts the overlap.', 'Это включения-исключения для множеств «кратные a» и «кратные b». Пересечение — кратные НОК(a, b). Когда у a и b есть общий делитель (как у 4 и 6), НОК ≠ a·b, и использование произведения занижает пересечение.'], ['Counting multiples of k up to n: round DOWN n/k.', 'Количество кратных k до n: n/k, округлённое ВНИЗ.']]),
      };
    },
    check(p) {
      const { kind, n, a, b } = p;
      let c = 0;
      for (let i = 1; i <= n; i++) {
        const da = i % a === 0, db = i % b === 0;
        if (kind === 'either' ? da || db : kind === 'neither' ? !da && !db : da && !db) c++;
      }
      return { answer: c, mistakes: mDv(p) };
    },
  });
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
