/* SVG charts and HTML tables for generated data. Pure string builders (work in node too).
   Palette is print-friendly: navy, steel blue, ochre, grey, dark green. */
(function (BP) {
  'use strict';
  const PAL = ['#0b2a4a', '#6f8fb3', '#c9a227', '#9aa5b1', '#3d6b4f', '#8c4a3c'];
  const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const niceMax = (m) => {
    if (m <= 0) return 1;
    const p = Math.pow(10, Math.floor(Math.log10(m)));
    for (const k of [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (k * p >= m) return k * p;
    return 10 * p;
  };
  const svgOpen = (w, h) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" font-family="Helvetica, Arial, sans-serif" font-size="11">';
  const fmtTick = (v) => BP.fmt.num(v, 2);

  function legend(series, x, y) {
    let s = '';
    series.forEach((name, i) => {
      s += '<rect x="' + x + '" y="' + (y + i * 16) + '" width="10" height="10" fill="' + PAL[i % PAL.length] + '"/>';
      s += '<text x="' + (x + 15) + '" y="' + (y + 9 + i * 16) + '" fill="#1c2430">' + esc(name) + '</text>';
    });
    return s;
  }

  /** Grouped vertical bar chart. cats: x labels; series: [{name, data:[...]}]; opts: {unit, labels:true} */
  function bar(cats, series, opts = {}) {
    const W = opts.width || Math.max(360, 70 + cats.length * (22 * series.length + 26) + (series.length > 1 ? 110 : 0)), H = opts.height || 230;
    const plotR = W - (series.length > 1 ? 120 : 15), plotL = 46, top = 18, bot = H - 30;
    const mx = niceMax(Math.max(...series.flatMap((s) => s.data)));
    let s = svgOpen(W, H);
    for (let i = 0; i <= 5; i++) {
      const v = (mx * i) / 5, y = bot - ((bot - top) * i) / 5;
      s += '<line x1="' + plotL + '" x2="' + plotR + '" y1="' + y + '" y2="' + y + '" stroke="#e3e8ee"/>';
      s += '<text x="' + (plotL - 6) + '" y="' + (y + 4) + '" text-anchor="end" fill="#5d6878">' + fmtTick(v) + '</text>';
    }
    const gw = (plotR - plotL) / cats.length, bw = Math.min(26, (gw - 14) / series.length);
    cats.forEach((c, i) => {
      const gx = plotL + i * gw + (gw - bw * series.length) / 2;
      series.forEach((se, j) => {
        const v = se.data[i], h = ((bot - top) * v) / mx, x = gx + j * bw;
        s += '<rect x="' + x.toFixed(1) + '" y="' + (bot - h).toFixed(1) + '" width="' + (bw - 2).toFixed(1) + '" height="' + h.toFixed(1) + '" fill="' + PAL[j % PAL.length] + '"/>';
        if (opts.labels !== false) s += '<text x="' + (x + (bw - 2) / 2).toFixed(1) + '" y="' + (bot - h - 3).toFixed(1) + '" text-anchor="middle" font-size="10" fill="#1c2430">' + esc(BP.fmt.num(v, 2)) + '</text>';
      });
      s += '<text x="' + (plotL + i * gw + gw / 2).toFixed(1) + '" y="' + (bot + 16) + '" text-anchor="middle" fill="#1c2430">' + esc(c) + '</text>';
    });
    s += '<line x1="' + plotL + '" x2="' + plotR + '" y1="' + bot + '" y2="' + bot + '" stroke="#5d6878"/>';
    if (series.length > 1) s += legend(series.map((x) => x.name), plotR + 14, top);
    if (opts.unit) s += '<text x="' + plotL + '" y="10" fill="#5d6878">' + esc(opts.unit) + '</text>';
    return s + '</svg>';
  }

  /** Line chart with markers and value labels. */
  function line(cats, series, opts = {}) {
    const W = opts.width || Math.max(380, 80 + cats.length * 56 + (series.length > 1 ? 110 : 0)), H = opts.height || 230;
    const plotR = W - (series.length > 1 ? 120 : 20), plotL = 46, top = 18, bot = H - 30;
    const all = series.flatMap((s) => s.data);
    const mx = niceMax(Math.max(...all));
    let s = svgOpen(W, H);
    for (let i = 0; i <= 5; i++) {
      const v = (mx * i) / 5, y = bot - ((bot - top) * i) / 5;
      s += '<line x1="' + plotL + '" x2="' + plotR + '" y1="' + y + '" y2="' + y + '" stroke="#e3e8ee"/>';
      s += '<text x="' + (plotL - 6) + '" y="' + (y + 4) + '" text-anchor="end" fill="#5d6878">' + fmtTick(v) + '</text>';
    }
    const dx = (plotR - plotL - 20) / Math.max(1, cats.length - 1);
    const X = (i) => plotL + 10 + i * dx, Y = (v) => bot - ((bot - top) * v) / mx;
    series.forEach((se, j) => {
      const col = PAL[j % PAL.length];
      s += '<polyline fill="none" stroke="' + col + '" stroke-width="2"' + (j === 1 ? ' stroke-dasharray="5 3"' : '') + ' points="' + se.data.map((v, i) => X(i).toFixed(1) + ',' + Y(v).toFixed(1)).join(' ') + '"/>';
      se.data.forEach((v, i) => {
        s += '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(v).toFixed(1) + '" r="3.2" fill="' + col + '"/>';
        if (opts.labels !== false) s += '<text x="' + X(i).toFixed(1) + '" y="' + (Y(v) - 7).toFixed(1) + '" text-anchor="middle" font-size="10" fill="#1c2430">' + esc(BP.fmt.num(v, 2)) + '</text>';
      });
    });
    cats.forEach((c, i) => { s += '<text x="' + X(i).toFixed(1) + '" y="' + (bot + 16) + '" text-anchor="middle" fill="#1c2430">' + esc(c) + '</text>'; });
    s += '<line x1="' + plotL + '" x2="' + plotR + '" y1="' + bot + '" y2="' + bot + '" stroke="#5d6878"/>';
    if (series.length > 1) s += legend(series.map((x) => x.name), plotR + 14, top);
    if (opts.unit) s += '<text x="' + plotL + '" y="10" fill="#5d6878">' + esc(opts.unit) + '</text>';
    return s + '</svg>';
  }

  /** Pie chart with percentage labels in the legend. parts: [{name, value}] (values are percentages or counts) */
  function pie(parts, opts = {}) {
    const W = opts.width || 380, H = opts.height || 210, cx = 105, cy = 105, R = 88;
    const tot = parts.reduce((a, p) => a + p.value, 0);
    let a = -Math.PI / 2, s = svgOpen(W, H);
    parts.forEach((p, i) => {
      const b = a + (p.value / tot) * 2 * Math.PI;
      const x1 = cx + R * Math.cos(a), y1 = cy + R * Math.sin(a), x2 = cx + R * Math.cos(b), y2 = cy + R * Math.sin(b);
      s += '<path d="M' + cx + ' ' + cy + ' L' + x1.toFixed(2) + ' ' + y1.toFixed(2) + ' A' + R + ' ' + R + ' 0 ' + (b - a > Math.PI ? 1 : 0) + ' 1 ' + x2.toFixed(2) + ' ' + y2.toFixed(2) + 'Z" fill="' + PAL[i % PAL.length] + '" stroke="#fff" stroke-width="1.5"/>';
      a = b;
    });
    parts.forEach((p, i) => {
      s += '<rect x="215" y="' + (24 + i * 22) + '" width="11" height="11" fill="' + PAL[i % PAL.length] + '"/>';
      s += '<text x="232" y="' + (34 + i * 22) + '" fill="#1c2430">' + esc(p.name) + ' ' + esc(opts.labelFn ? opts.labelFn(p) : BP.fmt.num(p.value, 1) + (opts.suffix || '%')) + '</text>';
    });
    return s + '</svg>';
  }

  /** Horizontal stacked bar (100%) for composition questions. rows: [{name, parts:[...]}], partNames */
  function stacked(rows, partNames, opts = {}) {
    const W = opts.width || 460, rowH = 26, H = 40 + rows.length * (rowH + 10) + 20;
    const L = 90, Rr = W - 20;
    let s = svgOpen(W, H);
    rows.forEach((row, i) => {
      const y = 14 + i * (rowH + 10), tot = row.parts.reduce((a, b) => a + b, 0);
      let x = L;
      s += '<text x="' + (L - 8) + '" y="' + (y + 17) + '" text-anchor="end" fill="#1c2430">' + esc(row.name) + '</text>';
      row.parts.forEach((v, j) => {
        const w = ((Rr - L) * v) / tot;
        s += '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + w.toFixed(1) + '" height="' + rowH + '" fill="' + PAL[j % PAL.length] + '" stroke="#fff"/>';
        if (w > 26) s += '<text x="' + (x + w / 2).toFixed(1) + '" y="' + (y + 17) + '" text-anchor="middle" font-size="10" fill="' + (j === 2 || j === 3 ? '#1c2430' : '#fff') + '">' + esc(BP.fmt.num(v, 1) + (opts.suffix || '%')) + '</text>';
        x += w;
      });
    });
    const ly = 14 + rows.length * (rowH + 10) + 4;
    partNames.forEach((n, j) => {
      s += '<rect x="' + (L + j * 95) + '" y="' + ly + '" width="10" height="10" fill="' + PAL[j % PAL.length] + '"/><text x="' + (L + 14 + j * 95) + '" y="' + (ly + 9) + '" fill="#1c2430">' + esc(n) + '</text>';
    });
    return s + '</svg>';
  }

  /** HTML table. head: [..], rows: [[..], ..] */
  function table(head, rows) {
    return '<table class="dt"><thead><tr>' + head.map((h) => '<th>' + esc(h) + '</th>').join('') + '</tr></thead><tbody>' +
      rows.map((r) => '<tr>' + r.map((c, i) => (i === 0 ? '<th scope="row">' : '<td>') + esc(c) + (i === 0 ? '</th>' : '</td>')).join('') + '</tr>').join('') + '</tbody></table>';
  }

  /** Function graph on a grid. fns: [{f, name, dash}], range {x0,x1,y0,y1}; points: [{x,y,label}] */
  function plot(fns, range, opts = {}) {
    const W = opts.width || 300, H = opts.height || 260, pad = 22;
    const { x0, x1, y0, y1 } = range;
    const X = (x) => pad + ((x - x0) / (x1 - x0)) * (W - 2 * pad), Y = (y) => H - pad - ((y - y0) / (y1 - y0)) * (H - 2 * pad);
    let s = svgOpen(W, H);
    for (let gx = Math.ceil(x0); gx <= x1; gx++) s += '<line x1="' + X(gx).toFixed(1) + '" x2="' + X(gx).toFixed(1) + '" y1="' + Y(y0) + '" y2="' + Y(y1) + '" stroke="#eef1f5"/>';
    for (let gy = Math.ceil(y0); gy <= y1; gy++) s += '<line y1="' + Y(gy).toFixed(1) + '" y2="' + Y(gy).toFixed(1) + '" x1="' + X(x0) + '" x2="' + X(x1) + '" stroke="#eef1f5"/>';
    if (y0 <= 0 && y1 >= 0) s += '<line x1="' + X(x0) + '" x2="' + X(x1) + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '" stroke="#5d6878"/><text x="' + (X(x1) - 4) + '" y="' + (Y(0) - 5).toFixed(1) + '" text-anchor="end" fill="#5d6878">x</text>';
    if (x0 <= 0 && x1 >= 0) s += '<line y1="' + Y(y0) + '" y2="' + Y(y1) + '" x1="' + X(0).toFixed(1) + '" x2="' + X(0).toFixed(1) + '" stroke="#5d6878"/><text x="' + (X(0) + 5).toFixed(1) + '" y="' + (Y(y1) + 10) + '" fill="#5d6878">y</text>';
    if (opts.ticks !== false) {
      for (let gx = Math.ceil(x0); gx <= x1; gx++) if (gx && gx % (opts.tickStep || 1) === 0 && y0 <= 0 && y1 >= 0) s += '<text x="' + X(gx).toFixed(1) + '" y="' + (Y(0) + 12).toFixed(1) + '" text-anchor="middle" font-size="9" fill="#5d6878">' + BP.fmt.neg(gx) + '</text>';
      for (let gy = Math.ceil(y0); gy <= y1; gy++) if (gy && gy % (opts.tickStep || 1) === 0 && x0 <= 0 && x1 >= 0) s += '<text x="' + (X(0) - 4).toFixed(1) + '" y="' + (Y(gy) + 3).toFixed(1) + '" text-anchor="end" font-size="9" fill="#5d6878">' + BP.fmt.neg(gy) + '</text>';
    }
    fns.forEach((fn, j) => {
      let d = '', pen = false;
      const N = 240;
      for (let i = 0; i <= N; i++) {
        const x = x0 + ((x1 - x0) * i) / N, y = fn.f(x);
        if (!isFinite(y) || y < y0 - (y1 - y0) || y > y1 + (y1 - y0)) { pen = false; continue; }
        d += (pen ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(Math.max(y0 - 1, Math.min(y1 + 1, y))).toFixed(1);
        pen = true;
      }
      s += '<clipPath id="c' + j + '"><rect x="' + pad + '" y="' + pad + '" width="' + (W - 2 * pad) + '" height="' + (H - 2 * pad) + '"/></clipPath>';
      s += '<path d="' + d + '" fill="none" stroke="' + PAL[j % PAL.length] + '" stroke-width="2"' + (fn.dash ? ' stroke-dasharray="5 3"' : '') + ' clip-path="url(#c' + j + ')"/>';
      if (fn.name) s += '<text x="' + (W - pad) + '" y="' + (pad + 12 + j * 14) + '" text-anchor="end" fill="' + PAL[j % PAL.length] + '">' + esc(fn.name) + '</text>';
    });
    (opts.points || []).forEach((p) => {
      s += '<circle cx="' + X(p.x).toFixed(1) + '" cy="' + Y(p.y).toFixed(1) + '" r="3" fill="#0b2a4a"/>';
      if (p.label) s += '<text x="' + (X(p.x) + 6).toFixed(1) + '" y="' + (Y(p.y) - 6).toFixed(1) + '" fill="#0b2a4a">' + esc(p.label) + '</text>';
    });
    return s + '</svg>';
  }

  /** Simple geometry drawing: polygons/segments/circles in a unit box with labels. shapes: [{poly:[[x,y]..]}, {circle:[cx,cy,r]}, {seg:[[x,y],[x,y]], dash}, {label:[x,y,'text']}] */
  function geo(shapes, box, opts = {}) {
    const W = opts.width || 280, H = opts.height || 220, pad = 18;
    const { x0, x1, y0, y1 } = box;
    const k = Math.min((W - 2 * pad) / (x1 - x0), (H - 2 * pad) / (y1 - y0));
    const X = (x) => pad + (x - x0) * k, Y = (y) => H - pad - (y - y0) * k;
    let s = svgOpen(W, H);
    shapes.forEach((sh) => {
      if (sh.poly) s += '<polygon points="' + sh.poly.map((p) => X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1)).join(' ') + '" fill="' + (sh.fill || 'none') + '" stroke="#0b2a4a" stroke-width="1.6"/>';
      if (sh.circle) s += '<circle cx="' + X(sh.circle[0]).toFixed(1) + '" cy="' + Y(sh.circle[1]).toFixed(1) + '" r="' + (sh.circle[2] * k).toFixed(1) + '" fill="' + (sh.fill || 'none') + '" stroke="#0b2a4a" stroke-width="1.6"/>';
      if (sh.seg) s += '<line x1="' + X(sh.seg[0][0]).toFixed(1) + '" y1="' + Y(sh.seg[0][1]).toFixed(1) + '" x2="' + X(sh.seg[1][0]).toFixed(1) + '" y2="' + Y(sh.seg[1][1]).toFixed(1) + '" stroke="#0b2a4a" stroke-width="1.3"' + (sh.dash ? ' stroke-dasharray="4 3"' : '') + '/>';
      if (sh.label) s += '<text x="' + X(sh.label[0]).toFixed(1) + '" y="' + Y(sh.label[1]).toFixed(1) + '" text-anchor="middle" fill="#1c2430" font-size="12">' + esc(sh.label[2]) + '</text>';
    });
    return s + '</svg>';
  }

  /** Figure wrapper: {title, html} where html may contain svg and/or table */
  const figure = (title, ...parts) => ({ title, html: '<div class="figrow">' + parts.join('') + '</div>' });

  BP.chart = { bar, line, pie, stacked, table, plot, geo, figure, PAL, esc };
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
