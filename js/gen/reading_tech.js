/* Reading comprehension frames: technology and society. */
(function (BP) {
  'use strict';
  const R = BP.reading;
  const PCT = ['', '%'];

  // ---- frame 1: robots in warehouses -------------------------------------------------------------
  R.frames.push({
    id: 'tec.robots', domain: 'tech',
    build(r, w, diff) {
      const [A, B, C] = r.pick([['Harlow Freight', 'Dunmere Logistics', 'Veltro Supply'], ['Castor Parcels', 'Ellmark Storage', 'Orsino Goods'], ['Brindle & Co', 'Kestrel Depot', 'Mavik Stores']]);
      const [o1, o2] = r.pick([[60, 150], [40, 120], [50, 100]]);
      const [eA, eB] = r.pick([[2, 6], [3, 8], [1, 4]]);
      const [s1, s2] = r.pick([[400, 250], [300, 200], [600, 400]]);
      const inj = r.pick([30, 40, 50]), mo = r.pick([18, 24, 30]);
      w.E({ A, B, C });
      w.V({
        tA: 'robots that carry whole shelves to the packers', tB: 'handheld scanners that guide workers through the aisles', tC: 'drones that count the stock at night', t_o1: 'driverless lorries for deliveries', t_o2: 'a chatbot that answers customers', t_o3: '3D printers for spare parts',
        rA: 'pack and check the orders', rB: 'walk the aisles and pick the goods', rC: 'repair the machines', r_o1: 'drive the delivery lorries', r_o2: 'design the software', r_o3: 'answer customers’ calls',
        trA: 'in a two-week course on a simulator', trB: 'on the job, beside an experienced colleague', tr_o1: 'in an online course taken at home', tr_o2: 'by a state training agency', tr_o3: 'by the engineers who built the robots',
        g1: 'fewer errors in orders', g2: 'less heavy lifting', g3: 'faster delivery', g4: 'lower energy use', go1: 'lower prices for suppliers', go2: 'fewer customers', go3: 'a smaller warehouse', go4: 'longer opening hours',
        pk_m: 'collecting the goods for an order from the shelves', pk_l: 'gathering fruit from trees', pk_n: 'putting goods into boxes for dispatch', pk_b: 'any work done in a warehouse', pk_o: 'the carrying of shelves by robots', pk_x: 'the delivery of parcels to customers’ homes',
        w1: 'because the robots were too expensive to buy at once', w2: 'because the unions had demanded it', w3: 'because the first model had to be tested on a small scale', w4: 'because the shelves were not ready', w5: 'because the manufacturer could not deliver faster',
      });
      w.EV({ e1: 'robots bring the shelves to the packers', e2: 'workers walk much less', e3: 'orders are handled faster', e4: 'customers receive their parcels sooner', e5: 'scanners show workers the shortest route', e6: 'fewer orders contain mistakes', x1: 'a rival opened nearby', x2: 'wages in the region rose', x3: 'a new safety law came into force' });
      w.outEv = ['x1', 'x2', 'x3'];
      w.dimOut = { o1: 'The age of the workers', o2: 'The number of lorries used' };
      w.pred('tool', { stem: 'According to the passage, what is the main technology that {s} {has} introduced?', st: '{s} {q}uses {v}', dim: 'The main technology introduced' });
      w.pred('role', { stem: 'According to the passage, what do the human workers do at {s}?', st: 'At {s}, the human workers {q}{v}', dim: 'What the human workers do' });
      w.pred('train', { stem: 'According to the passage, how are new staff trained at {s}?', st: 'New staff at {s} {q}are trained {v}', dim: 'How new staff are trained' });
      w.pred('gain', { set: true, list: 'a benefit that managers report' });
      w.pred('whys', { stem: 'According to the passage, why did {s} introduce the robots in stages?' });
      w.pred('ord', { nsub: 'the number of orders handled each hour at {s}', unit: ['', ' orders', ' order'] });
      w.pred('err', { nsub: 'the share of orders at {s} that contain a mistake', unit: PCT, rels: ['higher', 'lower'] });
      w.pred('stf', { nsub: 'the number of staff at {s}', unit: ['', ' people', ' person'] });
      w.pred('inj', { nsub: 'the fall in injuries at {s}', unit: PCT });
      w.out('tool', ['t_o1', 't_o2', 't_o3']).out('role', ['r_o1', 'r_o2', 'r_o3']).out('train', ['tr_o1', 'tr_o2', 'tr_o3']).out('gain', ['go1', 'go2', 'go3', 'go4']);
      w.abs('whys', 'A', ['w1', 'w2', 'w3', 'w4', 'w5']);

      w.say(A + ' now uses robots that carry whole shelves to the packers, who pack and check the orders.')
        .row('A', 'tool', 'tA').row('A', 'role', 'rA');
      w.say('Before the robots arrived, the warehouse handled ' + o1 + ' orders an hour with ' + s1 + ' staff; today it handles ' + o2 + ' orders with ' + s2 + '.')
        .num('A', 'ord', o1, 'before the robots').num('A', 'ord', o2, 'with the robots').num('A', 'stf', s1, 'before the robots').num('A', 'stf', s2, 'with the robots');
      w.say('New staff are trained in a two-week course on a simulator.').row('A', 'train', 'trA');
      w.para();
      w.say('Because the robots bring the shelves to the packers, workers walk much less, and orders are handled faster, so customers receive their parcels sooner.')
        .link('e1', 'e2').link('e2', 'e3').link('e3', 'e4');
      w.say('The change is most visible in “picking”, the collecting of the goods for an order from the shelves, which used to take most of the working day.')
        .term({ id: 'pk', quote: 'picking', mean: 'pk_m', lit: 'pk_l', narrow: 'pk_n', broad: 'pk_b', other: ['pk_o'], outs: ['pk_x'] });
      w.say('Managers list four benefits: fewer errors in orders, less heavy lifting, faster delivery and lower energy use. Injuries have fallen by ' + inj + '% over ' + mo + ' months.')
        .row('A', 'gain', 'g1').row('A', 'gain', 'g2').row('A', 'gain', 'g3').row('A', 'gain', 'g4').num('A', 'inj', inj, '');
      w.para();
      w.say(B + ' chose handheld scanners that guide workers through the aisles, so the workers still walk the aisles and pick the goods.')
        .row('B', 'tool', 'tB').row('B', 'role', 'rB');
      w.say('Because the scanners show workers the shortest route, fewer orders contain mistakes: ' + eB + '% at ' + B + ' against ' + eA + '% at ' + A + ', and new staff learn on the job, beside an experienced colleague.')
        .link('e5', 'e6').num('B', 'err', eB, 'last year').num('A', 'err', eA, 'last year').row('B', 'train', 'trB');
      w.say(C + ' relies on drones that count the stock at night, and its human workers repair the machines.').row('C', 'tool', 'tC').row('C', 'role', 'rC');
      w.tops('how ' + A + ' has changed its warehouse with robots', 'what the robots have done for speed, errors and safety', 'what ' + B + ' and ' + C + ' use instead of robots', 'how new staff are trained at ' + A, 'why ' + A + ' has stopped using robots');
      w.tail(r, {
        exp: 'The choice of technology therefore also decides what the human workers are asked to do.',
        cau: 'It is too early to say whether the gains will last once the machines begin to age.',
        pre: 'Firms that plan to automate should therefore introduce machines in stages and train their staff before the first one arrives.',
        arg: ['Some commentators claim that warehouse robots simply destroy jobs.', 'The claim is too simple: the same machines have created jobs for people who check the orders and repair the robots.'],
        argCue: 'enthusiastic',
      });
    },
  });

  // ---- frame 2: smart electricity meters ---------------------------------------------------------
  R.frames.push({
    id: 'tec.meter', domain: 'tech',
    build(r, w, diff) {
      const [A, B, C] = r.pick([['Almeria', 'Torvald', 'Kessing'], ['Rovena', 'Dalmark', 'Quenby'], ['Isenbrook', 'Marlow', 'Pelagia']]);
      const Y0 = r.int(2012, 2016), Y1 = Y0 + r.pick([6, 8]);
      const [i1, i2] = r.pick([[10, 90], [20, 80], [30, 90]]);
      const [bA, bB] = r.pick([[60, 20], [80, 30], [90, 40]]);
      const pk = r.pick([10, 12, 15]), iB = r.pick([20, 30, 40]);
      w.E({ A, B, C });
      w.V({
        sA: 'every household', sB: 'only households that ask for one', sC: 'only households that use a lot of electricity', s_o1: 'new buildings only', s_o2: 'rented flats only', s_o3: 'businesses only',
        pA: 'higher in the evening and lower at night', pB: 'the same at every hour', pC: 'lower at weekends', p_o1: 'higher at night', p_o2: 'lower in summer', p_o3: 'set each year by a public vote',
        dA: 'the household and the electricity company', dB: 'the household alone', d_o1: 'the local council', d_o2: 'advertising companies', d_o3: 'the police',
        mA: 'a law passed by parliament', mB: 'the choice of each household', m_o1: 'a decision of the electricity companies', m_o2: 'a court ruling', m_o3: 'a vote in each town',
        g1: 'bills based on real use rather than estimates', g2: 'faster detection of power cuts', g3: 'lower demand at peak hours', g4: 'easier use of solar panels', go1: 'cheaper meters', go2: 'free electricity at night', go3: 'fewer power stations', go4: 'a ban on old appliances',
        pd_m: 'the time when most people use electricity at once', pd_l: 'the top of a mountain where cables run', pd_n: 'the coldest weeks of winter', pd_b: 'the total electricity used in a year', pd_o: 'the higher price charged in the evening', pd_x: 'the price paid by factories for electricity',
        w1: 'because the meters were not yet available everywhere', w2: 'because customers had complained about the cost', w3: 'because the engineers needed time to train', w4: 'because the companies wanted to test the data systems', w5: 'because parliament had set a deadline',
      });
      w.EV({ e1: 'evening prices rose', e2: 'households ran fewer appliances at peak time', e3: 'demand at peak hours fell', e4: 'the grid needed fewer reserve power stations', e5: 'meters sent readings automatically', e6: 'bills were based on real use', x1: 'winter was unusually cold', x2: 'gas prices fell', x3: 'a new power plant opened' });
      w.outEv = ['x1', 'x2', 'x3'];
      w.dimOut = { o1: 'The brands of the meters', o2: 'The number of engineers employed' };
      w.pred('scope', { stem: 'According to the passage, who has a smart meter installed in {s}?', st: 'In {s}, a smart meter is installed in {q}{v}', dim: 'Who has a meter installed' });
      w.pred('price', { stem: 'According to the passage, how are prices set in {s} for households with a smart meter?', st: 'In {s}, prices for these households are {q}{v}', dim: 'How prices are set' });
      w.pred('data', { stem: 'According to the passage, who can see the data from the meters in {s}?', st: 'In {s}, the data can be seen by {q}{v}', dim: 'Who can see the data' });
      w.pred('basis', { stem: 'According to the passage, what is the installation of meters in {s} based on?', st: 'The installation of meters in {s} {q}rests on {v}', dim: 'What the installation rests on' });
      w.pred('gain', { set: true, list: 'a benefit that the programme is said to bring' });
      w.pred('whys', { stem: 'According to the passage, why did {s} install the meters in stages?' });
      w.pred('inst', { nsub: 'the share of households in {s} with a smart meter', unit: PCT });
      w.pred('peak', { nsub: 'the fall in demand at peak hours in {s}', unit: PCT });
      w.pred('bill', { nsub: 'the average saving on a yearly bill in {s}', unit: ['€', ''] });
      w.out('scope', ['s_o1', 's_o2', 's_o3']).out('price', ['p_o1', 'p_o2', 'p_o3']).out('data', ['d_o1', 'd_o2', 'd_o3']).out('basis', ['m_o1', 'm_o2', 'm_o3']).out('gain', ['go1', 'go2', 'go3', 'go4']);
      w.abs('whys', 'A', ['w1', 'w2', 'w3', 'w4', 'w5']);

      w.say('In ' + Y0 + ', a law in ' + A + ' required that a smart meter be installed in every household, and by ' + Y1 + ' ' + i2 + '% of homes had one, up from ' + i1 + '% in ' + Y0 + '.')
        .row('A', 'scope', 'sA').row('A', 'basis', 'mA').num('A', 'inst', i1, 'in ' + Y0).num('A', 'inst', i2, 'in ' + Y1);
      w.say('Households with a meter pay higher prices in the evening and lower prices at night, and the data can be seen by the household and the electricity company.')
        .row('A', 'price', 'pA').row('A', 'data', 'dA');
      w.para();
      w.say('Because evening prices rose, households ran fewer appliances at peak time, and demand at peak hours fell, so the grid needed fewer reserve power stations.')
        .link('e1', 'e2').link('e2', 'e3').link('e3', 'e4');
      w.say('“Peak demand” is the time when most people use electricity at once, and it fell by ' + pk + '%, saving the average household €' + bA + ' a year.')
        .term({ id: 'pd', quote: 'Peak demand', mean: 'pd_m', lit: 'pd_l', narrow: 'pd_n', broad: 'pd_b', other: ['pd_o'], outs: ['pd_x'] }).num('A', 'peak', pk, '').num('A', 'bill', bA, '');
      w.say('Because the meters send readings automatically, bills are now based on real use, not estimates.').link('e5', 'e6');
      w.say('Officials list four benefits: bills based on real use rather than estimates, faster detection of power cuts, lower demand at peak hours and easier use of solar panels.')
        .row('A', 'gain', 'g1').row('A', 'gain', 'g2').row('A', 'gain', 'g3').row('A', 'gain', 'g4');
      w.para();
      w.say(B + ' leaves the choice to each household, so a meter is installed only in homes that ask for one, and ' + iB + '% have done so; they pay the same price at every hour, and the saving on a yearly bill is only €' + bB + '.')
        .row('B', 'scope', 'sB').row('B', 'basis', 'mB').row('B', 'price', 'pB').num('B', 'inst', iB, 'in ' + Y1).num('B', 'bill', bB, '');
      w.say('The data there can be seen only by the household.').row('B', 'data', 'dB');
      w.say(C + ' fits meters only in households that use a lot of electricity, and prices there are lower at weekends.').row('C', 'scope', 'sC').row('C', 'price', 'pC');
      w.tops('how ' + A + ' installed smart meters in its homes', 'what the meters have done for demand and bills', 'what ' + B + ' and ' + C + ' have chosen', 'who can see the data in ' + A, 'why ' + A + ' has scrapped its smart meters');
      w.tail(r, {
        exp: 'The three countries therefore differ most in who decides whether a household gets a meter.',
        cau: 'It is too early to say whether households will keep changing their habits once the novelty fades.',
        pre: 'Governments that want lower peak demand should therefore install meters in every home and publish the savings each year.',
        arg: ['Some consumer groups argue that smart meters let companies spy on households.', 'That fear is overstated: the data can be seen only by the household and the company that sends the bill.'],
        argCue: 'enthusiastic',
      });
    },
  });
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
