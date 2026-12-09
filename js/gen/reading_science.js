/* Reading comprehension frames: science and discovery. */
(function (BP) {
  'use strict';
  const R = BP.reading;
  const PCT = ['', '%'];

  // ---- frame 1: a newly recognised phenomenon compared with two known ones -----------------------
  R.frames.push({
    id: 'sci.slip', domain: 'science',
    build(r, w, diff) {
      const Y0 = r.int(1999, 2004), Y1 = r.pick([2005, 2006, 2008]), Y2 = Y1 + r.pick([10, 12, 15]);
      const [n1, n2] = r.pick([[20, 50], [40, 100], [40, 50], [16, 20]]);
      w.E({ A: 'slow slip events', B: 'ordinary earthquakes', C: 'fault creep' }, ['A', 'B']);
      w.V({
        wh: 'along boundaries between tectonic plates', wh_o1: 'in the centres of continents', wh_o2: 'only beneath the oceans', wh_o3: 'close to active volcanoes',
        tA: 'days or months', tB: 'a few seconds', tC: 'many years', t_o1: 'several hours', t_o2: 'a few minutes',
        enA: 'as much energy as a large earthquake', enC: 'almost no energy', en_o1: 'about a tenth of the energy of a typical earthquake', en_o2: 'more energy than any earthquake', en_o3: 'energy that is stored and never released',
        dt: 'by dense networks of GPS stations', dt_o1: 'by satellites that photograph the surface', dt_o2: 'by drilling deep boreholes', dt_o3: 'by studying historical records',
        f1: 'the pressure of fluids in the rock', f2: 'the temperature of the rock', f3: 'the type of rock', f4: 'the depth of the fault', fo1: 'the phase of the moon', fo2: 'the speed of ocean currents', fo3: 'the age of the nearest city', fo4: 'the thickness of the ice cover',
        sl_m: 'one that releases energy without shaking that people can feel', sl_l: 'one that makes no sound', sl_n: 'one that happens beneath the sea', sl_b: 'any earthquake that causes no damage', sl_o: 'one that is predicted in advance', sl_x: 'one that no instrument has recorded',
        g1: 'to monitor volcanoes', g2: 'to measure the rise in sea level', g3: 'to test the accuracy of the instruments', g4: 'to improve satellite navigation', g5: 'to study the movement of glaciers',
      });
      w.EV({ e1: 'the slip is slow', e2: 'seismometers fail to register the movement', e3: 'the events went unnoticed for decades', e4: 'GPS networks became dense enough', e5: 'researchers could detect the events', x1: 'funding for geology fell', x2: 'a major earthquake struck the region', x3: 'a new type of seismometer was invented' });
      w.outEv = ['x1', 'x2', 'x3'];
      w.dimOut = { o1: 'The depth at which they begin', o2: 'The number of people they affect' };
      w.pred('where', { stem: 'According to the passage, where {do} {s} occur?', st: '{s} {q}occur{s3} {v}', dim: 'Where they occur' });
      w.pred('time', { stem: 'According to the passage, how long does the movement last in the case of {s}?', st: 'The movement lasts {v} in the case of {s}', dim: 'How long the movement lasts' });
      w.pred('energy', { stem: 'According to the passage, how much energy {do} {s} release?', st: '{s} release{s3} {v}', dim: 'The amount of energy released' });
      w.pred('detect', { stem: 'According to the passage, how {have} {s} been detected?', st: '{s} {has} been detected {v}', dim: 'How they are detected' });
      w.pred('factor', { set: true, list: 'a factor that researchers suspect matters' });
      w.pred('whygps', { stem: 'According to the passage, why were the first GPS stations installed?' });
      w.pred('cat', { nsub: 'the number of events in the catalogue', unit: ['', ' events', ' event'] });
      w.out('where', ['wh_o1', 'wh_o2', 'wh_o3']).out('time', ['t_o1', 't_o2']).out('energy', ['en_o1', 'en_o2', 'en_o3']).out('detect', ['dt_o1', 'dt_o2', 'dt_o3']).out('factor', ['fo1', 'fo2', 'fo3', 'fo4']);
      w.abs('whygps', 'A', ['g1', 'g2', 'g3', 'g4', 'g5']);

      w.say('Until the early 2000s, geophysicists recognised two ways in which the ground along a fault could move: ordinary earthquakes, which release their energy in a few seconds, and fault creep, a steady movement over many years that releases almost none.')
        .row('B', 'time', 'tB').row('C', 'time', 'tC').row('C', 'energy', 'enC');
      w.say('Then, in ' + Y0 + ', GPS stations recorded a third pattern, now called slow slip events.');
      w.para();
      w.say('Like earthquakes, slow slip events occur along boundaries between tectonic plates, but the fault moves over days or months rather than seconds, and the ground does not shake enough for anyone to feel it.')
        .row('A', 'where', 'wh').row('B', 'where', 'wh').row('A', 'time', 'tA');
      w.say('Yet the energy they release can equal that of a large earthquake. Because the slip is so slow, seismometers fail to register it, and the events went unnoticed for decades until dense networks of GPS stations could detect them.')
        .row('A', 'energy', 'enA').row('A', 'detect', 'dt').link('e1', 'e2').link('e2', 'e3').link('e4', 'e5');
      w.say('Some researchers therefore call them “silent” earthquakes.')
        .term({ id: 'sl', quote: 'silent', mean: 'sl_m', lit: 'sl_l', narrow: 'sl_n', broad: 'sl_b', other: ['sl_o'], outs: ['sl_x'] });
      w.say('A catalogue kept by one research group listed ' + n1 + ' events in ' + Y1 + ' and ' + n2 + ' in ' + Y2 + '.').num('A', 'cat', n1, 'in ' + Y1).num('A', 'cat', n2, 'in ' + Y2);
      w.para();
      w.say('Researchers suspect that four factors matter: the pressure of fluids in the rock, its temperature, its type and the depth of the fault.')
        .row('A', 'factor', 'f1').row('A', 'factor', 'f2').row('A', 'factor', 'f3').row('A', 'factor', 'f4');
      w.tops('how slow slip events differ from earthquakes and fault creep', 'why slow slip events went unnoticed for so long', 'which factors may influence them', 'how many events researchers have catalogued', 'why slow slip events are more dangerous than earthquakes');
      w.tail(r, {
        exp: 'Most of the events recorded so far lie beneath the sea, which makes them hard to study.',
        cau: 'It is too early to say whether slow slip makes a large earthquake more or less likely, and the evidence so far is mixed.',
        pre: 'Governments in earthquake-prone regions should therefore pay for denser GPS networks and publish the data openly.',
        arg: ['Some seismologists regard slow slip as a curiosity with no bearing on earthquake risk.', 'That view is too dismissive: events that release as much energy as a large earthquake cannot be ignored when risk is assessed.'],
      });
    },
  });

  // ---- frame 2: a sleep-and-memory experiment (report of a study) --------------------------------
  R.frames.push({
    id: 'sci.study', domain: 'science',
    build(r, w, diff) {
      const [x0, x1, x2] = r.pick([[25, 20, 10], [20, 16, 8], [40, 32, 16]]);
      const xn = Math.round((x1 + x2) / 2);
      const n = r.pick([60, 90, 120]), k = x0 + r.pick([5, 15]);
      const uni = r.pick(['Rennes', 'Aarhus', 'Leuven', 'Bologna']);
      w.E({ A: 'the sleep group', B: 'the control group', C: 'the nap group' });
      w.V({
        cA: 'slept in the laboratory', cB: 'stayed awake and carried on with normal activities', cC: 'took a short nap', c_o1: 'spent the interval learning a second list', c_o2: 'stayed awake in the laboratory under observation',
        task: 'a list of ' + k + ' word pairs', tk_o1: 'a list of numbers', tk_o2: 'a short story',
        lA: 'eight hours', lC: 'ninety minutes', l_o1: 'four hours', l_o2: 'twelve hours',
        sA: 'with sensors on the scalp', s_o1: 'with a questionnaire each morning', s_o2: 'with a camera in the room', s_o3: 'by recording the heart rate',
        b_m: 'the level against which the other results are compared', b_l: 'the line from which a race starts', b_n: 'the score of the best participant', b_b: 'the average of all results in the field', b_o: 'the number of word pairs in the list', b_x: 'the lowest score a student can obtain',
        w1: 'because the students were paid', w2: 'because the sleep group was larger', w3: 'because the test was easier in the morning', w4: 'because the first test had no time limit', w5: 'because the students were warned about the second test',
      });
      w.EV({ e1: 'the brain replays new information during sleep', e2: 'memories are strengthened', e3: 'the sleep group forgot less', e4: 'the control group met new experiences during the day', e5: 'earlier memories were disturbed', x1: 'the control group was less motivated', x2: 'the sleep group had been better students', x3: 'the second test was easier' });
      w.outEv = ['x1', 'x2', 'x3'];
      w.dimOut = { o1: 'The age of the participants', o2: 'The language of the word pairs' };
      w.pred('cond', { stem: 'According to the passage, what did {s} do during the interval?', st: 'During the interval, {s} {q}{v}', dim: 'What participants did during the interval' });
      w.pred('task', { stem: 'According to the passage, what did the students in {s} have to learn?', st: 'The students in {s} {q}learned {v}', dim: 'What participants had to learn' });
      w.pred('len', { stem: 'According to the passage, how long did the interval last for {s}?', st: 'The interval lasted {v} for {s}', dim: 'How long the interval lasted' });
      w.pred('sens', { stem: 'According to the passage, how was sleep monitored in {s}?', st: 'Sleep in {s} was monitored {v}', dim: 'How sleep was monitored' });
      w.pred('whyw', { stem: 'According to the passage, why were the students tested twice?' });
      w.pred('rec', { nsub: 'the number of pairs recalled by {s}', unit: ['', ' pairs', ' pair'], rels: ['higher', 'lower'] });
      w.pred('part', { nsub: 'the number of students in the study', unit: ['', ' students'] });
      w.out('cond', ['c_o1', 'c_o2']).out('task', ['tk_o1', 'tk_o2']).out('len', ['l_o1', 'l_o2']).out('sens', ['s_o1', 's_o2', 's_o3']);
      w.abs('whyw', 'A', ['w1', 'w2', 'w3', 'w4', 'w5']);

      w.say('To test whether sleep protects memory, researchers at the University of ' + uni + ' asked ' + n + ' students to learn ' + k + ' word pairs in the evening, and the students were then divided at random into three groups.')
        .num('A', 'part', n, '').row('A', 'task', 'task').row('B', 'task', 'task').row('C', 'task', 'task').flag('method');
      w.say('The sleep group spent eight hours in the laboratory, wearing scalp sensors that recorded their sleep stages.')
        .row('A', 'cond', 'cA').row('A', 'len', 'lA').row('A', 'sens', 'sA').flag('method');
      w.say('The control group, which served as a baseline for comparison, stayed awake and carried on with normal activities for the same period.')
        .row('B', 'cond', 'cB').row('B', 'len', 'lA')
        .term({ id: 'bl', quote: 'baseline', mean: 'b_m', lit: 'b_l', narrow: 'b_n', broad: 'b_b', other: ['b_o'], outs: ['b_x'] }).flag('method');
      w.say('A third group took a ninety-minute nap.').row('C', 'cond', 'cC').row('C', 'len', 'lC');
      w.para();
      w.say('Immediately after learning, the sleep and control groups each recalled ' + x0 + ' pairs.')
        .num('A', 'rec', x0, 'in the first test').num('B', 'rec', x0, 'in the first test').flag('results');
      w.say('In a second test the next morning, the sleep group recalled ' + x1 + ' pairs, the nap group ' + xn + ' and the control group only ' + x2 + '.')
        .num('A', 'rec', x1, 'in the second test').num('B', 'rec', x2, 'in the second test').num('C', 'rec', xn, 'in the second test').flag('results');
      w.say('The authors argue that the brain replays new information during sleep, which strengthens memories, so the sleep group forgot less.')
        .link('e1', 'e2').link('e2', 'e3');
      w.say('In the control group, by contrast, new experiences during the day disturbed earlier memories.').link('e4', 'e5');
      w.tops('how the experiment was designed', 'what the results suggest about sleep and memory', 'how sleep was monitored', 'how many word pairs each group recalled', 'why staying awake improves memory');
      w.cues.length = 0;
      if (r.chance(0.5)) w.say('The sample was small and made up only of students, so the authors caution that the findings may not apply to older adults.').cue('cautious');
      else w.say('All the students were paid for taking part, and none of them reported a sleep disorder.');
    },
  });
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
