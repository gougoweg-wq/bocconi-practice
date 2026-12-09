/* Reading comprehension frames: environment and sustainability. */
(function (BP) {
  'use strict';
  const R = BP.reading;
  const PCT = ['', '%'];

  // ---- frame 1: restoring drained peat bogs -------------------------------------------------------
  R.frames.push({
    id: 'env.peat', domain: 'environment',
    build(r, w, diff) {
      const [A, B, C] = r.pick([['Ostmark', 'Vellmoor', 'Dunreach'], ['Halvard', 'Corrin', 'Meldane'], ['Brannoch', 'Tolsen', 'Karvia']]);
      const Y0 = r.int(2003, 2008), Y1 = Y0 + r.pick([10, 12, 15]);
      const [a1, a2] = r.pick([[20, 50], [30, 60], [40, 80]]);
      const [emA, emB] = r.pick([[40, 25], [30, 20], [45, 30]]);
      const [cA, cB] = r.pick([[400, 800], [300, 600], [250, 500]]);
      const fr = r.pick([60, 70, 80]);
      w.E({ A, B, C });
      w.V({
        mA: 'blocks drainage ditches so that bogs flood again', mB: 'plants trees on drained peat', mC: 'pays farmers to stop cutting peat for fuel', m_o1: 'bans the sale of garden compost', m_o2: 'burns the dry surface to clear it', m_o3: 'digs new canals to the sea',
        lA: 'farmed for crops and grazing', lB: 'cut for peat sold as fuel', l_o1: 'used as a military training area', l_o2: 'left empty for centuries',
        fnA: 'by companies that buy carbon credits', fnC: 'by the national budget', fn_o1: 'by a tax on fertiliser', fn_o2: 'by fees paid by tourists', fn_o3: 'by a national lottery',
        moA: 'with sensors that record the height of the water', mo_o1: 'with questionnaires sent to farmers', mo_o2: 'with yearly counts of visitors', mo_o3: 'with photographs taken from aircraft',
        g1: 'less carbon released into the air', g2: 'fewer fires in summer', g3: 'cleaner drinking water', g4: 'more breeding birds', go1: 'cheaper farmland', go2: 'more jobs in peat cutting', go3: 'lower taxes for farmers', go4: 'higher fees for visitors',
        cs_m: 'a place that takes in more carbon than it gives off', cs_l: 'a deep hole in the ground where carbon is dumped', cs_n: 'a forest that absorbs carbon dioxide', cs_b: 'any natural feature that affects the climate', cs_o: 'a bog that has been drained', cs_x: 'a machine that removes carbon from the air',
        w1: 'because the first bogs were the easiest to reach', w2: 'because farmers had demanded a trial', w3: 'because the national budget was too small', w4: 'because the bogs were needed for fuel', w5: 'because the work had to be finished by a fixed date',
      });
      w.EV({ e1: 'the ditches were blocked', e2: 'water stayed in the soil', e3: 'the peat stopped drying out', e4: 'less carbon was released', e5: 'the bogs flooded again', e6: 'wading birds returned', x1: 'a long drought ended', x2: 'fertiliser prices rose', x3: 'a neighbouring country changed its law' });
      w.outEv = ['x1', 'x2', 'x3'];
      w.dimOut = { o1: 'The number of people who work on the bogs', o2: 'The year in which the bogs were first drained' };
      w.pred('step', { stem: 'According to the passage, what is the main step that {s} {has} taken?', st: '{s} {q}{v}', dim: 'The main step taken' });
      w.pred('land', { stem: 'According to the passage, what was the land used for in {s} before the work began?', st: 'Before the work began, the land in {s} {q}was {v}', dim: 'What the land was used for before' });
      w.pred('fund', { stem: 'According to the passage, how is the work paid for in {s}?', st: 'The work in {s} {q}is paid for {v}', dim: 'How the work is paid for' });
      w.pred('mon', { stem: 'According to the passage, how is progress followed in {s}?', st: 'Progress in {s} {q}is followed {v}', dim: 'How progress is followed' });
      w.pred('gain', { set: true, list: 'a benefit that officials report' });
      w.pred('whys', { stem: 'According to the passage, why did {s} begin with the smallest bogs?' });
      w.pred('area', { nsub: 'the area of rewetted bog in {s}', unit: ['', ',000 hectares'] });
      w.pred('em', { nsub: 'the fall in emissions from the restored land in {s}', unit: PCT });
      w.pred('cost', { nsub: 'the cost of restoring one hectare in {s}', unit: ['€', ''] });
      w.pred('frm', { nsub: 'the share of farmers in {s} who have accepted payment', unit: PCT });
      w.out('step', ['m_o1', 'm_o2', 'm_o3']).out('land', ['l_o1', 'l_o2']).out('fund', ['fn_o1', 'fn_o2', 'fn_o3']).out('mon', ['mo_o1', 'mo_o2', 'mo_o3']).out('gain', ['go1', 'go2', 'go3', 'go4']);
      w.abs('whys', 'A', ['w1', 'w2', 'w3', 'w4', 'w5']);

      w.say('In ' + Y0 + ', ' + A + ' began to block the drainage ditches that farmers had dug across its bogs, so that the bogs flood again.')
        .row('A', 'step', 'mA').num('A', 'area', a1, 'in ' + Y0 + ' (start)');
      w.say('The land had been farmed for crops and grazing, and the work is paid for by companies that buy carbon credits.')
        .row('A', 'land', 'lA').row('A', 'fund', 'fnA');
      w.say('By ' + Y1 + ' the country had rewetted ' + a2 + ',000 hectares, at a cost of €' + cA + ' a hectare, and progress is followed with sensors that record the height of the water.')
        .num('A', 'area', a2, 'in ' + Y1).num('A', 'cost', cA, '').row('A', 'mon', 'moA');
      w.para();
      w.say('Because the ditches were blocked, water stayed in the soil, the peat stopped drying out and less carbon was released.')
        .link('e1', 'e2').link('e2', 'e3').link('e3', 'e4');
      w.say('The bogs are becoming a “carbon sink”, a place that takes in more carbon than it gives off, and emissions from the restored land have fallen by ' + emA + '%.')
        .term({ id: 'cs', quote: 'carbon sink', mean: 'cs_m', lit: 'cs_l', narrow: 'cs_n', broad: 'cs_b', other: ['cs_o'], outs: ['cs_x'] }).num('A', 'em', emA, '');
      w.say('Officials list four gains: less carbon released into the air, fewer fires in summer, cleaner drinking water and more breeding birds.')
        .row('A', 'gain', 'g1').row('A', 'gain', 'g2').row('A', 'gain', 'g3').row('A', 'gain', 'g4');
      w.say('Once the bogs flooded again, wading birds returned.').link('e5', 'e6');
      w.para();
      w.say(B + ' plants trees on drained peat that was cut for fuel, at €' + cB + ' a hectare, and emissions there have fallen by ' + emB + '%.')
        .row('B', 'step', 'mB').row('B', 'land', 'lB').num('B', 'cost', cB, '').num('B', 'em', emB, '');
      w.say(C + ' pays farmers to stop cutting peat for fuel, with the bill met by the national budget, and ' + fr + '% of them have accepted.')
        .row('C', 'step', 'mC').row('C', 'land', 'lB').row('C', 'fund', 'fnC').num('C', 'frm', fr, '');
      w.tops('how ' + A + ' is restoring its bogs', 'what blocking the ditches has changed', 'what ' + B + ' and ' + C + ' have done with their peat', 'how ' + A + ' follows progress', 'why ' + A + ' has abandoned its restoration programme');
      w.tail(r, {
        exp: 'Which approach is best depends on how much of the land is still needed for farming.',
        cau: 'It is too early to say whether the bogs will keep storing carbon in a hot summer.',
        pre: 'Countries with drained bogs should therefore start restoring them at once and publish the results each year.',
        arg: ['Critics claim that flooding farmland is a luxury that poorer countries cannot afford.', 'The claim is mistaken: the cost per hectare is small compared with the carbon that is kept in the ground.'],
        argCue: 'enthusiastic',
      });
    },
  });

  // ---- frame 2: deposits on drinks bottles -------------------------------------------------------
  R.frames.push({
    id: 'env.deposit', domain: 'environment',
    build(r, w, diff) {
      const [A, B, C] = r.pick([['Norrvik', 'Castelmar', 'Ebbfield'], ['Lundgard', 'Pellora', 'Wexham'], ['Aurelia', 'Brodmoor', 'Sandvale']]);
      const Y0 = r.int(2010, 2014), Y1 = Y0 + r.pick([6, 8]);
      const [p1, p2] = r.pick([[40, 90], [30, 80], [50, 90]]);
      const [b1, b2] = r.pick([[200, 300], [100, 150], [400, 500]]);
      const [dA, dB] = r.pick([[20, 10], [25, 10], [30, 15]]);
      const lit = r.pick([20, 30, 40]), pB = r.pick([40, 50, 60]);
      w.E({ A, B, C });
      w.V({
        sA: 'adds a refundable deposit to every bottle', sB: 'asks shops to run collection bins', sC: 'relies on kerbside collection by the council', s_o1: 'taxes plastic packaging at the factory', s_o2: 'bans bottles smaller than half a litre', s_o3: 'pays children to collect bottles',
        rA: 'at machines in shops and petrol stations', rB: 'at a few recycling centres', r_o1: 'at post offices', r_o2: 'at schools',
        uA: 'are ground up and made into new bottles', uB: 'are spun into fibre for clothing', uC: 'are mostly burned for energy', u_o1: 'are washed and refilled', u_o2: 'are buried in landfill sites', u_o3: 'are shipped to other countries',
        cA: 'the drinks producers', cB: 'local councils', c_o1: 'the shops that sell drinks', c_o2: 'a charge on tourists', c_o3: 'the makers of the machines',
        g1: 'cleaner streets', g2: 'less litter on beaches', g3: 'better recycled plastic', g4: 'new jobs in recycling plants', go1: 'cheaper drinks', go2: 'fewer plastic bottles sold', go3: 'smaller shops', go4: 'less traffic',
        cl_m: 'a system in which used material is turned back into the same product', cl_l: 'a circle of rope with no gap in it', cl_n: 'a plant that makes new bottles', cl_b: 'any system that collects waste', cl_o: 'the refundable payment on each bottle', cl_x: 'a road that runs round a city',
        w1: 'because shops had asked for a low figure', w2: 'because the deposit matched the price of a drink', w3: 'because a survey had shown that people ignore larger sums', w4: 'because a neighbouring country had set the same figure', w5: 'because producers had refused to pay more',
      });
      w.EV({ e1: 'a deposit was added to every bottle', e2: 'people took their bottles back', e3: 'the bottles arrived clean and sorted by material', e4: 'the recycled plastic was of higher quality', e5: 'fewer bottles were dropped in the street', e6: 'beaches became cleaner', x1: 'the price of oil fell', x2: 'a large producer closed down', x3: 'more tourists visited the coast' });
      w.outEv = ['x1', 'x2', 'x3'];
      w.dimOut = { o1: 'The colour of the bottles', o2: 'The number of shops in the scheme' };
      w.pred('sys', { stem: 'According to the passage, how does {s} collect used bottles?', st: '{s} {q}{v}', dim: 'How bottles are collected' });
      w.pred('ret', { stem: 'According to the passage, where can bottles be returned in {s}?', st: 'In {s}, bottles {q}can be returned {v}', dim: 'Where bottles can be returned' });
      w.pred('use', { stem: 'According to the passage, what happens to the bottles collected in {s}?', st: 'The bottles collected in {s} {q}{v}', dim: 'What happens to the bottles' });
      w.pred('pay', { stem: 'According to the passage, who meets the cost of collection in {s}?', st: 'In {s}, the cost of collection {q}is met by {v}', dim: 'Who meets the cost' });
      w.pred('gain', { set: true, list: 'a result that the scheme has brought' });
      w.pred('whyd', { stem: 'According to the passage, why did {s} set the deposit at that level?' });
      w.pred('rate', { nsub: 'the share of bottles returned in {s}', unit: PCT });
      w.pred('bot', { nsub: 'the number of bottles collected in {s} each year', unit: ['', ' million'] });
      w.pred('dep', { nsub: 'the deposit on a bottle in {s}', unit: ['', ' cents'] });
      w.pred('lit', { nsub: 'the fall in plastic litter on the beaches of {s}', unit: PCT });
      w.out('sys', ['s_o1', 's_o2', 's_o3']).out('ret', ['r_o1', 'r_o2']).out('use', ['u_o1', 'u_o2', 'u_o3']).out('pay', ['c_o1', 'c_o2', 'c_o3']).out('gain', ['go1', 'go2', 'go3', 'go4']);
      w.abs('whyd', 'A', ['w1', 'w2', 'w3', 'w4', 'w5']);

      w.say('In ' + Y0 + ', ' + A + ' added a refundable deposit of ' + dA + ' cents to every drinks bottle, which customers get back when they return it at machines in shops and petrol stations.')
        .row('A', 'sys', 'sA').row('A', 'ret', 'rA').num('A', 'dep', dA, '');
      w.say('The cost of collection is met by the drinks producers, and the bottles are ground up and made into new bottles.')
        .row('A', 'pay', 'cA').row('A', 'use', 'uA');
      w.say('The share of bottles returned rose from ' + p1 + '% in ' + Y0 + ' to ' + p2 + '% in ' + Y1 + ', and the number collected from ' + b1 + ' million a year to ' + b2 + ' million.')
        .num('A', 'rate', p1, 'in ' + Y0).num('A', 'rate', p2, 'in ' + Y1).num('A', 'bot', b1, 'in ' + Y0).num('A', 'bot', b2, 'in ' + Y1);
      w.para();
      w.say('Because a deposit was added, people took their bottles back, and the bottles arrived clean and sorted by material, so the recycled plastic was of higher quality.')
        .link('e1', 'e2').link('e2', 'e3').link('e3', 'e4');
      w.say('The scheme is a “closed loop”, a system in which used material is turned back into the same product.')
        .term({ id: 'cl', quote: 'closed loop', mean: 'cl_m', lit: 'cl_l', narrow: 'cl_n', broad: 'cl_b', other: ['cl_o'], outs: ['cl_x'] });
      w.say('With fewer bottles dropped in the street, beaches have become cleaner, and plastic litter on them has fallen by ' + lit + '%.')
        .link('e5', 'e6').num('A', 'lit', lit, '');
      w.say('Officials list four results: cleaner streets, less litter on beaches, better recycled plastic and new jobs in recycling plants.')
        .row('A', 'gain', 'g1').row('A', 'gain', 'g2').row('A', 'gain', 'g3').row('A', 'gain', 'g4');
      w.para();
      w.say(B + ' asks shops to run collection bins and sets the deposit at ' + dB + ' cents, with bottles taken to a few recycling centres, where ' + pB + '% of them are returned.')
        .row('B', 'sys', 'sB').row('B', 'ret', 'rB').num('B', 'dep', dB, '').num('B', 'rate', pB, '');
      w.say('The cost of collection there falls on local councils, and the bottles are spun into fibre for clothing.').row('B', 'pay', 'cB').row('B', 'use', 'uB');
      w.say(C + ' relies on kerbside collection by the council, which also pays for it, and most of the bottles are burned for energy.')
        .row('C', 'sys', 'sC').row('C', 'pay', 'cB').row('C', 'use', 'uC');
      w.tops('how ' + A + ' collects and recycles its bottles', 'what the deposit has changed for streets and beaches', 'what ' + B + ' and ' + C + ' do with their bottles', 'who pays for the collection in ' + A, 'why ' + A + ' ended its deposit scheme');
      w.tail(r, {
        exp: 'The three countries therefore differ less in how much they collect than in what happens to the bottles afterwards.',
        cau: 'It is too early to say whether the share of returns will keep rising, since the figures cover only a few years.',
        pre: 'Countries that want cleaner beaches should therefore charge a deposit on every bottle and let producers pay for collection.',
        arg: ['Some shopkeepers object that taking back bottles is a burden they should not bear.', 'That objection is weak: the machines do the work, and the producers cover the cost.'],
      });
    },
  });
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
