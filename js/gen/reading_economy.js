/* Reading comprehension frames: economic phenomena. */
(function (BP) {
  'use strict';
  const R = BP.reading;
  const PCT = ['', '%'];

  // ---- frame 1: a falling currency and consumer prices -------------------------------------------
  R.frames.push({
    id: 'eco.currency', domain: 'economy',
    build(r, w, diff) {
      const [A, B, C] = r.pick([['Norland', 'Velmar', 'Torrin'], ['Esterra', 'Kovan', 'Lyria'], ['Dorvale', 'Meltra', 'Sarnia']]);
      const Y0 = r.int(2014, 2019), Y1 = Y0 + 2;
      const cf = r.pick([15, 20, 25]), im = r.pick([35, 40, 45]), im2 = r.pick([8, 10, 12]);
      const [i1, i2] = r.pick([[3, 9], [2, 8], [4, 10], [2, 6]]);
      w.E({ A, B, C });
      w.V({
        rg: 'a floating exchange rate', rgC: 'a fixed exchange rate', rg_o1: 'a currency shared with its neighbours', rg_o2: 'a rate set once a year by parliament',
        pA: 'within a few months', pB: 'only after more than a year', p_o1: 'within a few days', p_o2: 'after about five years',
        reA: 'raised interest rates', reC: 'sold foreign reserves', re_o1: 'cut interest rates', re_o2: 'limited imports by law', re_o3: 'printed more money',
        wgA: 'lagged behind prices', wg_o1: 'rose faster than prices', wg_o2: 'were frozen by law',
        g1: 'fuel', g2: 'imported food', g3: 'electronics', g4: 'medicines', go1: 'rents', go2: 'restaurant meals', go3: 'haircuts', go4: 'school fees',
        pt_m: 'the share of a currency’s fall that reaches consumer prices', pt_l: 'the movement of passengers through an airport', pt_n: 'the rise in the price of imported fuel', pt_b: 'any effect that one price has on another', pt_o: 'the fall of the currency itself', pt_x: 'the transfer of profits to shareholders',
        w1: 'because inflation had already passed its peak', w2: 'because the government asked it to', w3: 'because the currency had stopped falling', w4: 'because foreign investors demanded it', w5: 'because wages had begun to rise quickly',
      });
      w.EV({ e1: 'the currency lost value', e2: 'imported goods became dearer', e3: 'firms raised their prices', e4: 'inflation rose', e5: 'wages did not keep pace with prices', e6: 'real incomes fell', x1: 'the government cut taxes', x2: 'a drought damaged the harvest', x3: 'the price of oil fell' });
      w.outEv = ['x1', 'x2', 'x3'];
      w.dimOut = { o1: 'The size of the national debt', o2: 'The number of people in work' };
      w.pred('regime', { stem: 'According to the passage, what kind of exchange rate does {s} have?', st: '{s} {q}{has} {v}', dim: 'The kind of exchange rate' });
      w.pred('pass', { stem: 'According to the passage, when did prices respond to the fall of the currency in {s}?', st: 'In {s}, prices {q}responded {v}', dim: 'How quickly prices responded' });
      w.pred('resp', { stem: 'According to the passage, how did the central bank of {s} react to the pressure on the currency?', st: 'The central bank of {s} {q}{v}', dim: 'How the central bank reacted' });
      w.pred('wage', { stem: 'According to the passage, what happened to wages in {s}?', st: 'In {s}, wages {q}{v}', dim: 'What happened to wages' });
      w.pred('first', { set: true, list: 'a type of good whose price rose first' });
      w.pred('whyr', { stem: 'According to the passage, why did the central bank of {s} later lower interest rates?' });
      w.pred('inf', { nsub: 'the rate of inflation in {s}', unit: PCT });
      w.pred('cf', { nsub: 'the fall in the currency of {s}', unit: PCT });
      w.pred('im', { nsub: 'the share of consumption in {s} that is imported', unit: PCT });
      w.out('regime', ['rg_o1', 'rg_o2']).out('pass', ['p_o1', 'p_o2']).out('resp', ['re_o1', 're_o2', 're_o3']).out('wage', ['wg_o1', 'wg_o2']).out('first', ['go1', 'go2', 'go3', 'go4']);
      w.abs('whyr', 'A', ['w1', 'w2', 'w3', 'w4', 'w5']);

      w.say('When a country’s currency loses value, the goods it imports become more expensive, and sooner or later that shows up in shop prices.');
      w.say('Economists call the share of the currency’s fall that reaches consumers the “pass-through”.')
        .term({ id: 'pt', quote: 'pass-through', mean: 'pt_m', lit: 'pt_l', narrow: 'pt_n', broad: 'pt_b', other: ['pt_o'], outs: ['pt_x'] });
      w.para();
      w.say(A + ', which buys ' + im + '% of what it consumes from abroad, saw its currency fall by ' + cf + '% between ' + Y0 + ' and ' + Y1 + '.')
        .num('A', 'im', im, '').num('A', 'cf', cf, '').row('A', 'regime', 'rg');
      w.say('Because imported goods became dearer, firms raised their prices, and inflation rose from ' + i1 + '% to ' + i2 + '%.')
        .link('e1', 'e2').link('e2', 'e3').link('e3', 'e4').num('A', 'inf', i1, 'before the fall').num('A', 'inf', i2, 'after the fall');
      w.say('Prices responded within a few months, rising first for fuel, imported food, electronics and medicines.')
        .row('A', 'pass', 'pA').row('A', 'first', 'g1').row('A', 'first', 'g2').row('A', 'first', 'g3').row('A', 'first', 'g4');
      w.say('The central bank raised interest rates, but wages lagged behind prices, so that real incomes fell.')
        .row('A', 'resp', 'reA').row('A', 'wage', 'wgA').link('e5', 'e6');
      w.para();
      w.say(B + ', a larger economy that imports only ' + im2 + '% of what it consumes, also has a floating exchange rate, but there prices responded only after more than a year.')
        .num('B', 'im', im2, '').row('B', 'regime', 'rg').row('B', 'pass', 'pB');
      w.say(C + ', by contrast, fixes its rate to a foreign currency, and when pressure on it mounted its central bank sold foreign reserves.')
        .row('C', 'regime', 'rgC').row('C', 'resp', 'reC');
      w.tops('how a falling currency raises consumer prices', 'why the effect differs from one country to another', 'which goods become dearer first', 'how central banks react', 'why a weak currency always lowers inflation');
      w.tail(r, {
        exp: 'The size of the effect therefore depends on how much a country imports and on how its exchange rate is managed.',
        cau: 'It is too early to say whether the rise in prices will fade or feed into wages, and the figures so far do not settle the matter.',
        pre: 'Governments of import-dependent countries should therefore build up reserves and avoid relying on a single supplier of fuel.',
        arg: ['Some commentators claim that a weak currency is harmless because exports become cheaper.', 'That claim ignores the cost to households: for a country that imports as much as ' + A + ', cheaper exports cannot offset dearer fuel and food.'],
      });
    },
  });

  // ---- frame 2: why wages are slow to fall -------------------------------------------------------
  R.frames.push({
    id: 'eco.wages', domain: 'economy',
    build(r, w, diff) {
      const [A, B, C] = r.pick([['Hartley Works', 'Orrin Retail', 'Pelham Bank'], ['Brandt Metals', 'Cavell Stores', 'Dunmore Trust'], ['Eastgate Foods', 'Ferrow Shops', 'Garrick Bank']]);
      const sv = r.pick([300, 600]), m1 = r.pick([60, 70, 80]), m2 = r.pick([30, 40]), cut = r.pick([2, 3]);
      const [s1, s2] = r.pick([[500, 400], [250, 200], [100, 80]]);
      const [u1, u2] = r.pick([[5, 9], [4, 8], [6, 10]]);
      w.E({ A, B, C });
      w.V({
        rA: 'cut working hours', rB: 'cut pay by ten per cent', rC: 'froze pay and hiring', r_o1: 'closed a factory', r_o2: 'moved production abroad', r_o3: 'paid bonuses in shares',
        scA: 'manufacturing', scC: 'banking', sc_o1: 'retail', sc_o2: 'transport',
        oA: 'no one lost their job', oC: 'one worker in ten left of their own accord', o_o1: 'a quarter of the staff were dismissed', o_o2: 'the youngest workers were dismissed', o_o3: 'staff turnover fell to zero',
        unA: 'it agreed the change with its trade union', un_o1: 'it consulted the workers by post', un_o2: 'it announced the change without warning',
        g1: 'the risk of damaging morale', g2: 'fixed-term contracts', g3: 'the fear of losing the best workers', g4: 'a sense of fairness among staff', go1: 'the cost of printing new contracts', go2: 'legal limits on the level of pay', go3: 'the pressure of competitors', go4: 'the cost of advertising vacancies',
        st_m: 'slow to change, especially slow to fall', st_l: 'covered in glue', st_n: 'impossible to raise', st_b: 'difficult to measure', st_o: 'set by law', st_x: 'paid in cash',
        w1: 'because the workers had asked to be surveyed', w2: 'because the managers had left their posts', w3: 'because the first survey had been lost', w4: 'because the answers had changed over time', w5: 'because the survey was paid for by the unions',
      });
      w.EV({ e1: 'demand for goods fell', e2: 'firms needed to cut costs', e3: 'firms laid off workers', e4: 'unemployment rose', e5: 'managers feared a loss of morale', e6: 'managers avoided cutting pay', e7: 'wages stayed high', x1: 'the government raised the minimum wage', x2: 'prices of raw materials fell', x3: 'a trade union called a strike' });
      w.outEv = ['x1', 'x2', 'x3'];
      w.dimOut = { o1: 'The age of the workforce', o2: 'The firm’s share of the national market' };
      w.pred('resp', { stem: 'According to the passage, how did {s} respond to the downturn?', st: 'In the downturn, {s} {q}{v}', dim: 'How the firm responded to the downturn' });
      w.pred('sector', { stem: 'According to the passage, in which sector does {s} operate?', st: '{s} {q}operates in {v}', dim: 'The sector in which the firm operates' });
      w.pred('outcome', { stem: 'According to the passage, what happened to the staff of {s}?', st: 'At {s}, {v}', dim: 'What happened to the staff' });
      w.pred('union', { stem: 'According to the passage, how did {s} deal with its trade union?', st: 'At {s}, {v}', dim: 'How the firm dealt with its trade union' });
      w.pred('reason', { set: true, list: 'a reason why managers avoid cutting pay' });
      w.pred('whys', { stem: 'According to the passage, why was the survey repeated?' });
      w.pred('staff', { nsub: 'the number of staff at {s}', unit: ['', ' staff'] , rels: ['higher', 'lower'] });
      w.pred('mor', { nsub: 'the share of managers who cite morale', unit: PCT });
      w.pred('con', { nsub: 'the share of managers who cite contracts', unit: PCT });
      w.pred('wcut', { nsub: 'the average fall in wages in the downturn', unit: PCT });
      w.pred('un', { nsub: 'the unemployment rate in the downturn', unit: PCT });
      w.out('resp', ['r_o1', 'r_o2', 'r_o3']).out('sector', ['sc_o1', 'sc_o2']).out('outcome', ['o_o1', 'o_o2', 'o_o3']).out('union', ['un_o1', 'un_o2']).out('reason', ['go1', 'go2', 'go3', 'go4']);
      w.abs('whys', 'A', ['w1', 'w2', 'w3', 'w4', 'w5']);

      w.say('In a downturn, demand for goods falls and firms need to cut costs, yet they rarely cut wages. Economists describe wages as “sticky”.')
        .term({ id: 'st', quote: 'sticky', mean: 'st_m', lit: 'st_l', narrow: 'st_n', broad: 'st_b', other: ['st_o'], outs: ['st_x'] }).link('e1', 'e2');
      w.say('In a survey of ' + sv + ' managers, ' + m1 + '% said that cutting pay would damage morale and ' + m2 + '% pointed to the terms of existing contracts.')
        .num('A', 'mor', m1, '').num('A', 'con', m2, '').row('A', 'reason', 'g1').row('A', 'reason', 'g2');
      w.say('Others mentioned the fear of losing their best workers and a sense of fairness among staff.').row('A', 'reason', 'g3').row('A', 'reason', 'g4');
      w.say('Because managers feared a loss of morale, they avoided cutting pay, and wages stayed high; in the downturn they fell by only ' + cut + '% on average, while unemployment rose from ' + u1 + '% to ' + u2 + '%.')
        .link('e5', 'e6').link('e6', 'e7').num('A', 'wcut', cut, '').num('A', 'un', u1, 'before the downturn').num('A', 'un', u2, 'after the downturn');
      w.para();
      w.say('Firms found other ways to cut costs, and the three examples in the study differ. ' + A + ', a manufacturer, cut working hours with the agreement of its trade union, and none of its ' + s1 + ' workers lost their job.')
        .row('A', 'sector', 'scA').row('A', 'resp', 'rA').row('A', 'union', 'unA').row('A', 'outcome', 'oA').num('A', 'staff', s1, 'before the downturn');
      w.say(B + ', another manufacturer, cut pay by ten per cent, which is rare, and soon lost ' + (s1 - s2) + ' of its staff. Its workforce shrank from ' + s1 + ' to ' + s2 + '.')
        .row('B', 'sector', 'scA').row('B', 'resp', 'rB').num('B', 'staff', s1, 'before the downturn').num('B', 'staff', s2, 'after the downturn');
      w.say(C + ', a bank, froze pay and hiring, and one worker in ten left of their own accord.').row('C', 'sector', 'scC').row('C', 'resp', 'rC').row('C', 'outcome', 'oC');
      w.tops('why firms rarely cut wages in a downturn', 'what firms do instead and with what result', 'what the survey asked managers', 'how many people lost their jobs', 'why wages fell sharply in the downturn');
      w.tail(r, {
        exp: 'The pattern helps to explain why unemployment, rather than pay, usually absorbs the shock of a recession.',
        cau: 'It is too early to say whether the pattern will hold in the next downturn, because workers may now accept pay cuts more readily.',
        pre: 'Firms facing a downturn should therefore agree changes in hours with their staff before they consider cutting pay.',
        arg: ['Some economists argue that flexible wages would end unemployment.', 'The evidence in this study does not support them: managers’ reasons for keeping pay high have little to do with rigid rules and a great deal to do with morale.'],
      });
    },
  });
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
