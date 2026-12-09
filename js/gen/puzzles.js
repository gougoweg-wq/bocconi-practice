/* Practice-only puzzles (topic 'puzzles'): ordering / seating with constraints, number series, letter series.
   Not part of the official Bocconi test, so every template is practiceOnly.
   check() re-derives answers by brute force (all 120 orders) or by testing rule families on the visible terms. */
(function (BP) {
  'use strict';
  const { T, fmt, S } = BP;

  const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const NAMES = ['Anna', 'Bruno', 'Carla', 'Dario', 'Elena', 'Fabio', 'Giulia', 'Hugo', 'Irene', 'Luca', 'Marta', 'Nico', 'Olga', 'Paolo', 'Rita', 'Sara', 'Tommaso', 'Vera'];
  const ORD = ['first', 'second', 'third', 'fourth', 'fifth'];
  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const LET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  // =====================================================================================
  // pz.order : arrangement of five people with constraints
  // =====================================================================================
  const M = BP.mistake;
  M('pz_broke_adj', 'chose an order that breaks a “next to each other” statement', 'выбрали порядок, нарушающий условие «рядом»');
  M('pz_broke_notadj', 'chose an order that breaks a “not next to each other” statement', 'выбрали порядок, нарушающий условие «не рядом»');
  M('pz_broke_before', 'chose an order that breaks a “before / ahead of / lower than” statement (perhaps reading it the wrong way round)', 'выбрали порядок, нарушающий условие «раньше / впереди / ниже» (возможно, прочитали его наоборот)');
  M('pz_broke_fixed', 'chose an order that puts someone in the wrong place against a statement that fixes their place', 'выбрали порядок, где человек стоит не на том месте, которое задано условием');
  M('pz_broke_end', 'chose an order that breaks an “at one of the ends” statement', 'выбрали порядок, нарушающий условие «с краю»');
  M('pz_broke_gap', 'chose an order that breaks an “exactly one between” statement (for example by counting two between)', 'выбрали порядок, нарушающий условие «ровно один между» (например, насчитали двоих между)');
  M('pz_mirror', 'counted the places from the wrong end', 'считали места с другого конца');
  [1, 2, 3, 4].forEach((d) => {
    M('pz_off_l' + d, 'ended up ' + d + ' place' + (d > 1 ? 's' : '') + ' to the left of the correct place', 'сместились на ' + d + ' ' + (d === 1 ? 'место' : 'места') + ' левее верного места');
    M('pz_off_r' + d, 'ended up ' + d + ' place' + (d > 1 ? 's' : '') + ' to the right of the correct place', 'сместились на ' + d + ' ' + (d === 1 ? 'место' : 'места') + ' правее верного места');
  });

  const PERMS = [];
  (function gen(cur, rest) { if (!rest.length) { PERMS.push(cur); return; } rest.forEach((x, i) => gen(cur.concat([x]), rest.filter((_, j) => j !== i))); })([], [0, 1, 2, 3, 4]);

  const CTYPES = ['adj', 'notadj', 'before', 'fixed', 'end', 'gap'];
  /** does clue c hold in arrangement perm (perm[slot] = person)? */
  function holds(c, perm) {
    const a = perm.indexOf(c.a), b = c.b === undefined ? -1 : perm.indexOf(c.b);
    switch (c.t) {
      case 'adj': return Math.abs(a - b) === 1;
      case 'notadj': return Math.abs(a - b) !== 1;
      case 'before': return a < b;
      case 'fixed': return a === c.k - 1;
      case 'end': return a === 0 || a === 4;
      default: return Math.abs(a - b) === 2;
    }
  }
  const FR = [
    { head: 'Five friends sit in a row of five seats, numbered 1 to 5 from left to right, one person per seat.', order: 'seats 1 to 5, from left to right', slot: (s) => 'Seat ' + s, qwho: (k) => `Who sits in seat ${k}?`, qwhere: (n) => `In which seat does ${n} sit?`,
      adj: (a, b) => `${a} and ${b} sit next to each other.`, notadj: (a, b) => `${a} and ${b} do not sit next to each other.`, before: (a, b) => `${a} sits somewhere to the left of ${b}.`, fixed: (a, k) => `${a} sits in seat ${k}.`, end: (a) => `${a} sits at one of the two ends of the row.`, gap: (a, b) => `Exactly one person sits between ${a} and ${b}.` },
    { head: 'Five runners finish a race, with no ties.', order: 'from first to last place', slot: (s) => ORD[s - 1].charAt(0).toUpperCase() + ORD[s - 1].slice(1), qwho: (k) => `Who finishes ${ORD[k - 1]}?`, qwhere: (n) => `In which position does ${n} finish?`,
      adj: (a, b) => `${a} and ${b} finish in consecutive positions.`, notadj: (a, b) => `${a} and ${b} do not finish in consecutive positions.`, before: (a, b) => `${a} finishes ahead of ${b}.`, fixed: (a, k) => `${a} finishes ${ORD[k - 1]}.`, end: (a) => `${a} finishes either first or last.`, gap: (a, b) => `Exactly one runner finishes between ${a} and ${b}.` },
    { head: 'Five colleagues each work on a different floor of a five-floor building (floor 1 is the lowest).', order: 'from floor 1 to floor 5', slot: (s) => 'Floor ' + s, qwho: (k) => `Who works on floor ${k}?`, qwhere: (n) => `On which floor does ${n} work?`,
      adj: (a, b) => `${a} and ${b} work on adjacent floors.`, notadj: (a, b) => `${a} and ${b} do not work on adjacent floors.`, before: (a, b) => `${a} works on a lower floor than ${b}.`, fixed: (a, k) => `${a} works on floor ${k}.`, end: (a) => `${a} works on the lowest or on the highest floor.`, gap: (a, b) => `Exactly one floor lies between the floors of ${a} and ${b}.` },
    { head: 'Five students each give a talk, one student per day from Monday to Friday.', order: 'from Monday to Friday', slot: (s) => DAYS[s - 1], qwho: (k) => `Who speaks on ${DAYS[k - 1]}?`, qwhere: (n) => `On which day does ${n} speak?`,
      adj: (a, b) => `${a} and ${b} speak on consecutive days.`, notadj: (a, b) => `${a} and ${b} do not speak on consecutive days.`, before: (a, b) => `${a} speaks earlier in the week than ${b}.`, fixed: (a, k) => `${a} speaks on ${DAYS[k - 1]}.`, end: (a) => `${a} speaks on Monday or on Friday.`, gap: (a, b) => `Exactly one day separates the talks of ${a} and ${b}.` },
  ];
  const clueText = (fr, names, c) => fr[c.t](names[c.a], c.b === undefined ? c.k : names[c.b]);
  const clueText1 = (fr, names, c) => (c.t === 'fixed' ? fr.fixed(names[c.a], c.k) : c.t === 'end' ? fr.end(names[c.a]) : fr[c.t](names[c.a], names[c.b]));
  /** every clue true in arrangement perm */
  function trueClues(perm) {
    const out = [];
    for (let a = 0; a < 5; a++) {
      out.push({ t: 'fixed', a, k: perm.indexOf(a) + 1 });
      if (perm.indexOf(a) === 0 || perm.indexOf(a) === 4) out.push({ t: 'end', a });
      for (let b = 0; b < 5; b++) {
        if (a === b) continue;
        const d = Math.abs(perm.indexOf(a) - perm.indexOf(b));
        if (perm.indexOf(a) < perm.indexOf(b)) out.push({ t: 'before', a, b });
        if (d === 1 && a < b) out.push({ t: 'adj', a, b });
        if (d !== 1 && a < b) out.push({ t: 'notadj', a, b });
        if (d === 2 && a < b) out.push({ t: 'gap', a, b });
      }
    }
    return out;
  }
  const offTag = (d) => 'pz_off_' + (d < 0 ? 'l' : 'r') + Math.abs(d);
  /** tags for wrong slot s given the correct slot (0-based) */
  const slotTag = (s, right) => (s === 4 - right ? 'pz_mirror' : offTag(s - right));
  const ordHtml = (fr, names, clues) => '<p>' + esc(fr.head) + '</p><ul class="ct-prem">' + clues.map((c) => '<li>' + esc(clueText1(fr, names, c)) + '</li>').join('') + '</ul>';

  function orderSolve(p) {
    // p.mode 'A' (which order is possible) or 'B' (deduce)
    if (p.mode === 'A') {
      const ok = p.cands.filter((cd) => p.clues.every((c) => holds(c, cd)));
      if (ok.length !== 1) throw new Error('order A: ' + ok.length + ' valid options');
      const mistakes = {};
      p.cands.forEach((cd) => {
        const bad = p.clues.filter((c) => !holds(c, cd));
        if (bad.length === 1) mistakes['pz_broke_' + bad[0].t] = cd.join('');
      });
      return { answer: ok[0].join(''), mistakes };
    }
    const sols = PERMS.filter((pm) => p.clues.every((c) => holds(c, pm)));
    if (sols.length !== 1) throw new Error('order B: ' + sols.length + ' solutions');
    const sol = sols[0], mistakes = {};
    if (p.q.t === 'who') {
      const right = p.q.k - 1;
      sol.forEach((person, s) => { if (s !== right) mistakes[slotTag(s, right)] = p.names[person]; });
      return { answer: p.names[sol[right]], mistakes };
    }
    const right = sol.indexOf(p.q.a);
    for (let s = 0; s < 5; s++) if (s !== right) mistakes[slotTag(s, right)] = s + 1;
    return { answer: right + 1, mistakes };
  }

  BP.register({
    id: 'pz.order', topic: 'puzzles', practiceOnly: true,
    type: T('Ordering and seating puzzle', 'Задача на порядок и рассадку'), diffs: [1, 2, 3],
    make(r, diff) {
      const names = r.sample(NAMES, 5), fi = r.int(0, FR.length - 1), fr = FR[fi];
      const target = r.shuffle([0, 1, 2, 3, 4]);
      const modeB = r.chance(diff === 1 ? 0.25 : diff === 2 ? 0.55 : 0.75);
      if (!modeB) {
        let types = r.shuffle(CTYPES);
        types = diff === 1 ? ['fixed'].concat(types.filter((t) => t !== 'fixed').slice(0, 3)) : diff === 2 ? types.slice(0, 4) : types.filter((t) => t !== 'fixed').slice(0, 5);
        const all = trueClues(target);
        const clues = types.map((t) => r.pick(all.filter((c) => c.t === t)));
        const wrongIdx = r.sample(clues.map((_, i) => i), 4);
        const cands = [target];
        wrongIdx.forEach((j) => {
          const pool = PERMS.filter((pm) => clues.every((c, i) => holds(c, pm) === (i !== j)));
          if (!pool.length) throw new Error('no wrong option');
          cands.push(r.pick(pool));
        });
        const shown = r.shuffle(clues);
        const params = { mode: 'A', fi, names, clues: shown, cands };
        const res = orderSolve(params);
        const text = (cd) => cd.map((x) => names[x]).join(', ');
        const bad = (cd) => shown.find((c) => !holds(c, cd));
        const wrongSteps = cands.slice(1).map((cd) => { const c = bad(cd); return T('“' + text(cd) + '” breaks: ' + clueText1(fr, names, c), '«' + text(cd) + '» нарушает условие: ' + clueText1(fr, names, c)); });
        return {
          params,
          stem: T(r.pick(['Which of the following lists the five people in order (' + fr.order + ') so that all the statements are true?', 'Only one of the orders below (' + fr.order + ') is consistent with every statement. Which one?', 'Which of the following orders (' + fr.order + ') is possible, given all the statements?'])),
          passage: { title: 'Puzzle', html: ordHtml(fr, names, shown) },
          choices: cands.map((cd, i) => ({ v: cd.join(''), text: text(cd), tag: i === 0 ? undefined : 'pz_broke_' + bad(cd).t })),
          hint: T('Do not build the order from scratch: test each option against the statements and cross it out at the first statement it breaks.', 'Не стройте порядок с нуля: проверяйте каждый вариант по условиям и вычёркивайте его на первом нарушенном условии.'),
          sol: BP.S(T('The only order that satisfies every statement is: ' + text(cands[0]) + '.', 'Единственный порядок, удовлетворяющий всем условиям: ' + text(cands[0]) + '.'),
            [T('Read each statement as a test that an order must pass.', 'Читайте каждое условие как проверку, которую порядок должен пройти.')].concat(wrongSteps, [T('The remaining order “' + text(cands[0]) + '” passes all the statements.', 'Оставшийся порядок «' + text(cands[0]) + '» проходит все условия.')]),
            [T('With five options the fastest method is elimination. Start with the statements that are easiest to check (a fixed place, an end place), then the relational ones (next to, before, one between).', 'При пяти вариантах быстрее всего исключение. Начните с условий, которые проще проверить (заданное место, край), затем переходите к относительным («рядом», «раньше», «один между»).'),
              T('Typical slips are reading “before” the wrong way round, counting two people between instead of one, and forgetting that “not next to each other” also excludes the pair standing at distance one in either direction.', 'Типичные ошибки: прочитать «раньше» наоборот, насчитать двоих между вместо одного, забыть, что «не рядом» исключает соседство в любую сторону.')]),
        };
      }
      // mode B: add true clues until exactly one arrangement is left, then drop redundant ones
      const pool = r.shuffle(trueClues(target).filter((c) => diff < 3 || c.t !== 'fixed'));
      let clues = [], left = PERMS;
      for (const c of pool) {
        if (clues.length >= 7) break;
        const nl = left.filter((pm) => holds(c, pm));
        if (nl.length < left.length) { clues.push(c); left = nl; }
        if (left.length === 1) break;
      }
      if (left.length !== 1) throw new Error('not unique');
      for (let i = clues.length - 1; i >= 0; i--) {
        const rest = clues.filter((_, j) => j !== i);
        if (PERMS.filter((pm) => rest.every((d) => holds(d, pm))).length === 1) clues = rest;
      }
      const who = r.chance(0.5);
      const q = who ? { t: 'who', k: r.int(1, 5) } : { t: 'where', a: r.int(0, 4) };
      const params = { mode: 'B', fi, names, clues, q };
      const res = orderSolve(params);
      const sol = target;
      const right = who ? q.k - 1 : sol.indexOf(q.a);
      const choices = who
        ? sol.map((person, s) => ({ v: names[person], text: names[person], tag: s === right ? undefined : slotTag(s, right) }))
        : [0, 1, 2, 3, 4].map((s) => ({ v: s + 1, text: fr.slot(s + 1), tag: s === right ? undefined : slotTag(s, right) }));
      choices.sort((x, y) => (x.tag === undefined ? -1 : y.tag === undefined ? 1 : 0));
      const full = sol.map((x, s) => fr.slot(s + 1) + ': ' + names[x]).join('; ');
      return {
        params,
        stem: T(who ? fr.qwho(q.k) : fr.qwhere(names[q.a])),
        passage: { title: 'Puzzle', html: ordHtml(fr, names, r.shuffle(clues)) },
        choices,
        hint: T('Start from the statement that pins someone down most (a fixed place or an end place) and extend step by step; try both ends if a statement allows two.', 'Начните с условия, которое точнее всего фиксирует человека (заданное место или край), и достраивайте по шагам; если условие допускает два варианта, переберите оба.'),
        sol: BP.S(T('The statements leave exactly one arrangement: ' + full + '.', 'Условия оставляют ровно один порядок: ' + full + '.'),
          [T('Mark which statements fix a place and which only relate two people.', 'Отметьте, какие условия задают место, а какие лишь связывают двоих.'), T('Place the most restrictive people first and test the remaining statements; every other branch fails on some statement.', 'Сначала расставьте самых ограниченных и проверьте остальные условия; любая другая ветка где-то ломается.'), T('The unique arrangement is: ' + full + '.', 'Единственный порядок: ' + full + '.'), T('Read off the answer: ' + choices[0].text + '.', 'Считываем ответ: ' + choices[0].text + '.')],
          [T('There are only 120 orders of five people, and each statement removes many of them. Working with “branches” (this person is at the left end, or at the right end) is the manual version of listing all 120.', 'Порядков пяти людей всего 120, и каждое условие убирает много из них. Работа «ветками» (этот человек слева или справа) — ручной аналог перебора всех 120.'),
            T('Wrong options come from slipping by one place, or from counting the places from the other end.', 'Неверные варианты получаются при сдвиге на одно место или при счёте мест с другого конца.')]),
      };
    },
    check(p) { return orderSolve(p); },
  });

  // =====================================================================================
  // series engine: tests rule families on the visible terms and predicts the next term
  // =====================================================================================
  const allEq = (a) => a.every((x) => x === a[0]);
  const diffs = (a) => a.slice(1).map((x, i) => x - a[i]);
  function predPoly(t) {
    const res = [];
    for (let k = 1; k <= 3; k++) {
      if (t.length < k + 2) continue;
      const lv = [t]; for (let j = 0; j < k; j++) lv.push(diffs(lv[j]));
      if (!allEq(lv[k])) continue;
      let nx = lv[k][0];
      for (let j = k - 1; j >= 0; j--) nx = lv[j][lv[j].length - 1] + nx;
      res.push(nx);
    }
    return res;
  }
  /** x -> (p x + c) / q fitting every consecutive pair; returns the next value or null */
  function predAffine(t) {
    if (t.length < 3) return null;
    if (t[1] === t[0]) return allEq(t) ? t[0] : null;
    const num = t[2] - t[1], den = t[1] - t[0];
    for (const q of [1, 2, 3]) {
      if ((num * q) % den !== 0) continue;
      const p = (num * q) / den;
      const c = q * t[1] - p * t[0];
      if (t.slice(1).every((x, i) => q * x === p * t[i] + c)) {
        const nx = (p * t[t.length - 1] + c) / q;
        return Number.isInteger(nx) ? nx : null;
      }
    }
    return null;
  }
  function predFib(t) {
    if (t.length < 4) return null;
    for (let i = 2; i < t.length; i++) if (t[i] !== t[i - 1] + t[i - 2]) return null;
    return t[t.length - 1] + t[t.length - 2];
  }
  function predRatioStep(t) {
    if (t.length < 4 || t.some((x) => x === 0)) return null;
    const rt = [];
    for (let i = 1; i < t.length; i++) { if (t[i] % t[i - 1] !== 0) return null; rt.push(t[i] / t[i - 1]); }
    const d = diffs(rt);
    if (d[0] === 0 || !allEq(d)) return null;
    return t[t.length - 1] * (rt[rt.length - 1] + d[0]);
  }
  function predInterleave(t) {
    if (t.length < 6) return null;
    const ev = t.filter((_, i) => i % 2 === 0), od = t.filter((_, i) => i % 2 === 1);
    if (ev.length < 3 || od.length < 3 || !allEq(diffs(ev)) || !allEq(diffs(od))) return null;
    const sub = t.length % 2 === 0 ? ev : od;
    return sub[sub.length - 1] + (sub[1] - sub[0]);
  }
  function predGapAffine(t) {
    if (t.length < 4) return null;
    const g = predAffine(diffs(t));
    return g === null ? null : t[t.length - 1] + g;
  }
  function predAltOp(t) {
    if (t.length < 5) return null;
    // step i goes from t[i] to t[i+1]; steps of equal parity share one operation (add x or multiply by m)
    const ops = [0, 1].map((par) => {
      const idx = []; for (let i = par; i < t.length - 1; i += 2) idx.push(i);
      if (idx.length < 2) return null;
      const dd = idx.map((i) => t[i + 1] - t[i]);
      if (allEq(dd)) return (v) => v + dd[0];
      if (idx.every((i) => t[i] !== 0 && t[i + 1] % t[i] === 0)) {
        const rr = idx.map((i) => t[i + 1] / t[i]);
        if (allEq(rr)) return (v) => v * rr[0];
      }
      return null;
    });
    const f = ops[(t.length - 1) % 2];
    return f ? f(t[t.length - 1]) : null;
  }
  /** all predictions of the next term by every family that fits the visible terms */
  function predictions(t) {
    const out = predPoly(t);
    [predAffine, predFib, predRatioStep, predInterleave, predGapAffine, predAltOp].forEach((f) => { const v = f(t); if (v !== null && v !== undefined) out.push(v); });
    return out;
  }
  function theNext(t) {
    const pr = predictions(t);
    if (!pr.length || !pr.every((x) => x === pr[0])) throw new Error('ambiguous series ' + t.join(','));
    return pr[0];
  }

  // ---------- rule generators: return the whole series (visible terms + the hidden next one) and a bilingual rule ----------
  const geomRu = (m) => (m < 1 ? 'делится на ' + (1 / m) : 'умножается на ' + m);
  const GEN = {
    arith: (r) => { const d = r.int(2, 9) * (r.chance(0.7) ? 1 : -1), a = d > 0 ? r.int(2, 30) : r.int(40, 70); const t = []; for (let i = 0; i < 6; i++) t.push(a + d * i); return { t, rule: T(`Each term is the previous one ${d > 0 ? 'plus ' + d : 'minus ' + -d}.`, `Каждый член равен предыдущему ${d > 0 ? 'плюс ' + d : 'минус ' + -d}.`) }; },
    geom: (r) => { const m = r.pick([2, 3, 0.5]); const a = m < 1 ? r.pick([3, 5, 7]) * 64 : r.int(1, 5); const t = [a]; for (let i = 0; i < 5; i++) t.push(t[i] * m); return { t, rule: T(`Each term is the previous one ${m < 1 ? 'divided by 2' : 'times ' + m}.`, `Каждый член получается из предыдущего: он ${geomRu(m)}.`) }; },
    quad: (r) => { const g = r.int(1, 5), s = r.int(1, 4), a = r.int(1, 10); const t = [a]; for (let i = 0; i < 6; i++) t.push(t[i] + g + s * i); return { t, rule: T(`The gaps between terms grow by ${s} each time (${g}, ${g + s}, ${g + 2 * s}, ...).`, `Разности между членами растут на ${s} (${g}, ${g + s}, ${g + 2 * s}, ...).`) }; },
    squares: (r) => { const s = r.int(1, 4), c = r.int(-3, 5); const t = []; for (let i = 0; i < 6; i++) t.push((i + s) * (i + s) + c); return { t, rule: T(`The terms are the squares ${s * s}, ${(s + 1) * (s + 1)}, ${(s + 2) * (s + 2)}, ... ${c === 0 ? '' : (c > 0 ? 'plus ' + c : 'minus ' + -c)}.`, `Это квадраты ${s * s}, ${(s + 1) * (s + 1)}, ${(s + 2) * (s + 2)}, ... ${c === 0 ? '' : (c > 0 ? 'плюс ' + c : 'минус ' + -c)}.`) }; },
    cubes: (r) => { const s = r.int(0, 1), c = r.int(-2, 3); const t = []; for (let i = 0; i < 6; i++) t.push(Math.pow(i + s, 3) + c); return { t, rule: T(`The terms are the cubes ${Math.pow(s, 3)}, ${Math.pow(s + 1, 3)}, ${Math.pow(s + 2, 3)}, ... ${c === 0 ? '' : (c > 0 ? 'plus ' + c : 'minus ' + -c)}.`, `Это кубы ${Math.pow(s, 3)}, ${Math.pow(s + 1, 3)}, ${Math.pow(s + 2, 3)}, ... ${c === 0 ? '' : (c > 0 ? 'плюс ' + c : 'минус ' + -c)}.`) }; },
    affine: (r) => { const m = r.pick([2, 3]), c = r.pick([-3, -2, -1, 1, 2, 3, 4]), a = r.int(2, 6); const t = [a]; for (let i = 0; i < 5; i++) t.push(m * t[i] + c); return { t, rule: T(`Each term is the previous one times ${m}, ${c > 0 ? 'plus ' + c : 'minus ' + -c}.`, `Каждый член равен предыдущему, умноженному на ${m}, ${c > 0 ? 'плюс ' + c : 'минус ' + -c}.`) }; },
    fib: (r) => { const a = r.int(1, 5), b = r.int(1, 6); const t = [a, b]; for (let i = 2; i < 7; i++) t.push(t[i - 1] + t[i - 2]); return { t, rule: T('Each term is the sum of the two previous terms.', 'Каждый член равен сумме двух предыдущих.') }; },
    interleave: (r) => { const a = r.int(1, 20), d1 = r.int(2, 7), b = r.int(15, 40), d2 = r.pick([-4, -3, -2, 2, 3, 5]); const t = []; for (let i = 0; i < 8; i++) t.push(i % 2 === 0 ? a + d1 * (i / 2) : b + d2 * ((i - 1) / 2)); return { t, rule: T(`Two interleaved series: the terms in odd places go up by ${d1} each time (${a}, ${a + d1}, ...), those in even places change by ${d2 > 0 ? '+' + d2 : fmt.MINUS + -d2} each time (${b}, ${b + d2}, ...).`, `Два перемешанных ряда: члены на нечётных местах растут на ${d1} (${a}, ${a + d1}, ...), на чётных меняются на ${d2 > 0 ? '+' + d2 : fmt.MINUS + -d2} (${b}, ${b + d2}, ...).`) }; },
    gapaffine: (r) => { const g0 = r.pick([1, 2, 3]), c = r.pick([0, 1]), a = r.int(1, 8); const t = [a]; let g = g0; for (let i = 0; i < 6; i++) { t.push(t[i] + g); g = 2 * g + c; } return { t, rule: T(`The gaps between terms are ${g0}, ${2 * g0 + c}, ${2 * (2 * g0 + c) + c}, ...: each gap is ${c ? 'twice the previous one plus 1' : 'twice the previous one'}.`, `Разности между членами: ${g0}, ${2 * g0 + c}, ${2 * (2 * g0 + c) + c}, ...: каждая ${c ? 'вдвое больше предыдущей плюс 1' : 'вдвое больше предыдущей'}.`) }; },
    ratiostep: (r) => { const a = r.int(1, 2), r0 = r.int(1, 2); const t = [a]; for (let i = 0; i < 5; i++) t.push(t[i] * (r0 + i)); return { t, rule: T(`The terms are multiplied by ${r0}, ${r0 + 1}, ${r0 + 2}, ... in turn.`, `Члены по очереди умножаются на ${r0}, ${r0 + 1}, ${r0 + 2}, ...`) }; },
    altop: (r) => { const a = r.int(1, 5), m = r.pick([2, 3]), x = r.int(2, 6), addFirst = r.chance(0.5); const t = [a]; for (let i = 0; i < 7; i++) t.push((i % 2 === 0) === addFirst ? t[i] + x : t[i] * m); return { t, rule: T(`The operations alternate: ${addFirst ? 'add ' + x + ', then multiply by ' + m : 'multiply by ' + m + ', then add ' + x}, and so on.`, `Действия чередуются: ${addFirst ? 'прибавить ' + x + ', затем умножить на ' + m : 'умножить на ' + m + ', затем прибавить ' + x}, и так далее.`) }; },
  };
  const NS_POOL = { 1: ['arith', 'geom', 'quad', 'squares'], 2: ['affine', 'fib', 'interleave', 'gapaffine', 'cubes', 'quad'], 3: ['altop', 'ratiostep', 'gapaffine', 'interleave', 'cubes', 'affine', 'fib'] };
  const NS_LEN = { arith: 5, geom: 5, quad: 5, squares: 5, cubes: 6, affine: 5, fib: 6, interleave: 7, gapaffine: 5, ratiostep: 5, altop: 6 };

  M('pz_ns_last_diff', 'repeated the last gap between terms, although the gaps themselves change or the rule is not additive', 'повторили последнюю разность между членами, хотя разности меняются или правило не сводится к сложению');
  M('pz_ns_first_diff', 'repeated the first gap between terms instead of finding how the rule really works', 'повторили первую разность вместо того, чтобы найти настоящее правило');
  M('pz_ns_ratio', 'multiplied the last term by the last ratio between terms', 'умножили последний член на последнее отношение соседних членов');
  M('pz_ns_sum2', 'added the last two terms', 'сложили два последних члена');
  M('pz_ns_double', 'doubled the last term', 'удвоили последний член');
  M('pz_ns_two_back', 'copied the term two places back', 'взяли член, стоящий двумя местами раньше');
  const naiveNum = (t) => {
    const n = t.length, last = t[n - 1], prev = t[n - 2];
    return {
      pz_ns_last_diff: last + (last - prev),
      pz_ns_first_diff: last + (t[1] - t[0]),
      pz_ns_ratio: prev !== 0 && (last * last) % prev === 0 ? (last * last) / prev : null,
      pz_ns_sum2: last + prev,
      pz_ns_double: 2 * last,
      pz_ns_two_back: t[n - 3],
    };
  };
  const diffLine = (t) => {
    const d = diffs(t);
    return T('Gaps between neighbours: ' + d.map((x) => fmt.neg(x)).join(', ') + '.', 'Разности соседних членов: ' + d.map((x) => fmt.neg(x)).join(', ') + '.');
  };
  BP.register({
    id: 'pz.num_series', topic: 'puzzles', practiceOnly: true,
    type: T('Number series', 'Числовой ряд'), diffs: [1, 2, 3],
    make(r, diff) {
      const fam = r.pick(NS_POOL[diff]);
      const g = GEN[fam](r);
      const L = NS_LEN[fam];
      const t = g.t.slice(0, L + 1), vis = t.slice(0, L), ans = t[L];
      if (Math.abs(ans) > 5000 || vis.some((x) => x < 0 && fam !== 'squares' && fam !== 'cubes' && fam !== 'arith')) throw new Error('range');
      if (theNext(vis) !== ans) throw new Error('rule not recoverable');
      const nv = naiveNum(vis);
      const cands = Object.keys(nv).filter((k) => nv[k] !== null && nv[k] !== undefined).map((k) => ({ v: nv[k], text: fmt.int(nv[k]), tag: k }));
      const correct = { v: ans, text: fmt.int(ans) };
      const ds = BP.pickDistractors(r, correct, r.shuffle(cands), 4, BP.nearFiller(ans, fmt.int, { integer: true, step: Math.max(1, Math.round(Math.abs(ans) * 0.08)) }));
      const params = { terms: vis, fam };
      const series = vis.map((x) => fmt.int(x)).join(', ') + ', ?';
      return {
        params,
        stem: T(r.pick(['Which number comes next in the series?', 'What is the next term of the following sequence?', 'The numbers below follow a rule. Which number should replace the question mark?']) + '\n' + series),
        choices: [{ v: ans, text: correct.text }].concat(ds),
        hint: T('Write the gaps between neighbours (and, if they are not constant, the gaps of the gaps or the ratios).', 'Выпишите разности соседних членов (а если они непостоянны, то разности разностей или отношения).'),
        sol: BP.S(T('The rule: ' + g.rule.en + ' Next term: ' + fmt.int(ans) + '.', 'Правило: ' + g.rule.ru + ' Следующий член: ' + fmt.int(ans) + '.'),
          [diffLine(vis), T('Look for the pattern in the gaps or the ratios, or in every second term.', 'Ищите закономерность в разностях, в отношениях или в каждом втором члене.'), T('The rule: ' + g.rule.en, 'Правило: ' + g.rule.ru), T('Apply it once more: ' + fmt.int(vis[L - 1]) + ' gives ' + fmt.int(ans) + '.', 'Применяем ещё раз: после ' + fmt.int(vis[L - 1]) + ' идёт ' + fmt.int(ans) + '.')],
          [T('Test the simplest ideas in order: constant gap; gaps that change by a constant; constant ratio; ratio with an added constant; sum of the previous two; two series interleaved; alternating operations.', 'Проверяйте идеи от простых к сложным: постоянная разность; разности, меняющиеся на постоянную; постоянное отношение; отношение с добавкой; сумма двух предыдущих; два перемешанных ряда; чередующиеся действия.'),
            T('The tempting wrong answers continue a pattern that fits only the last few terms (the last gap, the first gap, the last ratio) or combine terms without a rule.', 'Заманчивые неверные ответы продолжают закономерность, подходящую только к последним членам (последняя разность, первая разность, последнее отношение), или комбинируют члены без правила.')]),
      };
    },
    check(p) {
      const t = p.terms;
      const nv = naiveNum(t), mistakes = {};
      Object.keys(nv).forEach((k) => { if (nv[k] !== null) mistakes[k] = nv[k]; });
      return { answer: theNext(t), mistakes };
    },
  });

  // =====================================================================================
  // letter series (positions A = 0 ... Z = 25; no wrap-around)
  // =====================================================================================
  M('pz_ls_last_gap', 'repeated the last gap between letters, although the gaps change or the rule is different', 'повторили последний шаг между буквами, хотя шаги меняются или правило другое');
  M('pz_ls_first_gap', 'repeated the first gap between letters instead of finding the real rule', 'повторили первый шаг между буквами вместо настоящего правила');
  M('pz_ls_next', 'simply took the letter after the last one in the alphabet', 'просто взяли следующую по алфавиту букву после последней');
  M('pz_ls_two_back', 'copied the letter two places back', 'взяли букву, стоящую двумя местами раньше');
  M('pz_ls_double_gap', 'doubled the last gap between letters', 'удвоили последний шаг между буквами');
  M('pz_ls_gap_plus1', 'made the last gap one bigger without checking the rule', 'увеличили последний шаг на единицу, не проверив правило');
  M('pz_ls_mirror', 'counted the position from the wrong end of the alphabet', 'отсчитали место с другого конца алфавита');
  const lt = (x) => LET[x];
  const LGEN = {
    step: (r) => { const d = r.int(2, 4), fwd = r.chance(0.7), a = fwd ? r.int(0, 25 - 6 * d) : r.int(6 * d, 25); const t = []; for (let i = 0; i < 6; i++) t.push(a + (fwd ? d : -d) * i); return { t, rule: T(`Each letter is ${d} places ${fwd ? 'after' : 'before'} the previous one in the alphabet.`, `Каждая буква стоит на ${d} ${d < 5 ? 'места' : 'мест'} ${fwd ? 'после' : 'до'} предыдущей в алфавите.`) }; },
    grow: (r) => { const g = r.int(1, 2), a = r.int(0, 4); const t = [a]; for (let i = 0; i < 6; i++) t.push(t[i] + g + i); return { t, rule: T(`The jumps between letters grow by one each time (${g}, ${g + 1}, ${g + 2}, ...).`, `Скачки между буквами растут на единицу (${g}, ${g + 1}, ${g + 2}, ...).`) }; },
    inter: (r) => { const a = r.int(0, 6), d1 = r.int(1, 2), b = r.int(14, 25), d2 = r.int(1, 2), back = r.chance(0.6); const t = []; for (let i = 0; i < 8; i++) t.push(i % 2 === 0 ? a + d1 * (i / 2) : (back ? b - d2 * ((i - 1) / 2) : b - 12 + d2 * ((i - 1) / 2))); return { t, rule: T(`Two interleaved series: the letters in odd places move forward by ${d1} each time, those in even places move ${back ? 'backward' : 'forward'} by ${d2}.`, `Два перемешанных ряда: буквы на нечётных местах сдвигаются вперёд на ${d1}, на чётных — ${back ? 'назад' : 'вперёд'} на ${d2}.`) }; },
    altgap: (r) => { const x = r.int(1, 3), y = r.int(x + 1, 5), a = r.int(0, 3); const t = [a]; for (let i = 0; i < 7; i++) t.push(t[i] + (i % 2 === 0 ? x : y)); return { t, rule: T(`The jumps alternate: +${x}, +${y}, +${x}, +${y}, ...`, `Скачки чередуются: +${x}, +${y}, +${x}, +${y}, ...`) }; },
  };
  const LS_LEN = { step: 5, grow: 5, inter: 6, altgap: 6 };
  const LS_POOL = { 1: ['step', 'step', 'grow'], 2: ['grow', 'altgap', 'inter'], 3: ['inter', 'altgap', 'grow'] };
  const naiveLet = (t) => {
    const n = t.length, last = t[n - 1], ans = theNext(t);
    return { pz_ls_last_gap: last + (last - t[n - 2]), pz_ls_first_gap: last + (t[1] - t[0]), pz_ls_double_gap: last + 2 * (last - t[n - 2]), pz_ls_gap_plus1: last + (last - t[n - 2]) + 1, pz_ls_next: last + 1, pz_ls_two_back: t[n - 2], pz_ls_mirror: 25 - ans };
  };
  BP.register({
    id: 'pz.letter_series', topic: 'puzzles', practiceOnly: true,
    type: T('Letter series', 'Буквенный ряд'), diffs: [1, 2, 3],
    make(r, diff) {
      const fam = r.pick(LS_POOL[diff]);
      const g = LGEN[fam](r), L = LS_LEN[fam];
      const t = g.t.slice(0, L + 1), vis = t.slice(0, L), ans = t[L];
      if (t.some((x) => x < 0 || x > 25)) throw new Error('range');
      if (theNext(vis) !== ans) throw new Error('rule not recoverable');
      const nv = naiveLet(vis);
      const cands = Object.keys(nv).filter((k) => nv[k] >= 0 && nv[k] <= 25).map((k) => ({ v: nv[k], text: lt(nv[k]), tag: k }));
      const correct = { v: ans, text: lt(ans) };
      const ds = BP.pickDistractors(r, correct, r.shuffle(cands), 4, (rr) => { const v = rr.int(0, 25); return { v, text: lt(v) }; });
      const params = { terms: vis, fam };
      return {
        params,
        stem: T(r.pick(['Which letter comes next in the series?', 'Which letter should replace the question mark?', 'Find the next letter of the pattern.']) + ' (Use the 26-letter English alphabet A to Z; the series never goes beyond Z.)\n' + vis.map(lt).join(', ') + ', ?'),
        choices: [{ v: ans, text: correct.text }].concat(ds),
        hint: T('Replace each letter by its place in the alphabet (A = 1, B = 2, ...) and look at the gaps.', 'Замените каждую букву номером в алфавите (A = 1, B = 2, ...) и посмотрите на разности.'),
        sol: BP.S(T('The rule: ' + g.rule.en + ' Next letter: ' + lt(ans) + '.', 'Правило: ' + g.rule.ru + ' Следующая буква: ' + lt(ans) + '.'),
          [T('Numbers of the letters: ' + vis.map((x) => x + 1).join(', ') + '.', 'Номера букв: ' + vis.map((x) => x + 1).join(', ') + '.'), diffLine(vis.map((x) => x + 1)), T('The rule: ' + g.rule.en, 'Правило: ' + g.rule.ru), T('Apply it once more: the next number is ' + (ans + 1) + ', which is the letter ' + lt(ans) + '.', 'Применяем ещё раз: следующий номер ' + (ans + 1) + ', это буква ' + lt(ans) + '.')],
          [T('Turning letters into numbers makes a letter series a number series. Check the gaps first; if they are not constant, look at every second letter, or at the gaps of the gaps.', 'Если превратить буквы в числа, буквенный ряд становится числовым. Сначала проверьте разности; если они непостоянны, посмотрите на каждую вторую букву или на разности разностей.'),
            T('Count carefully: the common slip is an off-by-one error, so check the answer by counting forward from the last letter.', 'Считайте внимательно: частая ошибка — сдвиг на единицу, поэтому проверьте ответ счётом вперёд от последней буквы.')]),
      };
    },
    check(p) {
      const t = p.terms, nv = naiveLet(t);
      return { answer: theNext(t), mistakes: nv };
    },
  });
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
