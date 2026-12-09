/* Reading comprehension frames: cities and public policy. */
(function (BP) {
  'use strict';
  const R = BP.reading;
  const PCT = ['', '%'];

  // ---- frame 1: a congestion charge --------------------------------------------------------------
  R.frames.push({
    id: 'urb.charge', domain: 'urban',
    build(r, w, diff) {
      const [A, B, C] = r.pick([['Valmora', 'Brenholm', 'Torvik'], ['Casterby', 'Oldvane', 'Lindor'], ['Mirabel', 'Hallund', 'Ostrevo']]);
      const fee = r.pick([6, 8, 10]), yrs = r.pick(['Four', 'Five', 'Six']);
      const [t1, t2] = r.pick([[100, 80], [60, 48], [50, 40]]);
      const [b1, b2] = r.pick([[40, 50], [80, 100], [60, 75]]);
      const ex = r.pick([9, 12]), air = r.pick([15, 18, 22]), sh = r.pick([70, 80]);
      w.E({ A, B, C });
      w.V({
        mA: 'charges drivers to enter the centre', mB: 'bans the most polluting vehicles from the centre', mC: 'has made bus travel free', m_o1: 'limits parking to residents only', m_o2: 'has built a ring road around the centre', m_o3: 'taxes fuel more heavily',
        zc: 'the historic centre', zw: 'the whole city', z_o1: 'the business district only', z_o2: 'the streets around the station',
        rA: 'it is spent on buses and trams', rC: 'none is raised', r_o1: 'it is paid into the general city budget', r_o2: 'it is returned to residents as a tax rebate',
        xA: 'electric vehicles and taxis', x_o1: 'residents of the centre', x_o2: 'vehicles used by the emergency services', x_o3: 'delivery vans',
        g1: 'cleaner air', g2: 'faster buses', g3: 'fewer accidents', g4: 'quieter streets', go1: 'cheaper parking', go2: 'higher property taxes', go3: 'more tourists', go4: 'lower fuel prices',
        ms_m: 'the move of travellers from cars to other means of transport', ms_l: 'a change in the length of the working day', ms_n: 'the switch of drivers to electric cars', ms_b: 'any change in the way people travel', ms_o: 'the fall in the number of vehicles', ms_x: 'the move of shops to the edge of the city',
        w1: 'because a higher fee would have driven shops away', w2: 'because the fee matched the price of a bus pass', w3: 'because businesses had asked for a low fee', w4: 'because voters rejected a higher figure', w5: 'because the fee had to be the same as in a neighbouring city',
      });
      w.EV({ e1: 'driving into the centre became more expensive', e2: 'fewer vehicles entered the centre', e3: 'buses ran faster', e4: 'more people took the bus', e5: 'the money raised was spent on transport', e6: 'bus services became more frequent', x1: 'fuel prices fell', x2: 'a new motorway opened', x3: 'the city gained more residents' });
      w.outEv = ['x1', 'x2', 'x3'];
      w.dimOut = { o1: 'The date on which the scheme began', o2: 'The number of officials who run it' };
      w.pred('measure', { stem: 'According to the passage, what is the main measure that {s} {has} adopted?', st: '{s} {q}{v}', dim: 'The main measure adopted' });
      w.pred('zone', { stem: 'According to the passage, which area does the measure in {s} cover?', st: 'The measure in {s} {q}covers {v}', dim: 'The area the measure covers' });
      w.pred('rev', { stem: 'According to the passage, what happens to the money raised in {s}?', st: 'In {s}, {q}{v}', dim: 'What happens to the money raised' });
      w.pred('exempt', { stem: 'According to the passage, who is exempt from the charge in {s}?', st: 'In {s}, {v} {q}pay nothing', dim: 'Who is exempt' });
      w.pred('gain', { set: true, list: 'a benefit that officials report' });
      w.pred('whyfee', { stem: 'According to the passage, why did the council of {s} choose that level of charge?' });
      w.pred('veh', { nsub: 'the number of vehicles entering the centre of {s} each day', unit: ['', ',000'], rels: ['higher', 'lower'] });
      w.pred('bus', { nsub: 'the number of bus journeys a year in {s}', unit: ['', ' million'] });
      w.pred('fee', { nsub: 'the daily charge in {s}', unit: ['€', ''] });
      w.pred('exs', { nsub: 'the share of traffic in {s} that is exempt', unit: PCT });
      w.pred('air', { nsub: 'the fall in air pollution in the centre of {s}', unit: PCT });
      w.pred('shr', { nsub: 'the share of the money raised in {s} that goes to buses and trams', unit: PCT });
      w.out('measure', ['m_o1', 'm_o2', 'm_o3']).out('zone', ['z_o1', 'z_o2']).out('rev', ['r_o1', 'r_o2']).out('exempt', ['x_o1', 'x_o2', 'x_o3']).out('gain', ['go1', 'go2', 'go3', 'go4']);
      w.abs('whyfee', 'A', ['w1', 'w2', 'w3', 'w4', 'w5']);

      w.say(yrs + ' years ago, the council of ' + A + ' began to charge drivers €' + fee + ' a day to enter the historic centre, and the money is spent on buses and trams.')
        .row('A', 'measure', 'mA').row('A', 'zone', 'zc').row('A', 'rev', 'rA').num('A', 'fee', fee, '');
      w.say('Electric vehicles and taxis, which make up ' + ex + '% of traffic, are exempt.').row('A', 'exempt', 'xA').num('A', 'exs', ex, '');
      w.say('Because driving into the centre became more expensive, the number of vehicles entering it fell from ' + t1 + ',000 a day to ' + t2 + ',000.')
        .link('e1', 'e2').num('A', 'veh', t1, 'before the charge').num('A', 'veh', t2, 'after the charge');
      w.para();
      w.say('With fewer vehicles on the road, buses now run faster, and more people take them.').link('e2', 'e3').link('e3', 'e4');
      w.say('This is the “modal shift”, the move of travellers from cars to other means of transport, that the council hoped for.')
        .term({ id: 'ms', quote: 'modal shift', mean: 'ms_m', lit: 'ms_l', narrow: 'ms_n', broad: 'ms_b', other: ['ms_o'], outs: ['ms_x'] });
      w.say('Bus journeys rose from ' + b1 + ' million to ' + b2 + ' million a year, partly because ' + sh + '% of the revenue goes to buses and trams, which have become more frequent as a result.')
        .num('A', 'bus', b1, 'before the charge').num('A', 'bus', b2, 'after the charge').num('A', 'shr', sh, '').link('e5', 'e6');
      w.say('Officials list four benefits: cleaner air, faster buses, fewer accidents and quieter streets.')
        .row('A', 'gain', 'g1').row('A', 'gain', 'g2').row('A', 'gain', 'g3').row('A', 'gain', 'g4');
      w.para();
      w.say(B + ' chose a different path and bans the most polluting vehicles from its historic centre, where air pollution has fallen by ' + air + '%.')
        .row('B', 'measure', 'mB').row('B', 'zone', 'zc').num('B', 'air', air, '');
      w.say(C + ' has made bus travel free across the whole city, so it raises no money for transport.').row('C', 'measure', 'mC').row('C', 'zone', 'zw').row('C', 'rev', 'rC');
      w.tops('how ' + A + ' reduced traffic with a charge', 'what the charge did to buses and the people who use them', 'what the other two cities have done', 'who is exempt from the charge', 'why the charge in ' + A + ' was abandoned');
      w.tail(r, {
        exp: 'Which approach works best depends on how much road space a city can give to buses.',
        cau: 'It is too early to say whether the traffic reduction will last, since the charge is still new.',
        pre: 'Cities that want to cut traffic should therefore charge drivers, spend the money on buses at once and publish the results.',
        arg: ['Opponents call the charge a tax on workers who have no alternative to the car.', 'That objection is mistaken: the rise in bus journeys shows that most drivers did have an alternative once buses improved.'],
        argCue: 'enthusiastic',
      });
    },
  });

  // ---- frame 2: small parks on vacant lots -------------------------------------------------------
  R.frames.push({
    id: 'urb.parks', domain: 'urban',
    build(r, w, diff) {
      const [A, B, C] = r.pick([['Lindenburg', 'Ostrada', 'Marne'], ['Karlow', 'Veltri', 'Dunmere'], ['Aldersgate', 'Pruna', 'Hovik']]);
      const [p1, p2] = r.pick([[40, 50], [60, 75], [48, 60]]);
      const n1 = r.pick([30, 40]), n2 = r.pick([90, 120]), Y0 = r.int(2012, 2016), Y1 = Y0 + r.pick([6, 8]);
      const vol = r.pick([12, 15, 18]), dev = r.pick([3, 4, 5]), big = r.pick([50, 60, 80]);
      w.E({ A, B, C });
      w.V({
        szA: 'less than a tenth of a hectare', szB: 'more than ' + big + ' hectares', sz_o1: 'about two hectares', sz_o2: 'between five and ten hectares',
        ow: 'the city itself', owC: 'the residents themselves', ow_o1: 'a private foundation', ow_o2: 'the neighbouring districts',
        fnA: 'a fund paid for by property developers', fnC: 'the residents’ own savings', fn_o1: 'a national grant', fn_o2: 'a tax on tourists', fn_o3: 'ticket sales at the entrances',
        upA: 'by volunteers who live nearby', up_o1: 'by a private company', up_o2: 'by the city’s gardening department', up_o3: 'by paid rangers',
        vl_m: 'empty plots of land with nothing built on them', vl_l: 'free parking places', vl_n: 'former factory sites', vl_b: 'any land that is not used for farming', vl_o: 'small parks run by volunteers', vl_x: 'flats that nobody lives in',
        g1: 'a place to play', g2: 'shade in summer', g3: 'a meeting point for neighbours', g4: 'a habitat for birds', go1: 'a source of rent for the city', go2: 'a car park at weekends', go3: 'a market for local farmers', go4: 'a site for outdoor concerts',
        w1: 'because the city had no money for large projects', w2: 'because residents had asked for tennis courts', w3: 'because a study had shown that large parks fail', w4: 'because developers wanted to build there', w5: 'because the lots were too far from the centre',
      });
      w.EV({ e1: 'small parks were opened close to homes', e2: 'more residents used green space', e3: 'neighbours met more often', e4: 'the city planted trees in the new parks', e5: 'summer temperatures fell in nearby streets', x1: 'the city raised its taxes', x2: 'a large employer left the city', x3: 'house prices fell' });
      w.outEv = ['x1', 'x2', 'x3'];
      w.dimOut = { o1: 'The kinds of trees that are planted', o2: 'The opening hours of the green spaces' };
      w.pred('size', { stem: 'According to the passage, how large is a typical green space in {s}?', st: 'A typical green space in {s} {q}covers {v}', dim: 'The size of the green spaces' });
      w.pred('owner', { stem: 'According to the passage, who owns the green spaces in {s}?', st: 'The green spaces in {s} {q}belong to {v}', dim: 'Who owns the green spaces' });
      w.pred('fund', { stem: 'According to the passage, how are the green spaces in {s} paid for?', st: 'The green spaces in {s} {q}are paid for by {v}', dim: 'How the green spaces are paid for' });
      w.pred('upkeep', { stem: 'According to the passage, how are the green spaces in {s} looked after?', st: 'The green spaces in {s} {q}are looked after {v}', dim: 'How the green spaces are looked after' });
      w.pred('gain', { set: true, list: 'something that residents value in the new parks' });
      w.pred('whyp', { stem: 'According to the passage, why did {s} choose small parks rather than a large one?' });
      w.pred('near', { nsub: 'the share of residents of {s} living within five minutes’ walk of a park', unit: PCT });
      w.pred('cnt', { nsub: 'the number of parks in {s}', unit: ['', ' parks', ' park'] });
      w.pred('vol', { nsub: 'the share of the parks in {s} cared for by volunteers', unit: PCT });
      w.pred('dev', { nsub: 'the share of building costs in {s} paid into the fund', unit: PCT });
      w.out('size', ['sz_o1', 'sz_o2']).out('owner', ['ow_o1', 'ow_o2']).out('fund', ['fn_o1', 'fn_o2', 'fn_o3']).out('upkeep', ['up_o1', 'up_o2', 'up_o3']).out('gain', ['go1', 'go2', 'go3', 'go4']);
      w.abs('whyp', 'A', ['w1', 'w2', 'w3', 'w4', 'w5']);

      w.say('In ' + Y0 + ', ' + A + ' began to turn vacant lots, empty plots with nothing built on them, into small parks.')
        .term({ id: 'vl', quote: 'vacant lots', mean: 'vl_m', lit: 'vl_l', narrow: 'vl_n', broad: 'vl_b', other: ['vl_o'], outs: ['vl_x'] }).num('A', 'cnt', n1, 'in ' + Y0);
      w.say('By ' + Y1 + ' the city had ' + n2 + ' of them, each smaller than a tenth of a hectare, and the share of residents living within five minutes’ walk of a park had risen from ' + p1 + '% to ' + p2 + '%.')
        .num('A', 'cnt', n2, 'in ' + Y1).row('A', 'size', 'szA').num('A', 'near', p1, 'in ' + Y0).num('A', 'near', p2, 'in ' + Y1);
      w.say('The parks belong to the city and are paid for by a fund into which property developers pay ' + dev + '% of their building costs.')
        .row('A', 'owner', 'ow').row('A', 'fund', 'fnA').num('A', 'dev', dev, '');
      w.say('They are looked after by volunteers who live nearby, who tend ' + vol + '% of them.').row('A', 'upkeep', 'upA').num('A', 'vol', vol, '');
      w.para();
      w.say('Residents value four things above all: a place to play, shade in summer, a meeting point for neighbours and a habitat for birds.')
        .row('A', 'gain', 'g1').row('A', 'gain', 'g2').row('A', 'gain', 'g3').row('A', 'gain', 'g4');
      w.say('Because the new parks are close to homes, more residents use green space, and neighbours meet more often.').link('e1', 'e2').link('e2', 'e3');
      w.say('Trees planted in the parks have also lowered summer temperatures in nearby streets.').link('e4', 'e5');
      w.para();
      w.say(B + ' chose to build one large park of more than ' + big + ' hectares, also owned by the city.').row('B', 'size', 'szB').row('B', 'owner', 'ow');
      w.say(C + ' leaves green space to its residents, who own and pay for their own gardens.').row('C', 'owner', 'owC').row('C', 'fund', 'fnC');
      w.tops('how ' + A + ' created many small parks', 'what the parks have done for the people who live near them', 'how ' + B + ' and ' + C + ' provide green space', 'who pays for the parks', 'why ' + A + ' stopped building parks');
      w.tail(r, {
        exp: 'The choice between many small parks and one large one is therefore also a choice about who walks to them.',
        cau: 'It is too early to say whether the volunteers will keep up their work once the novelty fades.',
        pre: 'Cities with spare land should copy this model, and they should ask developers to contribute from the start.',
        arg: ['Critics say that small parks are too small to matter for the environment.', 'This criticism misses the point: what counts is how many people can reach green space on foot.'],
        argCue: 'enthusiastic',
      });
    },
  });
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
