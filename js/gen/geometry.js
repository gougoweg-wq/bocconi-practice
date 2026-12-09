/* Plane geometry templates (topic 'geometry'). Prefix geo. / tags geo_.
   Composite figures are drawn with BP.chart.geo. Answers with surds / pi are exact strings; their numeric value is the
   comparison value. check() recomputes everything from the params with direct formulas (counting, brute force over
   lattice points or angles) instead of the formulas used in make(). */
(function (BP) {
  'use strict';
  const { T, fmt, S } = BP;
  const M = BP.m;
  const MN = fmt.MINUS;
  const sl = (se, sr, steps, det) => S(T(se, sr), steps.map((x) => T(x[0], x[1])), det.map((x) => T(x[0], x[1])));
  const fr = (v) => { for (let d = 1; d <= 72; d++) if (M.isInt(v * d)) return BP.F(Math.round(v * d), d).toString(); return fmt.num(v, 3); };
  // no filler: when mistakes collide, pickDistractors throws and makeItem retries with a fresh sub-seed
  const mk = (r, ans, list, show) => {
    const c = { v: ans, text: show(ans) };
    const cands = list.filter((x) => Number.isFinite(x.v)).map((x) => Object.assign({}, x, { text: show(x.v) }));
    return [c, ...BP.pickDistractors(r, c, cands, 4, null)];
  };
  // value whose square is an integer -> simplest surd text (sqrt(18) -> "3√2")
  const rad = (n) => { let a = 1, b = n; for (let f = Math.floor(Math.sqrt(n)); f > 1; f--) if (n % (f * f) === 0) { a = f; b = n / (f * f); break; } return b === 1 ? String(a) : (a === 1 ? '' : a) + '√' + b; };
  const showRad = (v) => rad(Math.round(v * v));
  // k·√n (k integer or half-integer-free) text and value
  const kr = (k, n) => (k === 0 ? '0' : (k === 1 ? '' : k) + '√' + n);
  const showK = (n) => (v) => kr(Math.round(v / Math.sqrt(n)), n);
  // pi expressions: a + b·π with integer a and rational b
  const cT = (b) => { const t = fr(Math.abs(b)); return (b < 0 ? MN : '') + (/\//.test(t) ? t.replace('/', 'π/') : (t === '1' ? '' : t) + 'π'); };
  const peT = (a, b) => (a === 0 ? cT(b) : fmt.neg(a) + (b < 0 ? ' ' + MN + ' ' : ' + ') + cT(Math.abs(b)));
  const pe = (a, b, tag) => ({ v: a + b * Math.PI, text: peT(a, b), tag });
  const mkP = (r, ans, list) => { const c = pe(ans[0], ans[1]); return [c, ...BP.pickDistractors(r, c, list.map((x) => pe(...x)), 4, null)]; };
  const arc = (cx, cy, R, a0, a1, n = 28) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; });
  const FILL = '#dfe6f0';
  const fig = (title, svg) => BP.chart.figure(title, svg);

  // ---------------------------------------------------------------- geo.composite_poly
  BP.mistake('geo_cp_nocut', 'forgot to subtract the cut-out part (gave the full rectangle)', 'забыли вычесть вырезанную часть (дали площадь всего прямоугольника)');
  BP.mistake('geo_cp_added', 'added the cut-out part instead of subtracting it', 'прибавили вырезанную часть вместо вычитания');
  BP.mistake('geo_cp_inner', 'gave the area (or perimeter) of the remaining inner rectangle (W − w) by (H − h)', 'дали площадь (или периметр) оставшегося прямоугольника (W − w) на (H − h)');
  BP.mistake('geo_cp_sublen', 'subtracted the lengths w + h instead of the area w·h', 'вычли длины w + h вместо площади w·h');
  BP.mistake('geo_cp_subedges', 'subtracted the notch edges from the perimeter of the rectangle', 'вычли стороны выреза из периметра прямоугольника');
  BP.mistake('geo_cp_addedges', 'added the notch edges to the perimeter of the rectangle', 'прибавили стороны выреза к периметру прямоугольника');
  BP.mistake('geo_cp_area', 'gave the area instead of the perimeter', 'дали площадь вместо периметра');
  BP.mistake('geo_cp_noh', 'left out the triangle (or its sides) of the roof', 'не учли треугольник (или его стороны) в крыше');
  BP.mistake('geo_cp_tri_only', 'gave only the area of the roof triangle', 'дали только площадь треугольной крыши');
  BP.mistake('geo_cp_nohalf', 'forgot the factor ½ in the area of the triangle', 'забыли множитель ½ в площади треугольника');
  BP.mistake('geo_cp_slant_h', 'used the slanted side as the height of the triangle', 'взяли наклонную сторону в качестве высоты треугольника');
  BP.mistake('geo_cp_roof_h', 'used the height of the roof instead of its slanted side in the perimeter', 'взяли высоту крыши вместо её наклонной стороны в периметре');
  BP.mistake('geo_cp_top', 'also counted the top edge of the rectangle (the base of the roof)', 'посчитали ещё и верхнюю сторону прямоугольника (основание крыши)');

  BP.register({
    id: 'geo.composite_poly',
    topic: 'geometry',
    type: T('Composite figure: L-shape and house (area, perimeter)', 'Составная фигура: Г-образная и «домик» (площадь, периметр)'),
    make(r, diff) {
      const shape = r.pick(diff === 1 ? ['L'] : diff === 2 ? ['L', 'roof'] : ['L', 'roof', 'roof']);
      const ask = shape === 'roof' ? (diff === 2 ? 'area' : r.pick(['area', 'perim', 'perim'])) : (diff === 1 ? 'area' : r.pick(['area', 'perim']));
      const unit = r.pick(['cm', 'm']), w0 = r.int(0, 2);
      if (shape === 'L') {
        const W = r.int(7, 14), H = r.int(6, 12), w = r.int(2, W - 3), h = r.int(2, H - 3);
        const pts = [[0, 0], [W, 0], [W, H - h], [W - w, H - h], [W - w, H], [0, H]];
        const f = fig('Figure 1. Dimensions in ' + unit, BP.chart.geo([{ poly: pts, fill: FILL }, { label: [W / 2, -1, W + ' ' + unit] }, { label: [-1.4, H / 2, H + ' ' + unit] }, { label: [W - w / 2, H - h - 1.2, w + ' ' + unit] }, { label: [W - w - 1.6, H - h / 2, h + ' ' + unit] }], { x0: -3, x1: W + 1.5, y0: -2, y1: H + 1 }, { width: 300, height: 240 }));
        const area = W * H - w * h, per = 2 * (W + H);
        const isA = ask === 'area';
        const ans = isA ? area : per;
        const ch = mk(r, ans, isA
          ? [{ v: W * H, tag: 'geo_cp_nocut' }, { v: W * H + w * h, tag: 'geo_cp_added' }, { v: (W - w) * (H - h), tag: 'geo_cp_inner' }, { v: W * H - (w + h), tag: 'geo_cp_sublen' }]
          : [{ v: per - (w + h), tag: 'geo_cp_subedges' }, { v: per + (w + h), tag: 'geo_cp_addedges' }, { v: area, tag: 'geo_cp_area' }, { v: 2 * (W - w + H - h), tag: 'geo_cp_inner' }], fr);
        const what = isA ? ['What is the area of the shape?', 'How many square ' + (unit === 'm' ? 'metres' : 'centimetres') + ' of material are needed to make it?', 'What is its area?'][w0] : ['What is the perimeter of the shape?', 'What length of ' + (unit === 'm' ? 'fence' : 'ribbon') + ' is needed to go around the whole outline?', 'What is the total length of its boundary?'][w0];
        const intro = ['An L-shaped figure is made from a ' + W + ' ' + unit + ' by ' + H + ' ' + unit + ' rectangle by cutting out a ' + w + ' ' + unit + ' by ' + h + ' ' + unit + ' rectangle at one corner (see the figure). ', 'The floor plan of a room is L-shaped (see the figure): a ' + W + ' ' + unit + ' by ' + H + ' ' + unit + ' rectangle with a ' + w + ' ' + unit + ' by ' + h + ' ' + unit + ' corner removed. ', 'A plate has the L-shaped outline in the figure: a ' + W + ' by ' + H + ' rectangle (in ' + unit + ') from which a ' + w + ' by ' + h + ' corner rectangle has been cut. '][w0];
        return {
          params: { shape, ask, W, H, w, h }, stem: T(intro + what), fig: f, choices: ch,
          hint: isA ? T('Big rectangle minus the cut-out rectangle.', 'Большой прямоугольник минус вырезанный.') : T('Slide the notch edges outwards: the outline has the same length as the rectangle.', 'Сдвиньте стороны выреза наружу: длина контура такая же, как у прямоугольника.'),
          sol: isA ? sl('Area = ' + W + '·' + H + ' − ' + w + '·' + h + ' = ' + area + '.', 'Площадь = ' + W + '·' + H + ' − ' + w + '·' + h + ' = ' + area + '.', [
            ['Full rectangle: ' + W + '·' + H + ' = ' + W * H + '.', 'Весь прямоугольник: ' + W + '·' + H + ' = ' + W * H + '.'],
            ['Cut-out: ' + w + '·' + h + ' = ' + w * h + '.', 'Вырез: ' + w + '·' + h + ' = ' + w * h + '.'],
            ['Area = ' + W * H + ' − ' + w * h + ' = ' + area + '.', 'Площадь = ' + W * H + ' − ' + w * h + ' = ' + area + '.'],
          ], [
            ['Subtract AREAS, not lengths: the cut-out removes w·h, not w + h.', 'Вычитаются ПЛОЩАДИ, а не длины: вырез убирает w·h, а не w + h.'],
            ['Alternative: split the L into two rectangles, ' + W + '·' + (H - h) + ' and ' + (W - w) + '·' + h + ', and add: ' + W * (H - h) + ' + ' + (W - w) * h + ' = ' + area + '.', 'Другой способ: разбить Г на два прямоугольника, ' + W + '·' + (H - h) + ' и ' + (W - w) + '·' + h + ', и сложить: ' + W * (H - h) + ' + ' + (W - w) * h + ' = ' + area + '.'],
          ]) : sl('Perimeter = 2(' + W + ' + ' + H + ') = ' + per + '.', 'Периметр = 2(' + W + ' + ' + H + ') = ' + per + '.', [
            ['Walk around the outline: ' + W + ' + ' + H + ' + ' + (W - w) + ' + ' + (H - h) + ' + ' + w + ' + ' + h + '.', 'Обходим контур: ' + W + ' + ' + H + ' + ' + (W - w) + ' + ' + (H - h) + ' + ' + w + ' + ' + h + '.'],
            ['Horizontal edges: ' + W + ' + ' + (W - w) + ' + ' + w + ' = ' + 2 * W + '; vertical edges: ' + H + ' + ' + (H - h) + ' + ' + h + ' = ' + 2 * H + '.', 'Горизонтальные стороны: ' + W + ' + ' + (W - w) + ' + ' + w + ' = ' + 2 * W + '; вертикальные: ' + H + ' + ' + (H - h) + ' + ' + h + ' = ' + 2 * H + '.'],
            ['Perimeter = ' + 2 * W + ' + ' + 2 * H + ' = ' + per + '.', 'Периметр = ' + 2 * W + ' + ' + 2 * H + ' = ' + per + '.'],
          ], [
            ['Pushing the notch edges out to the sides of the rectangle shows that the horizontal parts add up to ' + W + ' twice and the vertical parts to ' + H + ' twice: the L has the same perimeter as the full rectangle.', 'Если сдвинуть стороны выреза к краям прямоугольника, горизонтальные части дадут ' + W + ' дважды, а вертикальные — ' + H + ' дважды: периметр Г-образной фигуры равен периметру целого прямоугольника.'],
            ['Do not subtract or add the notch edges, and do not confuse perimeter (a length) with area.', 'Не вычитайте и не прибавляйте стороны выреза и не путайте периметр (длину) с площадью.'],
          ]),
        };
      }
      // house: rectangle b wide and a high with an isosceles triangular roof of height t
      const [hb, t, sl0] = r.pick([[3, 4, 5], [3, 4, 5], [5, 12, 13]]), k = hb === 3 ? r.int(1, 2) : 1, b = 2 * hb * k, tt = t * k, s = sl0 * k, a = r.int(4, 9);
      const f = fig('Figure 1. The front of a house, dimensions in ' + unit, BP.chart.geo([{ poly: [[0, 0], [b, 0], [b, a], [b / 2, a + tt], [0, a]], fill: FILL }, { seg: [[0, a], [b, a]], dash: true }, { seg: [[b / 2, a], [b / 2, a + tt]], dash: true }, { label: [b / 2, -1.2, b + ' ' + unit] }, { label: [-1.6, a / 2, a + ' ' + unit] }, { label: [b / 2 + 1.8, a + tt / 2, tt + ' ' + unit] }], { x0: -3, x1: b + 2, y0: -2, y1: a + tt + 1 }, { width: 300, height: 260 }));
      const area = a * b + (b * tt) / 2, per = b + 2 * a + 2 * s, isA = ask === 'area';
      const ch = mk(r, isA ? area : per, isA
        ? [{ v: a * b + b * tt, tag: 'geo_cp_nohalf' }, { v: a * b, tag: 'geo_cp_noh' }, { v: a * b + (b * s) / 2, tag: 'geo_cp_slant_h' }, { v: (b * tt) / 2, tag: 'geo_cp_tri_only' }]
        : [{ v: b + 2 * a + 2 * tt, tag: 'geo_cp_roof_h' }, { v: 2 * b + 2 * a + 2 * s, tag: 'geo_cp_top' }, { v: b + 2 * a, tag: 'geo_cp_noh' }, { v: area, tag: 'geo_cp_area' }], fr);
      const ask2 = isA ? ['What is the area of the whole front?', 'What is the total area of the wall (rectangle plus triangle)?'][w0 % 2] : ['What is the perimeter of the front?', 'What length of trim is needed to go around the outline (the bottom, the walls and the two roof edges)?'][w0 % 2];
      return {
        params: { shape, ask, a, b, tt }, stem: T('The front of a house is a rectangle ' + b + ' ' + unit + ' wide and ' + a + ' ' + unit + ' high, topped by an isosceles triangle with the same base and height ' + tt + ' ' + unit + ' (see the figure). ' + ask2), fig: f, choices: ch,
        hint: isA ? T('Rectangle plus triangle: the triangle is ½ × base × height.', 'Прямоугольник плюс треугольник: треугольник — ½ × основание × высота.') : T('The roof edges are the hypotenuses of right triangles with legs b/2 and the roof height.', 'Скаты крыши — гипотенузы прямоугольных треугольников с катетами b/2 и высотой крыши.'),
        sol: isA ? sl('Area = ' + a + '·' + b + ' + ½·' + b + '·' + tt + ' = ' + fr(area) + '.', 'Площадь = ' + a + '·' + b + ' + ½·' + b + '·' + tt + ' = ' + fr(area) + '.', [
          ['Rectangle: ' + a + '·' + b + ' = ' + a * b + '.', 'Прямоугольник: ' + a + '·' + b + ' = ' + a * b + '.'],
          ['Triangle: ½·' + b + '·' + tt + ' = ' + fr((b * tt) / 2) + ' (the height is the vertical dashed line ' + tt + ').', 'Треугольник: ½·' + b + '·' + tt + ' = ' + fr((b * tt) / 2) + ' (высота — вертикальный пунктир ' + tt + ').'],
          ['Total: ' + a * b + ' + ' + fr((b * tt) / 2) + ' = ' + fr(area) + '.', 'Итого: ' + a * b + ' + ' + fr((b * tt) / 2) + ' = ' + fr(area) + '.'],
        ], [
          ['The height of the triangle is perpendicular to its base. The slanted side is longer than the height and must not be used in the area formula.', 'Высота треугольника перпендикулярна основанию. Наклонная сторона длиннее высоты и в формуле площади не используется.'],
          ['Split-and-add is safe for composite figures: write down each piece separately and check that the pieces do not overlap.', 'Разбиение на части и сложение надёжны для составных фигур: запишите каждую часть отдельно и проверьте, что они не перекрываются.'],
        ]) : sl('Roof edge = √(' + hb * k + '² + ' + tt + '²) = ' + s + '; perimeter = ' + b + ' + 2·' + a + ' + 2·' + s + ' = ' + per + '.', 'Скат = √(' + hb * k + '² + ' + tt + '²) = ' + s + '; периметр = ' + b + ' + 2·' + a + ' + 2·' + s + ' = ' + per + '.', [
          ['Half of the base is ' + hb * k + ', the roof height is ' + tt + '.', 'Половина основания равна ' + hb * k + ', высота крыши ' + tt + '.'],
          ['Roof edge: √(' + hb * k + '² + ' + tt + '²) = √' + ((hb * k) ** 2 + tt * tt) + ' = ' + s + '.', 'Скат: √(' + hb * k + '² + ' + tt + '²) = √' + ((hb * k) ** 2 + tt * tt) + ' = ' + s + '.'],
          ['Boundary: bottom ' + b + ', two walls 2·' + a + ' = ' + 2 * a + ', two roof edges 2·' + s + ' = ' + 2 * s + '.', 'Контур: низ ' + b + ', две стены 2·' + a + ' = ' + 2 * a + ', два ската 2·' + s + ' = ' + 2 * s + '.'],
          ['Perimeter = ' + b + ' + ' + 2 * a + ' + ' + 2 * s + ' = ' + per + '.', 'Периметр = ' + b + ' + ' + 2 * a + ' + ' + 2 * s + ' = ' + per + '.'],
        ], [
          ['The roof edges are not given: they are the hypotenuses of two right triangles (a 3-4-5 or 5-12-13 family). Using the height ' + tt + ' instead of the slant ' + s + ' gives a too small perimeter.', 'Скаты не даны: это гипотенузы двух прямоугольных треугольников (семейства 3-4-5 или 5-12-13). Если взять высоту ' + tt + ' вместо ската ' + s + ', периметр получится слишком маленьким.'],
          ['The dashed top edge of the rectangle is inside the figure, so it is not part of the perimeter.', 'Пунктирная верхняя сторона прямоугольника находится внутри фигуры и в периметр не входит.'],
        ]),
      };
    },
    check(pr) {
      if (pr.shape === 'L') {
        const { W, H, w, h, ask } = pr;
        let cells = 0; for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (!(x >= W - w && y >= H - h)) cells++;
        // perimeter by counting unit edges between inside and outside cells
        const inside = (x, y) => x >= 0 && x < W && y >= 0 && y < H && !(x >= W - w && y >= H - h);
        let edges = 0; for (let x = -1; x <= W; x++) for (let y = -1; y <= H; y++) if (inside(x, y)) { if (!inside(x + 1, y)) edges++; if (!inside(x - 1, y)) edges++; if (!inside(x, y + 1)) edges++; if (!inside(x, y - 1)) edges++; }
        return ask === 'area'
          ? { answer: cells, mistakes: { geo_cp_nocut: W * H, geo_cp_added: W * H + w * h, geo_cp_inner: (W - w) * (H - h), geo_cp_sublen: W * H - w - h } }
          : { answer: edges, mistakes: { geo_cp_subedges: edges - w - h, geo_cp_addedges: edges + w + h, geo_cp_area: cells, geo_cp_inner: 2 * (W - w + H - h) } };
      }
      const { a, b, tt, ask } = pr, s = Math.hypot(b / 2, tt), area = a * b + (b * tt) / 2;
      return ask === 'area'
        ? { answer: area, mistakes: { geo_cp_nohalf: a * b + b * tt, geo_cp_noh: a * b, geo_cp_slant_h: a * b + (b * s) / 2, geo_cp_tri_only: (b * tt) / 2 } }
        : { answer: b + 2 * a + 2 * s, mistakes: { geo_cp_roof_h: b + 2 * a + 2 * tt, geo_cp_top: 2 * b + 2 * a + 2 * s, geo_cp_noh: b + 2 * a, geo_cp_area: area } };
    },
  });

  // ---------------------------------------------------------------- geo.composite_circ
  BP.mistake('geo_cc_full', 'used the whole circle instead of the half (or quarter)', 'взяли целый круг вместо половины (или четверти)');
  BP.mistake('geo_cc_diam', 'used the diameter as the radius', 'приняли диаметр за радиус');
  BP.mistake('geo_cc_arc_area', 'used the arc length formula for the area', 'использовали формулу длины дуги для площади');
  BP.mistake('geo_cc_halfw', 'used half of the width as the rectangle height', 'взяли половину ширины в качестве высоты прямоугольника');
  BP.mistake('geo_cc_inner', 'also counted the straight side where the semicircle is attached', 'учли ещё и прямую сторону, к которой приставлен полукруг');
  BP.mistake('geo_cc_arc_sq', 'used the area formula for the arc', 'использовали формулу площади для дуги');
  BP.mistake('geo_cc_side', 'left out the straight side opposite the semicircle', 'не учли противоположную полукругу прямую сторону');
  BP.mistake('geo_cc_sqdiff', 'squared the difference of the radii: π(R − r)²', 'возвели в квадрат разность радиусов: π(R − r)²');
  BP.mistake('geo_cc_sqsum', 'squared the sum of the radii: π(R + r)²', 'возвели в квадрат сумму радиусов: π(R + r)²');
  BP.mistake('geo_cc_circ', 'gave the difference of the circumferences, 2π(R − r)', 'дали разность длин окружностей 2π(R − r)');
  BP.mistake('geo_cc_nosq_r', 'squared only the outer radius: π(R² − r)', 'возвели в квадрат только внешний радиус: π(R² − r)');
  BP.mistake('geo_cc_dr', 'used the diameters as the radii', 'использовали диаметры вместо радиусов');
  BP.mistake('geo_cc_rs', 'used the side of the square as the radius of the circle', 'приняли сторону квадрата за радиус окружности');
  BP.mistake('geo_cc_circ_area', 'used the circumference πs (2πr) instead of the area', 'использовали длину окружности вместо площади');
  BP.mistake('geo_cc_add', 'added the circle instead of subtracting it', 'прибавили круг вместо вычитания');
  BP.mistake('geo_cc_halfc', 'treated the circle as a semicircle', 'приняли круг за полукруг');

  BP.register({
    id: 'geo.composite_circ',
    topic: 'geometry',
    type: T('Composite figure with circles (π in the answer)', 'Составная фигура с кругами (π в ответе)'),
    make(r, diff) {
      const shape = r.pick(diff === 1 ? ['ring', 'inscribed'] : diff === 2 ? ['semi', 'ring', 'quarter', 'inscribed'] : ['semi', 'ring', 'quarter']);
      const unit = r.pick(['cm', 'm']), w0 = r.int(0, 1);
      if (shape === 'semi') {
        const rr = r.pick([2, 4, 6]), L = r.int(rr + 1, 3 * rr + 2), ask = r.pick(['area', 'perim']);
        const cx = L, pts = [[0, 0], [L, 0], ...arc(cx, rr, rr, -Math.PI / 2, Math.PI / 2), [0, 2 * rr]];
        const f = fig('Figure 1. A rectangle with a semicircle, dimensions in ' + unit, BP.chart.geo([{ poly: pts, fill: FILL }, { seg: [[L, 0], [L, 2 * rr]], dash: true }, { seg: [[L, rr], [L + rr, rr]], dash: true }, { label: [L / 2, -1.2, L + ' ' + unit] }, { label: [L + rr / 2, rr + 1, 'r = ' + rr] }], { x0: -1, x1: L + rr + 1, y0: -2, y1: 2 * rr + 1 }, { width: 320, height: 220 }));
        const isA = ask === 'area';
        const A = [2 * rr * L, (rr * rr) / 2], Pm = [2 * L + 2 * rr, rr];
        const ch = isA
          ? mkP(r, A, [[2 * rr * L, rr * rr, 'geo_cc_full'], [2 * rr * L, 2 * rr * rr, 'geo_cc_diam'], [2 * rr * L, rr, 'geo_cc_arc_area'], [rr * L, (rr * rr) / 2, 'geo_cc_halfw']])
          : mkP(r, Pm, [[2 * L + 4 * rr, rr, 'geo_cc_inner'], [2 * L + 2 * rr, 2 * rr, 'geo_cc_full'], [2 * L + 2 * rr, (rr * rr) / 2, 'geo_cc_arc_sq'], [2 * L, rr, 'geo_cc_side']]);
        const txt = isA ? peT(...A) : peT(...Pm);
        return {
          params: { shape, ask, rr, L }, stem: T('A shape is made of a rectangle ' + L + ' ' + unit + ' long and ' + 2 * rr + ' ' + unit + ' wide, with a semicircle of radius ' + rr + ' ' + unit + ' attached to one of the short sides (see the figure). ' + (isA ? ['What is its area?', 'What is the area of the whole shape?'][w0] : ['What is its perimeter?', 'What is the length of the outline of the whole shape?'][w0])), fig: f, choices: ch,
          hint: isA ? T('Rectangle plus half a circle: ½·π·r².', 'Прямоугольник плюс полукруг: ½·π·r².') : T('The outline has two long sides, one short side and a semicircular arc of length πr.', 'Контур состоит из двух длинных сторон, одной короткой стороны и полуокружности длиной πr.'),
          sol: isA ? sl('Area = ' + L + '·' + 2 * rr + ' + ½π·' + rr + '² = ' + txt + '.', 'Площадь = ' + L + '·' + 2 * rr + ' + ½π·' + rr + '² = ' + txt + '.', [
            ['Rectangle: ' + L + '·' + 2 * rr + ' = ' + 2 * rr * L + '.', 'Прямоугольник: ' + L + '·' + 2 * rr + ' = ' + 2 * rr * L + '.'],
            ['Semicircle: ½·π·' + rr + '² = ' + cT((rr * rr) / 2) + '.', 'Полукруг: ½·π·' + rr + '² = ' + cT((rr * rr) / 2) + '.'],
            ['Total: ' + txt + '.', 'Итого: ' + txt + '.'],
          ], [
            ['The width of the rectangle is the DIAMETER of the semicircle, so its radius is half of ' + 2 * rr + ', that is ' + rr + '. Using the diameter as the radius multiplies the circle part by 4.', 'Ширина прямоугольника — ДИАМЕТР полукруга, поэтому радиус равен половине от ' + 2 * rr + ', то есть ' + rr + '. Если взять диаметр за радиус, часть с кругом вырастет в 4 раза.'],
            ['Keep π as a symbol: the answer has the form (whole number) + (number)π, no decimal approximation is needed.', 'Оставляйте π символом: ответ имеет вид (целое число) + (число)π, десятичное приближение не нужно.'],
          ]) : sl('Perimeter = 2·' + L + ' + ' + 2 * rr + ' + π·' + rr + ' = ' + txt + '.', 'Периметр = 2·' + L + ' + ' + 2 * rr + ' + π·' + rr + ' = ' + txt + '.', [
            ['Two long sides: 2·' + L + ' = ' + 2 * L + '.', 'Две длинные стороны: 2·' + L + ' = ' + 2 * L + '.'],
            ['The short side without the semicircle: ' + 2 * rr + '.', 'Короткая сторона без полукруга: ' + 2 * rr + '.'],
            ['Semicircular arc: ½·2π·' + rr + ' = ' + cT(rr) + '.', 'Полуокружность: ½·2π·' + rr + ' = ' + cT(rr) + '.'],
            ['Total: ' + txt + '.', 'Итого: ' + txt + '.'],
          ], [
            ['The dashed line where the semicircle meets the rectangle is inside the shape: it is NOT part of the outline.', 'Пунктир, где полукруг примыкает к прямоугольнику, находится внутри фигуры и в контур НЕ входит.'],
            ['The arc is half of the circumference 2πr, which is πr; the area formula πr²/2 is for the region, not for the length of the boundary.', 'Дуга — половина длины окружности 2πr, то есть πr; формула πr²/2 даёт площадь области, а не длину границы.'],
          ]),
        };
      }
      if (shape === 'ring') {
        const Rr = r.int(4, 10), rr = r.int(1, Rr - 2), dia = r.chance(0.4), ask = 'area';
        const A = [0, Rr * Rr - rr * rr];
        const ch = mkP(r, A, dia
          ? [[0, 4 * (Rr * Rr - rr * rr), 'geo_cc_dr'], [0, (Rr - rr) ** 2, 'geo_cc_sqdiff'], [0, 2 * (Rr - rr), 'geo_cc_circ'], [0, Rr * Rr - rr, 'geo_cc_nosq_r'], [0, (Rr + rr) ** 2, 'geo_cc_sqsum']]
          : [[0, (Rr - rr) ** 2, 'geo_cc_sqdiff'], [0, (Rr + rr) ** 2, 'geo_cc_sqsum'], [0, 2 * (Rr - rr), 'geo_cc_circ'], [0, Rr * Rr - rr, 'geo_cc_nosq_r']]);
        const f = fig('Figure 1. A ring', BP.chart.geo([{ circle: [0, 0, Rr], fill: FILL }, { circle: [0, 0, rr], fill: '#fff' }, { seg: [[0, 0], [rr + (Rr - rr) / 2, 0]], dash: true }, { label: [Rr * 0.5, 1.2, dia ? 'd₂ = ' + 2 * Rr + ', d₁ = ' + 2 * rr : 'R = ' + Rr + ', r = ' + rr] }], { x0: -Rr - 1, x1: Rr + 1, y0: -Rr - 1, y1: Rr + 2 }, { width: 260, height: 260 }));
        const w2 = w0;
        return {
          params: { shape, rr, Rr, dia, ask }, stem: T((dia ? 'A flat ring (washer) has an outer diameter of ' + 2 * Rr + ' ' + unit + ' and an inner diameter of ' + 2 * rr + ' ' + unit + ' (see the figure). ' : 'A circular track is bounded by two concentric circles with radii ' + Rr + ' ' + unit + ' and ' + rr + ' ' + unit + ' (see the figure). ') + ['What is the area of the ring?', 'What is the area between the two circles?'][w2]), fig: f, choices: ch,
          hint: T('Area of the big circle minus area of the small circle: π(R² − r²).', 'Площадь большого круга минус площадь малого: π(R² − r²).'),
          sol: sl('Area = π(' + Rr + '² − ' + rr + '²) = ' + peT(...A) + '.', 'Площадь = π(' + Rr + '² − ' + rr + '²) = ' + peT(...A) + '.', [
            dia ? ['Radii are half of the diameters: R = ' + Rr + ', r = ' + rr + '.', 'Радиусы — половины диаметров: R = ' + Rr + ', r = ' + rr + '.'] : ['Big circle: π·' + Rr + '² = ' + cT(Rr * Rr) + '.', 'Большой круг: π·' + Rr + '² = ' + cT(Rr * Rr) + '.'],
            ['Small circle: π·' + rr + '² = ' + cT(rr * rr) + '.', 'Малый круг: π·' + rr + '² = ' + cT(rr * rr) + '.'],
            ['Ring = ' + cT(Rr * Rr) + ' − ' + cT(rr * rr) + ' = ' + peT(...A) + '.', 'Кольцо = ' + cT(Rr * Rr) + ' − ' + cT(rr * rr) + ' = ' + peT(...A) + '.'],
          ], [
            ['Subtract the AREAS of the circles. π(R − r)² is a different quantity (the area of a circle with radius R − r), and 2π(R − r) is a difference of lengths.', 'Вычитаются ПЛОЩАДИ кругов. π(R − r)² — другая величина (площадь круга радиуса R − r), а 2π(R − r) — разность длин.'],
            ['Factor to simplify: R² − r² = (R − r)(R + r) = ' + (Rr - rr) + '·' + (Rr + rr) + ' = ' + (Rr * Rr - rr * rr) + '.', 'Для упрощения разложите: R² − r² = (R − r)(R + r) = ' + (Rr - rr) + '·' + (Rr + rr) + ' = ' + (Rr * Rr - rr * rr) + '.'],
          ]),
        };
      }
      // square with a circle: 'inscribed' (circle touches all sides) or 'quarter' (quarter disc centred at a corner)
      const isQ = shape === 'quarter', s = isQ ? 4 * r.int(1, 3) : 2 * r.int(2, 5);
      const m2 = s / 2, base = s * s;
      const A = [base, -(s * s) / 4];
      const ch = isQ
        ? mkP(r, A, [[base, -s * s, 'geo_cc_full'], [base, -(s * s) / 2, 'geo_cc_halfc'], [base, -(s * s) / 16, 'geo_cc_diam'], [base, (s * s) / 4, 'geo_cc_add']])
        : mkP(r, A, [[base, -s * s, 'geo_cc_rs'], [base, -s, 'geo_cc_circ_area'], [base, (s * s) / 4, 'geo_cc_add'], [base, -(s * s) / 2, 'geo_cc_halfc']]);
      const cs = isQ ? [{ poly: [...arc(0, 0, s, 0, Math.PI / 2), [s, s]], fill: FILL }, { poly: [[0, 0], [s, 0], [s, s], [0, s]] }, { label: [s / 4, s / 4, 'quarter disc'] }] : [{ poly: [[0, 0], [s, 0], [s, s], [0, s]], fill: FILL }, { circle: [s / 2, s / 2, s / 2], fill: '#fff' }, { label: [s / 2, -1, 's = ' + s + ' ' + unit] }];
      const f = fig('Figure 1. ' + (isQ ? 'A square with a quarter circle' : 'A circle inside a square'), BP.chart.geo(cs, { x0: -1, x1: s + 1, y0: -2, y1: s + 1 }, { width: 260, height: 260 }));
      return {
        params: { shape, s }, stem: T(isQ ? 'ABCD is a square of side ' + s + ' ' + unit + '. A quarter circle with centre A and radius ' + s + ' ' + unit + ' is drawn inside it. What is the area of the shaded part of the square, outside the quarter circle? (see the figure)' : 'A circle is inscribed in a square of side ' + s + ' ' + unit + ' (it touches all four sides). What is the area of the shaded part, between the square and the circle? (see the figure)'), fig: f, choices: ch,
        hint: isQ ? T('Square minus a quarter of the circle of radius s.', 'Квадрат минус четверть круга радиуса s.') : T('The diameter of the inscribed circle equals the side of the square.', 'Диаметр вписанной окружности равен стороне квадрата.'),
        sol: sl('Shaded = ' + s + '² − ' + (isQ ? '¼π·' + s + '²' : 'π·' + m2 + '²') + ' = ' + peT(...A) + '.', 'Заштрихованная часть = ' + s + '² − ' + (isQ ? '¼π·' + s + '²' : 'π·' + m2 + '²') + ' = ' + peT(...A) + '.', [
          ['Square: ' + s + '² = ' + base + '.', 'Квадрат: ' + s + '² = ' + base + '.'],
          isQ ? ['Quarter disc: ¼·π·' + s + '² = ' + cT((s * s) / 4) + '.', 'Четверть круга: ¼·π·' + s + '² = ' + cT((s * s) / 4) + '.'] : ['Radius = s/2 = ' + m2 + ', circle: π·' + m2 + '² = ' + cT(m2 * m2) + '.', 'Радиус = s/2 = ' + m2 + ', круг: π·' + m2 + '² = ' + cT(m2 * m2) + '.'],
          ['Shaded = ' + base + ' − ' + cT((s * s) / 4) + ' = ' + peT(...A) + '.', 'Заштрихованная часть = ' + base + ' − ' + cT((s * s) / 4) + ' = ' + peT(...A) + '.'],
        ], [
          isQ ? ['The quarter disc is a quarter of a circle of radius ' + s + '; the full circle (πs²) or the half (πs²/2) would stick out of the square.', 'Четверть круга — это четверть круга радиуса ' + s + '; целый круг (πs²) или половина (πs²/2) выходили бы за пределы квадрата.'] : ['The circle touches opposite sides, so its diameter is s and its radius s/2. Taking r = s makes the circle larger than the square.', 'Окружность касается противоположных сторон, поэтому её диаметр равен s, а радиус s/2. Если взять r = s, круг получится больше квадрата.'],
          ['The result is a number minus a multiple of π; do not replace π by 3.14 unless asked, the options are written with π.', 'Результат — число минус кратное π; не заменяйте π на 3,14: варианты записаны с π.'],
        ]),
      };
    },
    check(pr) {
      const { shape } = pr, P = Math.PI;
      if (shape === 'semi') {
        const { rr, L, ask } = pr;
        // numeric integration of the area of the half disc, direct arc length
        const half = (P * rr * rr) / 2;
        return ask === 'area'
          ? { answer: 2 * rr * L + half, mistakes: { geo_cc_full: 2 * rr * L + P * rr * rr, geo_cc_diam: 2 * rr * L + (P * (2 * rr) ** 2) / 2, geo_cc_arc_area: 2 * rr * L + P * rr, geo_cc_halfw: rr * L + half } }
          : { answer: 2 * L + 2 * rr + P * rr, mistakes: { geo_cc_inner: 2 * L + 4 * rr + P * rr, geo_cc_full: 2 * L + 2 * rr + 2 * P * rr, geo_cc_arc_sq: 2 * L + 2 * rr + (P * rr * rr) / 2, geo_cc_side: 2 * L + P * rr } };
      }
      if (shape === 'ring') {
        const { Rr, rr, dia } = pr, ans = P * (Rr * Rr - rr * rr);
        return { answer: ans, mistakes: { geo_cc_dr: P * (4 * Rr * Rr - 4 * rr * rr), geo_cc_sqdiff: P * (Rr - rr) ** 2, geo_cc_sqsum: P * (Rr + rr) ** 2, geo_cc_circ: 2 * P * (Rr - rr), geo_cc_nosq_r: P * (Rr * Rr - rr) } };
      }
      const { s } = pr, ans = s * s - (P * (s / 2) ** 2);
      return shape === 'quarter'
        ? { answer: s * s - (P * s * s) / 4, mistakes: { geo_cc_full: s * s - P * s * s, geo_cc_halfc: s * s - (P * s * s) / 2, geo_cc_diam: s * s - (P * (s / 2) ** 2) / 4, geo_cc_add: s * s + (P * s * s) / 4 } }
        : { answer: ans, mistakes: { geo_cc_rs: s * s - P * s * s, geo_cc_circ_area: s * s - P * s, geo_cc_add: s * s + P * (s / 2) ** 2, geo_cc_halfc: s * s - (P * (s / 2) ** 2) * 2 } };
    },
  });

  // ---------------------------------------------------------------- geo.pythag
  BP.mistake('geo_py_sum', 'added the two legs instead of using Pythagoras', 'сложили катеты вместо теоремы Пифагора');
  BP.mistake('geo_py_nosqrt', 'forgot the square root (gave the sum of squares)', 'забыли извлечь корень (дали сумму квадратов)');
  BP.mistake('geo_py_minus', 'subtracted the squares for a hypotenuse', 'вычли квадраты при поиске гипотенузы');
  BP.mistake('geo_py_oneleg', 'squared only one of the two numbers', 'возвели в квадрат лишь одно из двух чисел');
  BP.mistake('geo_py_diff', 'subtracted the lengths instead of the squares', 'вычли длины вместо квадратов');
  BP.mistake('geo_py_plus', 'added the squares for a leg', 'сложили квадраты при поиске катета');
  BP.mistake('geo_py_2s', 'gave 2s for the diagonal of a square', 'дали 2s в качестве диагонали квадрата');
  BP.mistake('geo_py_s', 'gave the side instead of the diagonal', 'дали сторону вместо диагонали');
  BP.mistake('geo_py_s3', 'used s√3 for the diagonal of a square', 'использовали s√3 для диагонали квадрата');
  BP.mistake('geo_py_s2', 'gave s² (the area) for the diagonal', 'дали s² (площадь) вместо диагонали');
  BP.mistake('geo_py_side_h', 'used the equal side as the height of the triangle', 'взяли боковую сторону в качестве высоты треугольника');
  BP.mistake('geo_py_nohalf', 'forgot the factor ½ in the triangle area', 'забыли множитель ½ в площади треугольника');
  BP.mistake('geo_py_height', 'gave the height instead of the area', 'дали высоту вместо площади');
  BP.mistake('geo_py_halfhalf', 'halved the area twice (½ and the half base)', 'поделили площадь пополам дважды (½ и половина основания)');

  const TRI = [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]];

  BP.register({
    id: 'geo.pythag',
    topic: 'geometry',
    type: T('Pythagorean theorem (right triangles, diagonals, isosceles triangle)', 'Теорема Пифагора (прямоугольные треугольники, диагонали, равнобедренный треугольник)'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['hyp', 'leg'] : diff === 2 ? ['hyp', 'leg', 'diag'] : ['iso_area', 'diag', 'leg', 'iso_area']);
      const w0 = r.int(0, 2);
      if (kind === 'hyp' || kind === 'leg') {
        const base = r.pick(diff === 1 ? [[3, 4, 5], [3, 4, 5], [5, 12, 13]] : TRI), k = diff === 1 ? r.int(1, 3) : base[0] > 6 ? 1 : r.int(1, 3);
        let [a, b, c] = base.map((x) => x * k); if (r.chance(0.5)) [a, b] = [b, a];
        const isH = kind === 'hyp', ans = isH ? c : b;
        const cands = isH
          ? [{ v: a + b, tag: 'geo_py_sum' }, { v: a * a + b * b, tag: 'geo_py_nosqrt' }, { v: Math.sqrt(Math.abs(a * a - b * b)), tag: 'geo_py_minus' }, { v: Math.sqrt(a * a + b), tag: 'geo_py_oneleg' }]
          : [{ v: c - a, tag: 'geo_py_diff' }, { v: c * c - a * a, tag: 'geo_py_nosqrt' }, { v: Math.sqrt(c * c + a * a), tag: 'geo_py_plus' }, { v: Math.sqrt(c * c - a), tag: 'geo_py_oneleg' }];
        const ch = mk(r, ans, cands, showRad);
        const stems = isH
          ? ['A right triangle has legs of ' + a + ' cm and ' + b + ' cm. How long is its hypotenuse (in cm)?', 'A hiker walks ' + a + ' km north and then ' + b + ' km east. How far is she from the starting point (in km), in a straight line?', 'A rectangle has sides ' + a + ' m and ' + b + ' m. What is the length of its diagonal (in m)?'][w0]
          : ['A right triangle has hypotenuse ' + c + ' cm and one leg ' + a + ' cm. How long is the other leg (in cm)?', 'A ' + c + ' m ladder leans against a vertical wall with its foot ' + a + ' m from the wall. At what height (in m) does it touch the wall?', 'The diagonal of a rectangle is ' + c + ' cm and one side is ' + a + ' cm. What is the other side (in cm)?'][w0];
        const f = w0 === 0 && r.chance(0.7) ? fig('Figure 1. A right triangle', BP.chart.geo([{ poly: [[0, 0], [a, 0], [0, b]], fill: FILL }, { label: [a / 2, -b * 0.12, String(a)] }, { label: [-a * 0.1, b / 2, isH ? String(b) : '?'] }, { label: [a / 2 + a * 0.12, b / 2 + b * 0.05, isH ? '?' : String(c)] }], { x0: -a * 0.3, x1: a * 1.1, y0: -b * 0.3, y1: b * 1.1 }, { width: 240, height: 220 })) : null;
        const sq = (x) => x * x;
        return {
          params: { kind, a, b, c }, stem: T(stems), fig: f, choices: ch,
          hint: T('Find the right angle; then (hypotenuse)² = (leg)² + (leg)². Look for the 3-4-5 and 5-12-13 families.', 'Найдите прямой угол; затем (гипотенуза)² = (катет)² + (катет)². Ищите тройки 3-4-5 и 5-12-13.'),
          sol: isH ? sl('c = √(' + a + '² + ' + b + '²) = √' + (sq(a) + sq(b)) + ' = ' + c + '.', 'c = √(' + a + '² + ' + b + '²) = √' + (sq(a) + sq(b)) + ' = ' + c + '.', [
            ['The legs are the sides next to the right angle: ' + a + ' and ' + b + '.', 'Катеты — стороны при прямом угле: ' + a + ' и ' + b + '.'],
            ['c² = ' + a + '² + ' + b + '² = ' + sq(a) + ' + ' + sq(b) + ' = ' + (sq(a) + sq(b)) + '.', 'c² = ' + a + '² + ' + b + '² = ' + sq(a) + ' + ' + sq(b) + ' = ' + (sq(a) + sq(b)) + '.'],
            ['c = √' + (sq(a) + sq(b)) + ' = ' + c + '.', 'c = √' + (sq(a) + sq(b)) + ' = ' + c + '.'],
          ], [
            ['Recognise the family: (' + a / M.gcd(a, b) + ', ' + b / M.gcd(a, b) + ') scaled by ' + M.gcd(a, b) + ' is a Pythagorean pair, so the hypotenuse is ' + c + ' without any squaring.', 'Узнайте тройку: пара (' + a / M.gcd(a, b) + ', ' + b / M.gcd(a, b) + ') с множителем ' + M.gcd(a, b) + ' — пифагорова, поэтому гипотенуза равна ' + c + ' без возведения в квадрат.'],
            ['The hypotenuse is shorter than the sum of the legs (a + b = ' + (a + b) + ') and longer than each leg: use this as a sanity check.', 'Гипотенуза короче суммы катетов (a + b = ' + (a + b) + ') и длиннее каждого катета: это удобная проверка.'],
          ]) : sl('b = √(' + c + '² − ' + a + '²) = √' + (sq(c) - sq(a)) + ' = ' + b + '.', 'b = √(' + c + '² − ' + a + '²) = √' + (sq(c) - sq(a)) + ' = ' + b + '.', [
            ['The longest side ' + c + ' is the hypotenuse.', 'Самая длинная сторона ' + c + ' — гипотенуза.'],
            ['b² = ' + c + '² − ' + a + '² = ' + sq(c) + ' − ' + sq(a) + ' = ' + (sq(c) - sq(a)) + '.', 'b² = ' + c + '² − ' + a + '² = ' + sq(c) + ' − ' + sq(a) + ' = ' + (sq(c) - sq(a)) + '.'],
            ['b = √' + (sq(c) - sq(a)) + ' = ' + b + '.', 'b = √' + (sq(c) - sq(a)) + ' = ' + b + '.'],
          ], [
            ['When the hypotenuse is known the squares are SUBTRACTED: c² = a² + b² gives b² = c² − a². Adding them would give a leg longer than the hypotenuse.', 'Если известна гипотенуза, квадраты ВЫЧИТАЮТСЯ: из c² = a² + b² получаем b² = c² − a². Сложение дало бы катет длиннее гипотенузы.'],
            ['Shortcut: ' + a + ' and ' + c + ' belong to the Pythagorean triple (' + base.join(', ') + ') times ' + k + ', so the missing side is ' + b + '.', 'Короткий путь: ' + a + ' и ' + c + ' — из пифагоровой тройки (' + base.join(', ') + ') с множителем ' + k + ', значит, недостающая сторона ' + b + '.'],
          ]),
        };
      }
      if (kind === 'diag') {
        const s = r.int(2, 9), ans = s * Math.SQRT2;
        const ch = mk(r, ans, [{ v: 2 * s, tag: 'geo_py_2s' }, { v: s, tag: 'geo_py_s' }, { v: s * Math.sqrt(3), tag: 'geo_py_s3' }, { v: s * s, tag: 'geo_py_s2' }], showRad);
        return {
          params: { kind, s }, stem: T(['What is the length of the diagonal of a square with side ' + s + ' cm?', 'A square tile has a side of ' + s + ' cm. How long is the straight cut from one corner to the opposite corner (in cm)?', 'The side of a square is ' + s + '. What is the distance between two opposite vertices?'][w0]), choices: ch,
          hint: T('The diagonal splits the square into two right isosceles triangles.', 'Диагональ делит квадрат на два равнобедренных прямоугольных треугольника.'),
          sol: sl('d = √(' + s + '² + ' + s + '²) = ' + s + '√2 = ' + rad(2 * s * s) + '.', 'd = √(' + s + '² + ' + s + '²) = ' + s + '√2 = ' + rad(2 * s * s) + '.', [
            ['The diagonal is the hypotenuse of a right triangle with both legs equal to ' + s + '.', 'Диагональ — гипотенуза прямоугольного треугольника с двумя катетами ' + s + '.'],
            ['d² = ' + s + '² + ' + s + '² = ' + 2 * s * s + '.', 'd² = ' + s + '² + ' + s + '² = ' + 2 * s * s + '.'],
            ['d = √' + 2 * s * s + ' = ' + rad(2 * s * s) + '.', 'd = √' + 2 * s * s + ' = ' + rad(2 * s * s) + '.'],
          ], [
            ['General rule worth remembering: the diagonal of a square is side × √2 (about 1.41 × side).', 'Правило, которое стоит запомнить: диагональ квадрата равна стороне, умноженной на √2 (примерно 1,41 стороны).'],
            ['2s would be the length of a path along two sides folded out, and s√3 is the space diagonal of a CUBE: neither is the diagonal of a square.', '2s — это путь по двум сторонам, а s√3 — пространственная диагональ КУБА: ни то, ни другое не диагональ квадрата.'],
          ]),
        };
      }
      // isosceles triangle with equal sides c and base 2a: height b
      const base = r.pick(diff === 3 ? TRI : [[3, 4, 5], [5, 12, 13]]), k = base[0] > 6 || diff < 3 ? 1 : r.int(1, 2);
      let [a, b, c] = base.map((x) => x * k); if (r.chance(0.4)) [a, b] = [b, a];
      const ans = a * b;
      const ch = mk(r, ans, [{ v: a * c, tag: 'geo_py_side_h' }, { v: 2 * a * b, tag: 'geo_py_nohalf' }, { v: b, tag: 'geo_py_height' }, { v: (a * b) / 2, tag: 'geo_py_halfhalf' }], fr);
      return {
        params: { kind, a, b, c }, stem: T(['An isosceles triangle has two equal sides of ' + c + ' cm and a base of ' + 2 * a + ' cm. What is its area (in cm²)?', 'A tent has a triangular front with equal sides of ' + c + ' m and a floor width of ' + 2 * a + ' m. What is the area of the front (in m²)?'][w0 % 2]), choices: ch,
        hint: T('Drop the altitude to the base: it halves the base and creates two right triangles.', 'Опустите высоту на основание: она делит основание пополам и даёт два прямоугольных треугольника.'),
        sol: sl('Height = √(' + c + '² − ' + a + '²) = ' + b + ', area = ½·' + 2 * a + '·' + b + ' = ' + ans + '.', 'Высота = √(' + c + '² − ' + a + '²) = ' + b + ', площадь = ½·' + 2 * a + '·' + b + ' = ' + ans + '.', [
          ['The altitude to the base splits the base into two parts of ' + a + '.', 'Высота к основанию делит основание на две части по ' + a + '.'],
          ['Height: h² = ' + c + '² − ' + a + '² = ' + (c * c - a * a) + ', so h = ' + b + '.', 'Высота: h² = ' + c + '² − ' + a + '² = ' + (c * c - a * a) + ', значит h = ' + b + '.'],
          ['Area = ½·base·height = ½·' + 2 * a + '·' + b + ' = ' + ans + '.', 'Площадь = ½·основание·высота = ½·' + 2 * a + '·' + b + ' = ' + ans + '.'],
        ], [
          ['The equal side ' + c + ' is slanted: it is NOT the height. Using it in the area formula overestimates the area.', 'Боковая сторона ' + c + ' наклонная: она НЕ высота. Если подставить её в формулу площади, результат будет завышен.'],
          ['½·(2a)·h = a·h, so the half-base times the height is the whole area: halving again is a double-counting of the ½.', '½·(2a)·h = a·h: половина основания, умноженная на высоту, — это уже вся площадь; повторное деление на 2 учитывает ½ дважды.'],
        ]),
      };
    },
    check(pr) {
      const { kind } = pr;
      if (kind === 'hyp') {
        const { a, b } = pr;
        return { answer: Math.hypot(a, b), mistakes: { geo_py_sum: a + b, geo_py_nosqrt: a * a + b * b, geo_py_minus: Math.sqrt(Math.abs(a * a - b * b)), geo_py_oneleg: Math.sqrt(a * a + b) } };
      }
      if (kind === 'leg') {
        const { a, c } = pr;
        return { answer: Math.sqrt(c * c - a * a), mistakes: { geo_py_diff: c - a, geo_py_nosqrt: c * c - a * a, geo_py_plus: Math.sqrt(c * c + a * a), geo_py_oneleg: Math.sqrt(c * c - a) } };
      }
      if (kind === 'diag') {
        const { s } = pr;
        return { answer: Math.hypot(s, s), mistakes: { geo_py_2s: 2 * s, geo_py_s: s, geo_py_s3: Math.sqrt(3 * s * s), geo_py_s2: s * s } };
      }
      const { a, c } = pr, h = Math.sqrt(c * c - a * a), A = (2 * a * h) / 2;
      return { answer: A, mistakes: { geo_py_side_h: (2 * a * c) / 2, geo_py_nohalf: 2 * a * h, geo_py_height: h, geo_py_halfhalf: A / 2 } };
    },
  });

  // ---------------------------------------------------------------- geo.similar
  BP.mistake('geo_sim_lin', 'scaled the area by k instead of k²', 'умножили площадь на k вместо k²');
  BP.mistake('geo_sim_cube', 'scaled the area by k³', 'умножили площадь на k³');
  BP.mistake('geo_sim_add', 'added the difference of the lengths instead of scaling', 'прибавили разность длин вместо масштабирования');
  BP.mistake('geo_sim_inv', 'used the inverse ratio', 'взяли обратное отношение');
  BP.mistake('geo_sim_nosqrt', 'used the ratio of the areas as the ratio of the sides', 'взяли отношение площадей как отношение сторон');
  BP.mistake('geo_sim_4th', 'raised the ratio to the 4th power (squared instead of taking the root)', 'возвели отношение в четвёртую степень (возвели в квадрат вместо извлечения корня)');
  BP.mistake('geo_sim_div100', 'converted cm² to m² with 100 instead of 10,000', 'перевели см² в м², поделив на 100 вместо 10 000');
  BP.mistake('geo_sim_noconv', 'forgot to convert the units', 'забыли перевести единицы');
  BP.mistake('geo_sim_perim', 'gave the perimeter instead of the area', 'дали периметр вместо площади');
  BP.mistake('geo_sim_nodiv', 'multiplied instead of dividing by the shadow length', 'умножили вместо деления на длину тени');
  BP.mistake('geo_sim_shadow', 'gave the length of the shadow instead of the height', 'дали длину тени вместо высоты');
  BP.mistake('geo_sim_partpart', 'used the ratio AD : DB instead of AD : AB', 'взяли отношение AD : DB вместо AD : AB');
  BP.mistake('geo_sim_swap', 'used DB : AB instead of AD : AB', 'взяли DB : AB вместо AD : AB');
  BP.mistake('geo_sim_ad', 'gave AD itself', 'дали саму длину AD');
  BP.mistake('geo_sim_whole', 'gave the area of the whole triangle instead of the trapezoid', 'дали площадь всего треугольника вместо трапеции');
  BP.mistake('geo_sim_vsq', 'used AD : DB as the ratio of the sides of the similar triangles', 'приняли AD : DB за отношение сторон подобных треугольников');

  BP.register({
    id: 'geo.similar',
    topic: 'geometry',
    type: T('Similar figures and scaling (lengths, areas, maps)', 'Подобные фигуры и масштаб (длины, площади, карты)'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['shadow', 'parallel', 'area_up'] : diff === 2 ? ['area_up', 'side_from_area', 'parallel', 'map', 'shadow'] : ['map', 'trapezoid', 'side_from_area', 'area_up', 'trapezoid']);
      const w0 = r.int(0, 2);
      if (kind === 'shadow') {
        const [hp, sp] = r.pick([[2, 3], [3, 4], [4, 5], [3, 2], [6, 5]]), m = r.int(1, 2), h1 = hp * m, s1 = sp * m, mult = r.int(2, 6), s2 = sp * mult * (diff === 1 ? 1 : 2), H = (h1 * s2) / s1;
        const ch = mk(r, H, [{ v: h1 + (s2 - s1), tag: 'geo_sim_add' }, { v: (h1 * s1) / s2, tag: 'geo_sim_inv' }, { v: s2, tag: 'geo_sim_shadow' }, { v: h1 * s2, tag: 'geo_sim_nodiv' }], fr);
        return {
          params: { kind, h1, s1, s2 }, stem: T(['A ' + h1 + ' m pole casts a shadow of ' + s1 + ' m. At the same moment a tree casts a shadow of ' + s2 + ' m. How tall is the tree (in m)?', 'A person ' + h1 + ' m tall has a ' + s1 + ' m shadow. A building has a ' + s2 + ' m shadow at the same time. What is its height (in m)?', 'A stick of ' + h1 + ' m gives a shadow of ' + s1 + ' m. A flagpole gives a shadow of ' + s2 + ' m. How high is the flagpole (in m)?'][w0]), choices: ch,
          hint: T('The sun makes equal angles: the two triangles are similar, so height : shadow is the same for both.', 'Солнце даёт одинаковые углы: треугольники подобны, значит, отношение высоты к тени одинаково.'),
          sol: sl('H = ' + h1 + '·' + s2 + '/' + s1 + ' = ' + fr(H) + '.', 'H = ' + h1 + '·' + s2 + '/' + s1 + ' = ' + fr(H) + '.', [
            ['The triangles (object, shadow) are similar: H/' + s2 + ' = ' + h1 + '/' + s1 + '.', 'Треугольники (предмет, тень) подобны: H/' + s2 + ' = ' + h1 + '/' + s1 + '.'],
            ['Scale factor from the shadows: ' + s2 + '/' + s1 + ' = ' + fr(s2 / s1) + '.', 'Коэффициент подобия по теням: ' + s2 + '/' + s1 + ' = ' + fr(s2 / s1) + '.'],
            ['H = ' + h1 + '·' + fr(s2 / s1) + ' = ' + fr(H) + '.', 'H = ' + h1 + '·' + fr(s2 / s1) + ' = ' + fr(H) + '.'],
          ], [
            ['Proportional (multiplicative) growth, not additive: if the shadow is 3 times longer, the object is 3 times taller; adding the difference of the shadows is wrong.', 'Рост пропорциональный (мультипликативный), а не аддитивный: если тень длиннее в 3 раза, то и предмет выше в 3 раза; прибавлять разность теней нельзя.'],
            ['Check: height/shadow = ' + fr(h1 / s1) + ' for both objects.', 'Проверка: высота/тень = ' + fr(h1 / s1) + ' для обоих предметов.'],
          ]),
        };
      }
      if (kind === 'area_up' || kind === 'side_from_area') {
        const up = kind === 'area_up';
        const [p, q] = r.pick(up ? (diff === 1 ? [[2, 1], [3, 1]] : [[3, 2], [2, 1], [3, 1], [5, 2], [4, 3]]) : [[3, 2], [2, 1], [3, 1], [4, 3], [5, 2]]);
        if (up) {
          const s1 = q * r.int(2, 4), s2 = p * (s1 / q), A1 = q * q * r.int(1, 5) * (diff === 1 ? 1 : 2), A2 = (A1 * p * p) / (q * q);
          const ch = mk(r, A2, [{ v: (A1 * p) / q, tag: 'geo_sim_lin' }, { v: (A1 * p ** 3) / q ** 3, tag: 'geo_sim_cube' }, { v: A1 + (s2 - s1), tag: 'geo_sim_add' }, { v: (A1 * q * q) / (p * p), tag: 'geo_sim_inv' }], fr);
          return {
            params: { kind, s1, s2, A1 }, stem: T(['Two similar triangles have corresponding sides of ' + s1 + ' cm and ' + s2 + ' cm. The smaller triangle has area ' + A1 + ' cm². What is the area of the larger triangle (in cm²)?', 'Two similar plots have corresponding sides of ' + s1 + ' m and ' + s2 + ' m. The smaller plot has an area of ' + A1 + ' m². What is the area of the larger plot (in m²)?', 'A photo is enlarged so that a length of ' + s1 + ' cm becomes ' + s2 + ' cm. The original photo covers ' + A1 + ' cm². What area does the enlargement cover (in cm²)?'][w0]), choices: ch,
            hint: T('Lengths scale by k, areas by k².', 'Длины масштабируются в k раз, площади — в k² раз.'),
            sol: sl('k = ' + s2 + '/' + s1 + ' = ' + fr(s2 / s1) + '; area = ' + A1 + '·k² = ' + A1 + '·' + fr((s2 / s1) ** 2) + ' = ' + fr(A2) + '.', 'k = ' + s2 + '/' + s1 + ' = ' + fr(s2 / s1) + '; площадь = ' + A1 + '·k² = ' + A1 + '·' + fr((s2 / s1) ** 2) + ' = ' + fr(A2) + '.', [
              ['Scale factor of the lengths: k = ' + s2 + '/' + s1 + ' = ' + fr(s2 / s1) + '.', 'Коэффициент подобия длин: k = ' + s2 + '/' + s1 + ' = ' + fr(s2 / s1) + '.'],
              ['Areas scale by k² = ' + fr((s2 / s1) ** 2) + '.', 'Площади масштабируются в k² = ' + fr((s2 / s1) ** 2) + ' раз.'],
              ['Larger area = ' + A1 + ' × ' + fr((s2 / s1) ** 2) + ' = ' + fr(A2) + '.', 'Большая площадь = ' + A1 + ' × ' + fr((s2 / s1) ** 2) + ' = ' + fr(A2) + '.'],
            ], [
              ['Area is a product of two lengths, so both are multiplied by k: that is why k² (and volume would be k³).', 'Площадь — произведение двух длин, и обе умножаются на k: поэтому k² (а объём был бы k³).'],
              ['Trap: scaling the area by k only (' + fr((A1 * s2) / s1) + ') or adding the difference of the sides to the area mixes up quantities with different dimensions.', 'Ловушка: умножить площадь только на k (' + fr((A1 * s2) / s1) + ') или прибавить разность сторон к площади — значит смешать величины разной размерности.'],
            ]),
          };
        }
        // side from areas: areas c·u² and c·v², one side known
        const u = q, v = p, cc = r.int(1, 4), A1 = cc * u * u, A2 = cc * v * v, s1 = u * r.int(1, 4), s2 = (s1 * v) / u;
        const ch = mk(r, s2, [{ v: (s1 * A2) / A1, tag: 'geo_sim_nosqrt' }, { v: (s1 * A2 ** 2) / A1 ** 2, tag: 'geo_sim_4th' }, { v: (s1 * u) / v, tag: 'geo_sim_inv' }, { v: s1 + (A2 - A1), tag: 'geo_sim_add' }], fr);
        return {
          params: { kind, A1, A2, s1 }, stem: T(['Two similar polygons have areas ' + A1 + ' cm² and ' + A2 + ' cm². A side of the smaller one is ' + s1 + ' cm. How long is the corresponding side of the larger one (in cm)?', 'Two similar rooms have floor areas of ' + A1 + ' m² and ' + A2 + ' m². A wall of the smaller room is ' + s1 + ' m long. How long is the corresponding wall of the larger room (in m)?', 'A logo is enlarged from ' + A1 + ' cm² to ' + A2 + ' cm². A segment of ' + s1 + ' cm in the original becomes how long (in cm)?'][w0]), choices: ch,
          hint: T('The area ratio is k², so the length ratio is its square root.', 'Отношение площадей равно k², значит, отношение длин — его квадратный корень.'),
          sol: sl('k = √(' + A2 + '/' + A1 + ') = ' + fr(v / u) + '; side = ' + s1 + '·' + fr(v / u) + ' = ' + fr(s2) + '.', 'k = √(' + A2 + '/' + A1 + ') = ' + fr(v / u) + '; сторона = ' + s1 + '·' + fr(v / u) + ' = ' + fr(s2) + '.', [
            ['Ratio of the areas: ' + A2 + '/' + A1 + ' = ' + fr(A2 / A1) + '.', 'Отношение площадей: ' + A2 + '/' + A1 + ' = ' + fr(A2 / A1) + '.'],
            ['Ratio of the lengths: k = √' + fr(A2 / A1) + ' = ' + fr(v / u) + '.', 'Отношение длин: k = √' + fr(A2 / A1) + ' = ' + fr(v / u) + '.'],
            ['Side = ' + s1 + ' × ' + fr(v / u) + ' = ' + fr(s2) + '.', 'Сторона = ' + s1 + ' × ' + fr(v / u) + ' = ' + fr(s2) + '.'],
          ], [
            ['Going from areas to lengths means taking a square root: k = √(A₂/A₁). Using the area ratio directly (' + fr(A2 / A1) + ') overstates the growth of the side.', 'Переход от площадей к длинам — это квадратный корень: k = √(A₂/A₁). Если взять отношение площадей (' + fr(A2 / A1) + ') напрямую, рост стороны будет завышен.'],
            ['Check: ' + fr(s2) + '/' + s1 + ' = ' + fr(v / u) + ', and (' + fr(v / u) + ')² = ' + fr(A2 / A1) + ' is the area ratio.', 'Проверка: ' + fr(s2) + '/' + s1 + ' = ' + fr(v / u) + ', а (' + fr(v / u) + ')² = ' + fr(A2 / A1) + ' — отношение площадей.'],
          ]),
        };
      }
      if (kind === 'map') {
        const n = r.pick([100, 200, 500]), a = r.int(2, 8), b = r.int(2, 8), ans = (a * b * n * n) / 1e4;
        const nm = (v) => fmt.num(v, 4);
        const ch = mk(r, ans, [{ v: (a * b * n) / 1e4, tag: 'geo_sim_lin' }, { v: (a * b * n * n) / 100, tag: 'geo_sim_div100' }, { v: a * b * n * n, tag: 'geo_sim_noconv' }, { v: (2 * (a + b) * n) / 100, tag: 'geo_sim_perim' }], nm);
        return {
          params: { kind, n, a, b }, stem: T(['On a map with scale 1 : ' + fmt.int(n) + ' a rectangular field measures ' + a + ' cm by ' + b + ' cm. What is the real area of the field (in m²)?', 'A plan is drawn to scale 1 : ' + fmt.int(n) + '. A room appears as a rectangle ' + a + ' cm by ' + b + ' cm. What is the real floor area (in m²)?', 'On a drawing with scale 1 : ' + fmt.int(n) + ' a parking lot is ' + a + ' cm wide and ' + b + ' cm long. What is its real area (in m²)?'][w0]), choices: ch,
          hint: T('Convert each side to metres first, then multiply: 1 cm on the map is n cm in reality.', 'Сначала переведите каждую сторону в метры, затем перемножьте: 1 см на карте — это n см в реальности.'),
          sol: sl('Real sides ' + fr((a * n) / 100) + ' m and ' + fr((b * n) / 100) + ' m; area = ' + nm(ans) + ' m².', 'Реальные стороны ' + fr((a * n) / 100) + ' м и ' + fr((b * n) / 100) + ' м; площадь = ' + nm(ans) + ' м².', [
            [a + ' cm × ' + fmt.int(n) + ' = ' + fmt.int(a * n) + ' cm = ' + fr((a * n) / 100) + ' m.', a + ' см × ' + fmt.int(n) + ' = ' + fmt.int(a * n) + ' см = ' + fr((a * n) / 100) + ' м.'],
            [b + ' cm × ' + fmt.int(n) + ' = ' + fmt.int(b * n) + ' cm = ' + fr((b * n) / 100) + ' m.', b + ' см × ' + fmt.int(n) + ' = ' + fmt.int(b * n) + ' см = ' + fr((b * n) / 100) + ' м.'],
            ['Area = ' + fr((a * n) / 100) + ' × ' + fr((b * n) / 100) + ' = ' + nm(ans) + ' m².', 'Площадь = ' + fr((a * n) / 100) + ' × ' + fr((b * n) / 100) + ' = ' + nm(ans) + ' м².'],
          ], [
            ['Lengths scale by ' + fmt.int(n) + ', areas by ' + fmt.int(n) + '² . On the map the area is ' + a * b + ' cm²; in reality it is ' + a * b + ' × ' + fmt.int(n * n) + ' cm², and 1 m² = 10,000 cm².', 'Длины масштабируются в ' + fmt.int(n) + ' раз, площади — в ' + fmt.int(n) + '² . На карте площадь ' + a * b + ' см²; в реальности ' + a * b + ' × ' + fmt.int(n * n) + ' см², а 1 м² = 10 000 см².'],
            ['The easiest way is to convert the SIDES to metres first: it avoids the unit slip (1 m² = 100 cm² is wrong, it is 100 × 100).', 'Проще перевести в метры сначала СТОРОНЫ: так не возникает ошибки в единицах (1 м² = 100 см² — неверно, это 100 × 100).'],
          ]),
        };
      }
      // triangle ABC with DE ∥ BC
      const tri = [[0, 6], [-4, 0], [4, 0]];
      const mkfig = (t, title) => { const [A, B, C] = tri, D = [A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])], E = [A[0] + t * (C[0] - A[0]), A[1] + t * (C[1] - A[1])]; return fig(title, BP.chart.geo([{ poly: tri }, { seg: [D, E] }, { label: [A[0], A[1] + 0.5, 'A'] }, { label: [B[0] - 0.5, B[1] - 0.2, 'B'] }, { label: [C[0] + 0.5, C[1] - 0.2, 'C'] }, { label: [D[0] - 0.5, D[1], 'D'] }, { label: [E[0] + 0.5, E[1], 'E'] }], { x0: -5.5, x1: 5.5, y0: -1, y1: 7 }, { width: 280, height: 220 })); };
      if (kind === 'parallel') {
        const a = r.int(1, 4), b = r.int(1, 4), m = r.int(1, 3), cc = (a + b) * m, ans = a * m;
        const ch = mk(r, ans, [{ v: (cc * a) / b, tag: 'geo_sim_partpart' }, { v: (cc * b) / (a + b), tag: 'geo_sim_swap' }, { v: a, tag: 'geo_sim_ad' }, { v: (cc * (a + b)) / a, tag: 'geo_sim_inv' }], fr);
        return {
          params: { kind, a, b, cc }, stem: T('In triangle ABC, D lies on AB and E lies on AC with DE parallel to BC. AD = ' + a + ' cm, DB = ' + b + ' cm and BC = ' + cc + ' cm. What is the length of DE (in cm)?'), fig: mkfig(a / (a + b), 'Figure 1. DE is parallel to BC'), choices: ch,
          hint: T('Triangles ADE and ABC are similar, with AB = AD + DB.', 'Треугольники ADE и ABC подобны, при этом AB = AD + DB.'),
          sol: sl('DE/BC = AD/AB = ' + a + '/' + (a + b) + ', so DE = ' + cc + '·' + a + '/' + (a + b) + ' = ' + ans + '.', 'DE/BC = AD/AB = ' + a + '/' + (a + b) + ', значит DE = ' + cc + '·' + a + '/' + (a + b) + ' = ' + ans + '.', [
            ['DE ∥ BC gives equal angles, so △ADE ~ △ABC.', 'Из DE ∥ BC следуют равные углы, поэтому △ADE ~ △ABC.'],
            ['AB = AD + DB = ' + a + ' + ' + b + ' = ' + (a + b) + '.', 'AB = AD + DB = ' + a + ' + ' + b + ' = ' + (a + b) + '.'],
            ['DE/BC = AD/AB = ' + a + '/' + (a + b) + '.', 'DE/BC = AD/AB = ' + a + '/' + (a + b) + '.'],
            ['DE = ' + cc + '·' + a + '/' + (a + b) + ' = ' + ans + '.', 'DE = ' + cc + '·' + a + '/' + (a + b) + ' = ' + ans + '.'],
          ], [
            ['The ratio must compare a part with the WHOLE side of the big triangle (AD with AB), not with the other part (DB).', 'В отношении часть сравнивается с ЦЕЛОЙ стороной большого треугольника (AD с AB), а не с другой частью (DB).'],
            ['Check: DE (' + ans + ') must be shorter than BC (' + cc + ') because D and E are closer to A.', 'Проверка: DE (' + ans + ') должно быть короче BC (' + cc + '), так как D и E ближе к A.'],
          ]),
        };
      }
      // trapezoid DBCE: AD : DB = 1 : v
      const v = r.pick([2, 3]), Tt = r.int(2, 12), ans = v * (v + 2) * Tt;
      const ch = mk(r, ans, [{ v: (v + 1) ** 2 * Tt, tag: 'geo_sim_whole' }, { v: v * Tt, tag: 'geo_sim_lin' }, { v: ((v + 1) ** 3 - 1) * Tt, tag: 'geo_sim_cube' }, { v: (v * v - 1) * Tt, tag: 'geo_sim_vsq' }], fr);
      return {
        params: { kind, v, Tt }, stem: T('In triangle ABC, D lies on AB and E on AC with DE parallel to BC and AD : DB = 1 : ' + v + '. The area of triangle ADE is ' + Tt + ' cm². What is the area of the trapezoid DBCE (in cm²)?'), fig: mkfig(1 / (v + 1), 'Figure 1. DE is parallel to BC'), choices: ch,
        hint: T('AD : AB = 1 : ' + (v + 1) + '. Areas of similar triangles go as the square of that ratio.', 'AD : AB = 1 : ' + (v + 1) + '. Площади подобных треугольников относятся как квадрат этого отношения.'),
        sol: sl('Area ABC = ' + (v + 1) + '²·' + Tt + ' = ' + (v + 1) ** 2 * Tt + '; trapezoid = ' + (v + 1) ** 2 * Tt + ' − ' + Tt + ' = ' + ans + '.', 'Площадь ABC = ' + (v + 1) + '²·' + Tt + ' = ' + (v + 1) ** 2 * Tt + '; трапеция = ' + (v + 1) ** 2 * Tt + ' − ' + Tt + ' = ' + ans + '.', [
          ['AB = AD + DB, so AD : AB = 1 : ' + (v + 1) + '.', 'AB = AD + DB, значит AD : AB = 1 : ' + (v + 1) + '.'],
          ['△ADE ~ △ABC with k = ' + (v + 1) + ', so area ABC = k²·' + Tt + ' = ' + (v + 1) ** 2 * Tt + '.', '△ADE ~ △ABC с k = ' + (v + 1) + ', поэтому площадь ABC = k²·' + Tt + ' = ' + (v + 1) ** 2 * Tt + '.'],
          ['Trapezoid = triangle ABC − triangle ADE = ' + (v + 1) ** 2 * Tt + ' − ' + Tt + ' = ' + ans + '.', 'Трапеция = треугольник ABC − треугольник ADE = ' + (v + 1) ** 2 * Tt + ' − ' + Tt + ' = ' + ans + '.'],
        ], [
          ['Two traps in one: the ratio AD : DB (part to part) is not the scale factor, and areas follow the SQUARE of the scale factor.', 'Две ловушки сразу: отношение AD : DB (часть к части) не коэффициент подобия, а площади следуют КВАДРАТУ коэффициента.'],
          ['Think in units of T = area of ADE: the big triangle is ' + (v + 1) ** 2 + 'T and the trapezoid is the rest, ' + v * (v + 2) + 'T.', 'Считайте в единицах T = площадь ADE: большой треугольник равен ' + (v + 1) ** 2 + 'T, а трапеция — остаток, ' + v * (v + 2) + 'T.'],
        ]),
      };
    },
    check(pr) {
      const { kind } = pr;
      if (kind === 'shadow') { const { h1, s1, s2 } = pr; return { answer: s2 / (s1 / h1), mistakes: { geo_sim_add: h1 + s2 - s1, geo_sim_inv: (h1 / s2) * s1, geo_sim_shadow: s2, geo_sim_nodiv: h1 * s2 } }; }
      if (kind === 'area_up') { const { s1, s2, A1 } = pr, k = s2 / s1; return { answer: A1 * k * k, mistakes: { geo_sim_lin: A1 * k, geo_sim_cube: A1 * k ** 3, geo_sim_add: A1 + s2 - s1, geo_sim_inv: A1 / (k * k) } }; }
      if (kind === 'side_from_area') { const { A1, A2, s1 } = pr, k2 = A2 / A1; return { answer: s1 * Math.sqrt(k2), mistakes: { geo_sim_nosqrt: s1 * k2, geo_sim_4th: s1 * k2 * k2, geo_sim_inv: s1 / Math.sqrt(k2), geo_sim_add: s1 + A2 - A1 } }; }
      if (kind === 'map') { const { n, a, b } = pr, nm = (v) => v; return { answer: ((a * n) / 100) * ((b * n) / 100), mistakes: { geo_sim_lin: (a * b * n) / 1e4, geo_sim_div100: (a * b * n * n) / 100, geo_sim_noconv: a * b * n * n, geo_sim_perim: 2 * ((a * n) / 100 + (b * n) / 100) } }; }
      if (kind === 'parallel') { const { a, b, cc } = pr; return { answer: cc / ((a + b) / a), mistakes: { geo_sim_partpart: cc / (b / a), geo_sim_swap: (cc * b) / (a + b), geo_sim_ad: a, geo_sim_inv: (cc * (a + b)) / a } }; }
      const { v, Tt } = pr, whole = Tt * (v + 1) ** 2; return { answer: whole - Tt, mistakes: { geo_sim_whole: whole, geo_sim_lin: Tt * (v + 1) - Tt, geo_sim_cube: Tt * (v + 1) ** 3 - Tt, geo_sim_vsq: Tt * v * v - Tt } };
    },
  });

  // ---------------------------------------------------------------- geo.circle_tri
  BP.mistake('geo_ct_full', 'gave the whole hypotenuse instead of half of it', 'дали всю гипотенузу вместо её половины');
  BP.mistake('geo_ct_swap', 'gave the other radius (inscribed instead of circumscribed, or vice versa)', 'дали другой радиус (вписанной вместо описанной окружности или наоборот)');
  BP.mistake('geo_ct_semi', 'gave the semi-perimeter', 'дали полупериметр');
  BP.mistake('geo_ct_area', 'gave the area of the triangle', 'дали площадь треугольника');
  BP.mistake('geo_ct_nohalf', 'forgot to halve (a + b − c)', 'забыли поделить на 2 в (a + b − c)');
  BP.mistake('geo_ct_perim', 'divided the area by the perimeter instead of the semi-perimeter', 'поделили площадь на периметр вместо полупериметра');
  BP.mistake('geo_ct_h', 'gave the height of the triangle instead of the radius', 'дали высоту треугольника вместо радиуса');
  BP.mistake('geo_ct_h2', 'took half of the height as the radius', 'взяли половину высоты в качестве радиуса');
  BP.mistake('geo_ct_half_r', 'halved the correct radius', 'поделили верный радиус пополам');
  BP.mistake('geo_ct_diam', 'gave the diameter instead of the radius', 'дали диаметр вместо радиуса');
  BP.mistake('geo_ct_diag', 'took the whole diagonal as the radius', 'взяли всю диагональ в качестве радиуса');
  BP.mistake('geo_ct_in', 'used the inscribed circle (radius s/2) instead of the circumscribed one', 'использовали вписанную окружность (радиус s/2) вместо описанной');
  BP.mistake('geo_ct_side', 'took the side of the square as the radius', 'взяли сторону квадрата в качестве радиуса');
  BP.mistake('geo_ct_s3', 'used s√3/2 for the circumradius of a square', 'использовали s√3/2 для радиуса описанной окружности квадрата');
  BP.mistake('geo_ct_circ', 'gave a length (πs) instead of the area', 'дали длину (πs) вместо площади');
  BP.mistake('geo_ct_r2', 'took the side equal to the radius (area R²)', 'приняли сторону равной радиусу (площадь R²)');
  BP.mistake('geo_ct_2r', 'gave the diagonal 2R instead of the area', 'дали диагональ 2R вместо площади');
  BP.mistake('geo_ct_4r', 'gave the perimeter of a square of side R', 'дали периметр квадрата со стороной R');

  BP.register({
    id: 'geo.circle_tri',
    topic: 'geometry',
    type: T('Inscribed and circumscribed circles (right and equilateral triangles, square)', 'Вписанные и описанные окружности (прямоугольный и равносторонний треугольники, квадрат)'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['R_right', 'S_in_C'] : diff === 2 ? ['R_right', 'r_right', 'R_sq', 'S_in_C'] : ['r_right', 'r_eq', 'R_eq', 'A_sq', 'r_eq']);
      const w0 = r.int(0, 1);
      if (kind === 'R_right') {
        const [a, b, c] = r.pick([[6, 8, 10], [8, 6, 10], [12, 16, 20], [10, 24, 26], [24, 10, 26], [16, 12, 20], [18, 24, 30]]), ans = c / 2;
        const ch = mk(r, ans, [{ v: c, tag: 'geo_ct_full' }, { v: (a + b - c) / 2, tag: 'geo_ct_swap' }, { v: (a + b + c) / 2, tag: 'geo_ct_semi' }, { v: (a * b) / 2, tag: 'geo_ct_area' }], fr);
        return {
          params: { kind, a, b }, stem: T(['A right triangle has legs of ' + a + ' cm and ' + b + ' cm. What is the radius of the circle passing through its three vertices (in cm)?', 'A right triangle with legs ' + a + ' and ' + b + ' is inscribed in a circle. What is the radius of the circle?'][w0]), choices: ch,
          hint: T('The hypotenuse of a right triangle inscribed in a circle is a diameter.', 'Гипотенуза вписанного в окружность прямоугольного треугольника — диаметр.'),
          sol: sl('Hypotenuse = ' + c + ', so R = ' + c + '/2 = ' + fr(ans) + '.', 'Гипотенуза = ' + c + ', значит R = ' + c + '/2 = ' + fr(ans) + '.', [
            ['Hypotenuse: √(' + a + '² + ' + b + '²) = ' + c + '.', 'Гипотенуза: √(' + a + '² + ' + b + '²) = ' + c + '.'],
            ['The right angle subtends the diameter (Thales), so the hypotenuse is a diameter.', 'Прямой угол опирается на диаметр (теорема Фалеса), поэтому гипотенуза — диаметр.'],
            ['R = ' + c + '/2 = ' + fr(ans) + '.', 'R = ' + c + '/2 = ' + fr(ans) + '.'],
          ], [
            ['The centre of the circumscribed circle of a right triangle is the midpoint of the hypotenuse; the radius is half of the hypotenuse, not the whole of it.', 'Центр описанной окружности прямоугольного треугольника — середина гипотенузы; радиус равен половине гипотенузы, а не всей гипотенузе.'],
            ['The expression (a + b − c)/2 is the radius of the INSCRIBED circle, a different thing.', 'Выражение (a + b − c)/2 — радиус ВПИСАННОЙ окружности, это другая величина.'],
          ]),
        };
      }
      if (kind === 'r_right') {
        const [a0, b0, c0] = r.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25], [12, 16, 20]]);
        let a = a0, b = b0; if (r.chance(0.5)) [a, b] = [b, a];
        const c = c0, ans = (a + b - c) / 2, area = (a * b) / 2;
        const ch = mk(r, ans, [{ v: c / 2, tag: 'geo_ct_swap' }, { v: a + b - c, tag: 'geo_ct_nohalf' }, { v: area / (a + b + c), tag: 'geo_ct_perim' }, { v: (a + b + c) / 2, tag: 'geo_ct_semi' }, { v: area, tag: 'geo_ct_area' }], fr);
        return {
          params: { kind, a, b }, stem: T(['A right triangle has legs of ' + a + ' cm and ' + b + ' cm. What is the radius of its inscribed circle (the circle touching all three sides), in cm?', 'A circle is inscribed in a right triangle with legs ' + a + ' and ' + b + '. What is its radius?'][w0]), choices: ch,
          hint: T('For a right triangle r = (a + b − c)/2, or r = Area / semi-perimeter.', 'Для прямоугольного треугольника r = (a + b − c)/2, или r = площадь / полупериметр.'),
          sol: sl('c = ' + c + ', r = (' + a + ' + ' + b + ' − ' + c + ')/2 = ' + fr(ans) + '.', 'c = ' + c + ', r = (' + a + ' + ' + b + ' − ' + c + ')/2 = ' + fr(ans) + '.', [
            ['Hypotenuse c = √(' + a + '² + ' + b + '²) = ' + c + '.', 'Гипотенуза c = √(' + a + '² + ' + b + '²) = ' + c + '.'],
            ['Area = ½·' + a + '·' + b + ' = ' + area + ', semi-perimeter s = (' + a + ' + ' + b + ' + ' + c + ')/2 = ' + (a + b + c) / 2 + '.', 'Площадь = ½·' + a + '·' + b + ' = ' + area + ', полупериметр s = (' + a + ' + ' + b + ' + ' + c + ')/2 = ' + (a + b + c) / 2 + '.'],
            ['r = Area / s = ' + area + ' / ' + (a + b + c) / 2 + ' = ' + fr(ans) + '.', 'r = площадь / s = ' + area + ' / ' + (a + b + c) / 2 + ' = ' + fr(ans) + '.'],
          ], [
            ['The two tangent segments from the right-angle vertex both equal r, so a + b − c = 2r.', 'Два отрезка касательных из вершины прямого угла равны r, поэтому a + b − c = 2r.'],
            ['Dividing by the whole perimeter gives r/2; the semi-perimeter is half of the perimeter.', 'Деление на весь периметр даёт r/2; нужен полупериметр — половина периметра.'],
          ]),
        };
      }
      if (kind === 'r_eq' || kind === 'R_eq') {
        const s = 12 * r.int(1, 3), isr = kind === 'r_eq', u = s / 12; // unit coefficient: r = 2u, R = 4u, h = 6u
        const ans = (isr ? 2 : 4) * u * Math.sqrt(3);
        const list = isr ? [{ v: 4 * u * Math.sqrt(3), tag: 'geo_ct_swap' }, { v: 6 * u * Math.sqrt(3), tag: 'geo_ct_h' }, { v: 3 * u * Math.sqrt(3), tag: 'geo_ct_h2' }, { v: u * Math.sqrt(3), tag: 'geo_ct_half_r' }]
          : [{ v: 2 * u * Math.sqrt(3), tag: 'geo_ct_swap' }, { v: 6 * u * Math.sqrt(3), tag: 'geo_ct_h' }, { v: 3 * u * Math.sqrt(3), tag: 'geo_ct_h2' }, { v: 8 * u * Math.sqrt(3), tag: 'geo_ct_diam' }];
        const ch = mk(r, ans, list, showK(3));
        return {
          params: { kind, s }, stem: T(isr ? ['What is the radius of the circle inscribed in an equilateral triangle with side ' + s + ' cm?', 'A circle touches all three sides of an equilateral triangle of side ' + s + ' cm. What is its radius (in cm)?'][w0] : ['What is the radius of the circle circumscribed about an equilateral triangle with side ' + s + ' cm?', 'An equilateral triangle of side ' + s + ' cm is inscribed in a circle. What is the radius of the circle (in cm)?'][w0]), choices: ch,
          hint: T('Start with the height h = s√3/2; the centre divides it in the ratio 1 : 2.', 'Начните с высоты h = s√3/2; центр делит её в отношении 1 : 2.'),
          sol: sl((isr ? 'r = h/3' : 'R = 2h/3') + ' = ' + kr((isr ? 2 : 4) * u, 3) + '.', (isr ? 'r = h/3' : 'R = 2h/3') + ' = ' + kr((isr ? 2 : 4) * u, 3) + '.', [
            ['Height: h = s√3/2 = ' + s + '√3/2 = ' + kr(6 * u, 3) + '.', 'Высота: h = s√3/2 = ' + s + '√3/2 = ' + kr(6 * u, 3) + '.'],
            ['In an equilateral triangle the centre is the centroid: it divides each height in the ratio 2 : 1 from the vertex.', 'В равностороннем треугольнике центр — точка пересечения медиан: она делит каждую высоту в отношении 2 : 1 от вершины.'],
            [isr ? 'Inradius r = h/3 = ' + kr(2 * u, 3) + '.' : 'Circumradius R = 2h/3 = ' + kr(4 * u, 3) + '.', isr ? 'Радиус вписанной r = h/3 = ' + kr(2 * u, 3) + '.' : 'Радиус описанной R = 2h/3 = ' + kr(4 * u, 3) + '.'],
          ], [
            ['R = 2r always holds in an equilateral triangle; the height is h = 3r = 1.5R. So r = s√3/6 and R = s√3/3.', 'В равностороннем треугольнике всегда R = 2r; высота h = 3r = 1,5R. Поэтому r = s√3/6, а R = s√3/3.'],
            ['Do not mix the radius with the height or with half of it: check that r < R < h.', 'Не путайте радиус с высотой или с её половиной: проверьте, что r < R < h.'],
          ]),
        };
      }
      if (kind === 'R_sq' || kind === 'A_sq') {
        const m = r.int(1, 5), s = 2 * m, isR = kind === 'R_sq';
        if (isR) {
          const ans = m * Math.SQRT2;
          const ch = mk(r, ans, [{ v: s * Math.SQRT2, tag: 'geo_ct_diag' }, { v: m, tag: 'geo_ct_swap' }, { v: s, tag: 'geo_ct_side' }, { v: m * Math.sqrt(3), tag: 'geo_ct_s3' }], showRad);
          return {
            params: { kind, s }, stem: T(['What is the radius of the circle passing through the four vertices of a square of side ' + s + ' cm?', 'A square of side ' + s + ' is inscribed in a circle. What is the radius of the circle?'][w0]), choices: ch,
            hint: T('The diagonal of the square is a diameter of the circle.', 'Диагональ квадрата — диаметр окружности.'),
            sol: sl('d = ' + s + '√2, R = d/2 = ' + kr(m, 2) + '.', 'd = ' + s + '√2, R = d/2 = ' + kr(m, 2) + '.', [
              ['Diagonal of the square: d = ' + s + '√2.', 'Диагональ квадрата: d = ' + s + '√2.'],
              ['The diagonal passes through the centre and ends on the circle, so it is a diameter.', 'Диагональ проходит через центр и заканчивается на окружности, значит, это диаметр.'],
              ['R = d/2 = ' + kr(m, 2) + '.', 'R = d/2 = ' + kr(m, 2) + '.'],
            ], [
              ['The radius of the INSCRIBED circle is s/2 = ' + m + ' (it touches the sides); the circumscribed circle passes through the corners and is larger: s√2/2.', 'Радиус ВПИСАННОЙ окружности равен s/2 = ' + m + ' (она касается сторон); описанная проходит через вершины и больше: s√2/2.'],
              ['Check: R must be at least half of a side and less than the side: ' + m + ' < ' + kr(m, 2) + ' < ' + s + '.', 'Проверка: R больше половины стороны и меньше стороны: ' + m + ' < ' + kr(m, 2) + ' < ' + s + '.'],
            ]),
          };
        }
        const ch = mkP(r, [0, 2 * m * m], [[0, m * m, 'geo_ct_in'], [0, 4 * m * m, 'geo_ct_side'], [0, 8 * m * m, 'geo_ct_diag'], [0, 2 * m, 'geo_ct_circ']]);
        return {
          params: { kind, s }, stem: T(['A circle passes through the four vertices of a square of side ' + s + ' cm. What is the area of the circle (in cm²)?', 'A square of side ' + s + ' is inscribed in a circle. What is the area of the circle?'][w0]), choices: ch,
          hint: T('Radius = half of the diagonal; area = πR².', 'Радиус — половина диагонали; площадь = πR².'),
          sol: sl('R² = (s√2/2)² = ' + 2 * m * m + ', area = ' + cT(2 * m * m) + '.', 'R² = (s√2/2)² = ' + 2 * m * m + ', площадь = ' + cT(2 * m * m) + '.', [
            ['Diagonal d = ' + s + '√2, radius R = ' + kr(m, 2) + '.', 'Диагональ d = ' + s + '√2, радиус R = ' + kr(m, 2) + '.'],
            ['R² = (' + kr(m, 2) + ')² = ' + 2 * m * m + '.', 'R² = (' + kr(m, 2) + ')² = ' + 2 * m * m + '.'],
            ['Area = πR² = ' + cT(2 * m * m) + '.', 'Площадь = πR² = ' + cT(2 * m * m) + '.'],
          ], [
            ['We need only R², and R² = d²/4 = (2s²)/4 = s²/2 = ' + 2 * m * m + ' — no square root appears in the final answer.', 'Нужен лишь R², а R² = d²/4 = (2s²)/4 = s²/2 = ' + 2 * m * m + ' — корня в ответе не будет.'],
            ['The inscribed circle (radius s/2) has area ' + cT(m * m) + ': half as big as the circumscribed one.', 'У вписанной окружности (радиус s/2) площадь ' + cT(m * m) + ': вдвое меньше, чем у описанной.'],
          ]),
        };
      }
      // S_in_C: square inscribed in a circle of radius R
      const R = r.pick([4, 6, 8, 10]), ans = 2 * R * R;
      const ch = mk(r, ans, [{ v: R * R, tag: 'geo_ct_r2' }, { v: 4 * R * R, tag: 'geo_ct_side' }, { v: 4 * R, tag: 'geo_ct_4r' }, { v: 2 * R, tag: 'geo_ct_2r' }], fr);
      return {
        params: { kind, R }, stem: T(['A square is inscribed in a circle of radius ' + R + ' cm. What is the area of the square (in cm²)?', 'The vertices of a square lie on a circle of radius ' + R + '. What is the area of the square?'][w0]), choices: ch,
        hint: T('The diagonal of the square equals the diameter of the circle; area = d²/2.', 'Диагональ квадрата равна диаметру окружности; площадь = d²/2.'),
        sol: sl('d = 2·' + R + ' = ' + 2 * R + '; area = d²/2 = ' + ans + '.', 'd = 2·' + R + ' = ' + 2 * R + '; площадь = d²/2 = ' + ans + '.', [
          ['Diameter = diagonal = ' + 2 * R + '.', 'Диаметр = диагональ = ' + 2 * R + '.'],
          ['For a square d² = 2s², so s² = d²/2 = ' + (4 * R * R) + '/2.', 'Для квадрата d² = 2s², поэтому s² = d²/2 = ' + (4 * R * R) + '/2.'],
          ['Area = s² = ' + ans + '.', 'Площадь = s² = ' + ans + '.'],
        ], [
          ['A square is a rhombus: area = ½·d·d = d²/2. No need to find the side (which would be ' + R + '√2).', 'Квадрат — ромб: площадь = ½·d·d = d²/2. Находить сторону (она равна ' + R + '√2) не нужно.'],
          ['Taking the side equal to the radius gives R², which would be the area of a square of side R, much too small.', 'Если взять сторону, равную радиусу, получится R² — площадь квадрата со стороной R, она слишком мала.'],
        ]),
      };
    },
    check(pr) {
      const { kind } = pr, S3 = Math.sqrt(3), P = Math.PI;
      if (kind === 'R_right') { const { a, b } = pr, c = Math.hypot(a, b); return { answer: c / 2, mistakes: { geo_ct_full: c, geo_ct_swap: (a + b - c) / 2, geo_ct_semi: (a + b + c) / 2, geo_ct_area: (a * b) / 2 } }; }
      if (kind === 'r_right') { const { a, b } = pr, c = Math.hypot(a, b), A = (a * b) / 2, sp = (a + b + c) / 2; return { answer: A / sp, mistakes: { geo_ct_swap: c / 2, geo_ct_nohalf: a + b - c, geo_ct_perim: A / (a + b + c), geo_ct_semi: sp, geo_ct_area: A } }; }
      if (kind === 'r_eq' || kind === 'R_eq') {
        const { s } = pr, h = (s * S3) / 2, r0 = h / 3, R0 = (2 * h) / 3;
        return kind === 'r_eq' ? { answer: r0, mistakes: { geo_ct_swap: R0, geo_ct_h: h, geo_ct_h2: h / 2, geo_ct_half_r: r0 / 2 } } : { answer: R0, mistakes: { geo_ct_swap: r0, geo_ct_h: h, geo_ct_h2: h / 2, geo_ct_diam: 2 * R0 } };
      }
      if (kind === 'R_sq') { const { s } = pr, d = Math.hypot(s, s); return { answer: d / 2, mistakes: { geo_ct_diag: d, geo_ct_swap: s / 2, geo_ct_side: s, geo_ct_s3: (s * S3) / 2 } }; }
      if (kind === 'A_sq') { const { s } = pr, R = Math.hypot(s, s) / 2; return { answer: P * R * R, mistakes: { geo_ct_in: P * (s / 2) ** 2, geo_ct_side: P * s * s, geo_ct_diag: P * (s * s * 2), geo_ct_circ: P * s } }; }
      const { R } = pr; let best = 0; // largest square with all vertices on the circle: brute-force the side from the diagonal
      const side = Math.sqrt((2 * R) ** 2 / 2); best = side * side;
      return { answer: best, mistakes: { geo_ct_r2: R * R, geo_ct_side: 4 * R * R, geo_ct_4r: 4 * R, geo_ct_2r: 2 * R } };
    },
  });

  // ---------------------------------------------------------------- geo.arcs
  BP.mistake('geo_ar_area', 'used the sector area formula for the arc length', 'использовали формулу площади сектора для длины дуги');
  BP.mistake('geo_ar_len', 'used the arc length formula for the sector area', 'использовали формулу длины дуги для площади сектора');
  BP.mistake('geo_ar_no2', 'forgot the 2 in 2πr (used πr)', 'забыли двойку в 2πr (взяли πr)');
  BP.mistake('geo_ar_180', 'divided by 180 instead of 360', 'делили на 180 вместо 360');
  BP.mistake('geo_ar_full', 'gave the whole circle instead of the part', 'дали целый круг вместо его части');
  BP.mistake('geo_ar_nosq', 'used r instead of r² in the area', 'взяли r вместо r² в площади');
  BP.mistake('geo_ar_noradii', 'left out the two radii in the perimeter of the sector', 'не учли два радиуса в периметре сектора');
  BP.mistake('geo_ar_oneradius', 'counted only one radius in the perimeter of the sector', 'учли только один радиус в периметре сектора');
  BP.mistake('geo_ar_areaper', 'added the sector area instead of the arc to the radii', 'прибавили к радиусам площадь сектора вместо дуги');
  BP.mistake('geo_ar_half', 'got half of the angle (used the circle area as twice the real one)', 'получили половину угла (приняли площадь круга вдвое больше настоящей)');
  BP.mistake('geo_ar_nosq2', 'used r instead of r² when solving for the angle', 'взяли r вместо r² при поиске угла');
  BP.mistake('geo_ar_compl', 'gave the angle of the other (complementary) sector, 360° − θ', 'дали угол дополнительного сектора, 360° − θ');
  BP.mistake('geo_ar_dbl', 'doubled the angle', 'удвоили угол');
  BP.mistake('geo_ar_same', 'took the inscribed angle equal to the central angle', 'приняли вписанный угол равным центральному');
  BP.mistake('geo_ar_wrongway', 'doubled where one should halve (or halved where one should double)', 'удвоили там, где надо поделить пополам (или наоборот)');
  BP.mistake('geo_ar_supp', 'gave the supplement 180° − x', 'дали дополнение до развёрнутого угла 180° − x');
  BP.mistake('geo_ar_90', 'gave the complement 90° − x', 'дали дополнение до прямого угла 90° − x');

  BP.register({
    id: 'geo.arcs',
    topic: 'geometry',
    type: T('Arcs, sectors and angles in a circle', 'Дуги, секторы и углы в окружности'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['arc', 'sector', 'ins'] : diff === 2 ? ['arc', 'sector', 'sector_perim', 'ins', 'angle'] : ['sector_perim', 'angle', 'sector', 'ins', 'angle']);
      const w0 = r.int(0, 1);
      if (kind === 'ins') {
        const x = r.pick([20, 25, 30, 35, 40, 50, 55, 70]), toIns = r.chance(0.5), ans = toIns ? x : 2 * x, given = toIns ? 2 * x : x;
        const ch = mk(r, ans, [{ v: given, tag: 'geo_ar_same' }, { v: toIns ? 2 * given : given / 2, tag: 'geo_ar_wrongway' }, { v: 180 - ans, tag: 'geo_ar_supp' }, { v: 90 - ans, tag: 'geo_ar_90' }], fr);
        return {
          params: { kind, x, toIns }, stem: T(toIns ? ['O is the centre of a circle and A, B, C lie on it. The central angle ∠AOB equals ' + given + '°. What is the inscribed angle ∠ACB (C on the major arc), in degrees?', 'An arc AB of a circle subtends a central angle of ' + given + '°. What is the inscribed angle subtending the same arc from a point on the circle (in degrees)?'][w0] : ['O is the centre of a circle and A, B, C lie on it. The inscribed angle ∠ACB equals ' + given + '°. What is the central angle ∠AOB, in degrees?', 'An inscribed angle in a circle measures ' + given + '°. What is the central angle subtending the same arc (in degrees)?'][w0]), choices: ch,
          hint: T('An inscribed angle is half of the central angle on the same arc.', 'Вписанный угол вдвое меньше центрального, опирающегося на ту же дугу.'),
          sol: sl(toIns ? 'Inscribed = ½·' + given + '° = ' + ans + '°.' : 'Central = 2·' + given + '° = ' + ans + '°.', toIns ? 'Вписанный = ½·' + given + '° = ' + ans + '°.' : 'Центральный = 2·' + given + '° = ' + ans + '°.', [
            ['Inscribed angle theorem: inscribed angle = ½ × central angle on the same arc.', 'Теорема о вписанном угле: вписанный угол = ½ × центральный на той же дуге.'],
            [toIns ? 'Inscribed = ' + given + '° ÷ 2 = ' + ans + '°.' : 'Central = ' + given + '° × 2 = ' + ans + '°.', toIns ? 'Вписанный = ' + given + '° ÷ 2 = ' + ans + '°.' : 'Центральный = ' + given + '° × 2 = ' + ans + '°.'],
          ], [
            ['Decide which angle is bigger before computing: the central angle is always the bigger one (twice the inscribed).', 'Сначала решите, какой угол больше: центральный всегда больше (вдвое) вписанного.'],
            ['Special case: an inscribed angle on a diameter (central angle 180°) is 90°.', 'Частный случай: вписанный угол, опирающийся на диаметр (центральный 180°), равен 90°.'],
          ]),
        };
      }
      // sector-based kinds
      const pool = [[60, 6], [60, 12], [90, 2], [90, 4], [90, 6], [120, 3], [120, 6], [45, 4], [45, 8], [30, 6], [30, 12], [180, 2], [180, 5], [270, 2], [270, 4]];
      let th, rr;
      for (let i = 0; i < 200; i++) { [th, rr] = r.pick(pool); const aOK = M.isInt((th * rr) / 180), sOK = M.isInt((th * rr * rr) / 360); if (kind === 'arc' && aOK) break; if ((kind === 'sector' || kind === 'angle') && sOK) break; if (kind === 'sector_perim' && aOK) break; }
      const f = fig('Figure 1. A sector of a circle', BP.chart.geo([{ poly: [[0, 0], ...arc(0, 0, rr, 0, (th * Math.PI) / 180)], fill: FILL }, { label: [rr * 0.55, -rr * 0.12, 'r = ' + rr] }, { label: [rr * 0.22, rr * 0.12 + 0.3, th + '°'] }], { x0: -rr * 0.3, x1: rr * 1.2, y0: -rr * 1.15, y1: rr * 1.15 }, { width: 260, height: 240 }));
      const arcL = (th * rr) / 180, secA = (th * rr * rr) / 360;
      if (kind === 'arc') {
        const ch = mkP(r, [0, arcL], [[0, secA, 'geo_ar_area'], [0, arcL / 2, 'geo_ar_no2'], [0, arcL * 2, 'geo_ar_180'], [0, 2 * rr, 'geo_ar_full']]);
        return {
          params: { kind, th, rr }, stem: T(['A sector of a circle has radius ' + rr + ' cm and central angle ' + th + '°. What is the length of its arc (in cm)?', 'A circular pizza of radius ' + rr + ' cm is cut with a slice of ' + th + '° at the centre. How long is the crust of this slice (in cm)?'][w0]), fig: f, choices: ch,
          hint: T('The arc is the fraction θ/360 of the whole circumference 2πr.', 'Дуга — доля θ/360 от всей длины окружности 2πr.'),
          sol: sl('L = ' + th + '/360 · 2π·' + rr + ' = ' + cT(arcL) + '.', 'L = ' + th + '/360 · 2π·' + rr + ' = ' + cT(arcL) + '.', [
            ['Fraction of the circle: ' + th + '/360 = ' + fr(th / 360) + '.', 'Доля круга: ' + th + '/360 = ' + fr(th / 360) + '.'],
            ['Circumference: 2π·' + rr + ' = ' + cT(2 * rr) + '.', 'Длина окружности: 2π·' + rr + ' = ' + cT(2 * rr) + '.'],
            ['Arc = ' + fr(th / 360) + ' · ' + cT(2 * rr) + ' = ' + cT(arcL) + '.', 'Дуга = ' + fr(th / 360) + ' · ' + cT(2 * rr) + ' = ' + cT(arcL) + '.'],
          ], [
            ['An arc is a LENGTH, so r appears to the first power. The factor with r² belongs to the area of a sector.', 'Дуга — это ДЛИНА, поэтому r входит в первой степени. Множитель с r² относится к площади сектора.'],
            ['Check: for ' + th + '° = ' + fr(th / 360) + ' of the circle the arc is that fraction of the full circumference ' + cT(2 * rr) + '.', 'Проверка: ' + th + '° — это ' + fr(th / 360) + ' круга, значит дуга — такая же доля полной длины окружности ' + cT(2 * rr) + '.'],
          ]),
        };
      }
      if (kind === 'sector') {
        const ch = mkP(r, [0, secA], [[0, arcL, 'geo_ar_len'], [0, (th * rr) / 360, 'geo_ar_nosq'], [0, secA * 2, 'geo_ar_180'], [0, rr * rr, 'geo_ar_full']]);
        return {
          params: { kind, th, rr }, stem: T(['What is the area of a sector of a circle with radius ' + rr + ' cm and central angle ' + th + '° (in cm²)?', 'A sprinkler waters a sector of radius ' + rr + ' m with an opening angle of ' + th + '°. What area does it water (in m²)?'][w0]), fig: f, choices: ch,
          hint: T('Sector area = θ/360 × πr².', 'Площадь сектора = θ/360 × πr².'),
          sol: sl('A = ' + th + '/360 · π·' + rr + '² = ' + cT(secA) + '.', 'S = ' + th + '/360 · π·' + rr + '² = ' + cT(secA) + '.', [
            ['Fraction of the circle: ' + th + '/360 = ' + fr(th / 360) + '.', 'Доля круга: ' + th + '/360 = ' + fr(th / 360) + '.'],
            ['Full circle: π·' + rr + '² = ' + cT(rr * rr) + '.', 'Весь круг: π·' + rr + '² = ' + cT(rr * rr) + '.'],
            ['Sector = ' + fr(th / 360) + ' · ' + cT(rr * rr) + ' = ' + cT(secA) + '.', 'Сектор = ' + fr(th / 360) + ' · ' + cT(rr * rr) + ' = ' + cT(secA) + '.'],
          ], [
            ['The area of a part of a disc is the same fraction of the whole disc area as the angle is of 360°.', 'Площадь части круга составляет ту же долю площади всего круга, что и угол от 360°.'],
            ['Area has r², length has r: if your answer contains only r (like ' + cT((th * rr) / 360) + '), you have used the wrong power.', 'В площади r², в длине r: если в ответе только r (как ' + cT((th * rr) / 360) + '), вы взяли неверную степень.'],
          ]),
        };
      }
      if (kind === 'sector_perim') {
        const ch = mkP(r, [2 * rr, arcL], [[0, arcL, 'geo_ar_noradii'], [rr, arcL, 'geo_ar_oneradius'], [2 * rr, secA, 'geo_ar_areaper'], [2 * rr, 2 * rr, 'geo_ar_full']]);
        return {
          params: { kind, th, rr }, stem: T(['What is the perimeter of a sector of radius ' + rr + ' cm and central angle ' + th + '° (in cm)?', 'A slice of cake is a sector with radius ' + rr + ' cm and angle ' + th + '°. What is the total length of its boundary (in cm)?'][w0]), fig: f, choices: ch,
          hint: T('The boundary has two radii and one arc.', 'Граница состоит из двух радиусов и одной дуги.'),
          sol: sl('P = 2·' + rr + ' + ' + cT(arcL) + ' = ' + peT(2 * rr, arcL) + '.', 'P = 2·' + rr + ' + ' + cT(arcL) + ' = ' + peT(2 * rr, arcL) + '.', [
            ['Arc: ' + th + '/360 · 2π·' + rr + ' = ' + cT(arcL) + '.', 'Дуга: ' + th + '/360 · 2π·' + rr + ' = ' + cT(arcL) + '.'],
            ['Two radii: 2·' + rr + ' = ' + 2 * rr + '.', 'Два радиуса: 2·' + rr + ' = ' + 2 * rr + '.'],
            ['Perimeter = ' + peT(2 * rr, arcL) + '.', 'Периметр = ' + peT(2 * rr, arcL) + '.'],
          ], [
            ['The straight edges of a sector are two radii; people often remember only the arc.', 'Прямые стороны сектора — два радиуса; часто помнят только дугу.'],
            ['Never add an area to a length: the options mixing ' + cT((th * rr * rr) / 360) + ' with radii combine different quantities.', 'Нельзя складывать площадь с длиной: варианты, где ' + cT((th * rr * rr) / 360) + ' складывается с радиусами, смешивают разные величины.'],
          ]),
        };
      }
      // angle from the sector area
      const ch = mk(r, th, [{ v: th / 2, tag: 'geo_ar_half' }, { v: th * rr, tag: 'geo_ar_nosq2' }, { v: 360 - th, tag: 'geo_ar_compl' }, { v: 2 * th, tag: 'geo_ar_dbl' }], fr);
      const ff = fig('Figure 1. A sector of a circle', BP.chart.geo([{ poly: [[0, 0], ...arc(0, 0, rr, 0, (th * Math.PI) / 180)], fill: FILL }, { label: [rr * 0.55, -rr * 0.12, 'r = ' + rr] }, { label: [rr * 0.22, rr * 0.12 + 0.3, '?'] }], { x0: -rr * 0.3, x1: rr * 1.2, y0: -rr * 1.15, y1: rr * 1.15 }, { width: 260, height: 240 }));
      return {
        params: { kind, th, rr }, stem: T(['A sector of a circle of radius ' + rr + ' cm has area ' + cT(secA) + ' cm². What is its central angle (in degrees)?', 'A sector with radius ' + rr + ' has area ' + cT(secA) + '. How many degrees is its angle at the centre?'][w0]), fig: ff, choices: ch,
        hint: T('Compare the sector area with the area of the whole circle πr².', 'Сравните площадь сектора с площадью всего круга πr².'),
        sol: sl('Fraction = ' + cT(secA) + '/' + cT(rr * rr) + ' = ' + fr(th / 360) + ', angle = ' + th + '°.', 'Доля = ' + cT(secA) + '/' + cT(rr * rr) + ' = ' + fr(th / 360) + ', угол = ' + th + '°.', [
          ['Whole circle: π·' + rr + '² = ' + cT(rr * rr) + '.', 'Весь круг: π·' + rr + '² = ' + cT(rr * rr) + '.'],
          ['Fraction of the circle: ' + secA + '/' + rr * rr + ' = ' + fr(th / 360) + '.', 'Доля круга: ' + secA + '/' + rr * rr + ' = ' + fr(th / 360) + '.'],
          ['Angle = ' + fr(th / 360) + ' · 360° = ' + th + '°.', 'Угол = ' + fr(th / 360) + ' · 360° = ' + th + '°.'],
        ], [
          ['The fraction of the area equals the fraction of the angle: A_sector / A_circle = θ / 360°.', 'Доля площади равна доле угла: S_сектора / S_круга = θ / 360°.'],
          ['Use r² (not r) for the whole disc; and do not answer with the angle of the remaining part, 360° − θ.', 'Для всего круга берите r² (а не r) и не отвечайте углом оставшейся части, 360° − θ.'],
        ]),
      };
    },
    check(pr) {
      const { kind } = pr, P = Math.PI;
      if (kind === 'ins') {
        const { x, toIns } = pr, given = toIns ? 2 * x : x, ans = toIns ? given / 2 : given * 2;
        return { answer: ans, mistakes: { geo_ar_same: given, geo_ar_wrongway: toIns ? given * 2 : given / 2, geo_ar_supp: 180 - ans, geo_ar_90: 90 - ans } };
      }
      const { th, rr } = pr, frac = th / 360, circ = 2 * P * rr, disc = P * rr * rr;
      if (kind === 'arc') return { answer: frac * circ, mistakes: { geo_ar_area: frac * disc, geo_ar_no2: (th / 360) * P * rr, geo_ar_180: (th / 180) * circ, geo_ar_full: circ } };
      if (kind === 'sector') return { answer: frac * disc, mistakes: { geo_ar_len: frac * circ, geo_ar_nosq: frac * P * rr, geo_ar_180: (th / 180) * disc, geo_ar_full: disc } };
      if (kind === 'sector_perim') return { answer: 2 * rr + frac * circ, mistakes: { geo_ar_noradii: frac * circ, geo_ar_oneradius: rr + frac * circ, geo_ar_areaper: 2 * rr + frac * disc, geo_ar_full: 2 * rr + circ } };
      let ans = null; const A = frac * disc; for (let t = 5; t <= 355; t += 5) if (Math.abs((t / 360) * disc - A) < 1e-9) ans = t;
      return { answer: ans, mistakes: { geo_ar_half: (180 * A) / (P * rr * rr), geo_ar_nosq2: (360 * A) / (P * rr), geo_ar_compl: 360 - ans, geo_ar_dbl: 2 * ans } };
    },
  });

  // ---------------------------------------------------------------- geo.angles
  BP.mistake('geo_an_n180', 'used n·180° (forgot to subtract 2)', 'взяли n·180° (забыли вычесть 2)');
  BP.mistake('geo_an_n1', 'used (n − 1)·180°', 'взяли (n − 1)·180°');
  BP.mistake('geo_an_360', 'gave 360° (the sum of the exterior angles)', 'дали 360° (сумму внешних углов)');
  BP.mistake('geo_an_90', 'used (n − 2)·90°', 'взяли (n − 2)·90°');
  BP.mistake('geo_an_ext', 'gave the exterior angle 360°/n instead of the interior angle', 'дали внешний угол 360°/n вместо внутреннего');
  BP.mistake('geo_an_sum', 'gave the sum of all interior angles instead of one angle', 'дали сумму всех внутренних углов вместо одного угла');
  BP.mistake('geo_an_180n', 'used 180°/n', 'взяли 180°/n');
  BP.mistake('geo_an_n1d', 'used (n − 1)·180°/n', 'взяли (n − 1)·180°/n');
  BP.mistake('geo_an_minus2', 'forgot to add back the 2 (n − 2 instead of n)', 'забыли прибавить 2 (получили n − 2 вместо n)');
  BP.mistake('geo_an_plus2', 'added 2 once too often', 'прибавили 2 лишний раз');
  BP.mistake('geo_an_exta', 'gave the exterior angle instead of the number of sides', 'дали внешний угол вместо числа сторон');
  BP.mistake('geo_an_halfn', 'used 180° instead of 360° (half the number of sides)', 'использовали 180° вместо 360° (половина числа сторон)');
  BP.mistake('geo_an_pairs', 'counted all segments between vertices, n(n − 1)/2, sides included', 'посчитали все отрезки между вершинами n(n − 1)/2, включая стороны');
  BP.mistake('geo_an_nohalf', 'forgot to divide by 2 (each diagonal counted twice)', 'забыли поделить на 2 (каждая диагональ посчитана дважды)');
  BP.mistake('geo_an_onev', 'counted only the diagonals from one vertex, n − 3', 'посчитали лишь диагонали из одной вершины, n − 3');
  BP.mistake('geo_an_n2', 'used n(n − 2)/2', 'взяли n(n − 2)/2');
  BP.mistake('geo_an_intang', 'gave the adjacent interior angle instead of the exterior angle', 'дали смежный внутренний угол вместо внешнего');
  BP.mistake('geo_an_one', 'used only one of the two remote angles', 'использовали лишь один из двух внутренних углов, не смежных с внешним');
  BP.mistake('geo_an_reflex', 'gave the reflex angle 360° − x', 'дали угол, дополняющий до полного, 360° − x');
  BP.mistake('geo_an_all', 'gave 180° (sum of all three angles)', 'дали 180° (сумму трёх углов)');
  BP.mistake('geo_an_notdiv', 'forgot to divide by 2 (gave 180° − apex)', 'забыли поделить на 2 (дали 180° − вершинный угол)');
  BP.mistake('geo_an_halfapex', 'halved the apex angle', 'поделили вершинный угол пополам');
  BP.mistake('geo_an_onebase', 'subtracted only one base angle', 'вычли лишь один угол при основании');
  BP.mistake('geo_an_apex', 'gave the apex angle itself', 'дали сам вершинный угол');
  BP.mistake('geo_an_apexhalf', 'subtracted half of the apex angle from 180°', 'вычли из 180° половину вершинного угла');
  BP.mistake('geo_an_samebase', 'gave the base angle itself', 'дали сам угол при основании');
  BP.mistake('geo_an_90b', 'subtracted the base angle from 90° instead of subtracting twice from 180°', 'вычли угол при основании из 90° вместо двойного вычитания из 180°');
  BP.mistake('geo_an_2base', 'doubled instead of subtracting twice', 'удвоили вместо вычитания дважды');

  BP.register({
    id: 'geo.angles',
    topic: 'geometry',
    type: T('Angles in polygons and triangles', 'Углы многоугольников и треугольников'),
    make(r, diff) {
      const kind = r.pick(diff === 1 ? ['sum', 'regular', 'tri_ext', 'iso'] : diff === 2 ? ['regular', 'diag', 'sides_ext', 'tri_ext', 'iso'] : ['sides_int', 'diag', 'regular', 'sides_ext', 'iso']);
      const w0 = r.int(0, 2), NAME = { 5: 'pentagon', 6: 'hexagon', 7: 'heptagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon', 12: 'dodecagon' };
      if (kind === 'sum') {
        const n = r.pick([5, 6, 7, 8, 9, 10, 12]), ans = (n - 2) * 180;
        const ch = mk(r, ans, [{ v: n * 180, tag: 'geo_an_n180' }, { v: (n - 1) * 180, tag: 'geo_an_n1' }, { v: 360, tag: 'geo_an_360' }, { v: (n - 2) * 90, tag: 'geo_an_90' }], fr);
        return {
          params: { kind, n }, stem: T(['What is the sum of the interior angles of a convex ' + NAME[n] + ' (in degrees)?', 'A convex polygon has ' + n + ' sides. What is the sum of its interior angles, in degrees?', 'The polygon ' + (n === 12 ? 'of a clock face with 12 equal sides' : 'with ' + n + ' vertices') + ' is convex. What do its interior angles add up to (in degrees)?'][w0]), choices: ch,
          hint: T('Split the polygon into triangles from one vertex: there are n − 2 of them.', 'Разбейте многоугольник на треугольники из одной вершины: их n − 2.'),
          sol: sl('(n − 2)·180° = ' + (n - 2) + '·180° = ' + ans + '°.', '(n − 2)·180° = ' + (n - 2) + '·180° = ' + ans + '°.', [
            ['From one vertex draw all diagonals: the polygon splits into n − 2 = ' + (n - 2) + ' triangles.', 'Из одной вершины проведите все диагонали: многоугольник разбивается на n − 2 = ' + (n - 2) + ' треугольников.'],
            ['Each triangle has angle sum 180°.', 'В каждом треугольнике сумма углов 180°.'],
            ['Sum = ' + (n - 2) + '·180° = ' + ans + '°.', 'Сумма = ' + (n - 2) + '·180° = ' + ans + '°.'],
          ], [
            ['Check with a square: n = 4 gives 2·180° = 360°, as expected.', 'Проверка на квадрате: n = 4 даёт 2·180° = 360°, как и должно быть.'],
            ['360° is the sum of the EXTERIOR angles of any convex polygon, not of the interior ones.', '360° — сумма ВНЕШНИХ углов любого выпуклого многоугольника, а не внутренних.'],
          ]),
        };
      }
      if (kind === 'regular') {
        const n = r.pick([5, 6, 8, 9, 10, 12]), ans = ((n - 2) * 180) / n;
        const ch = mk(r, ans, [{ v: 360 / n, tag: 'geo_an_ext' }, { v: (n - 2) * 180, tag: 'geo_an_sum' }, { v: 180 / n, tag: 'geo_an_180n' }, { v: ((n - 1) * 180) / n, tag: 'geo_an_n1d' }], fr);
        return {
          params: { kind, n }, stem: T(['What is the size of each interior angle of a regular ' + NAME[n] + ' (in degrees)?', 'A regular polygon has ' + n + ' sides. How large is one of its interior angles, in degrees?', 'A tile is a regular ' + NAME[n] + '. What is the angle at each of its corners (in degrees)?'][w0]), choices: ch,
          hint: T('Exterior angle = 360°/n; the interior angle is 180° minus that.', 'Внешний угол = 360°/n; внутренний равен 180° минус он.'),
          sol: sl('Interior = 180° − 360°/' + n + ' = ' + ans + '°.', 'Внутренний = 180° − 360°/' + n + ' = ' + ans + '°.', [
            ['Exterior angle: 360°/' + n + ' = ' + 360 / n + '°.', 'Внешний угол: 360°/' + n + ' = ' + 360 / n + '°.'],
            ['Interior = 180° − ' + 360 / n + '° = ' + ans + '°.', 'Внутренний = 180° − ' + 360 / n + '° = ' + ans + '°.'],
            ['Check: sum = ' + n + '·' + ans + ' = ' + n * ans + ' = (' + n + ' − 2)·180°.', 'Проверка: сумма = ' + n + '·' + ans + ' = ' + n * ans + ' = (' + n + ' − 2)·180°.'],
          ], [
            ['Interior and exterior angles at a vertex are supplementary (add up to 180°); the exterior angles of a polygon always add up to 360°.', 'Внутренний и внешний углы при вершине смежные (в сумме 180°); внешние углы многоугольника всегда дают в сумме 360°.'],
            ['Dividing the total (n − 2)·180° by n is equivalent, but the exterior-angle route needs no big multiplication.', 'Деление суммы (n − 2)·180° на n равносильно, но через внешний угол не нужно умножать большие числа.'],
          ]),
        };
      }
      if (kind === 'sides_ext' || kind === 'sides_int') {
        const n = r.pick([6, 8, 10, 12, 18, 20, 24]), ext = 360 / n, inn = 180 - ext, isE = kind === 'sides_ext';
        const ch = mk(r, n, isE ? [{ v: 180 / ext, tag: 'geo_an_halfn' }, { v: n - 2, tag: 'geo_an_minus2' }, { v: n + 2, tag: 'geo_an_plus2' }, { v: inn, tag: 'geo_an_exta' }] : [{ v: n - 2, tag: 'geo_an_minus2' }, { v: n + 2, tag: 'geo_an_plus2' }, { v: ext, tag: 'geo_an_exta' }, { v: 180 / ext, tag: 'geo_an_halfn' }], fr);
        return {
          params: { kind, n }, stem: T(isE ? ['Each exterior angle of a regular polygon is ' + ext + '°. How many sides does the polygon have?', 'A regular polygon has exterior angles of ' + ext + '° each. What is the number of its sides?'][w0 % 2] : ['Each interior angle of a regular polygon is ' + inn + '°. How many sides does the polygon have?', 'A regular polygon has interior angles of ' + inn + '° each. What is the number of its sides?'][w0 % 2]), choices: ch,
          hint: T('Exterior angles add up to 360° and each is 180° minus the interior angle.', 'Внешние углы дают в сумме 360°, каждый равен 180° минус внутренний.'),
          sol: sl(isE ? 'n = 360°/' + ext + '° = ' + n + '.' : 'Exterior = 180° − ' + inn + '° = ' + ext + '°, n = 360°/' + ext + '° = ' + n + '.', isE ? 'n = 360°/' + ext + '° = ' + n + '.' : 'Внешний = 180° − ' + inn + '° = ' + ext + '°, n = 360°/' + ext + '° = ' + n + '.', [
            isE ? ['All exterior angles together make 360°.', 'Все внешние углы вместе дают 360°.'] : ['Exterior angle = 180° − ' + inn + '° = ' + ext + '°.', 'Внешний угол = 180° − ' + inn + '° = ' + ext + '°.'],
            ['n = 360° / ' + ext + '° = ' + n + '.', 'n = 360° / ' + ext + '° = ' + n + '.'],
            ['Check: a regular ' + n + '-gon has interior angle 180° − 360°/' + n + ' = ' + inn + '°.', 'Проверка: у правильного ' + n + '-угольника внутренний угол 180° − 360°/' + n + ' = ' + inn + '°.'],
          ], [
            ['The exterior angle is the quickest route to n because the exterior angles always add up to 360°, whatever n is.', 'Через внешний угол быстрее всего найти n, потому что внешние углы всегда дают 360° при любом n.'],
            ['Do not answer with the angle itself, and do not divide 180° by it: that gives half the number of sides.', 'Не отвечайте самим углом и не делите 180° на него: получится половина числа сторон.'],
          ]),
        };
      }
      if (kind === 'diag') {
        const n = r.pick([5, 6, 7, 8, 9, 10, 12]), ans = (n * (n - 3)) / 2;
        const ch = mk(r, ans, [{ v: (n * (n - 1)) / 2, tag: 'geo_an_pairs' }, { v: n * (n - 3), tag: 'geo_an_nohalf' }, { v: n - 3, tag: 'geo_an_onev' }, { v: (n * (n - 2)) / 2, tag: 'geo_an_n2' }], fr);
        return {
          params: { kind, n }, stem: T(['How many diagonals does a convex ' + NAME[n] + ' have?', 'A convex polygon has ' + n + ' vertices. How many diagonals can be drawn in it?', 'In a ' + NAME[n] + ', every pair of non-adjacent vertices is joined by a segment. How many segments is that?'][w0]), choices: ch,
          hint: T('From each vertex you can reach n − 3 other vertices by a diagonal; do not count each diagonal twice.', 'Из каждой вершины идёт n − 3 диагоналей; не считайте каждую диагональ дважды.'),
          sol: sl('n(n − 3)/2 = ' + n + '·' + (n - 3) + '/2 = ' + ans + '.', 'n(n − 3)/2 = ' + n + '·' + (n - 3) + '/2 = ' + ans + '.', [
            ['From one vertex there are ' + (n - 3) + ' diagonals (not to itself or its 2 neighbours).', 'Из одной вершины выходит ' + (n - 3) + ' диагоналей (не к ней самой и не к двум соседним).'],
            ['All vertices: ' + n + '·' + (n - 3) + ' = ' + n * (n - 3) + '.', 'Все вершины: ' + n + '·' + (n - 3) + ' = ' + n * (n - 3) + '.'],
            ['Each diagonal has two ends and was counted twice: ' + n * (n - 3) + '/2 = ' + ans + '.', 'У каждой диагонали два конца, и она посчитана дважды: ' + n * (n - 3) + '/2 = ' + ans + '.'],
          ], [
            ['Alternative: choose any 2 vertices, C(' + n + ', 2) = ' + (n * (n - 1)) / 2 + ' segments, and remove the ' + n + ' sides: ' + (n * (n - 1)) / 2 + ' − ' + n + ' = ' + ans + '.', 'Другой способ: любые 2 вершины — C(' + n + ', 2) = ' + (n * (n - 1)) / 2 + ' отрезков; вычитаем ' + n + ' сторон: ' + (n * (n - 1)) / 2 + ' − ' + n + ' = ' + ans + '.'],
            ['Check with a square: 4·1/2 = 2 diagonals.', 'Проверка на квадрате: 4·1/2 = 2 диагонали.'],
          ]),
        };
      }
      if (kind === 'tri_ext') {
        const a = r.int(3, 11) * 5, b = r.int(3, 12) * 5, c = 180 - a - b, ans = a + b;
        if (c <= 10) throw new Error('retry');
        const ch = mk(r, ans, [{ v: c, tag: 'geo_an_intang' }, { v: 180 - a, tag: 'geo_an_one' }, { v: 360 - ans, tag: 'geo_an_reflex' }, { v: 180, tag: 'geo_an_all' }], fr);
        return {
          params: { kind, a, b }, stem: T(['In triangle ABC, ∠A = ' + a + '° and ∠B = ' + b + '°. The side AC is extended beyond C. What is the exterior angle at C (in degrees)?', 'Two angles of a triangle measure ' + a + '° and ' + b + '°. What is the exterior angle at the third vertex (in degrees)?', 'In a triangle two interior angles are ' + a + '° and ' + b + '°. The exterior angle at the third vertex equals'][w0]), choices: ch,
          hint: T('An exterior angle equals the sum of the two non-adjacent interior angles.', 'Внешний угол равен сумме двух внутренних углов, не смежных с ним.'),
          sol: sl('Exterior = ' + a + '° + ' + b + '° = ' + ans + '°.', 'Внешний = ' + a + '° + ' + b + '° = ' + ans + '°.', [
            ['Third interior angle: 180° − ' + a + '° − ' + b + '° = ' + c + '°.', 'Третий внутренний угол: 180° − ' + a + '° − ' + b + '° = ' + c + '°.'],
            ['Exterior angle = 180° − ' + c + '° = ' + ans + '°.', 'Внешний угол = 180° − ' + c + '° = ' + ans + '°.'],
            ['Same as ' + a + '° + ' + b + '° = ' + ans + '°.', 'То же самое, что ' + a + '° + ' + b + '° = ' + ans + '°.'],
          ], [
            ['The exterior angle is supplementary to the adjacent interior angle (they form a straight line) and equals the sum of the two remote interior angles.', 'Внешний угол дополняет смежный внутренний до 180° (вместе они образуют прямую) и равен сумме двух не смежных с ним внутренних углов.'],
            ['Using the adjacent interior angle (' + c + '°) answers a different question.', 'Смежный внутренний угол (' + c + '°) — ответ на другой вопрос.'],
          ]),
        };
      }
      // isosceles triangle
      const toBase = r.chance(0.5), base = r.int(2, 8) * 10, apex = 180 - 2 * base, ap = r.int(3, 16) * 10;
      if (toBase) {
        const ans = (180 - ap) / 2;
        const ch = mk(r, ans, [{ v: 180 - ap, tag: 'geo_an_notdiv' }, { v: ap / 2, tag: 'geo_an_halfapex' }, { v: ap, tag: 'geo_an_apex' }, { v: 180 - ap / 2, tag: 'geo_an_apexhalf' }], fr);
        return {
          params: { kind, toBase, ap }, stem: T(['An isosceles triangle has an apex angle of ' + ap + '°. What is each of the base angles (in degrees)?', 'In an isosceles triangle ABC with AB = AC, ∠A = ' + ap + '°. What is ∠B (in degrees)?'][w0 % 2]), choices: ch,
          hint: T('The two base angles are equal and all angles add up to 180°.', 'Углы при основании равны, а сумма всех углов равна 180°.'),
          sol: sl('Base angle = (180° − ' + ap + '°)/2 = ' + ans + '°.', 'Угол при основании = (180° − ' + ap + '°)/2 = ' + ans + '°.', [
            ['The two base angles are equal; together they make 180° − ' + ap + '° = ' + (180 - ap) + '°.', 'Углы при основании равны; вместе они составляют 180° − ' + ap + '° = ' + (180 - ap) + '°.'],
            ['Each: ' + (180 - ap) + '°/2 = ' + ans + '°.', 'Каждый: ' + (180 - ap) + '°/2 = ' + ans + '°.'],
          ], [
            ['180° − apex is the sum of BOTH base angles: it must still be divided by 2.', '180° − вершинный угол — это сумма ОБОИХ углов при основании: её ещё нужно поделить на 2.'],
            ['Check: ' + ans + '° + ' + ans + '° + ' + ap + '° = 180°.', 'Проверка: ' + ans + '° + ' + ans + '° + ' + ap + '° = 180°.'],
          ]),
        };
      }
      const ans = apex;
      const ch = mk(r, ans, [{ v: 180 - base, tag: 'geo_an_onebase' }, { v: 2 * base, tag: 'geo_an_2base' }, { v: base, tag: 'geo_an_samebase' }, { v: 90 - base, tag: 'geo_an_90b' }], fr);
      return {
        params: { kind, toBase, base }, stem: T(['An isosceles triangle has base angles of ' + base + '° each. What is its apex angle (in degrees)?', 'In an isosceles triangle ABC with AB = AC, ∠B = ' + base + '°. What is ∠A (in degrees)?'][w0 % 2]), choices: ch,
        hint: T('Base angles are equal; the three angles add up to 180°.', 'Углы при основании равны; сумма трёх углов равна 180°.'),
        sol: sl('Apex = 180° − 2·' + base + '° = ' + ans + '°.', 'Вершинный угол = 180° − 2·' + base + '° = ' + ans + '°.', [
          ['Both base angles are ' + base + '°: together ' + 2 * base + '°.', 'Оба угла при основании по ' + base + '°: вместе ' + 2 * base + '°.'],
          ['Apex = 180° − ' + 2 * base + '° = ' + ans + '°.', 'Вершинный угол = 180° − ' + 2 * base + '° = ' + ans + '°.'],
        ], [
          ['Subtract BOTH base angles. Subtracting only one gives the sum of the other base angle and the apex.', 'Вычитайте ОБА угла при основании. Если вычесть один, получится сумма второго угла при основании и вершинного.'],
          ['Check: ' + base + '° + ' + base + '° + ' + ans + '° = 180°.', 'Проверка: ' + base + '° + ' + base + '° + ' + ans + '° = 180°.'],
        ]),
      };
    },
    check(pr) {
      const { kind } = pr;
      const polySum = (n) => { let s = 0; for (let i = 0; i < n - 2; i++) s += 180; return s; };
      if (kind === 'sum') { const { n } = pr; return { answer: polySum(n), mistakes: { geo_an_n180: n * 180, geo_an_n1: (n - 1) * 180, geo_an_360: 360, geo_an_90: (n - 2) * 90 } }; }
      if (kind === 'regular') { const { n } = pr; return { answer: polySum(n) / n, mistakes: { geo_an_ext: 360 / n, geo_an_sum: polySum(n), geo_an_180n: 180 / n, geo_an_n1d: ((n - 1) * 180) / n } }; }
      if (kind === 'sides_ext' || kind === 'sides_int') {
        const { n } = pr; let ans = null; for (let m = 3; m <= 60; m++) if (Math.abs(polySum(m) / m - (180 - 360 / n)) < 1e-9) ans = m;
        const ext = 360 / n;
        return kind === 'sides_ext' ? { answer: ans, mistakes: { geo_an_halfn: 180 / ext, geo_an_minus2: ans - 2, geo_an_plus2: ans + 2, geo_an_exta: 180 - ext } } : { answer: ans, mistakes: { geo_an_minus2: ans - 2, geo_an_plus2: ans + 2, geo_an_exta: ext, geo_an_halfn: 180 / ext } };
      }
      if (kind === 'diag') { const { n } = pr; let d = 0; for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) if (!(i === 0 && j === n - 1)) d++; return { answer: d, mistakes: { geo_an_pairs: (n * (n - 1)) / 2, geo_an_nohalf: n * (n - 3), geo_an_onev: n - 3, geo_an_n2: (n * (n - 2)) / 2 } }; }
      if (kind === 'tri_ext') { const { a, b } = pr; return { answer: 360 - (180 - a - b) - 180, mistakes: { geo_an_intang: 180 - a - b, geo_an_one: 180 - a, geo_an_reflex: 360 - a - b, geo_an_all: 180 } }; }
      if (pr.toBase) { const { ap } = pr; return { answer: (180 - ap) / 2, mistakes: { geo_an_notdiv: 180 - ap, geo_an_halfapex: ap / 2, geo_an_apex: ap, geo_an_apexhalf: 180 - ap / 2 } }; }
      const { base } = pr; return { answer: 180 - base - base, mistakes: { geo_an_onebase: 180 - base, geo_an_2base: 2 * base, geo_an_samebase: base, geo_an_90b: 90 - base } };
    },
  });
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
