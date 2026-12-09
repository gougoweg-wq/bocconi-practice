/* PDF export: BP.pdf.feedback(attempt, items, lang) and BP.pdf.printTest(items, spec, lang).
   Library: vendor/jspdf.umd.min.js (jsPDF 4.2.1, MIT), fonts: vendor/fonts/DejaVuSans(-Bold).ttf. Both are loaded
   lazily on the first export, so the main page stays light. Figures are SVG strings (charts.js): a small built-in
   renderer draws the subset used there (rect, line, circle, polyline, polygon, path M/L/A/Z, text), so svg2pdf is not needed.
   Works in browsers and in node (BP.pdf.configure({jsPDF, fonts}) injects the library and base64 fonts). */
(function (BP) {
  'use strict';
  const SRC = typeof document !== 'undefined' && document.currentScript ? document.currentScript.src : '';
  const VENDOR = SRC ? new URL('../vendor/', SRC).href : 'vendor/';

  // ---------- geometry / palette ----------
  const MM = 25.4 / 96, PT = 25.4 / 72;                       // px -> mm, pt -> mm
  const PG = { w: 210, h: 297, ml: 18, mr: 18, mt: 24, mb: 20 };
  const C = {
    navy: [11, 42, 74], ink: [28, 36, 48], grey: [93, 104, 120], line: [201, 209, 218], head: [232, 238, 245],
    ok: [30, 110, 50], okBg: [226, 240, 230], bad: [170, 35, 28], badBg: [250, 231, 228], amber: [150, 105, 0], pale: [246, 248, 251],
  };
  const FONT = 'DejaVu';

  // ---------- localisation ----------
  const TX = {
    en: {
      fbTitle: 'Bocconi Test: feedback report', testTitle: 'Online Bocconi Test: practice test',
      student: 'Student', date: 'Date', mode: 'Mode', seed: 'Seed', duration: 'Duration', violations: 'Violations',
      none: 'none', of: 'of', allowed: 'allowed', questions: 'questions',
      score: 'Score', rules: 'Scoring: +1 correct, 0 blank, −0.2 wrong (−0.33 for three-option critical-thinking questions).',
      threshold: 'Pass line', scaled: 'scaled to', above: 'Above the pass line', below: 'Below the pass line', short: 'Short by',
      bySection: 'Results by section', byTopic: 'Results by topic', section: 'Section', topic: 'Topic', total: 'Total',
      q: 'Q', correct: 'Correct', wrong: 'Wrong', blank: 'Blank', pts: 'Score', avg: 'Avg time, s',
      mistakes: 'Mistakes and diagnosis', noMistakes: 'No wrong answers.', frequent: 'Most frequent mistake types', skipped: 'Skipped',
      youChose: 'You chose', diag: 'Diagnosis', review: 'Question review', difficulty: 'Difficulty',
      yourAnswer: 'your answer', correctAnswer: 'correct answer', yourCorrect: 'your answer, correct', flagged: 'flagged',
      resCorrect: 'Correct', resWrong: 'Wrong', resBlank: 'Blank', time: 'time',
      solution: 'Solution', shortAns: 'Short', steps: 'Steps', detail: 'Explanation', options: 'Options', note: 'Your note',
      seePassage: 'Passage: see question', seeFigure: 'Figure: see question', refAbove: 'Refer to the figure above (question',
      page: 'Page', name: 'Name', instr: 'Calculators are not allowed. Mark one option per question.',
      key: 'Answer key', keyNote: 'Answer key (for the tutor).', time2: 'Time', min: 'min', unlimited: 'untimed',
      modes: { official: 'Official simulation', short25: 'Short test, 25 questions', short15: 'Short test, 15 questions', topic: 'Topic practice', adaptive: 'Adaptive practice', notebook: 'Mistake notebook' },
      mistakeLead: 'you get this if you ',
    },
    ru: {
      fbTitle: 'Bocconi Test: отчёт с разбором', testTitle: 'Online Bocconi Test: тренировочный тест',
      student: 'Ученик', date: 'Дата', mode: 'Режим', seed: 'Seed', duration: 'Длительность', violations: 'Нарушения',
      none: 'нет', of: 'из', allowed: 'отведено', questions: 'вопросов',
      score: 'Балл', rules: 'Правила: +1 за верный, 0 без ответа, −0,2 за неверный (−0,33 в вопросах критического мышления с тремя вариантами).',
      threshold: 'Проходной порог', scaled: 'пересчитан на', above: 'Выше порога', below: 'Ниже порога', short: 'Не хватает',
      bySection: 'Результаты по разделам', byTopic: 'Результаты по темам', section: 'Раздел', topic: 'Тема', total: 'Итого',
      q: 'Вопр.', correct: 'Верно', wrong: 'Неверно', blank: 'Пропуск', pts: 'Балл', avg: 'Ср. время, с',
      mistakes: 'Ошибки и диагноз', noMistakes: 'Неверных ответов нет.', frequent: 'Самые частые типы ошибок', skipped: 'Пропущено',
      youChose: 'Вы выбрали', diag: 'Диагноз', review: 'Разбор вопросов', difficulty: 'Сложность',
      yourAnswer: 'ваш ответ', correctAnswer: 'верный ответ', yourCorrect: 'ваш ответ, верно', flagged: 'отмечен',
      resCorrect: 'Верно', resWrong: 'Неверно', resBlank: 'Пропуск', time: 'время',
      solution: 'Решение', shortAns: 'Кратко', steps: 'Шаги', detail: 'Объяснение', options: 'Варианты', note: 'Ваша заметка',
      seePassage: 'Текст: см. вопрос', seeFigure: 'Рисунок: см. вопрос', refAbove: 'См. рисунок выше (вопрос',
      page: 'Стр.', name: 'Имя', instr: 'Калькулятор не разрешён. В каждом вопросе отметьте один вариант.',
      key: 'Ключ ответов', keyNote: 'Ключ ответов (для проверяющего).', time2: 'Время', min: 'мин', unlimited: 'без лимита',
      modes: { official: 'Официальная симуляция', short25: 'Короткий тест, 25 вопросов', short15: 'Короткий тест, 15 вопросов', topic: 'Тренировка по теме', adaptive: 'Адаптивная тренировка', notebook: 'Тетрадь ошибок' },
      mistakeLead: 'так получается, если вы ',
    },
  };

  // ---------- loading (lazy) ----------
  let injected = null, loadP = null;
  function toB64(buf) {
    const u = new Uint8Array(buf); let s = '';
    for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000));
    return btoa(s);
  }
  function loadScript(url) {
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = url; s.onload = res; s.onerror = () => rej(new Error('cannot load ' + url));
      document.head.appendChild(s);
    });
  }
  function load() {
    if (injected) return Promise.resolve(injected);
    if (!loadP) {
      loadP = (async () => {
        if (!(window.jspdf && window.jspdf.jsPDF)) await loadScript(VENDOR + 'jspdf.umd.min.js');
        const get = (f) => fetch(VENDOR + 'fonts/' + f).then((r) => { if (!r.ok) throw new Error('cannot load font ' + f); return r.arrayBuffer(); }).then(toB64);
        const [regular, bold] = await Promise.all([get('DejaVuSans.ttf'), get('DejaVuSans-Bold.ttf')]);
        return { jsPDF: window.jspdf.jsPDF, fonts: { regular, bold } };
      })();
      loadP.catch(() => { loadP = null; });
    }
    return loadP;
  }

  // ---------- drawing state ----------
  let D = null; // current jsPDF document (builds are synchronous once the library is loaded)
  const fc = (c) => D.setTextColor(c[0], c[1], c[2]);
  function setF(size, bold, color) { D.setFont(FONT, bold ? 'bold' : 'normal'); D.setFontSize(size); fc(color || C.ink); }
  const tw = (t, size, bold) => { setF(size, bold); return D.getTextWidth(t); };

  // ---------- inline text layout ----------
  /** runs: [{t, b, c}]; returns {lines:[{segs:[{t,b,c,w}], w}], lh, h, w, size} */
  function tokensOf(runs, size) {
    const toks = [];
    runs.forEach((r) => {
      String(r.t).split(/(\n)/).forEach((part) => {
        if (part === '\n') { toks.push({ nl: true }); return; }
        part.split(/( +)/).forEach((w) => { if (w !== '') toks.push({ t: w, b: !!r.b, c: r.c, sp: w.charAt(0) === ' ' }); });
      });
    });
    toks.forEach((k) => { if (!k.nl) k.w = tw(k.t, size, k.b); });
    return toks;
  }
  function layoutInline(runs, W, size, o) {
    o = o || {};
    const lh = size * PT * (o.lead || 1.38);
    const toks = tokensOf(runs, size);
    const lines = []; let cur = { segs: [], w: 0 };
    const add = (t, b, c, w) => {
      const l = cur.segs[cur.segs.length - 1];
      if (l && l.b === b && l.c === c) { l.t += t; l.w += w; } else cur.segs.push({ t, b, c, w });
      cur.w += w;
    };
    const brk = () => {
      while (cur.segs.length && /^ +$/.test(cur.segs[cur.segs.length - 1].t)) cur.w -= cur.segs.pop().w;
      lines.push(cur); cur = { segs: [], w: 0 };
    };
    toks.forEach((k) => {
      if (k.nl) { brk(); return; }
      if (k.sp) { if (cur.w > 0) add(k.t, k.b, k.c, k.w); return; }
      if (cur.w + k.w > W + 1e-6 && cur.w > 0) brk();
      if (k.w > W) { // very long word: split by characters
        let piece = '';
        for (const ch of k.t) {
          if (tw(piece + ch, size, k.b) > W && piece) { add(piece, k.b, k.c, tw(piece, size, k.b)); brk(); piece = ''; }
          piece += ch;
        }
        if (piece) add(piece, k.b, k.c, tw(piece, size, k.b));
      } else add(k.t, k.b, k.c, k.w);
    });
    brk();
    if (lines.length > 1 && !lines[lines.length - 1].segs.length) lines.pop();
    const w = Math.max.apply(null, lines.map((l) => l.w).concat([0]));
    const base = (lh - size * PT) / 2 + size * PT * 0.8;
    const drawLine = (x, y, i, align, ww) => {
      const l = lines[i]; let cx = x + (align === 'center' ? (ww - l.w) / 2 : align === 'right' ? ww - l.w : 0);
      l.segs.forEach((s) => { setF(size, s.b, s.c || o.color); D.text(s.t, cx, y + base); cx += s.w; });
    };
    return {
      lines, lh, size, w, h: lines.length * lh,
      drawLine,
      draw(x, y, align, ww) { for (let i = 0; i < lines.length; i++) drawLine(x, y + i * lh, i, align, ww); },
    };
  }
  /** "text with <b>bold</b> and <br>" -> runs (only used for item strings) */
  function markup(s, bold, color) {
    const runs = []; let b = !!bold;
    String(s == null ? '' : s).split(/(<\/?b>|<br\s*\/?>)/).forEach((p) => {
      if (p === '<b>') b = true; else if (p === '</b>') b = !!bold; else if (/^<br/.test(p)) runs.push({ t: '\n', b });
      else if (p) runs.push({ t: p, b, c: color });
    });
    return runs;
  }
  function paragraph(runs, W, size, o) {
    o = o || {};
    const L = layoutInline(typeof runs === 'string' ? markup(runs, o.bold, o.runColor) : runs, W - (o.indent || 0), size, o);
    const gap = o.gap || 0;
    return { w: L.w + (o.indent || 0), h: L.h + gap, L, draw(x, y) { L.draw(x + (o.indent || 0), y, o.align, W - (o.indent || 0)); } };
  }

  // ---------- html mini parser (for figure/passage markup) ----------
  const VOID = { br: 1, line: 1, rect: 1, circle: 1, polyline: 1, polygon: 1, path: 1, hr: 1, img: 1, ellipse: 1 };
  const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
  const decode = (s) => s.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (m, e) => {
    if (e[0] === '#') { const n = e[1] === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return isNaN(n) ? m : String.fromCodePoint(n); }
    return ENT[e] !== undefined ? ENT[e] : m;
  });
  function parseHtml(html) {
    const root = { tag: '#root', attrs: {}, children: [] }, stack = [root];
    const re = /<(\/?)([a-zA-Z][a-zA-Z0-9]*)([^<>]*?)(\/?)>|([^<]+)/g; let m;
    while ((m = re.exec(html))) {
      const top = stack[stack.length - 1];
      if (m[5] !== undefined) { top.children.push({ tag: '#text', text: decode(m[5]) }); continue; }
      const tag = m[2].toLowerCase();
      if (m[1]) { for (let i = stack.length - 1; i > 0; i--) if (stack[i].tag === tag) { stack.length = i; break; } continue; }
      const attrs = {}; String(m[3]).replace(/([a-zA-Z][a-zA-Z0-9:-]*)="([^"]*)"/g, (_, k, v) => { attrs[k] = decode(v); });
      const node = { tag, attrs, children: [] }; top.children.push(node);
      if (!VOID[tag] && !m[4]) stack.push(node);
    }
    return root.children;
  }
  const textOf = (n) => (n.tag === '#text' ? n.text : n.children.map(textOf).join(''));
  const INLINE = { '#text': 1, b: 1, strong: 1, i: 1, em: 1, span: 1, sub: 1, sup: 1, br: 1, a: 1 };
  function inlineRuns(nodes, bold, out) {
    out = out || [];
    nodes.forEach((n) => {
      if (n.tag === '#text') out.push({ t: n.text.replace(/\s+/g, ' '), b: bold });
      else if (n.tag === 'br') out.push({ t: '\n', b: bold });
      else inlineRuns(n.children, bold || n.tag === 'b' || n.tag === 'strong', out);
    });
    return out;
  }

  // ---------- svg ----------
  function colorOf(s) {
    if (!s || s === 'none' || s === 'transparent') return null;
    s = String(s).trim().toLowerCase();
    if (s === 'white') return [255, 255, 255]; if (s === 'black') return [0, 0, 0];
    let m = s.match(/^#([0-9a-f]{3})$/); if (m) return m[1].split('').map((h) => parseInt(h + h, 16));
    m = s.match(/^#([0-9a-f]{6})$/); if (m) return [0, 2, 4].map((i) => parseInt(m[1].substr(i, 2), 16));
    m = s.match(/^rgb\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/); if (m) return [+m[1], +m[2], +m[3]];
    return [0, 0, 0];
  }
  /** flatten an SVG arc to points (SVG spec F.6.5) */
  function arcPoints(x1, y1, rx, ry, phiDeg, fa, fs, x2, y2) {
    if (rx === 0 || ry === 0 || (x1 === x2 && y1 === y2)) return [[x2, y2]];
    rx = Math.abs(rx); ry = Math.abs(ry);
    const phi = (phiDeg * Math.PI) / 180, cp = Math.cos(phi), sp = Math.sin(phi);
    const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2, x1p = cp * dx + sp * dy, y1p = -sp * dx + cp * dy;
    const lam = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
    if (lam > 1) { const s = Math.sqrt(lam); rx *= s; ry *= s; }
    const num = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p, den = rx * rx * y1p * y1p + ry * ry * x1p * x1p;
    const co = (fa === fs ? -1 : 1) * Math.sqrt(Math.max(0, num / den));
    const cxp = (co * rx * y1p) / ry, cyp = (-co * ry * x1p) / rx;
    const cx = cp * cxp - sp * cyp + (x1 + x2) / 2, cy = sp * cxp + cp * cyp + (y1 + y2) / 2;
    const ang = (ux, uy, vx, vy) => { const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy); return a; };
    const th1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
    let dth = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
    if (!fs && dth > 0) dth -= 2 * Math.PI; else if (fs && dth < 0) dth += 2 * Math.PI;
    const n = Math.max(2, Math.ceil(Math.abs(dth) / (Math.PI / 36))), pts = [];
    for (let i = 1; i <= n; i++) {
      const t = th1 + (dth * i) / n, ex = rx * Math.cos(t), ey = ry * Math.sin(t);
      pts.push([cp * ex - sp * ey + cx, sp * ex + cp * ey + cy]);
    }
    return pts;
  }
  /** path data (absolute M L H V A Z) -> [{pts:[[x,y]...], closed}] */
  function pathSubs(d) {
    const toks = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi) || [], subs = []; let cur = null, i = 0, cmd = '', x = 0, y = 0;
    const num = () => parseFloat(toks[i++]);
    while (i < toks.length) {
      if (/[A-Za-z]/.test(toks[i])) cmd = toks[i++];
      switch (cmd.toUpperCase()) {
        case 'M': x = num(); y = num(); cur = { pts: [[x, y]], closed: false }; subs.push(cur); cmd = cmd === 'm' ? 'l' : 'L'; break;
        case 'L': x = num(); y = num(); cur.pts.push([x, y]); break;
        case 'H': x = num(); cur.pts.push([x, y]); break;
        case 'V': y = num(); cur.pts.push([x, y]); break;
        case 'A': { const rx = num(), ry = num(), ph = num(), fa = num(), fs = num(), ex = num(), ey = num(); arcPoints(x, y, rx, ry, ph, fa, fs, ex, ey).forEach((p) => cur.pts.push(p)); x = ex; y = ey; break; }
        case 'Z': if (cur) { cur.closed = true; x = cur.pts[0][0]; y = cur.pts[0][1]; } break;
        default: i++;
      }
    }
    return subs;
  }
  const SVG_FONT_SHRINK = 0.9; // DejaVu is wider than Helvetica
  function svgBlock(node, maxW) {
    const w = parseFloat(node.attrs.width) || 300, h = parseFloat(node.attrs.height) || 200;
    const k = Math.min(MM, maxW / w), baseFs = parseFloat(node.attrs['font-size']) || 11;
    const draw = (x, y) => {
      const X = (v) => x + parseFloat(v) * k, Y = (v) => y + parseFloat(v) * k;
      const walk = (n) => {
        const a = n.attrs;
        if (n.tag === 'clippath' || n.tag === 'defs') return;
        if (n.tag === 'text') {
          const col = colorOf(a.fill === undefined ? '#000' : a.fill); if (!col) return;
          const size = (parseFloat(a['font-size']) || baseFs) * k / PT * SVG_FONT_SHRINK;
          setF(size, false, col);
          D.text(textOf(n).replace(/\s+/g, ' ').trim(), X(a.x || 0), Y(a.y || 0), { align: a['text-anchor'] === 'middle' ? 'center' : a['text-anchor'] === 'end' ? 'right' : 'left' });
          return;
        }
        if (!/^(rect|line|circle|polyline|polygon|path)$/.test(n.tag)) { n.children.forEach(walk); return; }
        const clipRef = a['clip-path'] && a['clip-path'].match(/url\(#([^)]+)\)/), clip = clipRef && clips[clipRef[1]];
        if (clip) { D.saveGraphicsState(); D.rect(X(clip.x || 0), Y(clip.y || 0), parseFloat(clip.width) * k, parseFloat(clip.height) * k, null); D.clip(); D.discardPath(); }
        const fill = n.tag === 'line' ? null : colorOf(a.fill === undefined ? '#000' : a.fill), stroke = colorOf(a.stroke);
        if (!fill && !stroke) return;
        const style = fill && stroke ? 'FD' : fill ? 'F' : 'S';
        if (fill) D.setFillColor(fill[0], fill[1], fill[2]);
        if (stroke) { D.setDrawColor(stroke[0], stroke[1], stroke[2]); D.setLineWidth(Math.max(0.05, (parseFloat(a['stroke-width']) || 1) * k)); }
        const dash = a['stroke-dasharray'] ? a['stroke-dasharray'].split(/[ ,]+/).map((v) => parseFloat(v) * k).filter((v) => v > 0) : null;
        if (dash && dash.length) D.setLineDashPattern(dash, 0);
        const poly = (pts, closed) => {
          if (pts.length < 2) return;
          const d = []; for (let i = 1; i < pts.length; i++) d.push([(pts[i][0] - pts[i - 1][0]) * k, (pts[i][1] - pts[i - 1][1]) * k]);
          D.lines(d, X(pts[0][0]), Y(pts[0][1]), [1, 1], style, closed);
        };
        if (n.tag === 'rect') { const rw = parseFloat(a.width) * k, rh = parseFloat(a.height) * k; if (rw > 0 && rh > 0) D.rect(X(a.x || 0), Y(a.y || 0), rw, rh, style); }
        else if (n.tag === 'line') D.line(X(a.x1 || 0), Y(a.y1 || 0), X(a.x2 || 0), Y(a.y2 || 0), 'S');
        else if (n.tag === 'circle') D.circle(X(a.cx || 0), Y(a.cy || 0), parseFloat(a.r) * k, style);
        else if (n.tag === 'polyline' || n.tag === 'polygon') {
          const nums = (a.points || '').trim().split(/[ ,]+/).map(parseFloat), pts = [];
          for (let i = 0; i + 1 < nums.length; i += 2) pts.push([nums[i], nums[i + 1]]);
          poly(pts, n.tag === 'polygon');
        } else pathSubs(a.d || '').forEach((s) => poly(s.pts, s.closed));
        if (dash && dash.length) D.setLineDashPattern([], 0);
        if (clip) D.restoreGraphicsState();
      };
      const clips = {};
      (function find(m) { (m.children || []).forEach((c) => { if (c.tag === 'clippath') { const r = (c.children || []).find((q) => q.tag === 'rect'); if (r) clips[c.attrs.id] = r.attrs; } else find(c); }); })(node);
      D.setLineWidth(0.2);
      node.children.forEach(walk);
    };
    return { w: w * k, h: h * k + 1, draw };
  }

  // ---------- html blocks ----------
  function vstack(blocks, gap) {
    gap = gap || 0;
    const h = blocks.reduce((s, b) => s + b.h, 0) + gap * Math.max(0, blocks.length - 1);
    return { w: Math.max.apply(null, blocks.map((b) => b.w).concat([0])), h, draw(x, y) { blocks.forEach((b) => { b.draw(x, y); y += b.h + gap; }); } };
  }
  function hflow(blocks, W, gap) {
    const rows = []; let row = { items: [], w: 0, h: 0 };
    blocks.forEach((b) => {
      if (row.items.length && row.w + gap + b.w > W + 1e-6) { rows.push(row); row = { items: [], w: 0, h: 0 }; }
      row.w += (row.items.length ? gap : 0) + b.w; row.h = Math.max(row.h, b.h); row.items.push(b);
    });
    if (row.items.length) rows.push(row);
    return {
      w: Math.max.apply(null, rows.map((r) => r.w).concat([0])), h: rows.reduce((s, r) => s + r.h, 0) + gap * Math.max(0, rows.length - 1),
      draw(x, y) { rows.forEach((r) => { let cx = x; r.items.forEach((b) => { b.draw(cx, y); cx += b.w + gap; }); y += r.h + gap; }); },
    };
  }
  function tableBlock(node, W) {
    const size = 8.8, pad = 1.6, padV = 1.2;
    const rowsN = []; (function collect(n) { n.children.forEach((c) => { if (c.tag === 'tr') rowsN.push(c); else collect(c); }); })(node);
    const rows = rowsN.map((tr, ri) => tr.children.filter((c) => c.tag === 'th' || c.tag === 'td').map((c) => ({
      runs: inlineRuns(c.children, c.tag === 'th'), head: c.tag === 'th' && ri === 0,
    })));
    const nc = Math.max.apply(null, rows.map((r) => r.length).concat([1]));
    const nat = new Array(nc).fill(0), mn = new Array(nc).fill(0);
    rows.forEach((r) => r.forEach((c, j) => {
      const t = tokensOf(c.runs, size); let line = 0, longest = 0;
      t.forEach((k) => { if (k.nl) { nat[j] = Math.max(nat[j], line); line = 0; } else { line += k.w; if (!k.sp) longest = Math.max(longest, k.w); } });
      nat[j] = Math.max(nat[j], line); mn[j] = Math.max(mn[j], longest);
    }));
    let cw = nat.map((v) => v + 2 * pad + 0.5);
    if (cw.reduce((s, v) => s + v, 0) > W) {
      const mins = mn.map((v) => v + 2 * pad + 0.5); let avail = W - mins.reduce((s, v) => s + v, 0);
      if (avail < 0) { const sc = W / mins.reduce((s, v) => s + v, 0); cw = mins.map((v) => v * sc); } else {
        const extra = cw.map((v, j) => Math.max(0, v - mins[j])), se = extra.reduce((s, v) => s + v, 0) || 1;
        cw = mins.map((v, j) => v + (avail * extra[j]) / se);
      }
    }
    const lays = rows.map((r) => r.map((c, j) => layoutInline(c.runs, cw[j] - 2 * pad, size, { color: C.ink })));
    const rh = lays.map((r) => Math.max.apply(null, r.map((l) => l.h).concat([0])) + 2 * padV);
    const centre = nat.map((v) => v + 2 * pad <= 28);
    const tot = cw.reduce((s, v) => s + v, 0), H = rh.reduce((s, v) => s + v, 0);
    return {
      w: tot, h: H + 1.5,
      draw(x, y) {
        D.setLineWidth(0.15); D.setDrawColor(C.line[0], C.line[1], C.line[2]);
        rows.forEach((r, i) => {
          let cx = x;
          r.forEach((c, j) => {
            if (c.head) { D.setFillColor(C.head[0], C.head[1], C.head[2]); D.rect(cx, y, cw[j], rh[i], 'FD'); } else D.rect(cx, y, cw[j], rh[i], 'S');
            const l = lays[i][j], single = l.lines.length === 1;
            l.draw(cx + pad, y + padV + (rh[i] - 2 * padV - l.h) / 2, single && (centre[j] && j > 0) ? 'center' : 'left', cw[j] - 2 * pad);
            cx += cw[j];
          });
          y += rh[i];
        });
      },
    };
  }
  /** html nodes -> array of blocks (each {w,h,draw}) fitted into width W */
  function htmlBlocks(nodes, W, size) {
    size = size || 9.5;
    const out = []; let buf = [];
    const flush = () => {
      if (buf.length) {
        const runs = inlineRuns(buf, false);
        if (runs.some((r) => r.t.trim() || r.t === '\n')) { runs[0].t = runs[0].t.replace(/^ +/, ''); out.push(paragraph(runs, W, size, { gap: 1.2 })); }
        buf = [];
      }
    };
    nodes.forEach((n) => {
      if (INLINE[n.tag]) { buf.push(n); return; }
      flush();
      if (n.tag === 'svg') out.push(svgBlock(n, W));
      else if (n.tag === 'table') out.push(tableBlock(n, W));
      else if (n.tag === 'p') out.push(paragraph(inlineRuns(n.children, false), W, size, { gap: 1.6 }));
      else if (n.tag === 'ul' || n.tag === 'ol') {
        let k = 0;
        n.children.filter((c) => c.tag === 'li').forEach((li) => {
          k++; const p = paragraph(inlineRuns(li.children, false), W, size, { indent: 5, gap: 0.6 });
          out.push({ w: p.w, h: p.h, draw(x, y) { setF(size, false); D.text(n.tag === 'ol' ? k + '.' : '•', x + 1.2, y + (p.L.lh - size * PT) / 2 + size * PT * 0.8); p.draw(x, y); } });
        });
      } else if (n.tag === 'div' || n.tag === 'section') {
        if ((n.attrs.class || '').indexOf('figrow') >= 0) {
          const cells = n.children.filter((c) => c.tag !== '#text' || c.text.trim()).map((c) => {
            if (c.tag === 'svg') return svgBlock(c, W);
            const svgs = []; (function f(m) { (m.children || []).forEach((q) => { if (q.tag === 'svg') svgs.push(q); else f(q); }); })(c);
            const cellW = svgs.length ? Math.min(W, Math.max.apply(null, svgs.map((s) => svgBlock(s, W).w))) : W;
            return vstack(htmlBlocks(c.tag === 'div' ? c.children : [c], cellW, size), 0);
          });
          out.push(hflow(cells, W, 5));
        } else out.push(vstack(htmlBlocks(n.children, W, size), 0));
      } else if (n.tag !== '#text') out.push(vstack(htmlBlocks(n.children, W, size), 0));
    });
    flush();
    return out;
  }
  const figBlocks = (fig, W) => (fig && fig.html ? htmlBlocks(parseHtml(fig.html), W) : []);

  // ---------- page flow ----------
  function newFlow() {
    const f = { y: PG.mt, x: PG.ml, W: PG.w - PG.ml - PG.mr, bottom: PG.h - PG.mb, top: PG.mt };
    f.room = () => f.bottom - f.y;
    f.newPage = () => { D.addPage(); f.y = f.top; };
    f.ensure = (h) => { if (f.y + h > f.bottom + 1e-6 && f.y > f.top + 1e-6) f.newPage(); };
    f.gap = (h) => { if (f.y > f.top + 1e-6) f.y += h; };
    f.put = (b, x) => { f.ensure(b.h); b.draw(x === undefined ? f.x : x, f.y); f.y += b.h; };
    /** paragraph that may continue on the next page, line by line */
    f.flow = (p, x) => {
      const L = p.L; x = (x === undefined ? f.x : x) + (p.indent || 0);
      f.ensure(Math.min(L.h, L.lh * 2));
      for (let i = 0; i < L.lines.length; i++) { if (f.y + L.lh > f.bottom + 1e-6) f.newPage(); L.drawLine(x, f.y, i); f.y += L.lh; }
      f.y += p.gap || 0;
    };
    return f;
  }
  const textP = (s, W, size, o) => { const p = paragraph(s, W, size, o); p.indent = (o && o.indent) || 0; p.gap = (o && o.gap) || 0; return p; };
  const dot = (x) => { x = clean(x).replace(/\s+$/, ''); return /[.!?»…]$/.test(x) ? x : x + '.'; };
  function heading(f, text, size, color, rule, need) {
    const p = textP(text, f.W, size, { bold: true, runColor: color || C.navy, gap: 0 });
    f.ensure(p.h + (need || 14)); f.gap(3);
    f.put(p);
    if (rule !== false) { D.setDrawColor(C.navy[0], C.navy[1], C.navy[2]); D.setLineWidth(0.3); D.line(f.x, f.y + 0.6, f.x + f.W, f.y + 0.6); f.y += 2.2; }
  }

  // ---------- shared helpers ----------
  const pad2 = (n) => (n < 10 ? '0' : '') + n;
  function ymd(ts) { const d = ts ? new Date(ts) : new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function dmy(ts, lang) { const d = ts ? new Date(ts) : new Date(); return lang === 'ru' ? pad2(d.getDate()) + '.' + pad2(d.getMonth() + 1) + '.' + d.getFullYear() : ymd(ts); }
  const mmss = (sec) => Math.floor(sec / 60) + ':' + pad2(Math.round(sec % 60));
  const num2 = (x, lang) => { const s = BP.fmt.fixed(x, 2); return lang === 'ru' ? s.replace('.', ',') : s; };
  const secName = (k, lang) => (BP.SECTIONS[k] ? BP.SECTIONS[k][lang] : k);
  const topName = (k, lang) => (BP.TOPICS[k] ? BP.TOPICS[k].name[lang] : k);
  const tr = (T, lang) => (T && typeof T === 'object' ? (T[lang] !== undefined ? T[lang] : T.en) : T == null ? '' : String(T));
  const clean = (s) => String(s == null ? '' : s).replace(/[​-‍﻿]/g, '');
  function newDoc(deps, title) {
    const doc = new deps.jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
    doc.addFileToVFS('DejaVuSans.ttf', deps.fonts.regular); doc.addFont('DejaVuSans.ttf', FONT, 'normal');
    doc.addFileToVFS('DejaVuSans-Bold.ttf', deps.fonts.bold); doc.addFont('DejaVuSans-Bold.ttf', FONT, 'bold');
    doc.setFont(FONT, 'normal');
    doc.setProperties({ title, creator: 'Bocconi Test Prep' });
    D = doc; return doc;
  }
  /** running header/footer on every page */
  function decorate(left, right, footL, t) {
    const n = D.getNumberOfPages();
    for (let p = 1; p <= n; p++) {
      D.setPage(p);
      setF(8, false, C.grey);
      D.text(left, PG.ml, 12); D.text(right, PG.w - PG.mr, 12, { align: 'right' });
      D.setDrawColor(C.line[0], C.line[1], C.line[2]); D.setLineWidth(0.2);
      D.line(PG.ml, 14, PG.w - PG.mr, 14); D.line(PG.ml, PG.h - 14, PG.w - PG.mr, PG.h - 14);
      D.text(footL, PG.ml, PG.h - 9.5); D.text(t.page + ' ' + p + ' / ' + n, PG.w - PG.mr, PG.h - 9.5, { align: 'right' });
    }
  }
  /** question header + stem + figure + options as one unit; returns the list of blocks */
  function optionBlock(letter, text, W, st) {
    const col = st === 'ok' ? C.ok : st === 'bad' ? C.bad : C.ink;
    const lead = 7;
    const runs = markup(clean(text), st === 'ok');
    const p = paragraph(runs, W - lead - 2, 9.8, { color: col, lead: 1.3 });
    const h = Math.max(p.h, 4.6) + 2;
    return {
      w: W, h,
      draw(x, y) {
        if (st === 'ok') { D.setFillColor(C.okBg[0], C.okBg[1], C.okBg[2]); D.rect(x, y, W, h, 'F'); }
        else if (st === 'bad') { D.setFillColor(C.badBg[0], C.badBg[1], C.badBg[2]); D.rect(x, y, W, h, 'F'); }
        setF(9.8, true, col); D.text(letter + '.', x + 1.5, y + 1 + (p.L.lh - 9.8 * PT) / 2 + 9.8 * PT * 0.8);
        p.L.draw(x + lead, y + 1);
      },
      st,
    };
  }
  /** identity of the shared part of a group: used to print a passage / figure only once */
  const sameAs = (a, b) => !!(a && b && a.html === b.html);

  // ---------- feedback ----------
  function feedbackDoc(deps, attempt, items, lang) {
    lang = lang === 'en' ? 'en' : 'ru';
    const t = TX[lang], spec = attempt.spec || {}, meta = attempt.meta || {};
    const answers = attempt.answers || {}, times = attempt.times || {}, notes = attempt.notes || {}, flags = attempt.flags || {};
    const N = items.length, sc = BP.score(items, answers);
    const doc = newDoc(deps, t.fbTitle + ' ' + (attempt.userName || ''));
    const f = newFlow();
    const modeName = (t.modes[spec.mode] || spec.mode || '') + (spec.mode === 'topic' && spec.topic ? ': ' + topName(spec.topic, lang) : '');
    const date = attempt.finishedAt || attempt.startedAt;

    // title block
    setF(18, true, C.navy); D.text(t.fbTitle, f.x, f.y + 6); f.y += 12;
    const dur = attempt.finishedAt && attempt.startedAt ? (attempt.finishedAt - attempt.startedAt) / 1000 : null;
    const vio = attempt.violations || [], vioKinds = {};
    vio.forEach((v) => { vioKinds[v.type] = (vioKinds[v.type] || 0) + 1; });
    const kv = [
      [t.student, clean(attempt.userName) || '—'], [t.date, dmy(date, lang)],
      [t.mode, modeName + ' (' + N + ' ' + t.questions + ')'], [t.seed, spec.seed !== undefined ? String(spec.seed) : '—'],
      [t.duration, (dur !== null ? mmss(dur) : '—') + (meta.timeMin ? ' / ' + meta.timeMin + ' ' + t.min + ' ' + t.allowed : '')],
      [t.violations, vio.length ? vio.length + ' (' + Object.keys(vioKinds).map((k) => k + (vioKinds[k] > 1 ? '×' + vioKinds[k] : '')).join(', ') + ')' : t.none],
    ];
    const colW = f.W / 2;
    for (let i = 0; i < kv.length; i += 2) {
      const cells = [kv[i], kv[i + 1]].filter(Boolean).map((p) => paragraph([{ t: p[0] + ': ', b: true, c: C.grey }, { t: p[1] }], colW - 3, 10, {}));
      const h = Math.max.apply(null, cells.map((c) => c.h)) + 1.2;
      f.ensure(h); cells.forEach((c, j) => c.draw(f.x + j * colW, f.y)); f.y += h;
    }
    f.y += 3;

    // score box
    const thr = (17 * N) / 50, pass = sc.raw >= thr - 1e-9, maxPts = N;
    const boxH = 24;
    D.setFillColor(C.pale[0], C.pale[1], C.pale[2]); D.setDrawColor(C.line[0], C.line[1], C.line[2]); D.setLineWidth(0.25);
    D.rect(f.x, f.y, f.W, boxH, 'FD');
    setF(26, true, pass ? C.ok : C.bad); D.text(num2(sc.raw, lang), f.x + 6, f.y + 13);
    const bigW = tw(num2(sc.raw, lang), 26, true);
    setF(11, false, C.grey); D.text('/ ' + maxPts, f.x + 8 + bigW, f.y + 13);
    setF(10, true, pass ? C.ok : C.bad);
    const gapTxt = pass ? t.above : t.below + ' (' + t.short + ' ' + num2(thr - sc.raw, lang) + ')';
    D.text(gapTxt, f.x + 62, f.y + 8);
    setF(9, false, C.ink);
    D.text(t.threshold + ': 17 / 50' + (N !== 50 ? ', ' + t.scaled + ' ' + N + ': ' + num2(thr, lang).replace(/([.,]\d*?)0+$/, '$1').replace(/[.,]$/, '') : ''), f.x + 62, f.y + 13.5);
    D.text(t.correct + ' ' + sc.correct + ' · ' + t.wrong + ' ' + sc.wrong + ' · ' + t.blank + ' ' + sc.blank, f.x + 62, f.y + 18.5);
    f.y += boxH + 2;
    f.put(textP(t.rules, f.W, 8, { runColor: C.grey, gap: 2 }));

    // tables by section / topic
    const avgOf = (pred) => { const v = items.map((it, i) => (pred(it) && times[i] !== undefined && times[i] !== null ? times[i] : null)).filter((x) => x !== null); return v.length ? Math.round(v.reduce((s, x) => s + x, 0) / v.length) : null; };
    const resTable = (title, firstCol, keys, getB, nameOf, pred) => {
      const th = (s) => '<th>' + s + '</th>', td = (s) => '<td>' + s + '</td>';
      const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
      const row = (name, b, qn, avg, bold) => '<tr><th scope="row">' + esc(name) + '</th>' + [qn, b.correct, b.wrong, b.blank, num2(b.raw, lang), avg === null ? '—' : avg].map((v) => td(esc(v))).join('') + '</tr>';
      let html = '<table><thead><tr>' + [firstCol, t.q, t.correct, t.wrong, t.blank, t.pts, t.avg].map((s) => th(esc(s))).join('') + '</tr></thead><tbody>';
      keys.forEach((k) => { const b = getB(k); html += row(nameOf(k), b, b.correct + b.wrong + b.blank, avgOf((it) => pred(it) === k)); });
      html += row(t.total, sc, N, avgOf(() => true)) + '</tbody></table>';
      const tb = htmlBlocks(parseHtml(html), f.W)[0];
      heading(f, title, 12, null, true, tb.h + 4);
      f.put(tb);
    };
    const secKeys = BP.ASSEMBLE.SECTION_ORDER.filter((k) => sc.bySection[k]);
    resTable(t.bySection, t.section, secKeys, (k) => sc.bySection[k], (k) => secName(k, lang), (it) => it.section);
    const topKeys = Object.keys(sc.byTopic).sort((a, b) => (BP.SECTIONS[BP.TOPICS[a].section] === BP.SECTIONS[BP.TOPICS[b].section] ? 0 : BP.ASSEMBLE.SECTION_ORDER.indexOf(BP.TOPICS[a].section) - BP.ASSEMBLE.SECTION_ORDER.indexOf(BP.TOPICS[b].section)) || (sc.byTopic[a].raw / (sc.byTopic[a].correct + sc.byTopic[a].wrong + sc.byTopic[a].blank) - sc.byTopic[b].raw / (sc.byTopic[b].correct + sc.byTopic[b].wrong + sc.byTopic[b].blank)));
    resTable(t.byTopic, t.topic, topKeys, (k) => sc.byTopic[k], (k) => topName(k, lang), (it) => it.topic);

    // mistakes
    heading(f, t.mistakes, 12, null, true, 30);
    const wrongIdx = items.map((it, i) => i).filter((i) => answers[i] !== null && answers[i] !== undefined && answers[i] !== items[i].key);
    const blankIdx = items.map((it, i) => i).filter((i) => answers[i] === null || answers[i] === undefined);
    if (!wrongIdx.length) f.put(textP(t.noMistakes, f.W, 10, { gap: 2 }));
    else {
      const freq = {};
      wrongIdx.forEach((i) => { const tag = items[i].tags[answers[i]]; freq[tag] = (freq[tag] || 0) + 1; });
      f.put(textP(t.frequent, f.W, 10, { bold: true, runColor: C.ink, gap: 1 }));
      Object.keys(freq).sort((a, b) => freq[b] - freq[a]).slice(0, 8).forEach((tag) => {
        const m = BP.MISTAKES[tag] || BP.MISTAKES.slip;
        f.flow(textP([{ t: '×' + freq[tag] + '  ', b: true }, { t: t.mistakeLead.charAt(0).toUpperCase() + t.mistakeLead.slice(1) + dot(m[lang]) }], f.W, 9.5, { indent: 8, gap: 1 }));
      });
      f.y += 2;
      wrongIdx.forEach((i) => {
        const it = items[i], a = answers[i], ex = BP.explainOptions(it, lang)[a];
        f.flow(textP([{ t: t.q + (i + 1) + ' · ' + topName(it.topic, lang) + ': ', b: true }, { t: t.youChose + ' ' + BP.LETTERS[a] + ' (' + clean(it.options[a]) + '). ', c: C.bad, b: true }, { t: t.diag + ': ' }, { t: dot(ex.line) }], f.W, 9.3, { indent: 0, gap: 1.6 }));
      });
    }
    if (blankIdx.length) f.put(textP([{ t: t.skipped + ': ', b: true }, { t: blankIdx.map((i) => t.q + (i + 1)).join(', ') }], f.W, 9.3, { gap: 2 }));

    // per-question review
    f.newPage();
    heading(f, t.review, 14);
    let prev = null;
    items.forEach((it, i) => {
      const a = answers[i] === undefined ? null : answers[i];
      const kind = a === null ? 'blank' : a === it.key ? 'correct' : 'wrong';
      const pts = kind === 'correct' ? 1 : kind === 'wrong' ? -(it.options.length === 3 ? 0.33 : 0.2) : 0;
      const W = f.W, bl = [];
      const same = prev && it.ctxSeed && prev.ctxSeed === it.ctxSeed && prev.tpl === it.tpl;
      // header bar
      const headCol = kind === 'correct' ? C.ok : kind === 'wrong' ? C.bad : C.grey;
      const resTxt = (kind === 'correct' ? t.resCorrect : kind === 'wrong' ? t.resWrong : t.resBlank) + ' (' + (pts > 0 ? '+' : pts < 0 ? '−' : '') + num2(Math.abs(pts), lang) + ')';
      const metaTxt = secName(it.section, lang) + ' · ' + topName(it.topic, lang) + ' · ' + t.difficulty + ' ' + it.diff + '/3' + (times[i] !== undefined && times[i] !== null ? ' · ' + t.time + ' ' + mmss(times[i]) : '') + (flags[i] ? ' · ' + t.flagged : '');
      const hp = paragraph(metaTxt, W - 30 - 22, 8.5, { runColor: C.grey });
      const barH = Math.max(7, hp.h + 3);
      bl.push({ w: W, h: barH + 1, draw(x, y) {
        D.setFillColor(C.head[0], C.head[1], C.head[2]); D.rect(x, y, W, barH, 'F');
        D.setFillColor(headCol[0], headCol[1], headCol[2]); D.rect(x, y, 1.6, barH, 'F');
        setF(11, true, C.navy); D.text(t.q + (i + 1), x + 4, y + barH / 2 + 1.4);
        hp.draw(x + 22, y + (barH - hp.h) / 2);
        setF(9, true, headCol); D.text(resTxt, x + W - 2, y + barH / 2 + 1.1, { align: 'right' });
      } });
      // passage / group title
      if (it.passage && !(same && sameAs(it.passage, prev.passage))) {
        if (it.groupTitle) bl.push(textP(tr(it.groupTitle, lang) === it.groupTitle ? it.groupTitle : tr(it.groupTitle, lang), W, 9, { runColor: C.grey, gap: 1 }));
        if (it.passage.title) bl.push(textP(it.passage.title, W, 9.5, { bold: true, gap: 1 }));
        bl.push.apply(bl, figBlocks(it.passage, W));
      } else if (it.passage) bl.push(textP(t.seePassage + ' ' + (items.findIndex((x) => x.ctxSeed === it.ctxSeed && x.tpl === it.tpl) + 1), W, 8.5, { runColor: C.grey, gap: 1 }));
      bl.push(textP(clean(tr(it.stem, 'en')), W, 10.5, { gap: 1.5 }));
      if (it.fig) {
        if (it.fig.title) bl.push(textP(it.fig.title, W, 9, { bold: true, runColor: C.grey, gap: 0.8 }));
        bl.push.apply(bl, figBlocks(it.fig, W));
      }
      it.options.forEach((o, j) => {
        const isKey = j === it.key, isMine = j === a;
        const lab = isKey && isMine ? t.yourCorrect : isKey ? t.correctAnswer : isMine ? t.yourAnswer : '';
        bl.push(optionBlock(BP.LETTERS[j], clean(o) + (lab ? '   — ' + lab : ''), W, isKey ? 'ok' : isMine ? 'bad' : ''));
      });
      const total = bl.reduce((s, b) => s + b.h, 0);
      if (total <= f.bottom - f.top) f.ensure(total + 2);
      f.gap(5);
      bl.forEach((b, k) => { if (total > f.bottom - f.top) f.ensure(b.h + (k === 0 ? 8 : 0)); f.put(b); });
      f.gap(1.5);
      // student note
      if (notes[i]) f.flow(textP([{ t: t.note + ': ', b: true }, { t: clean(notes[i]) }], W, 9, { runColor: C.amber, gap: 1.5 }));
      // solution
      const sol = it.sol || {};
      f.ensure(20);
      f.put(textP(t.solution, W, 9.5, { bold: true, runColor: C.navy, gap: 0.6 }));
      f.flow(textP([{ t: t.shortAns + ': ', b: true }, { t: clean(tr(sol.short, lang)) }], W, 9.3, { gap: 1.2 }));
      if (sol.steps && sol.steps.length) {
        f.flow(textP(t.steps + ':', W, 9.3, { bold: true, gap: 0.4 }));
        sol.steps.forEach((s, k) => f.flow(textP([{ t: (k + 1) + '. ' }, { t: clean(tr(s, lang)) }], W, 9.2, { indent: 5, gap: 0.5 }), f.x));
        f.y += 0.8;
      }
      if (sol.detail && sol.detail.length) {
        f.flow(textP(t.detail + ':', W, 9.3, { bold: true, gap: 0.4 }));
        sol.detail.forEach((s) => f.flow(textP(clean(tr(s, lang)), W, 9.2, { gap: 1.2 })));
      }
      const exps = BP.explainOptions(it, lang);
      f.flow(textP(t.options + ':', W, 9.3, { bold: true, gap: 0.4 }));
      exps.forEach((e) => f.flow(textP([{ t: e.L + ' (' + clean(e.text) + '): ', b: true, c: e.ok ? C.ok : undefined }, { t: clean(e.line) }], W, 8.8, { indent: 5, gap: 0.5, runColor: C.ink }), f.x));
      f.y += 2;
      D.setDrawColor(C.line[0], C.line[1], C.line[2]); D.setLineWidth(0.2);
      if (f.y + 3 < f.bottom) { D.line(f.x, f.y, f.x + W, f.y); }
      f.y += 2;
      prev = it;
    });
    const sd = spec.seed !== undefined ? 'seed ' + spec.seed : '';
    decorate('Bocconi Test Prep · ' + t.fbTitle.split(': ')[1], (clean(attempt.userName) || '') + ' · ' + dmy(date, lang), sd + ' · ' + (spec.mode || ''), t);
    return { doc, filename: 'bocconi-feedback-' + ymd(date) + '-' + (spec.mode || 'test') + '.pdf' };
  }

  // ---------- printable test + answer key ----------
  function testDoc(deps, items, spec, lang) {
    lang = lang === 'ru' ? 'ru' : 'en';
    const t = TX[lang]; spec = spec || {};
    const N = items.length, f = newFlow(), W = f.W;
    const doc = newDoc(deps, t.testTitle);
    const modeInfo = (BP.ASSEMBLE && BP.ASSEMBLE.MODES[spec.mode]) || null;
    const modeName = (t.modes[spec.mode] || spec.mode || '') + (spec.mode === 'topic' && spec.topic ? ': ' + topName(spec.topic, lang) : '');

    setF(19, true, C.navy); D.text(t.testTitle, f.x, f.y + 6); f.y += 12;
    f.put(textP([{ t: t.mode + ': ', b: true, c: C.grey }, { t: modeName + ' · ' + N + ' ' + t.questions + ' · ' + t.time2 + ': ' + (modeInfo ? modeInfo.timeMin + ' ' + t.min : t.unlimited) + ' · ' + t.seed + ': ' + (spec.seed !== undefined ? spec.seed : '—') }], W, 10, { gap: 2 }));
    f.put(textP([{ t: t.name + ': ' }, { t: '______________________________    ' }, { t: t.date + ': ' }, { t: '______________' }], W, 10, { gap: 3 }));
    f.put(textP(t.instr + ' ' + t.rules, W, 8.8, { runColor: C.grey, gap: 3 }));

    let prev = null, prevSec = null, firstOfGroup = {};
    items.forEach((it, i) => {
      const bl = [];
      const same = prev && it.ctxSeed && prev.ctxSeed === it.ctxSeed && prev.tpl === it.tpl;
      if (it.section !== prevSec) {
        const cnt = items.filter((x) => x.section === it.section).length, first = i + 1;
        bl.push({ w: W, h: 9, draw(x, y) {
          D.setFillColor(C.navy[0], C.navy[1], C.navy[2]); D.rect(x, y, W, 7, 'F');
          setF(10.5, true, [255, 255, 255]); D.text(secName(it.section, 'en').toUpperCase() + '  ·  ' + t.q + ' ' + first + '–' + (first + cnt - 1), x + 3, y + 4.9);
        } });
      }
      if (it.passage && !(same && sameAs(it.passage, prev.passage))) {
        if (it.groupTitle) bl.push(textP(it.groupTitle, W, 9, { runColor: C.grey, gap: 1.2 }));
        if (it.passage.title) bl.push(textP(it.passage.title, W, 9.5, { bold: true, gap: 1 }));
        bl.push.apply(bl, figBlocks(it.passage, W));
      }
      const showFig = it.fig && !(same && sameAs(it.fig, prev.fig));
      if (it.fig && !showFig) bl.push(textP(t.refAbove + ' ' + firstOfGroup[it.ctxSeed + it.tpl] + ')', W, 8.5, { runColor: C.grey, gap: 1 }));
      if (it.ctxSeed && !same) firstOfGroup[it.ctxSeed + it.tpl] = i + 1;
      const stem = paragraph(markup(clean(tr(it.stem, 'en'))), W - 9, 10.3, { gap: 1.5 });
      bl.push({ w: W, h: stem.h, draw(x, y) { setF(10.3, true, C.navy); D.text((i + 1) + '.', x, y + (stem.L.lh - 10.3 * PT) / 2 + 10.3 * PT * 0.8); stem.draw(x + 9, y); } });
      if (showFig) {
        if (it.fig.title) bl.push(textP(it.fig.title, W - 9, 9, { bold: true, runColor: C.grey, gap: 0.8, indent: 9 }));
        figBlocks(it.fig, W - 9).forEach((b) => bl.push({ w: b.w + 9, h: b.h, draw: (x, y) => b.draw(x + 9, y) }));
      }
      it.options.forEach((o, j) => { const ob = optionBlock(BP.LETTERS[j], clean(o), W - 9, ''); bl.push({ w: W, h: ob.h, draw: (x, y) => ob.draw(x + 9, y) }); });
      const total = bl.reduce((s, b) => s + b.h, 0);
      if (total <= f.bottom - f.top) f.ensure(total + 3); else f.ensure(Math.min(total, 40));
      f.gap(4);
      bl.forEach((b) => f.put(b));
      prev = it; prevSec = it.section;
    });

    // answer key on its own page(s)
    f.newPage();
    setF(18, true, C.navy); D.text(t.key, f.x, f.y + 6); f.y += 11;
    f.put(textP(t.keyNote + '  ' + t.seed + ': ' + (spec.seed !== undefined ? spec.seed : '—') + ' · ' + modeName, W, 9, { runColor: C.grey, gap: 3 }));
    const perCol = 10, ncol = Math.ceil(N / perCol), cwid = W / Math.max(ncol, 1), rowH = 7;
    const gh = perCol * rowH + 7;
    f.ensure(gh);
    D.setDrawColor(C.line[0], C.line[1], C.line[2]); D.setLineWidth(0.2);
    for (let c = 0; c < ncol; c++) {
      const x = f.x + c * cwid;
      D.setFillColor(C.head[0], C.head[1], C.head[2]); D.rect(x, f.y, cwid, 7, 'FD');
      setF(9, true, C.navy); D.text(t.q + '.', x + 3, f.y + 4.8); D.text(lang === 'ru' ? 'Отв.' : 'Ans.', x + cwid - 3, f.y + 4.8, { align: 'right' });
      for (let r = 0; r < perCol; r++) {
        const i = c * perCol + r; if (i >= N) break;
        const y = f.y + 7 + r * rowH;
        D.rect(x, y, cwid, rowH, 'S');
        setF(10, false, C.grey); D.text(String(i + 1), x + 3, y + 4.9);
        setF(11, true, C.ink); D.text(BP.LETTERS[items[i].key], x + cwid - 3, y + 4.9, { align: 'right' });
      }
    }
    f.y += gh + 4;
    // per section ranges
    const parts = []; let from = 0;
    for (let i = 1; i <= N; i++) if (i === N || items[i].section !== items[from].section) { parts.push(secName(items[from].section, 'en') + ': ' + t.q + ' ' + (from + 1) + '–' + i); from = i; }
    f.put(textP(parts.join('   ·   '), W, 8.8, { runColor: C.grey, gap: 2 }));

    decorate('Bocconi Test Prep · ' + t.testTitle.split(': ')[1], modeName, t.seed + ' ' + (spec.seed !== undefined ? spec.seed : '—') + ' · ' + (spec.mode || ''), t);
    return { doc, filename: 'bocconi-test-' + ymd(Date.now()) + '-' + (spec.mode || 'test') + '.pdf' };
  }

  // ---------- public API ----------
  const API = {
    /** inject the library and base64 fonts (node / tests): {jsPDF, fonts: {regular, bold}} */
    configure(deps) { injected = deps; },
    buildFeedback(attempt, items, lang) { return load().then((d) => feedbackDoc(d, attempt, items, lang)); },
    buildTest(items, spec, lang) { return load().then((d) => testDoc(d, items, spec, lang)); },
    /** builds the feedback PDF and starts the download; resolves with the file name */
    feedback(attempt, items, lang) { return API.buildFeedback(attempt, items, lang).then((r) => { r.doc.save(r.filename); return r.filename; }); },
    /** builds the printable test + answer key and starts the download */
    printTest(items, spec, lang) { return API.buildTest(items, spec, lang).then((r) => { r.doc.save(r.filename); return r.filename; }); },
  };
  BP.pdf = API;
})(typeof window !== 'undefined' ? (window.BP = window.BP || {}) : (globalThis.BP = globalThis.BP || {}));
