/* Reading comprehension frames: history and institutions (narrative or analytic mode). */
(function (BP) {
  'use strict';
  const R = BP.reading;
  const PCT = ['', '%'];
  const ch = (w, N, a, b) => { w.say(N ? a : b); if (N) w.flag('chron'); return w; };

  // ---- frame 1: a chartered trading company ------------------------------------------------------
  R.frames.push({
    id: 'his.company', domain: 'history',
    build(r, w, diff) {
      const land = r.pick(['Aldmark', 'Veronne', 'Hartland']);
      const A = r.pick(['the Brandhaven Company', 'the Lorient Trading Company', 'the Estermark Company']);
      const Y0 = r.pick([1602, 1618, 1631]), Y1 = Y0 + r.pick([30, 40]), Y2 = Y1 + r.pick([40, 50]);
      const [f1, f2] = r.pick([[20, 25], [40, 50], [60, 75]]);
      const N = r.chance(0.55);
      w.E({ A, B: 'the Merchants’ Guild', C: 'the port of Karsk' });
      w.V({
        fA: 'by selling shares to thousands of small investors', fB: 'from dues paid by its members', f_o1: 'through loans from the ruler', f_o2: 'with gifts from the church', f_o3: 'by taxing the harbour',
        bs: 'the capital', bsC: 'a provincial harbour', bs_o1: 'a island in the Eastern Isles', bs_o2: 'the foreign port of Lisme',
        dA: 'a board elected by the shareholders', dC: 'the ruler alone', d_o1: 'a council of ship captains', d_o2: 'the guild’s oldest member',
        hqA: 'a headquarters in the old harbour', hq_o1: 'branches in every provincial town', hq_o2: 'a fleet of its own shipyards',
        g1: 'spices', g2: 'silk', g3: 'porcelain', g4: 'tea', go1: 'timber', go2: 'iron', go3: 'wool', go4: 'salt',
        ct_m: 'a document in which the ruler grants rights and privileges', ct_l: 'a private ship hired for one journey', ct_n: 'a licence to trade in spices only', ct_b: 'any written law', ct_o: 'the list of the company’s shareholders', ct_x: 'a map of the trade routes',
        w1: 'to raise money for a war', w2: 'to reward a loyal admiral', w3: 'because merchants had paid for it', w4: 'because the guild had asked for it', w5: 'to punish a rival port',
      });
      w.EV({ e1: 'the monopoly excluded rivals', e2: 'smuggling grew', e3: 'revenue fell', e4: 'the company borrowed to build warships', e5: 'interest payments rose', e6: 'the company failed', x1: 'the ruler lost a war', x2: 'a plague struck the capital', x3: 'tea became cheaper' });
      w.outEv = ['x1', 'x2', 'x3'];
      w.dimOut = { o1: 'The language of its records', o2: 'The age of its members' };
      w.pred('fund', { stem: 'According to the passage, how was {s} financed?', st: '{s} {q}{has} been financed {v}', dim: 'How it was financed', grp: 'fund' });
      w.pred('base', { stem: 'According to the passage, where was {s} based?', st: '{s} {q}{be} based in {v}', dim: 'Where it was based' });
      w.pred('rule', { stem: 'According to the passage, who took decisions in {s}?', st: 'Decisions in {s} were {q}taken by {v}', dim: 'Who took decisions' });
      w.pred('hq', { stem: 'According to the passage, what did {s} have in the old harbour?', st: '{s} {q}{has} {v}', dim: 'Its premises' });
      w.pred('goods', { set: true, list: 'a good that {s} traded in' });
      w.pred('whych', { stem: 'According to the passage, why did the ruler grant {s} its charter?' });
      w.pred('fleet', { nsub: 'the number of ships of {s}', unit: ['', ' ships', ' ship'], rels: ['higher', 'lower'] });
      w.pred('rate', { nsub: 'the dividend of {s}', unit: PCT });
      w.pred('sh', { nsub: 'the share of its capital that {s} borrowed', unit: PCT });
      w.pred('lost', { nsub: 'the share of revenue of {s} lost to smugglers', unit: PCT });
      w.pred('stk', { nsub: 'the share of its ships that {s} lost at sea', unit: PCT });
      w.out('fund', ['f_o1', 'f_o2', 'f_o3']).out('base', ['bs_o1', 'bs_o2']).out('rule', ['d_o1', 'd_o2']).out('hq', ['hq_o1', 'hq_o2']).out('goods', ['go1', 'go2', 'go3', 'go4']);
      w.abs('whych', 'A', ['w1', 'w2', 'w3', 'w4', 'w5']);
      const dv = r.pick([8, 10, 12]), sm = r.pick([15, 20, 25]), bw = r.pick([30, 40, 50]), lo = r.pick([5, 6, 7]);

      ch(w, N, 'In ' + Y0 + ', the ruler of ' + land + ' granted ' + A + ' a charter, a document that gave it a monopoly on trade with the Eastern Isles.', A[0].toUpperCase() + A.slice(1) + ' held a charter, a document in which the ruler of ' + land + ' had granted it a monopoly on trade with the Eastern Isles.')
        .term({ id: 'ct', quote: 'charter', mean: 'ct_m', lit: 'ct_l', narrow: 'ct_n', broad: 'ct_b', other: ['ct_o'], outs: ['ct_x'] }).row('A', 'base', 'bs');
      w.say('Unlike the Merchants’ Guild, whose members paid dues to fund each voyage, the company raised its capital by selling shares to thousands of small investors.')
        .row('A', 'fund', 'fA').row('B', 'fund', 'fB').row('B', 'base', 'bs');
      w.say('Its affairs were run by a board elected by the shareholders, from a headquarters in the old harbour.').row('A', 'rule', 'dA').row('A', 'hq', 'hqA');
      w.say('It traded in spices, silk, porcelain and tea, and paid a dividend of ' + dv + '% in a good year.').row('A', 'goods', 'g1').row('A', 'goods', 'g2').row('A', 'goods', 'g3').row('A', 'goods', 'g4').num('A', 'rate', dv, '');
      w.para();
      ch(w, N, 'By ' + Y1 + ', its fleet had grown from ' + f1 + ' to ' + f2 + ' ships.', 'Its fleet grew from ' + f1 + ' ships to ' + f2 + ' over its first three decades.')
        .num('A', 'fleet', f1, 'at the start').num('A', 'fleet', f2, 'later');
      w.say('Because the monopoly excluded rivals, smuggling grew, and the company lost ' + sm + '% of its revenue to smugglers.').link('e1', 'e2').link('e2', 'e3').num('A', 'lost', sm, '');
      w.say('It then borrowed ' + bw + '% of its capital to build warships, and as a result interest payments rose.').link('e4', 'e5').num('A', 'sh', bw, '');
      ch(w, N, 'In ' + Y2 + ', the company failed.', 'In the end, the company failed.').link('e5', 'e6');
      w.para();
      w.say('The provincial port of Karsk, by contrast, was run by the ruler alone, and its harbour never grew beyond a few small quays.').row('C', 'base', 'bsC').row('C', 'rule', 'dC');
      w.tops('how the company was financed and why it failed', 'how its charter and its rivals shaped its history', 'what goods the company traded in', 'who ran the company', 'why the company was never granted a charter');
      if (N) w.tail(r, { exp: 'Its history shows how far a company’s fortunes can depend on the privileges it enjoys.', cau: 'Historians still disagree about how much smuggling really cost it, and the surviving accounts are incomplete.' });
      else w.tail(r, {
        exp: 'Its history shows how far a company’s fortunes can depend on the privileges it enjoys.',
        cau: 'Historians still disagree about how much smuggling really cost it, and the surviving accounts are incomplete.',
        pre: 'Governments that grant monopolies should therefore limit their length and require the holders to publish their accounts.',
        arg: ['Some historians blame the company’s failure on bad luck at sea.', 'That explanation is unconvincing: the monopoly, the smuggling and the borrowing together account for the failure far better.'],
      });
    },
  });

  // ---- frame 2: a postal reform ------------------------------------------------------------------
  R.frames.push({
    id: 'his.post', domain: 'history',
    build(r, w, diff) {
      const A = r.pick(['the Royal Post', 'the Imperial Post', 'the State Post']);
      const Y0 = r.pick([1839, 1851, 1863]), Y1 = Y0 + 10;
      const [l1, l2] = r.pick([[80, 200], [40, 100], [60, 150]]);
      const refu = r.pick([20, 25]), biz = r.pick([60, 70]), hh = r.pick([10, 15]), dist = r.pick([12, 15]);
      const N = r.chance(0.6);
      w.E({ A, B: 'private couriers', C: 'the telegraph company' }, ['B']);
      w.V({
        pyA: 'the sender, at a uniform rate', pyB: 'the sender, at a negotiated rate', pyC: 'the sender, by the word', py_o1: 'the recipient, according to distance', py_o2: 'the local council',
        spA: 'a few days', spC: 'a few minutes', sp_o1: 'a few weeks', sp_o2: 'a few hours',
        mkA: 'ordinary households', mkC: 'businesses and newspapers', mk_o1: 'the army only', mk_o2: 'wealthy families only', mk_o3: 'foreign merchants',
        stA: 'a stamp bearing the head of the monarch', st_o1: 'a seal of red wax', st_o2: 'a printed number', st_o3: 'a picture of a mail coach',
        g1: 'the cost of distance', g2: 'the opening hours of post offices', g3: 'the weight of the letter', g4: 'the number of recipients', go1: 'the quality of the paper', go2: 'the colour of the stamp', go3: 'the speed of the horses', go4: 'the length of the address',
        ur_m: 'one price for every letter, whatever the distance', ur_l: 'the fixed clothing worn by postal staff', ur_n: 'a price paid only by businesses', ur_b: 'any fixed price set by the government', ur_o: 'the price of a stamp today', ur_x: 'a discount for large families',
        w1: 'because the royal family wished it', w2: 'because the telegraph had already been invented', w3: 'because a rival state had done so first', w4: 'because the minister had been a postmaster', w5: 'because newspapers had demanded it',
      });
      w.EV({ e1: 'recipients paid on delivery', e2: 'many recipients refused their letters', e3: 'the post lost money', e4: 'postage became cheap', e5: 'more people wrote letters', e6: 'the volume of mail rose', x1: 'the price of paper fell', x2: 'a new railway opened', x3: 'literacy rose' });
      w.outEv = ['x1', 'x2', 'x3'];
      w.dimOut = { o1: 'The number of staff employed', o2: 'The colour of the vehicles used' };
      w.pred('pay', { stem: 'According to the passage, who paid for the service provided by {s}?', st: 'The person who paid for {s} was {q}{v}', dim: 'Who paid and how' });
      w.pred('speed', { stem: 'According to the passage, how long did a message take to arrive with {s}?', st: 'A message sent with {s} {q}took {v}', dim: 'How long a message took to arrive' });
      w.pred('market', { stem: 'According to the passage, who used the service of {s}?', st: 'The service of {s} was {q}used by {v}', dim: 'Who used the service' });
      w.pred('sign', { stem: 'According to the passage, what did every prepaid letter of {s} carry?', st: 'Every prepaid letter of {s} {q}carried {v}', dim: 'What prepaid letters carried' });
      w.pred('fac', { set: true, list: 'a factor that used to determine the price of a letter' });
      w.pred('whyr', { stem: 'According to the passage, why was the reform introduced in ' + Y0 + '?' });
      w.pred('let', { nsub: 'the number of letters carried by {s} in a year', unit: ['', ' million'] });
      w.pred('ref', { nsub: 'the share of letters refused by recipients before the reform', unit: PCT });
      w.pred('biz', { nsub: 'the share of letters sent by businesses', unit: PCT });
      w.pred('hh', { nsub: 'the share of letters sent by households before the reform', unit: PCT });
      w.pred('dst', { nsub: 'the share of the price of a letter that paid for distance', unit: PCT });
      w.out('pay', ['py_o1', 'py_o2']).out('speed', ['sp_o1', 'sp_o2']).out('market', ['mk_o1', 'mk_o2', 'mk_o3']).out('sign', ['st_o1', 'st_o2', 'st_o3']).out('fac', ['go1', 'go2', 'go3', 'go4']);
      w.abs('whyr', 'A', ['w1', 'w2', 'w3', 'w4', 'w5']);

      w.say('Before ' + Y0 + ', the price of a letter sent by ' + A + ' depended on the distance it travelled, the weight of the letter and the number of recipients, and it was the recipient who paid on delivery.')
        .row('A', 'fac', 'g1').row('A', 'fac', 'g3').row('A', 'fac', 'g4');
      w.say('Because recipients paid on delivery, ' + refu + '% of letters were refused, and the post lost money.').link('e1', 'e2').link('e2', 'e3').num('A', 'ref', refu, '');
      w.say('Only ' + hh + '% of letters came from ordinary households.').num('A', 'hh', hh, '');
      w.para();
      ch(w, N, 'In ' + Y0 + ', ' + A + ' introduced a “uniform rate”, one price for every letter whatever the distance, paid in advance by the sender.', A[0].toUpperCase() + A.slice(1) + ' then introduced a “uniform rate”, one price for every letter whatever the distance, paid in advance by the sender.')
        .term({ id: 'ur', quote: 'uniform rate', mean: 'ur_m', lit: 'ur_l', narrow: 'ur_n', broad: 'ur_b', other: ['ur_o'], outs: ['ur_x'] }).row('A', 'pay', 'pyA').row('A', 'speed', 'spA');
      w.say('Every prepaid letter carried a stamp bearing the head of the monarch.').row('A', 'sign', 'stA');
      w.say('Postage became cheap, more people wrote letters, and the volume of mail rose.').link('e4', 'e5').link('e5', 'e6');
      ch(w, N, 'By ' + Y1 + ', the post carried ' + l2 + ' million letters a year, against ' + l1 + ' million before the reform.', 'The post eventually carried ' + l2 + ' million letters a year, against ' + l1 + ' million before the reform.')
        .num('A', 'let', l1, 'before the reform').num('A', 'let', l2, 'ten years later');
      w.say('Households soon became its main customers, whereas businesses supplied ' + biz + '% of the mail.').row('A', 'market', 'mkA').num('A', 'biz', biz, '');
      w.para();
      w.say('Private couriers, which also took a few days, charged the sender a negotiated rate.').row('B', 'pay', 'pyB').row('B', 'speed', 'spA');
      ch(w, N, 'Later in the century, the telegraph company carried messages in a few minutes, charging the sender by the word, mainly for businesses and newspapers.', 'The telegraph company carried messages in a few minutes, charging the sender by the word, mainly for businesses and newspapers.')
        .row('C', 'pay', 'pyC').row('C', 'speed', 'spC').row('C', 'market', 'mkC');
      w.tops('how the old postal system lost money and was reformed', 'what the uniform rate did to the volume of mail', 'what private couriers and the telegraph offered', 'what prepaid letters carried', 'why the reform failed to attract customers');
      if (N) w.tail(r, { exp: 'The reform made ordinary people regular writers, and the habit outlived the rate that had created it.', cau: 'It is hard to say how much of the growth came from the new rate, since literacy was also rising.' });
      else w.tail(r, {
        exp: 'The reform made ordinary people regular writers, and the habit outlived the rate that had created it.',
        cau: 'It is hard to say how much of the growth came from the new rate, since literacy was also rising.',
        pre: 'Public services that lose money on small customers should therefore consider cutting prices before they raise them.',
        arg: ['Some officials claimed that a cheap uniform rate would ruin the post.', 'The record shows the opposite: lower prices brought so many new customers that the post earned more, not less.'],
        argCue: 'enthusiastic',
      });
    },
  });
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
