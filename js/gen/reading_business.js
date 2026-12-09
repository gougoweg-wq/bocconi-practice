/* Reading comprehension frames: business and companies. Each frame builds a World (see reading.js). */
(function (BP) {
  'use strict';
  const R = BP.reading;
  const PCT = ['', '%'];

  // ---- frame 1: a retailer moves stock closer to customers --------------------------------------
  const SC = [
    { A: 'Halden Home', B: 'Brightmarket', C: 'Ostrava Living', place: 'the Midlands', fast: 'lamps, cushions and storage boxes', slow: 'sofas and wardrobes' },
    { A: 'Corvello', B: 'Alderon Stores', C: 'Marlowe & Finch', place: 'northern Italy', fast: 'phone cases, chargers and cables', slow: 'laptops and televisions' },
    { A: 'Kestrel Pharmacy', B: 'Nordvik Health', C: 'Tessaro Online', place: 'central Poland', fast: 'vitamins, plasters and shampoos', slow: 'specialist medical equipment' },
    { A: 'Verdana Foods', B: 'Lindqvist & Co', C: 'Pellegrini Market', place: 'eastern Spain', fast: 'milk, bread and fruit', slow: 'specialist ingredients' },
  ];

  R.frames.push({
    id: 'biz.depots', domain: 'business',
    build(r, w, diff) {
      const sc = r.pick(SC), A = sc.A, B = sc.B, C = sc.C;
      const Y0 = r.int(2015, 2019), Y1 = Y0 + r.pick([4, 5, 6]);
      const [v1, v2] = r.pick([[5, 4], [5, 4], [4, 3], [6, 4], [5, 3]]);
      const n = r.pick([8, 10, 12, 15, 20]), share = r.pick([60, 70, 75, 80]);
      const [r1, r2] = r.pick([[8, 10], [12, 15], [16, 20]]);
      const ex = r.pick([15, 20, 25]), sel = r.pick([40, 55, 65]);
      const reg = r.weighted([['exp', 3], ['cau', 2], ['pre', 2], ['arg', 2]]);
      w.E({ A, B, C });
      w.V({
        onewh: 'from a single warehouse for the whole country', fr: 'from several regional warehouses', fs: 'through a network of franchised shops', dr: 'by sending goods straight from suppliers to customers',
        sp_a: 'by stocking its best-selling lines close to customers', sp_b: 'by charging for an express service', sp_o1: 'by using drones for urban deliveries', sp_o2: 'by cutting the price of standard delivery', sp_o3: 'by hiring extra drivers at peak times',
        own: 'goods that it buys and stores itself', ind: 'goods supplied by independent sellers', ow_o1: 'goods made in its own factories', ow_o2: 'second-hand goods', ow_o3: 'goods bought from a single manufacturer',
        rt: 'free returns within thirty days', rt_o1: 'free returns within one week', rt_o2: 'returns only against store credit', rt_o3: 'paid returns with a restocking fee',
        habit: 'several versions of the same item', hb_o1: 'items they have never seen in a shop', hb_o2: 'more goods than they need',
        g1: 'shorter delivery journeys', g2: 'fewer damaged parcels', g3: 'cheaper transport over the “last mile”', g4: 'same-day delivery in the largest cities',
        go1: 'lower prices for customers', go2: 'a wider range of goods', go3: 'higher pay for warehouse staff', go4: 'less packaging waste',
        fee1: 'because fast couriers cost more than standard ones', fee2: 'to discourage customers from changing their minds', fee3: 'because its competitors do the same', fee4: 'to protect the margin on cheap items', fee5: 'to pay for longer opening hours at the warehouse',
        lm: 'the final stretch of a parcel’s journey, from the depot to the customer’s door', lm_l: 'a distance of exactly one mile', lm_n: 'the moment when the customer signs for the parcel', lm_b: 'the whole route from the supplier to the customer', lm_o: 'the move from one warehouse to many depots', lm_x: 'the last stage in making a product',
      });
      w.EV({
        e1: 'parcels for distant customers took several days to arrive', e2: 'many of those customers stopped shopping with the firm', e3: 'the firm opened small depots near its busiest markets', e4: 'average delivery times fell', e5: 'customers ordered several versions of an item', e6: 'the share of items returned rose',
        x1: 'the firm raised its prices', x2: 'rival firms cut their delivery charges', x3: 'a new competitor entered the market',
      });
      w.outEv = ['x1', 'x2', 'x3'];
      w.dimOut = { o1: 'The prices charged for the same goods', o2: 'The number of staff employed in the depots' };
      w.pred('old', { stem: 'According to the passage, how did {s} fulfil orders in its first decade online?', st: 'In its first decade online, {s} {q}fulfilled orders {v}', dim: 'The way orders were first fulfilled' });
      w.pred('speed', { stem: 'According to the passage, how does {s} offer faster delivery?', st: '{s} {q}offers faster delivery {v}', dim: 'The way faster delivery is achieved' });
      w.pred('owner', { stem: 'According to the passage, whose goods does {s} sell?', st: '{s} {q}sells {v}', dim: 'Who owns the goods on sale' });
      w.pred('returns', { stem: 'According to the passage, what return terms does {s} offer?', st: '{s} {q}offers {v}', dim: 'The terms on which goods can be returned' });
      w.pred('habit', { st: '{s}’s customers {q}order {v}' });
      w.pred('gain', { set: true, list: 'a gain from the depots' });
      w.pred('whyfee', { stem: 'According to the passage, why does {s} charge for express delivery?' });
      w.pred('time', { nsub: 'the average delivery time at {s}', rels: ['longer', 'shorter'], unit: ['', ' days', ' day'] });
      w.pred('depots', { nsub: 'the number of depots run by {s}', unit: ['', ' depots', ' depot'] });
      w.pred('share', { nsub: 'the share of {s}’s orders covered by goods held in depots', unit: PCT });
      w.pred('ret', { nsub: 'the share of items returned at {s}', unit: PCT });
      w.pred('ex', { nsub: 'the share of {s}’s customers who pay for express delivery', unit: PCT });
      w.pred('sel', { nsub: 'the share of goods at {s} supplied by independent sellers', unit: PCT });
      w.out('old', ['fr', 'fs', 'dr']).out('speed', ['sp_o1', 'sp_o2', 'sp_o3']).out('owner', ['ow_o1', 'ow_o2', 'ow_o3']).out('returns', ['rt_o1', 'rt_o2', 'rt_o3']).out('habit', ['hb_o1', 'hb_o2']).out('gain', ['go1', 'go2', 'go3', 'go4']);
      w.abs('whyfee', 'B', ['fee1', 'fee2', 'fee3', 'fee4', 'fee5']);

      w.say('For its first decade online, ' + A + ', which buys and stores everything it sells, shipped every order from one warehouse in ' + sc.place + '.')
        .row('A', 'old', 'onewh').row('A', 'owner', 'own');
      w.say('Parcels for distant customers took ' + v1 + ' days to arrive in ' + Y0 + ', so many of them stopped shopping with the firm.')
        .num('A', 'time', v1, 'in ' + Y0).link('e1', 'e2');
      w.para();
      w.say(A + ' responded by opening small depots near its busiest markets and now runs ' + n + ' of them.')
        .link('e2', 'e3').num('A', 'depots', n, '');
      w.say('Each holds only the ' + sc.fast + ' that make up ' + share + '% of orders, letting the firm deliver faster by keeping best-sellers close to customers.')
        .num('A', 'share', share, '').row('A', 'speed', 'sp_a');
      w.say('Average delivery time fell from ' + v1 + ' days in ' + Y0 + ' to ' + v2 + ' in ' + Y1 + ', a change the firm attributes to the depots.')
        .num('A', 'time', v2, 'in ' + Y1).link('e3', 'e4');
      w.say('Managers also cite shorter journeys, fewer damaged parcels, cheaper transport over the “last mile” (the final stretch from depot to doorstep) and same-day delivery in the largest cities.')
        .row('A', 'gain', 'g1').row('A', 'gain', 'g2').row('A', 'gain', 'g3').row('A', 'gain', 'g4')
        .term({ id: 'lm', quote: 'last mile', mean: 'lm', lit: 'lm_l', narrow: 'lm_n', broad: 'lm_b', other: ['lm_o'], outs: ['lm_x'] });
      w.para();
      w.say('However, speed has a side effect. Because parcels arrive so quickly, customers often order several versions of an item and return those they reject, so the share of items returned rose from ' + r1 + '% to ' + r2 + '%; returns are free for thirty days.')
        .row('A', 'habit', 'habit', 'often').link('e4', 'e5').link('e5', 'e6').num('A', 'ret', r1, 'in ' + Y0).num('A', 'ret', r2, 'in ' + Y1).row('A', 'returns', 'rt');
      w.para();
      w.say(B + ', by contrast, still ships from one warehouse and charges for express delivery, which ' + ex + '% of its customers pay; its average delivery time in ' + Y1 + ' was ' + v1 + ' days.')
        .row('B', 'speed', 'sp_b').num('B', 'ex', ex, '').num('B', 'time', v1, 'in ' + Y1);
      w.say('Like ' + A + ', it sells goods it owns, whereas ' + C + ', where independent sellers supply ' + sel + '% of the goods, has little say over how parcels leave.')
        .row('B', 'owner', 'own').row('C', 'owner', 'ind').num('C', 'sel', sel, '');
      w.V({ rt: 'free returns within thirty days' });
      w.para();
      w.topic('t1', 'main', 'why ' + A + ' moved its stock closer to its customers').topic('t2', 'main', 'what the move did to delivery times and returns')
        .topic('m1', 'minor', 'how ' + B + ' and ' + C + ' organise their deliveries').topic('m2', 'minor', 'which goods the depots hold')
        .topic('x1', 'wrong', 'why ' + A + ' abandoned its depots after a year');
      const tails = {
        exp: () => { w.say('Whether others can follow depends on how fast their goods sell: depots suit ' + sc.fast + ', but ' + sc.slow + ' still leave the central warehouse.'); },
        cau: () => { w.say('It is too early to say whether the gains will outlast the rise in returns, but so far ' + A + ' reports that the extra cost has been smaller than the revenue it has kept.').cue('cautious'); },
        pre: () => { w.say('Retailers considering a similar move should start with their fastest-selling lines, track returns from the first month and leave bulky goods in the central warehouse.').flag('rec').cue('cautious'); },
        arg: () => { w.say('Some analysts dismiss the depots as an expensive answer to customer impatience.').flag('counter'); w.say('That view is mistaken: the fall in lost customers shows that delivery speed is exactly what shoppers wanted.').flag('thesis').cue('enthusiastic'); },
      };
      tails[reg]();
    },
  });

  // ---- frame 2: a software vendor moves from licences to subscriptions ---------------------------
  const SW = [
    { A: 'Lumen Software', B: 'Orchestro', C: 'Tallyhouse', prod: 'accounting software', unit: 'invoice' },
    { A: 'Pallas Systems', B: 'Quillbase', C: 'Ravel & Dunn', prod: 'payroll software', unit: 'payslip' },
    { A: 'Norden Tools', B: 'Fieldly', C: 'Brask Digital', prod: 'project-planning software', unit: 'project' },
  ];
  R.frames.push({
    id: 'biz.subscription', domain: 'business',
    build(r, w, diff) {
      const sc = r.pick(SW), A = sc.A, B = sc.B, C = sc.C, u = sc.unit;
      const Y0 = r.int(2016, 2019), Y1 = Y0 + 4;
      const [R0, Rm, R1] = r.pick([[40, 34, 50], [60, 52, 75], [80, 70, 100]]);
      const ren = r.pick([70, 75, 85]), ch = r.pick([2, 3]), conv = r.pick([4, 5, 6]), sm = r.pick([55, 60]);
      const reg = r.weighted([['exp', 3], ['cau', 2], ['pre', 2], ['arg', 2]]);
      w.E({ A, B, C });
      w.V({
        old: 'a one-off licence with a year of updates', old1: 'a monthly fee that includes all updates', old2: 'advertising shown inside the program', old3: 'a charge for each ' + u + ' processed',
        nA: 'a fixed monthly fee', nB: 'nothing for a basic version and a fee for extras', nC: 'a small fee for each ' + u + ' processed', n_o1: 'a share of the savings it creates', n_o2: 'a single payment every five years', n_o3: 'nothing at all',
        tr: 'a free thirty-day trial', tr_o1: 'a free trial of one year', tr_o2: 'a money-back guarantee',
        cA: 'no minimum term', cC: 'a twelve-month contract', c_o1: 'a three-year contract', c_o2: 'a monthly contract with a deposit',
        i1: 'updates', i2: 'customer support', i3: 'cloud storage', i4: 'a link to the customer’s bank', io1: 'staff training courses', io2: 'tax advice', io3: 'a free laptop', io4: 'hardware maintenance',
        ch_m: 'the share of customers who cancel in a given month', ch_l: 'the process of turning cream into butter', ch_n: 'customers who cancel after a free trial', ch_b: 'all customers who leave the market for any reason', ch_o: 'the share of customers who pay late', ch_x: 'the rate at which new features are added',
        why1: 'because a competitor had just launched a rival product', why2: 'because of a change in accounting rules', why3: 'because its main investor demanded it', why4: 'because sales of licences had started to fall', why5: 'because customers had asked for it',
      });
      w.EV({ e1: 'customers who had paid upfront now paid in instalments', e2: 'revenue fell in the first year', e3: 'customers pay every month', e4: 'income became predictable', e5: 'the firm hired more developers', e6: 'new features arrived more often', x1: 'the firm cut its prices', x2: 'a rival bought a smaller competitor', x3: 'the firm opened a new office abroad' });
      w.outEv = ['x1', 'x2', 'x3'];
      w.dimOut = { o1: 'The number of languages the software supports', o2: 'The size of the sales team' };
      w.pred('old', { stem: 'According to the passage, what did customers of {s} buy until ' + Y0 + '?', st: 'Until ' + Y0 + ', customers of {s} {q}bought {v}', grp: 'model' });
      w.pred('new', { stem: 'According to the passage, how does {s} charge its customers?', st: '{s} {q}charges customers {v}', dim: 'The way customers are charged', grp: 'model' });
      w.pred('trial', { stem: 'According to the passage, what do new customers of {s} receive?', st: '{s} {q}offers new customers {v}', dim: 'What new customers receive before paying' });
      w.pred('contract', { stem: 'According to the passage, what contract terms does {s} offer?', st: '{s} {q}offers {v}', dim: 'The length of the contract' });
      w.pred('incl', { set: true, list: 'something the monthly fee covers' });
      w.pred('whyyear', { stem: 'According to the passage, why did {s} change its model in ' + Y0 + '?' });
      w.pred('rev', { nsub: 'the annual revenue of {s}', unit: ['€', ' million'] });
      w.pred('ren', { nsub: 'the share of licences of {s} renewed each year', unit: PCT });
      w.pred('churn', { nsub: 'the monthly churn at {s}', unit: PCT });
      w.pred('conv', { nsub: 'the share of free users of {s} who upgrade', unit: PCT });
      w.pred('sm', { nsub: 'the share of invoices at {s} that come from small firms', unit: PCT });
      w.out('old', ['old1', 'old2', 'old3']).out('new', ['n_o1', 'n_o2', 'n_o3']).out('trial', ['tr_o1', 'tr_o2']).out('contract', ['c_o1', 'c_o2']).out('incl', ['io1', 'io2', 'io3', 'io4']);
      w.abs('whyyear', 'A', ['why1', 'why2', 'why3', 'why4', 'why5']);

      w.say('Until ' + Y0 + ', ' + A + ' sold its ' + sc.prod + ' as a one-off licence: customers paid a large sum once and received updates for a year.').row('A', 'old', 'old');
      w.say('Income was lumpy, and only ' + ren + '% of licences were renewed each year.').num('A', 'ren', ren, '');
      w.para();
      w.say('The firm then moved to a fixed monthly fee that covers updates, customer support, cloud storage and a link to the customer’s bank.')
        .row('A', 'new', 'nA').row('A', 'incl', 'i1').row('A', 'incl', 'i2').row('A', 'incl', 'i3').row('A', 'incl', 'i4');
      w.say('Revenue fell from €' + R0 + ' million in ' + Y0 + ' to €' + Rm + ' million the next year, because customers who had paid upfront now paid in instalments, but by ' + Y1 + ' it had reached €' + R1 + ' million.')
        .num('A', 'rev', R0, 'in ' + Y0).num('A', 'rev', Rm, 'in ' + (Y0 + 1)).num('A', 'rev', R1, 'in ' + Y1).link('e1', 'e2');
      w.say('Managers say the key figure is “churn”, the share of customers who cancel in a given month, which has settled at ' + ch + '%.')
        .num('A', 'churn', ch, '').term({ id: 'ch', quote: 'churn', mean: 'ch_m', lit: 'ch_l', narrow: 'ch_n', broad: 'ch_b', other: ['ch_o'], outs: ['ch_x'] });
      w.say('Because customers now pay every month, income has become predictable; that has let the firm hire more developers and, as a result, new features arrive monthly rather than yearly.')
        .link('e3', 'e4').link('e4', 'e5').link('e5', 'e6');
      w.para();
      w.say('Two rivals take other routes. ' + B + ' gives away a basic version and charges for extras, and only about ' + conv + '% of its free users ever upgrade; ' + C + ' bills small firms for each ' + u + ' processed, and they generate ' + sm + '% of its volume.')
        .row('B', 'new', 'nB').num('B', 'conv', conv, '').row('C', 'new', 'nC').num('C', 'sm', sm, '');
      w.say('Both ' + A + ' and ' + B + ' offer a free thirty-day trial, but ' + A + ' lets customers leave at any time, whereas ' + C + ' ties them to a twelve-month contract.')
        .row('A', 'trial', 'tr').row('B', 'trial', 'tr').row('A', 'contract', 'cA').row('C', 'contract', 'cC');
      w.para();
      w.topic('t1', 'main', 'why ' + A + ' gave up one-off licences').topic('t2', 'main', 'how the change affected revenue and customer loyalty')
        .topic('m1', 'minor', 'how ' + B + ' and ' + C + ' charge their customers').topic('m2', 'minor', 'what the monthly fee includes')
        .topic('x1', 'wrong', 'why ' + A + ' went back to selling licences');
      const tails = {
        exp: () => { w.say('The switch has therefore changed the shape of the firm’s income rather than its size: smaller payments arrive more often, and they are easier to forecast.'); },
        cau: () => { w.say('It is too early to say whether the pattern will hold, since the firm has yet to face a serious downturn, but the early figures are encouraging.').cue('cautious'); },
        pre: () => { w.say('Software firms weighing a similar switch should expect revenue to dip in the first year and should plan their cash flow accordingly.').flag('rec').cue('cautious'); },
        arg: () => { w.say('Critics claim that subscriptions merely trap customers.').flag('counter'); w.say('The churn figure refutes that claim: customers stay because they value the steady stream of updates.').flag('thesis').cue('enthusiastic'); },
      };
      tails[reg]();
    },
  });
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
