/* Critical thinking: short arguments (topic 'argument').
   Arguments are built from  frame (business / policy / health / education / science / city life)
   x  structure (causal from correlation, biased sample, before/after, analogy, percentage vs absolute, necessary vs sufficient).
   Every candidate statement has a ROLE (gap, support, attack, restate, ...). The correct role for a question kind is
   derived in check() from the logical properties of each role, not from the position of the option. */
(function (BP) {
  'use strict';
  const { T, S } = BP;

  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const lowerFirst = (s) => (/^(Among|In|The|Every|A) /.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);
  const esc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const paras = (arr) => arr.map((t) => '<p>' + esc(t) + '</p>').join('');

  // ---------- mistake tags ----------
  const M = BP.mistake;
  M('arg_too_strong', 'chose a statement stronger than the question needs (enough for the conclusion, but not required, or claiming more than the argument does)', 'выбрали утверждение сильнее, чем нужно (его хватило бы для вывода, но оно не обязательно, или оно заявляет больше, чем сам аргумент)');
  M('arg_restates_premise', 'chose a statement that only repeats what the text already says', 'выбрали утверждение, которое лишь повторяет то, что уже сказано в тексте');
  M('arg_irrelevant', 'chose a statement that has no bearing on how the premises lead to the conclusion', 'выбрали утверждение, не имеющее отношения к тому, как посылки ведут к выводу');
  M('arg_out_of_scope', 'chose a statement about a different issue from the one the argument decides', 'выбрали утверждение о другом вопросе, не о том, что решает аргумент');
  M('arg_strengthens_instead', 'chose a statement that supports the argument when the question asked for one that undermines it', 'выбрали утверждение, которое поддерживает аргумент, хотя нужно было ослабить его');
  M('arg_weakens_instead', 'chose a statement that undermines the argument when the question asked for one that supports it', 'выбрали утверждение, которое подрывает аргумент, хотя нужно было усилить его');
  M('arg_not_necessary', 'chose extra evidence that would help the argument but that the argument does not need in order to work', 'выбрали довод, который помог бы аргументу, но не нужен ему, чтобы работать');
  M('arg_deepens', 'chose a fact that makes the puzzle even harder to explain', 'выбрали факт, который делает парадокс ещё труднее объяснить');
  M('arg_premise_as_conclusion', 'took a premise (a reason offered) for the main conclusion', 'приняли посылку (довод) за главный вывод');
  M('arg_assumption_as_conclusion', 'took an unstated assumption for the conclusion the author actually draws', 'приняли неозвученное допущение за вывод, который автор делает на самом деле');
  M('arg_asks_known', 'chose a question whose answer the argument already gives', 'выбрали вопрос, ответ на который уже есть в тексте');
  M('arg_procedural', 'chose a question about how the data were gathered, which cannot tell the rival explanations apart', 'выбрали вопрос о способе сбора данных, который не различает конкурирующие объяснения');
  M('arg_fl_cause', 'named “a difference between groups is taken as proof of cause” as the flaw, which is a real fallacy but not what goes wrong here', 'назвали ошибкой «разницу между группами приняли за доказательство причины»: это настоящая ошибка, но не та, что в этом тексте');
  M('arg_fl_sample', 'named “generalising from an untypical group” as the flaw, which is a real fallacy but not what goes wrong here', 'назвали ошибкой «обобщение с нетипичной группы»: это настоящая ошибка, но не та, что в этом тексте');
  M('arg_fl_analogy', 'named “assuming two cases are alike without checking the relevant respects” as the flaw, which is a real fallacy but not what goes wrong here', 'назвали ошибкой «допущение, что два случая похожи, без проверки существенных признаков»: это настоящая ошибка, но не та, что в этом тексте');
  M('arg_fl_percent', 'named “confusing percentage growth with absolute numbers” as the flaw, which is a real fallacy but not what goes wrong here', 'назвали ошибкой «путаницу процентного роста с абсолютными числами»: это настоящая ошибка, но не та, что в этом тексте');
  M('arg_fl_nec_suff', 'named “treating a required condition as a guarantee” as the flaw, which is a real fallacy but not what goes wrong here', 'назвали ошибкой «необходимое условие принято за достаточное»: это настоящая ошибка, но не та, что в этом тексте');
  M('arg_fl_posthoc', 'named “after this, therefore because of this” as the flaw, which is a real fallacy but not what goes wrong here', 'назвали ошибкой «после этого, значит из-за этого»: это настоящая ошибка, но не та, что в этом тексте');
  M('arg_tf_assume_true', 'called the statement true because it sounds plausible or fits the spirit of the passage, although the passage does not support it', 'сочли утверждение верным, потому что оно правдоподобно и подходит по духу тексту, хотя текст его не подтверждает');
  M('arg_tf_assume_false', 'called the statement false although the passage does not contradict it (or misread the direction of a comparison)', 'сочли утверждение неверным, хотя текст ему не противоречит (или перепутали направление сравнения)');
  M('arg_tf_assume_cannot', 'answered “cannot be deduced” although the passage settles the statement (it follows from, or contradicts, what is given)', 'ответили «нельзя определить», хотя текст однозначно решает вопрос (утверждение следует из данных или противоречит им)');

  // ---------- frames ----------
  // grp: units studied; rel: that/who; Xcl/Xger: the practice; Ycl/Ynp: the outcome; Znp: a rival factor; ev: countable events;
  // unit: place; samp/pop: a self-selected group and the whole population it is generalised to.
  const F = (grp, rel, Xcl, Xger, Ycl, Ynp, Znp, ev, unit, samp, pop) => ({ grp, rel, Xcl, Xger, Ycl, Ynp, Znp, ev, unit, samp, pop });
  const FRAMES = [
    F('companies', 'that', 'offer flexible working hours', 'offering flexible working hours', 'retain more of their staff', 'staff retention', 'above-average salaries', 'resignations', 'branch', 'employees who completed the optional online feedback form', 'employees'),
    F('shops', 'that', 'run a loyalty-card scheme', 'running a loyalty-card scheme', 'keep more of their customers', 'customer retention', 'prime city-centre locations', 'complaints', 'store', 'shoppers stopped at the entrance of loyalty-scheme shops', 'shoppers'),
    F('start-ups', 'that', 'hire an external business mentor', 'hiring an external business mentor', 'survive their first three years', 'start-up survival', 'generous initial funding', 'closures', 'incubator', 'founders who answered the alumni newsletter survey', 'founders'),
    F('towns', 'that', 'have a free bike-sharing scheme', 'providing a free bike-sharing scheme', 'record cleaner air', 'air quality', 'strict limits on car traffic', 'traffic accidents', 'district', 'residents interviewed at the annual cycling festival', 'residents'),
    F('cities', 'that', 'subsidise public transport', 'subsidising public transport', 'have faster traffic flow', 'traffic flow', 'compact city centres', 'peak-hour delays', 'borough', 'commuters interviewed on the subsidised bus lines', 'commuters'),
    F('regions', 'that', 'invest heavily in adult training', 'investing heavily in adult training', 'have lower unemployment', 'employment', 'strong local industries', 'job losses', 'province', 'jobseekers enrolled in the training courses', 'jobseekers'),
    F('patients', 'who', 'follow a Mediterranean-style diet', 'following a Mediterranean-style diet', 'have healthier hearts', 'heart health', 'a habit of regular exercise', 'hospital admissions', 'clinic', 'patients who attended the voluntary check-ups', 'patients'),
    F('adults', 'who', 'sleep at least eight hours a night', 'sleeping at least eight hours a night', 'score higher on memory tests', 'memory', 'low stress levels', 'sick days', 'town', 'volunteers recruited through a sleep-clinic advertisement', 'adults'),
    F('workers', 'who', 'take regular short breaks', 'taking regular short breaks', 'report fewer back problems', 'back health', 'physically lighter jobs', 'absences', 'factory', 'workers who attended the company wellness day', 'workers'),
    F('schools', 'that', 'start lessons after 9 a.m.', 'starting lessons after 9 a.m.', 'achieve better exam results', 'exam results', 'wealthier catchment areas', 'absences', 'district', 'pupils who joined the optional after-school survey', 'pupils'),
    F('universities', 'that', 'offer small-group tutorials', 'offering small-group tutorials', 'have higher graduation rates', 'graduation rates', 'selective admissions', 'dropouts', 'faculty', 'students who attended the tutorial feedback session', 'students'),
    F('pupils', 'who', 'practise a musical instrument', 'practising a musical instrument', 'perform better in mathematics', 'mathematical performance', 'well-educated parents', 'failed tests', 'class', 'pupils who joined the school orchestra', 'pupils'),
    F('laboratories', 'that', 'use automated sample analysis', 'using automated sample analysis', 'publish more reproducible results', 'reproducibility', 'larger research budgets', 'retractions', 'institute', 'researchers who replied to the journal’s online questionnaire', 'researchers'),
    F('farms', 'that', 'plant cover crops between seasons', 'planting cover crops between seasons', 'have richer soil', 'soil quality', 'naturally fertile land', 'crop failures', 'valley', 'farmers attending the organic-farming fair', 'farmers'),
    F('nature reserves', 'that', 'ban hunting', 'banning hunting', 'support more bird species', 'bird diversity', 'large areas of undisturbed forest', 'poaching cases', 'region', 'walkers questioned at reserves that ban hunting', 'walkers'),
    F('neighbourhoods', 'that', 'have a community garden', 'having a community garden', 'report lower crime', 'safety', 'high employment', 'burglaries', 'district', 'residents who came to the community-garden open day', 'residents'),
    F('cafés', 'that', 'offer free Wi-Fi', 'offering free Wi-Fi', 'earn higher profits', 'profitability', 'busy high-street sites', 'closures', 'quarter', 'customers who answered the table-card survey', 'customers'),
    F('libraries', 'that', 'open on Sundays', 'opening on Sundays', 'attract more visitors', 'visitor numbers', 'central locations', 'closures', 'district', 'readers interviewed inside libraries open on Sundays', 'readers'),
  ];

  // ---------- structures ----------
  // u: numbers and labels. Each structure supplies the argument and one statement per role, plus true/false/cannot statements.
  const STRUCTS = {
    corr: (f, u) => ({
      flaw: 'cause',
      prem: [`Among the ${u.n} ${f.grp} surveyed, ${u.p}% of those ${f.rel} ${f.Xcl} ${f.Ycl}, against only ${u.q}% of those ${f.rel} do not.`],
      concl: `${f.Xger} improves ${f.Ynp}`,
      gap: `The ${f.grp} ${f.rel} ${f.Xcl} do not differ from the others in some other way that by itself improves ${f.Ynp}.`,
      toostrong: `${cap(f.Xger)} is the only thing that can improve ${f.Ynp}.`,
      restate: `${cap(f.grp)} ${f.rel} ${f.Xcl} are more likely to ${f.Ycl} than those ${f.rel} do not.`,
      support: `Before they began to ${f.Xcl}, those ${f.grp} had no better ${f.Ynp} than the others.`,
      attack: [`The ${f.grp} ${f.rel} ${f.Xcl} are mostly ${f.grp} with ${f.Znp}, which by itself improves ${f.Ynp}.`, `${cap(f.grp)} with ${f.Znp} are more likely both to ${f.Xcl} and to ${f.Ycl}.`],
      given: `Whether ${f.grp} ${f.rel} ${f.Xcl} ${f.Ycl} more often than those ${f.rel} do not.`,
      good: [`Whether the ${f.grp} ${f.rel} ${f.Xcl} already had better ${f.Ynp} before they began to do so.`, `Whether those ${f.grp} already had better ${f.Ynp} before they began to ${f.Xcl}.`],
      over: `${cap(f.Xger)} is the main reason why some ${f.grp} have better ${f.Ynp} than others.`,
      tf: {
        para: `Among the ${f.grp} surveyed, those ${f.rel} ${f.Xcl} were more likely to ${f.Ycl} than those ${f.rel} do not.`,
        contra: `Among the ${f.grp} surveyed, those ${f.rel} do not ${f.Xcl} were more likely to ${f.Ycl} than those ${f.rel} do.`,
        leap: `${cap(f.Xger)} makes ${f.grp} more likely to ${f.Ycl}.`,
        extend: `The same difference would be found among ${f.grp} in any other country.`,
        unk: `Most of the ${f.grp} surveyed ${f.Xcl}.`,
        num: (t) => `More than ${t}% of the surveyed ${f.grp} ${f.rel} ${f.Xcl} ${f.Ycl}.`,
      },
    }),
    samp: (f, u) => ({
      flaw: 'sample',
      prem: [`${u.p}% of the ${f.samp} said they approve of ${f.Xger}.`],
      concl: `a clear majority of all ${f.pop} approve of ${f.Xger}`,
      gap: `The views of the ${f.samp} do not differ systematically from those of all ${f.pop}.`,
      toostrong: `All ${f.pop} hold a firm opinion about ${f.Xger}.`,
      restate: `Most of the ${f.samp} approve of ${f.Xger}.`,
      support: `A separate random sample of all ${f.pop} gave a result similar to that of the ${f.samp}.`,
      attack: `The ${f.samp} are much keener on ${f.Xger} than ${f.pop} in general.`,
      given: `Whether most of the ${f.samp} approve of ${f.Xger}.`,
      good: [`Whether the ${f.samp} hold the same views about ${f.Xger} as the ${f.pop} who were not asked.`, `Whether the ${f.samp} are typical of ${f.pop} in their views on ${f.Xger}.`],
      over: `Practically every one of the ${f.pop} approves of ${f.Xger}.`,
      tf: {
        para: `Most of the ${f.samp} polled approve of ${f.Xger}.`,
        contra: `Fewer than half of the ${f.samp} polled approve of ${f.Xger}.`,
        leap: `A majority of all ${f.pop} approve of ${f.Xger}.`,
        extend: `The ${f.samp} approve of ${f.Xger} more strongly than ${f.pop} in general do.`,
        unk: 'More than a thousand people were polled.',
        num: (t) => `More than ${t}% of the ${f.samp} polled approve of ${f.Xger}.`,
      },
    }),
    after: (f, u) => ({
      flaw: 'posthoc',
      prem: [`In ${u.u1}, ${f.grp} began ${f.Xger}.`, `A year later, ${f.Ynp} there had risen by ${u.p}%.`],
      concl: `${f.Xger} improves ${f.Ynp}`,
      gap: `Nothing else that changed in ${u.u1} that year would by itself explain the rise in ${f.Ynp}.`,
      toostrong: `${cap(f.Ynp)} never rises unless ${f.grp} begin ${f.Xger}.`,
      restate: `${cap(f.Ynp)} in ${u.u1} was higher a year after ${f.grp} there began ${f.Xger}.`,
      support: `${cap(f.Ynp)} stayed flat in comparable places where ${f.grp} did not begin ${f.Xger}.`,
      attack: [`${cap(f.Ynp)} rose by a similar amount that year everywhere in the country, including places where ${f.grp} did not begin ${f.Xger}.`, `${cap(f.Ynp)} rose by a similar amount that year in places where ${f.grp} did not begin ${f.Xger}.`],
      given: `Whether ${f.Ynp} in ${u.u1} was higher a year after ${f.grp} there began ${f.Xger}.`,
      good: [`Whether ${f.Ynp} also rose over the same year in comparable places where ${f.grp} did not begin ${f.Xger}.`, `Whether ${f.Ynp} also rose that year where ${f.grp} did not begin ${f.Xger}.`],
      over: `${cap(f.Xger)} improves ${f.Ynp} in every place where it is tried.`,
      tf: {
        para: `${cap(f.Ynp)} in ${u.u1} was higher a year after ${f.grp} there began ${f.Xger}.`,
        contra: `${cap(f.Ynp)} in ${u.u1} fell in the year after ${f.grp} there began ${f.Xger}.`,
        leap: `${cap(f.Xger)} caused the rise in ${f.Ynp} in ${u.u1}.`,
        extend: `${cap(f.Ynp)} also rose in places where ${f.grp} did not begin ${f.Xger}.`,
        unk: `${cap(f.Ynp)} in ${u.u1} rose by more than anywhere else in the country.`,
        num: (t) => `${cap(f.Ynp)} in ${u.u1} rose by more than ${t}% in the year after ${f.grp} there began ${f.Xger}.`,
      },
    }),
    analog: (f, u) => ({
      flaw: 'analogy',
      prem: [`In size, population and funding, ${u.u1} and ${u.u2} are alike.`, `In ${u.u1}, ${f.grp} began ${f.Xger}, and ${f.Ynp} rose by ${u.p}% within a year.`],
      concl: `${f.Ynp} in ${u.u2} will rise by about as much if its ${f.grp} also begin ${f.Xger}`,
      gap: `${cap(u.u1)} and ${u.u2} do not differ in any other respect that matters for the effect of ${f.Xger} on ${f.Ynp}.`,
      toostrong: `${cap(u.u1)} and ${u.u2} are identical in every respect.`,
      restate: `${cap(u.u1)} and ${u.u2} are alike in size, population and funding.`,
      support: `In a third place that resembles ${u.u2}, ${f.grp} also began ${f.Xger} and ${f.Ynp} rose by a similar amount.`,
      attack: `Unlike ${u.u1}, ${u.u2} lacks ${f.Znp}, without which ${f.Xger} has little effect on ${f.Ynp}.`,
      given: `Whether ${u.u1} and ${u.u2} are alike in size, population and funding.`,
      good: [`Whether ${u.u2} differs from ${u.u1} in some respect, such as ${f.Znp}, that affects ${f.Ynp}.`, `Whether ${u.u2} differs from ${u.u1} in some way that affects ${f.Ynp}.`],
      over: `${cap(f.Xger)} raises ${f.Ynp} by the same amount in every ${f.unit}.`,
      tf: {
        para: `${cap(f.Ynp)} in ${u.u1} was higher a year after ${f.grp} there began ${f.Xger}.`,
        contra: `${cap(f.Ynp)} in ${u.u1} fell in the year after ${f.grp} there began ${f.Xger}.`,
        leap: `${cap(f.Ynp)} in ${u.u2} will rise if its ${f.grp} also begin ${f.Xger}.`,
        extend: `${cap(f.Ynp)} also rose in ${u.u2} over the same year.`,
        unk: `The ${f.grp} in ${u.u2} will soon begin ${f.Xger}.`,
        num: (t) => `${cap(f.Ynp)} in ${u.u1} rose by more than ${t}% within a year.`,
      },
    }),
    pct: (f, u) => ({
      flaw: 'percent',
      prem: [`The number of ${f.ev} in ${u.u1} rose by ${u.p}% last year, while in ${u.u2} it rose by only ${u.q}%.`],
      concl: `${u.u1} now has more ${f.ev} than ${u.u2}`,
      gap: `Before the rise, ${u.u1} did not have far fewer ${f.ev} than ${u.u2}.`,
      toostrong: `Before the rise, ${u.u1} had at least as many ${f.ev} as ${u.u2}.`,
      restate: `The number of ${f.ev} grew faster in ${u.u1} than in ${u.u2} last year.`,
      support: `Before the rise, ${u.u1} and ${u.u2} had about the same number of ${f.ev}.`,
      attack: `Before the rise, ${u.u2} had ${u.mw} times as many ${f.ev} as ${u.u1}.`,
      given: `Whether the number of ${f.ev} grew faster in ${u.u1} than in ${u.u2} last year.`,
      good: `Whether ${u.u1} and ${u.u2} recorded similar numbers of ${f.ev} before the rise.`,
      over: `${cap(u.u1)} will always have more ${f.ev} than ${u.u2}.`,
      tf: {
        para: `The number of ${f.ev} grew faster in ${u.u1} than in ${u.u2} last year.`,
        contra: `The number of ${f.ev} grew faster in ${u.u2} than in ${u.u1} last year.`,
        leap: `${cap(u.u1)} now has more ${f.ev} than ${u.u2}.`,
        extend: `The number of ${f.ev} also rose in other places last year.`,
        unk: `${cap(u.u2)} had more ${f.ev} than ${u.u1} a year earlier.`,
        num: (t) => `The number of ${f.ev} in ${u.u1} rose by more than ${t}% last year.`,
      },
    }),
    suff: (f, u) => ({
      flaw: 'nec_suff',
      prem: [`Every one of the ${u.n} ${f.grp} ${f.rel} ${f.Ycl} also ${f.Xcl}.`, `The ${f.grp} in ${u.u1} ${f.Xcl}.`],
      concl: `the ${f.grp} in ${u.u1} will ${f.Ycl}`,
      gap: `The ${f.grp} in ${u.u1} lack nothing else that is needed in order to ${f.Ycl}.`,
      toostrong: `Apart from ${f.Xger}, nothing at all affects whether ${f.grp} ${f.Ycl}.`,
      restate: `${cap(f.grp)} ${f.rel} do not ${f.Xcl} do not ${f.Ycl}.`,
      support: `Most of the ${f.grp} in ${u.u1} also meet the other main conditions linked to ${f.Ynp}.`,
      attack: [`Beyond ${f.Xger}, ${f.grp} also need ${f.Znp} in order to ${f.Ycl}, and those in ${u.u1} do not have it.`, `${cap(f.grp)} also need ${f.Znp} in order to ${f.Ycl}, and those in ${u.u1} lack it.`],
      given: `Whether ${f.grp} ${f.rel} do not ${f.Xcl} also fail to ${f.Ycl}.`,
      good: [`Whether the ${f.grp} in ${u.u1} also have everything else that ${f.grp} need in order to ${f.Ycl}.`, `Whether the ${f.grp} in ${u.u1} lack anything else needed in order to ${f.Ycl}.`],
      over: `${cap(f.grp)} ${f.rel} ${f.Xcl} will always ${f.Ycl}.`,
      tf: {
        para: `None of the ${u.n} ${f.grp} ${f.rel} ${f.Ycl} fails to ${f.Xcl}.`,
        contra: `Some of the ${u.n} ${f.grp} ${f.rel} ${f.Ycl} do not ${f.Xcl}.`,
        leap: `The ${f.grp} in ${u.u1} will ${f.Ycl}.`,
        extend: `${cap(f.grp)} ${f.rel} ${f.Xcl} ${f.Ycl} more often than those ${f.rel} do not.`,
        unk: `Some ${f.grp} outside ${u.u1} ${f.Xcl}.`,
        num: null,
      },
    }),
  };
  const STRUCT_FLAW = { corr: 'cause', samp: 'sample', after: 'posthoc', analog: 'analogy', pct: 'percent', suff: 'nec_suff' };
  const FLAW_TEXT = {
    cause: 'It treats a difference between two groups as proof that one factor causes the other.',
    sample: 'It generalises from a group that is not typical of the whole population.',
    analogy: 'It assumes two cases are alike without showing that they match in the respects that matter.',
    percent: 'It confuses a faster percentage growth with a larger absolute number.',
    nec_suff: 'It treats a condition that is required for an outcome as one that guarantees it.',
    posthoc: 'It assumes that what happened first must have caused what happened afterwards.',
  };
  const JUMP = {
    corr: T('The premise only compares two groups (a correlation), but the conclusion claims that one factor causes the difference.', 'В посылке только сравнение двух групп (корреляция), а вывод утверждает, что один фактор вызывает разницу.'),
    samp: T('The premise describes a self-selected group, but the conclusion speaks about the whole population.', 'Посылка описывает самоотобранную группу, а вывод говорит обо всей совокупности.'),
    after: T('The premises show that a rise followed a change, but the conclusion says the change caused the rise.', 'Посылки показывают, что рост наступил после изменения, а вывод говорит, что изменение его вызвало.'),
    analog: T('The premises show an effect in one place, but the conclusion expects the same in another place because the two are alike.', 'Посылки показывают эффект в одном месте, а вывод ждёт того же в другом, потому что они похожи.'),
    pct: T('The premises give growth rates (percentages), but the conclusion is about absolute numbers.', 'Посылки дают темпы роста (проценты), а вывод касается абсолютных чисел.'),
    suff: T('The premises say that the condition is needed for the outcome, but the conclusion treats it as enough.', 'Посылки говорят, что условие необходимо для результата, а вывод считает его достаточным.'),
  };
  const NEED = {
    corr: T('that nothing else explains the difference between the groups', 'что разницу между группами не объясняет ничто другое'),
    samp: T('that the surveyed group is typical of the whole population', 'что опрошенная группа типична для всей совокупности'),
    after: T('that nothing else that changed explains the rise', 'что рост не объясняется ничем другим из изменившегося'),
    analog: T('that the two places do not differ in any relevant way', 'что два места не различаются ни в чём существенном'),
    pct: T('that the starting numbers were not very different (the base matters)', 'что исходные числа были не сильно разными (важна база)'),
    suff: T('that nothing else besides the condition is needed', 'что кроме этого условия больше ничего не требуется'),
  };

  // ---------- generic statements ----------
  const OUT = (f) => [`${cap(f.Ynp)} is an important aim in its own right.`, `Some people dislike the idea of ${f.Xger}.`, `${cap(f.Xger)} costs money, which not every ${f.unit} can easily afford.`, `${cap(f.Xger)} has also been tried in several other countries, with mixed public reactions.`, `Many people believe that ${f.Ynp} matters more than most other public concerns.`];
  const IRR = (f) => ['The figures were reported in a widely read newspaper.', 'Most of the figures were collected on weekdays.', `${cap(f.Xger)} has become more widely discussed in recent years.`, 'The author of the report has written on this subject before.', 'The report that contains these figures runs to more than two hundred pages, with a long appendix.'];
  const IRR_P = (f) => [`Several journalists have written about ${f.Xger} recently.`, `Reports on ${f.Ynp} are usually published in the spring.`, 'The two facts were first noticed by the same researcher, who later moved to another university.', `Many people find the subject of ${f.Ynp} interesting and discuss it at length.`, `Most of the books written about ${f.Ynp} were published in the last twenty years.`];
  const I_OTHER = (f) => [`Whether ${f.Xger} is expensive.`, `Whether most people like the idea of ${f.Xger}.`, `Whether ${f.Xger} is likely to spread to other countries in the coming years.`, `Whether ${f.Xger} was first tried in this country many years before the study began.`, `Whether ${f.Xger} takes much time and effort for a ${f.unit} of average size.`];
  const I_IRR = () => ['Whether the report was published in a national newspaper.', 'Whether the author of the report has won any prizes.', 'Whether the figures were presented in a table or in a chart.', 'Whether the report was first written in English or translated from another language.'];
  const I_PROC = () => ['Whether the figures were collected by telephone or by post.', 'Whether the data were entered by one person or by several.', 'Whether the first figures were collected in spring or in autumn.', 'Whether the people who collected the data were paid by the hour or by the day.'];
  const REC = (f) => [`Public money should therefore be used to encourage ${f.Xger}.`, `Governments should therefore make ${f.Xger} a priority.`, `Every ${f.unit} should therefore consider ${f.Xger}.`, `Those responsible should therefore find the money to promote ${f.Xger} as soon as possible.`];

  // paradoxes: premises, resolving fact, deepening fact, restatement
  const PARADOX = {
    trend: (f, u) => ({
      prem: [`Over the last decade, ${f.Xger} has become far more common among the ${f.grp} of ${u.u1}.`, `Over the same decade, however, ${f.Ynp} in ${u.u1} has fallen, even though ${f.Xger} is known to improve it elsewhere.`],
      resolve: [`During the same decade, ${u.u1} suffered a sharp loss of ${f.Znp}, a major driver of ${f.Ynp}.`, `${u.u1} suffered a sharp loss of ${f.Znp}, a major driver of ${f.Ynp}.`],
      deepen: [`In every other place where ${f.Xger} became common, ${f.Ynp} rose sharply.`, `In every other place where ${f.Xger} became common over the same decade, ${f.Ynp} rose sharply and stayed high.`],
      restate: [`${cap(f.Ynp)} in ${u.u1} is lower today than it was ten years ago.`, `${cap(f.Ynp)} in ${u.u1} is lower today than it was a decade ago, despite the spread of ${f.Xger}.`],
      idea: T('Two things that normally go together moved in opposite directions; a solution must name a further factor that pushes ' + 'the outcome down without cancelling the effect of the practice.', 'Две вещи, которые обычно идут вместе, пошли в разные стороны; решение должно назвать ещё один фактор, который тянет результат вниз, не отменяя действия самой практики.'),
    }),
    select: (f) => ({
      prem: [`${cap(f.Xger)} is known to improve ${f.Ynp} in individual cases.`, `Yet across the whole country, the ${f.grp} ${f.rel} ${f.Xcl} have lower ${f.Ynp} than those ${f.rel} do not.`],
      resolve: [`The ${f.grp} ${f.rel} ${f.Xcl} usually begin to do so only after their ${f.Ynp} has already become very poor.`, `The ${f.grp} ${f.rel} ${f.Xcl} usually began to do so after their ${f.Ynp} had become poor.`],
      deepen: [`The ${f.grp} ${f.rel} ${f.Xcl} had the same ${f.Ynp} as the others before they began to do so.`, `The ${f.grp} ${f.rel} ${f.Xcl} had exactly the same ${f.Ynp} as all the others before they began to do so, and they are similar in other respects.`],
      restate: [`On average, the ${f.grp} ${f.rel} ${f.Xcl} have lower ${f.Ynp} than those ${f.rel} do not.`, `Across the country, the ${f.grp} ${f.rel} ${f.Xcl} have lower ${f.Ynp} than those ${f.rel} do not, although ${f.Xger} improves it in individual cases.`],
      idea: T('The practice helps individuals, yet its users look worse overall; the solution is that the users were already worse off before they began (selection).', 'Практика помогает отдельным случаям, но её пользователи в целом выглядят хуже; решение: пользователи были в худшем положении ещё до начала (отбор).'),
    }),
    mix: (f, u) => ({
      prem: [`The ${f.grp} of ${u.u1} are either large or small.`, `Last year ${f.Ynp} fell among the large ${f.grp} and fell among the small ${f.grp}.`, `Yet ${f.Ynp} among all the ${f.grp} of ${u.u1} taken together rose.`],
      resolve: [`The large ${f.grp}, which have much higher ${f.Ynp} than the small ones, became more numerous while the small ones became fewer.`, `The large ${f.grp}, which have higher ${f.Ynp}, became more numerous and the small ones fewer.`],
      deepen: [`The numbers of large and small ${f.grp} in ${u.u1} did not change last year.`, `The numbers of large and small ${f.grp} in ${u.u1} did not change last year, and neither did their average size.`],
      restate: [`${cap(f.Ynp)} among all the ${f.grp} of ${u.u1} was higher last year than the year before.`, `${cap(f.Ynp)} among all the ${f.grp} of ${u.u1} taken together was higher last year than it had been the year before.`],
      idea: T('The overall figure rose although it fell in both parts; this is only possible if the make-up of the whole changed (more weight on the part with the higher level).', 'Общий показатель вырос, хотя упал в обеих частях; так бывает, только если изменился состав целого (больше веса у части с более высоким уровнем).'),
    }),
  };

  // ---------- roles ----------
  const PROPS = {
    gap: { nec: 1, eff: 1 }, toostrong: { eff: 1 }, support: { eff: 1 }, attack: { eff: -1 },
    restate: {}, outscope: {}, irrelevant: {}, concl: { isConcl: 1 }, premise: {},
    good: { disc: 1 }, given: {}, other: {}, procedural: {}, resolve: { resolves: 1 }, deepen: {},
  };
  const TEST = {
    assumption: (p) => p.nec === 1, strengthen: (p) => p.eff > 0, weaken: (p) => p.eff < 0,
    conclusion: (p) => p.isConcl === 1, info: (p) => p.disc === 1, paradox: (p) => p.resolves === 1,
  };
  const KINDS = {
    assumption: { right: 'gap', wrong: ['toostrong', 'support', 'restate', 'outscope', 'irrelevant'], tag: { toostrong: 'arg_too_strong', support: 'arg_not_necessary', restate: 'arg_restates_premise', outscope: 'arg_out_of_scope', irrelevant: 'arg_irrelevant' } },
    strengthen: { right: 'support', wrong: ['attack', 'restate', 'outscope', 'irrelevant'], tag: { attack: 'arg_weakens_instead', restate: 'arg_restates_premise', outscope: 'arg_out_of_scope', irrelevant: 'arg_irrelevant' } },
    weaken: { right: 'attack', wrong: ['support', 'restate', 'outscope', 'irrelevant'], tag: { support: 'arg_strengthens_instead', restate: 'arg_restates_premise', outscope: 'arg_out_of_scope', irrelevant: 'arg_irrelevant' } },
    info: { right: 'good', wrong: ['given', 'other', 'irrelevant', 'procedural'], tag: { given: 'arg_asks_known', other: 'arg_out_of_scope', irrelevant: 'arg_irrelevant', procedural: 'arg_procedural' } },
    conclusion: { right: 'concl', wrong: ['premise', 'toostrong', 'gap', 'outscope'], tag: { premise: 'arg_premise_as_conclusion', toostrong: 'arg_too_strong', gap: 'arg_assumption_as_conclusion', outscope: 'arg_out_of_scope' } },
    paradox: { right: 'resolve', wrong: ['deepen', 'restate', 'outscope', 'irrelevant'], tag: { deepen: 'arg_deepens', restate: 'arg_restates_premise', outscope: 'arg_out_of_scope', irrelevant: 'arg_irrelevant' } },
  };

  // ---------- context ----------
  const POOL = { 1: ['corr', 'samp', 'pct'], 2: ['corr', 'samp', 'pct', 'after', 'suff'], 3: ['after', 'suff', 'analog', 'corr', 'pct', 'samp'] };
  function makeU(r, f) {
    const lab = r.pick([['A', 'B'], ['North', 'South'], ['East', 'West'], ['1', '2']]);
    const mi = r.int(0, 1);
    return {
      n: r.pick([120, 150, 200, 240, 300, 400]), p: r.int(55, 85), q: r.int(20, 45),
      u1: cap(f.unit) + ' ' + lab[0], u2: cap(f.unit) + ' ' + lab[1], mw: ['three', 'four'][mi], m: [3, 4][mi],
      sp: r.int(62, 90), ap: r.int(6, 25), pp: r.int(8, 18) * 5, pq: r.int(1, 4) * 5, sn: r.int(8, 30),
    };
  }
  // pick the headline numbers used by each structure
  function numbers(sid, u) {
    if (sid === 'corr') return { n: u.n, p: u.p, q: u.q };
    if (sid === 'samp') return { p: u.sp };
    if (sid === 'after' || sid === 'analog') return { p: u.ap };
    if (sid === 'pct') return { p: u.pp, q: u.pq, mw: u.mw, m: u.m };
    return { n: u.sn };
  }
  function buildSt(sid, f, base, nums) {
    return STRUCTS[sid](f, Object.assign({}, base, nums));
  }
  const MARK = ['Therefore, ', 'Hence, ', 'Thus, ', 'It follows that '];
  function argParas(st, mode, cm) {
    if (mode === 2 && st.prem.length === 1) return [cap(st.concl) + ', because ' + lowerFirst(st.prem[0])];
    if (mode === 1) return [cap(st.concl) + '.'].concat(st.prem);
    return st.prem.concat([MARK[cm] + st.concl + '.']);
  }
  function balance(r, variants) {
    let best = null, bs = 1e9;
    const tot = variants.reduce((a, v) => a * v.length, 1);
    const tries = Math.min(tot, 400);
    for (let k = 0; k < tries; k++) {
      let x = tot <= 400 ? k : Math.floor(r.next() * tot); const pick = [];
      for (const v of variants) { pick.push(v[x % v.length]); x = Math.floor(x / v.length); }
      const l = pick.map((s) => s.length);
      const mx = Math.max(...l), mn = Math.min(...l);
      const ext = (l[0] === mx && l.filter((x) => x === mx).length === 1) || (l[0] === mn && l.filter((x) => x === mn).length === 1);
      const sp = mx - mn + (ext ? 7 : 0) + r.next() * 0.5;
      if (sp < bs) { bs = sp; best = pick; }
    }
    return best;
  }
  /** variants of the statement for a role (generic roles have several wordings, the rest one) */
  const TAIL = ', as the report points out.';
  function variants(kind, role, f, st) {
    const v = base(kind, role, f, st);
    return kind === 'info' || kind === 'paradox' || kind === 'conclusion' || !/^(support|attack|restate|outscope|irrelevant)$/.test(role) ? v : v.concat(v.map((x) => x.replace(/\.$/, '') + TAIL));
  }
  function base(kind, role, f, st) {
    switch (role) {
      case 'gap': case 'support': case 'attack': case 'restate': case 'given': case 'good':
        return [].concat(st[role]);
      case 'toostrong': return [].concat(kind === 'conclusion' ? st.over : st.toostrong);
      case 'concl': return [cap(st.concl) + '.', 'It can be concluded that ' + st.concl + '.', 'The author concludes that ' + st.concl + '.'];
      case 'premise': return st.prem.length > 1 ? [st.prem[0], st.prem[1]] : [st.prem[0]];
      case 'resolve': case 'deepen': return [].concat(st[role]);
      case 'outscope': return kind === 'conclusion' ? REC(f) : OUT(f);
      case 'irrelevant': return kind === 'info' ? I_IRR() : kind === 'paradox' ? IRR_P(f) : IRR(f);
      case 'other': return I_OTHER(f);
      case 'procedural': return I_PROC();
      default: throw new Error('role ' + role);
    }
  }
  const sentence = (s) => (/[.?]$/.test(s) ? s : s + '.');

  function solveRole(kind, roles) {
    const hit = roles.filter((x) => TEST[kind](PROPS[x]));
    if (hit.length !== 1) throw new Error('no unique role for ' + kind);
    return hit[0];
  }
  function roleCheck(p) {
    const ans = solveRole(p.kind, p.roles);
    const mistakes = {};
    p.roles.forEach((x) => { if (x !== ans) mistakes[KINDS[p.kind].tag[x]] = x; });
    return { answer: ans, mistakes };
  }

  // ---------- solution texts per kind ----------
  const PEN = {
    assumption: [T('A necessary assumption is one without which the conclusion would collapse. Wrong options are typical: a statement that only repeats a premise, one that goes further than needed (enough, but not required), helpful extra evidence the argument can do without, and statements on another topic.', 'Необходимое допущение — то, без чего вывод рушится. Типичные неверные варианты: повтор посылки; утверждение сильнее, чем нужно (достаточное, но не обязательное); полезный довод, без которого аргумент обойдётся; утверждения на другую тему.'),
      T('Negation test: put “it is not the case that …” in front of each option. Only for the right one the argument stops working.', 'Тест отрицания: поставьте перед вариантом «неверно, что …». Только для верного варианта аргумент перестаёт работать.')],
    strengthen: [T('To strengthen an argument, make its weak link more likely: rule out a rival explanation, confirm that the sample is typical, or add independent support. A statement that attacks the link, repeats the premise, or addresses a different issue does not strengthen it.', 'Чтобы усилить аргумент, нужно сделать слабое звено вероятнее: исключить конкурирующее объяснение, подтвердить типичность выборки или добавить независимое подтверждение. Утверждение, которое бьёт по звену, повторяет посылку или касается другого вопроса, аргумент не усиливает.')],
    weaken: [T('To weaken an argument, attack the link between premises and conclusion, usually by offering a rival explanation or showing the sample or the comparison is unsuitable. Repeating the premise or adding support does not weaken, and facts on another issue leave the argument as it was.', 'Чтобы ослабить аргумент, бьют по связи между посылками и выводом: предлагают конкурирующее объяснение или показывают, что выборка или сравнение не подходят. Повтор посылки и дополнительные доводы не ослабляют, а факты о другом вопросе оставляют аргумент как был.')],
    info: [T('The most useful information is the one whose answer could go either way and would change how far we trust the conclusion (it separates the author’s explanation from the rival one). Questions already answered in the text, questions about a different issue, and questions about trivia or procedure cannot do that.', 'Самая полезная информация — та, ответ на которую может быть любым и изменит степень доверия к выводу (она различает объяснение автора и конкурирующее). Вопросы, ответ на которые уже есть в тексте, вопросы о другом, о мелочах или о процедуре этого не делают.')],
    conclusion: [T('The main conclusion is the claim that the other statements are there to support. Ask “what is the author trying to make me believe?” Indicators (therefore, hence, thus, it follows that, because) help, but the conclusion may also come first. Premises, hidden assumptions and recommendations the author never makes are not the conclusion.', 'Главный вывод — то утверждение, ради которого написаны остальные. Спросите: «во что автор хочет меня убедить?». Помогают маркеры (therefore, hence, thus, it follows that, because), но вывод может стоять и в начале. Посылки, скрытые допущения и рекомендации, которых автор не делает, выводом не являются.')],
    paradox: [T('A paradox is resolved by a fact that lets both surprising statements be true at once. A fact that only repeats one of them explains nothing; a fact that makes one more surprising deepens the puzzle; a fact on another topic is irrelevant.', 'Парадокс разрешается фактом, при котором оба удивительных утверждения верны одновременно. Повтор одного из утверждений ничего не объясняет; факт, усиливающий удивление, углубляет парадокс; факт на другую тему не относится к делу.')],
  };

  function buildKind(kind) {
    return (r, diff) => {
      const fi = r.int(0, FRAMES.length - 1), f = FRAMES[fi];
      const sid = kind === 'paradox' ? r.pick(['trend', 'select', 'mix']) : r.pick(POOL[diff]);
      const base = makeU(r, f);
      const nums = kind === 'paradox' ? {} : numbers(sid, base);
      const st = kind === 'paradox' ? PARADOX[sid](f, base) : buildSt(sid, f, base, nums);
      const K = KINDS[kind];
      let roles = [K.right].concat(K.wrong.length > 4 ? r.sample(K.wrong, 4) : K.wrong);
      const mode = r.int(0, 2), cm = r.int(0, 3);
      const vs = roles.map((x) => variants(kind, x, f, st));
      const texts = balance(r, vs);
      const params = { kind, fi, sid, base, nums, roles, mode, cm };
      const choices = roles.map((x, i) => ({ v: x, text: sentence(texts[i]), tag: x === K.right ? undefined : K.tag[x] }));
      const ans = choices[0].text;
      const passParas = kind === 'paradox' ? st.prem : argParas(st, mode, cm);
      const passage = { title: kind === 'paradox' ? 'Passage' : 'Argument', html: paras(passParas) };
      const stems = {
        assumption: ['The argument above relies on which of the following assumptions?', 'Which of the following assumptions is necessary for the conclusion to hold?', 'The conclusion above can be drawn only if which of the following is assumed?'],
        strengthen: ['Which of the following, if true, most strengthens the argument?', 'Which additional piece of information would give the argument the most support?', 'Which of the following, if true, best supports the conclusion drawn above?'],
        weaken: ['Which of the following, if true, most seriously weakens the argument?', 'Which of the following findings would most undermine the conclusion?', 'Which of the following, if true, casts the most doubt on the argument?'],
        info: ['Which of the following would be most useful to know in order to evaluate the argument?', 'To assess the argument above, it would be most helpful to find out:', 'Which piece of information would best help to judge whether the conclusion is sound?'],
        conclusion: ['Which of the following is the main conclusion of the argument?', 'What is the main point that the author wants to establish?', 'The passage as a whole is intended to establish which of the following?'],
        paradox: ['Which of the following, if true, best resolves the apparent paradox?', 'Which of the following helps most to explain how both statements can be true?', 'Which fact, if true, best reconciles the two surprising observations?'],
      }[kind];
      const stem = r.pick(stems);
      const hints = {
        assumption: T('Find the gap between the premises and the conclusion, then ask: if this statement were false, would the argument still work?', 'Найдите разрыв между посылками и выводом и спросите: если это утверждение неверно, будет ли аргумент ещё работать?'),
        strengthen: T('Ask which statement makes the weak link between premise and conclusion more believable.', 'Спросите, какое утверждение делает слабое звено между посылкой и выводом правдоподобнее.'),
        weaken: T('Look for a rival explanation or a reason why the comparison or sample is unsuitable.', 'Ищите конкурирующее объяснение или причину, почему сравнение или выборка не подходят.'),
        info: T('Prefer the question whose answer could go either way and would change how far you trust the conclusion.', 'Выбирайте вопрос, ответ на который может быть любым и изменит доверие к выводу.'),
        conclusion: T('Ask which statement is supported by all the others. Premises give reasons; the conclusion is what they are for.', 'Спросите, какое утверждение поддерживают все остальные. Посылки дают причины, вывод — то, ради чего они даны.'),
        paradox: T('Check each option: does it let both surprising facts be true together?', 'Проверьте каждый вариант: позволяет ли он обоим удивительным фактам быть верными одновременно?'),
      }[kind];
      const jump = kind === 'paradox' ? st.idea : JUMP[sid];
      const need = kind === 'paradox' ? T('', '') : NEED[sid];
      const cc = kind === 'paradox' ? '' : cap(st.concl);
      const nm = (kind === 'conclusion' ? 'Conclusion' : 'Statement');
      const qa = '“' + ans + '”';
      const stepsBy = {
        assumption: [T('Find the conclusion: “' + cc + '.”', 'Найдите вывод: «' + cc + '.»'), jump, T('So the argument silently assumes ' + need.en + '.', 'Значит, аргумент молча допускает: ' + need.ru + '.'), T('Negation test: if ' + qa + ' were false, the conclusion would no longer follow, so it is necessary.', 'Тест отрицания: если бы ' + qa + ' было неверно, вывод перестал бы следовать, значит оно необходимо.'), T('The other options only repeat a premise, go further than needed, add optional support or change the subject.', 'Остальные варианты лишь повторяют посылку, заходят дальше нужного, добавляют необязательную поддержку или меняют тему.')],
        strengthen: [T('Find the conclusion: “' + cc + '.”', 'Найдите вывод: «' + cc + '.»'), jump, T('The weak link is ' + need.en + '. The right option makes that link more likely: ' + qa, 'Слабое звено: ' + need.ru + '. Верный вариант делает его вероятнее: ' + qa), T('The option that attacks the link does the opposite, and repeating a premise or changing the subject adds no support.', 'Вариант, который бьёт по звену, делает обратное, а повтор посылки или смена темы поддержки не дают.')],
        weaken: [T('Find the conclusion: “' + cc + '.”', 'Найдите вывод: «' + cc + '.»'), jump, T('The weak link is ' + need.en + '. The right option shows that this link may fail: ' + qa, 'Слабое звено: ' + need.ru + '. Верный вариант показывает, что звено может не выполняться: ' + qa), T('The option that supports the link does the opposite; the others leave the argument untouched.', 'Вариант, поддерживающий звено, делает обратное; остальные не затрагивают аргумент.')],
        info: [T('Find the conclusion: “' + cc + '.”', 'Найдите вывод: «' + cc + '.»'), jump, T('The key unknown is ' + need.en + '. The question that tests it is: ' + qa, 'Ключевая неизвестная: ' + need.ru + '. Её проверяет вопрос: ' + qa), T('Questions already answered in the text, about another issue, or about the procedure cannot separate the explanations.', 'Вопросы, ответ на которые уже есть в тексте, о другом или о процедуре, объяснения не различают.')],
        conclusion: [T('Mark what is offered as reasons (the facts and figures) and what they are meant to prove.', 'Отметьте, что даётся как доводы (факты и цифры) и что они должны доказать.'), jump, T('The statement that the others support is ' + qa + '.', 'Утверждение, которое поддерживают остальные: ' + qa + '.'), T('The premise only supplies a reason; the unstated assumption is what links reason to conclusion; the overreaching claim and the recommendation are not stated by the author.', 'Посылка лишь даёт довод; скрытое допущение связывает довод с выводом; слишком сильное утверждение и рекомендацию автор не делает.')],
        paradox: [T('State the two facts that look incompatible.', 'Сформулируйте два факта, которые кажутся несовместимыми.'), st.idea, T('The option that does this is ' + qa + '.', 'Так делает вариант ' + qa + '.'), T('The other options repeat a fact, make the puzzle worse, or have nothing to do with it.', 'Остальные варианты повторяют факт, усугубляют загадку или не имеют к ней отношения.')],
      }[kind];
      const sol = S(
        T('Correct: ' + qa, 'Верно: ' + qa),
        stepsBy,
        PEN[kind].concat(kind === 'paradox' ? [] : [T('Pattern of this argument: ' + jump.en, 'Схема этого аргумента: ' + jump.ru)])
      );
      return { params, stem: T(stem), passage, choices, hint: hints, sol };
    };
  }

  const KIND_NAMES = {
    assumption: T('Necessary assumption', 'Необходимое допущение'),
    strengthen: T('Strengthen the argument', 'Усилить аргумент'),
    weaken: T('Weaken the argument', 'Ослабить аргумент'),
    info: T('Most useful information to evaluate an argument', 'Самая полезная информация для оценки аргумента'),
    conclusion: T('Identify the main conclusion', 'Найти главный вывод'),
    paradox: T('Resolve the paradox', 'Разрешить парадокс'),
  };
  Object.keys(KINDS).forEach((kind) => {
    BP.register({
      id: 'arg.' + kind, topic: 'argument', type: KIND_NAMES[kind], diffs: kind === 'paradox' ? [2, 3] : [1, 2, 3],
      make: buildKind(kind),
      check(p) { return roleCheck(p); },
    });
  });

  // ---------- flaw ----------
  BP.register({
    id: 'arg.flaw', topic: 'argument', type: T('Identify the flaw in the reasoning', 'Найти ошибку в рассуждении'), diffs: [1, 2, 3],
    make(r, diff) {
      const fi = r.int(0, FRAMES.length - 1), f = FRAMES[fi];
      const sid = r.pick(POOL[diff]);
      const base = makeU(r, f), nums = numbers(sid, base);
      const st = buildSt(sid, f, base, nums);
      const right = STRUCT_FLAW[sid];
      const ex = right === 'cause' ? 'posthoc' : right === 'posthoc' ? 'cause' : null;
      const wrongPool = Object.keys(FLAW_TEXT).filter((x) => x !== right && x !== ex);
      const roles = [right].concat(r.sample(wrongPool, 4));
      const mode = r.int(0, 2), cm = r.int(0, 3);
      const params = { kind: 'flaw', fi, sid, base, nums, roles, mode, cm };
      const jump = JUMP[sid];
      return {
        params,
        stem: T(r.pick(['Which of the following best describes the flaw in the reasoning above?', 'Which of the following identifies the logical flaw in the argument?', 'What is the main weakness of the argument?'])),
        passage: { title: 'Argument', html: paras(argParas(st, mode, cm)) },
        choices: roles.map((x, i) => ({ v: x, text: FLAW_TEXT[x], tag: i === 0 ? undefined : 'arg_fl_' + x })),
        hint: T('Name the step from premises to conclusion, then ask what it silently skips.', 'Назовите шаг от посылок к выводу и спросите, что он молча пропускает.'),
        sol: S(
          T('Flaw: ' + FLAW_TEXT[right].replace(/^It /, 'the argument ').replace(/\.$/, ''), 'Ошибка: ' + jump.ru.charAt(0).toLowerCase() + jump.ru.slice(1)),
          [T('Find the conclusion: “' + cap(st.concl) + '.”', 'Найдите вывод: «' + cap(st.concl) + '.»'), jump, T('This is the flaw: ' + FLAW_TEXT[right].charAt(0).toLowerCase() + FLAW_TEXT[right].slice(1), 'Это и есть ошибка: ' + jump.ru), T('Each wrong option describes a real fallacy, but one that this argument does not commit.', 'Каждый неверный вариант описывает настоящую ошибку, но такую, которой в этом аргументе нет.')],
          [T('Typical flaw patterns: correlation taken for cause; a before-after change taken for proof of cause; a self-selected sample taken as typical; two cases assumed alike; percentages mistaken for absolute numbers; a necessary condition treated as sufficient.', 'Типичные ошибки: корреляция принята за причину; изменение «до и после» принято за доказательство причины; самоотобранная выборка принята за типичную; два случая сочтены похожими; проценты приняты за абсолютные числа; необходимое условие принято за достаточное.'),
            T('Match the step in the argument to one pattern; if two patterns seem possible, choose the one that names what the premises actually give (a comparison, a sequence, a sample, a rate, a condition).', 'Сопоставьте шаг аргумента с одним шаблоном; если подходят два, берите тот, что называет то, что посылки реально дают (сравнение, последовательность, выборку, темп, условие).')]
        ),
      };
    },
    check(p) {
      const ans = STRUCT_FLAW[p.sid];
      const mistakes = {};
      p.roles.forEach((x) => { if (x !== ans) mistakes['arg_fl_' + x] = x; });
      return { answer: ans, mistakes };
    },
  });

  // ---------- true / false / cannot be deduced ----------
  const TF_TRUE = ['para', 'num'], TF_FALSE = ['contra', 'num'], TF_CANNOT = ['leap', 'extend', 'unk'];
  const TF_TEXT = { true: 'True', false: 'False', cannot: 'Cannot be deduced' };
  const TF_WHY = {
    para: T('The statement rewords a fact the passage gives.', 'Утверждение пересказывает другими словами факт из текста.'),
    contra: T('The statement says the opposite of what the passage reports.', 'Утверждение говорит обратное тому, что сообщает текст.'),
    leap: T('The passage gives data, not this conclusion; the step from the data to the statement is not supported by anything in the text.', 'Текст даёт данные, а не этот вывод; шаг от данных к утверждению ничем в тексте не подкреплён.'),
    extend: T('The passage says nothing about this other group, place or time.', 'Текст ничего не говорит об этой другой группе, месте или времени.'),
    unk: T('The passage does not give this piece of information.', 'Текст этой информации не даёт.'),
  };
  function tfAnswer(p) {
    if (p.type === 'para') return 'true';
    if (p.type === 'contra') return 'false';
    if (p.type === 'num') return p.nums.p > p.t ? 'true' : 'false';
    return 'cannot';
  }
  BP.register({
    id: 'arg.true_false', topic: 'argument', options: 3, fixedOrder: true, type: T('True / false / cannot be deduced', 'Верно / неверно / нельзя определить'), diffs: [1, 2, 3],
    make(r, diff) {
      const fi = r.int(0, FRAMES.length - 1), f = FRAMES[fi];
      const sid = r.pick(POOL[diff]);
      const base = makeU(r, f), nums = numbers(sid, base);
      const st = buildSt(sid, f, base, nums);
      const want = ['true', 'false', 'cannot'][r.int(0, 2)];
      const pool = (want === 'true' ? TF_TRUE : want === 'false' ? TF_FALSE : TF_CANNOT).filter((x) => x !== 'num' || st.tf.num);
      const type = r.pick(pool);
      let t = null;
      if (type === 'num') t = nums.p + (want === 'true' ? -1 : 1) * r.pick([5, 10]);
      const stmt = type === 'num' ? st.tf.num(t) : st.tf[type];
      const params = { kind: 'tf', fi, sid, base, nums, type, t };
      const ans = tfAnswer(params);
      const why = type === 'num'
        ? T('The passage gives ' + nums.p + '%. The statement says “more than ' + t + '%”, and ' + nums.p + ' is ' + (nums.p > t ? 'above' : 'not above') + ' ' + t + '.', 'В тексте ' + nums.p + '%. Утверждение говорит «более ' + t + '%», а ' + nums.p + ' ' + (nums.p > t ? 'больше' : 'не больше') + ' ' + t + '.')
        : TF_WHY[type];
      return {
        params,
        stem: T('Based only on the passage, is the following statement true, false, or can it not be deduced? “' + stmt + '”'),
        passage: { title: 'Passage', html: paras(st.prem) },
        choices: ['true', 'false', 'cannot'].map((x) => ({ v: x, text: TF_TEXT[x], correct: x === ans, tag: 'arg_tf_assume_' + x })),
        hint: T('Use only what the passage says: a statement is true if it must follow, false if it must clash with the passage, otherwise it cannot be deduced.', 'Опирайтесь только на текст: утверждение верно, если оно обязательно следует из текста, неверно, если обязательно ему противоречит, иначе его нельзя определить.'),
        sol: S(
          T(TF_TEXT[ans] + '.', { true: 'Верно.', false: 'Неверно.', cannot: 'Определить нельзя.' }[ans]),
          [T('Collect what the passage states (and nothing else).', 'Соберите то, что сказано в тексте (и ничего больше).'), why, T('Answer: ' + TF_TEXT[ans] + '.', 'Ответ: ' + { true: 'верно', false: 'неверно', cannot: 'определить нельзя' }[ans] + '.')],
          [T('Three-way questions punish two habits: filling gaps with what seems plausible (a statement can be sensible and still not deducible) and rejecting a statement just because the passage does not say it. “Cannot be deduced” is correct only when the passage neither implies the statement nor contradicts it.', 'Вопросы с тремя ответами наказывают две привычки: достраивать пробелы правдоподобным (утверждение может быть разумным, но не выводимым) и отвергать утверждение лишь потому, что в тексте его нет. «Нельзя определить» верно только тогда, когда текст ни влечёт утверждение, ни ему противоречит.'),
            T('A wrong answer costs more here (−0.33), so if you cannot justify true or false from the text, “cannot be deduced” is often the safer choice.', 'Ошибка здесь стоит дороже (−0,33), поэтому если вы не можете обосновать «верно» или «неверно» по тексту, «нельзя определить» нередко безопаснее.')]
        ),
      };
    },
    check(p) {
      const ans = tfAnswer(p);
      const mistakes = {};
      ['true', 'false', 'cannot'].forEach((x) => { if (x !== ans) mistakes['arg_tf_assume_' + x] = x; });
      return { answer: ans, mistakes };
    },
  });
})(typeof window !== 'undefined' ? window.BP : globalThis.BP);
