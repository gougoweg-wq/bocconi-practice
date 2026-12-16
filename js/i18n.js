/* Interface language (RU / EN), one dictionary. BP.t(key, vars?, lang?) -> string; vars fill {name} placeholders.
   BP.i18n: lang(), setLang(l) (saved in localStorage 'bp.lang', default 'ru'), num(x, digits?), plural, ago(ms), D (the dictionary).
   Questions, stems and options are not translated: they stay English like in the real test. Works in browsers and in node. */
(function (BP) {
  'use strict';
  const KEY = 'bp.lang';
  let cur = null;
  const store = () => { try { return typeof localStorage !== 'undefined' ? localStorage : null; } catch (e) { return null; } };
  const lang = () => { if (!cur) { const s = store(), v = s && s.getItem(KEY); cur = v === 'en' || v === 'ru' ? v : 'ru'; } return cur; };
  const setLang = (l) => { cur = l === 'en' ? 'en' : 'ru'; const s = store(); if (s) s.setItem(KEY, cur); };
  /** Russian plural: forms = [one, few, many] */
  const ruPl = (n, f) => { const a = Math.abs(n) % 100, b = a % 10; return a > 10 && a < 20 ? f[2] : b > 1 && b < 5 ? f[1] : b === 1 ? f[0] : f[2]; };
  const plural = (n, ru, en, l) => ((l || lang()) === 'ru' ? ruPl(n, ru) : n === 1 ? en[0] : en[1]);
  const num = (x, d, l) => { let s = d === undefined ? String(Math.round(x * 10) / 10) : (+x).toFixed(d); if ((l || lang()) === 'ru') s = s.replace('.', ','); return s; };
  const Q = (n, l) => n + ' ' + plural(n, ['вопрос', 'вопроса', 'вопросов'], ['question', 'questions'], l);
  const ago = (ts, l) => {
    l = l || lang(); const s = (Date.now() - ts) / 1000, ru = l === 'ru';
    if (s < 60) return ru ? 'только что' : 'just now';
    if (s < 3600) return Math.floor(s / 60) + (ru ? ' мин назад' : ' min ago');
    if (s < 86400) return Math.floor(s / 3600) + (ru ? ' ч назад' : ' h ago');
    const d = Math.floor(s / 86400);
    return ru ? d + ' ' + ruPl(d, ['день', 'дня', 'дней']) + ' назад' : d + (d === 1 ? ' day ago' : ' days ago');
  };

  // key: [ru, en]; a string or a function(vars, lang)
  const D = {
    // common
    'c.back': ['Назад', 'Back'], 'c.cancel': ['Отмена', 'Cancel'], 'c.close': ['Закрыть', 'Close'], 'c.home': ['На главную', 'Back to home'],
    'c.ok': ['Подтвердить', 'Confirm'], 'c.start': ['Начать', 'Start'],
    'nav.tests': ['Тесты', 'Tests'], 'nav.progress': ['Мой прогресс', 'My progress'], 'nav.students': ['Ученики', 'Students'], 'nav.viewMode': ['Режим просмотра', 'View mode'], 'nav.modeTeacher': ['Учитель', 'Teacher'], 'nav.modeStudent': ['Ученик', 'Student'], 'nav.signout': ['Выйти', 'Sign out'],
    'warn.data': ['Часть данных не удалось загрузить.', 'Some data could not be loaded.'],
    'err.title': ['Что-то пошло не так', 'Something went wrong'],
    'err.teacherTitle': ['Раздел преподавателя', 'Teacher area'], 'err.teacherText': ['Эта страница доступна только преподавателю.', 'This page is for the teacher account.'],
    'u.s': ['с', 's'],
    'foot.offline': ['Офлайн-режим: данные хранятся только в этом браузере.', 'Offline mode: data is stored in this browser only.'],
    'foot.export': ['Экспорт данных', 'Export data'], 'foot.import': ['Импорт', 'Import'], 'foot.online': ['Подключиться к сети', 'Go online'], 'foot.importFail': ['Не удалось импортировать:', 'Import failed:'],

    // modes
    'mode.official': ['Пробный экзамен', 'Practice exam'], 'mode.short25': ['Короткий тест, 25 вопросов', 'Short test, 25 questions'], 'mode.short15': ['Короткий тест, 15 вопросов', 'Short test, 15 questions'],
    'mode.topic': ['Тренировка по теме', 'Topic practice'], 'mode.adaptive': ['Адаптивная тренировка', 'Adaptive practice'], 'mode.notebook': ['Работа над ошибками', 'Mistake review'],
    'facts.timed': [(v) => Q(v.n, 'ru') + ' · ' + v.m + ' мин', (v) => Q(v.n, 'en') + ' · ' + v.m + ' min'],
    'facts.untimed': [(v) => Q(v.n, 'ru') + ' · без таймера', (v) => Q(v.n, 'en') + ' · untimed'],

    // login
    'login.title': ['Вход', 'Sign in'], 'login.lead': ['Подготовка к Online Bocconi Test.', 'Online Bocconi Test preparation.'],
    'login.login': ['Логин', 'Login'], 'login.password': ['Пароль', 'Password'], 'login.signin': ['Войти', 'Sign in'],
    'login.offline': ['Работать без аккаунта (данные только в этом браузере)', 'Work without an account (data stays in this browser)'],
    'login.fill': ['Заполните все поля.', 'Fill in all fields.'], 'login.fail': ['Не удалось войти.', 'Could not sign in.'],
    'login.wrong': ['Неверный логин или пароль', 'Wrong login or password'],
    'login.confirmOff': ['Включено подтверждение email. Администратору: отключите «Confirm email» в Supabase Auth settings.', 'Email confirmation is on. Admin: turn off "Confirm email" in Supabase Auth settings.'],

    // home
    'home.eyebrow': ['Подготовка к Online Bocconi Test', 'Online Bocconi Test preparation'], 'home.heroTitle': ['Пробный экзамен', 'Practice exam'],
    'home.startOfficial': ['Начать пробный экзамен', 'Start the practice exam'],
    'home.officialFacts': ['50 вопросов · 75 минут · по три вопроса на экране, как на настоящем тесте', '50 questions · 75 minutes · three per screen, like the real test'],
    'home.fromTeacher': ['Задание от преподавателя', 'Assigned by your teacher'], 'home.startAsg': ['Начать задание', 'Start the assignment'], 'home.continueAsg': ['Продолжить задание', 'Continue the assignment'],
    'home.moreAsg': [(v) => 'Ещё заданий: ' + v.n, (v) => 'More assignments: ' + v.n], 'home.due': ['до {d}', 'due {d}'],
    'home.last': ['Последний тест', 'Last test'], 'home.review': ['Разбор', 'Review'], 'home.unfinished': ['Незавершённый тест', 'Unfinished test'], 'home.resume': ['Продолжить', 'Resume'],
    'home.topicTitle': ['Тренировка по теме', 'Topic practice'], 'home.topicSub': ['Проверка ответа по кнопке, есть подсказки', 'Check each answer, hints available'], 'home.pickTopic': ['Выбрать тему', 'Choose a topic'],
    'home.topic': ['Тема', 'Topic'], 'home.settings': ['Настройки', 'Settings'], 'home.difficulty': ['Сложность', 'Difficulty'], 'home.count': ['Вопросов', 'Questions'],
    'home.mixed': ['Любая', 'Mixed'], 'home.d1': ['1, лёгкая', '1, easy'], 'home.d2': ['2, средняя', '2, medium'], 'home.d3': ['3, сложная', '3, hard'],
    'home.practiceOnly': ['только тренировка', 'practice only'],
    'home.nbTitle': ['Работа над ошибками', 'Mistake review'], 'home.nbSub': ['К повторению сейчас: {n}. Новые задачи на ваши прошлые ошибки.', 'Due now: {n}. New questions on your past mistakes.'],
    'home.nbNext': ['К повторению пока ничего нет (следующее: {d}), но разобрать ошибки можно прямо сейчас.', 'Nothing is due yet (next: {d}), but you can work through your mistakes right now.'], 'home.nbEmpty': ['Ошибки из тестов попадут сюда автоматически. Пока их нет: пройдите короткий тест.', 'Mistakes from your tests will be collected here. None yet: take a short test.'],
    'home.more': ['Другие режимы', 'Other modes'],

    // exam intro
    'x.qCount': [(v) => Q(v.n, 'ru'), (v) => Q(v.n, 'en')], 'x.minutes': [(v) => v.n + ' ' + ruPl(v.n, ['минута', 'минуты', 'минут']), (v) => v.n + ' minutes'], 'x.noLimit': ['без ограничения по времени', 'no time limit'],
    'rule.official': ['Вопросы идут по три на экране, вернуться к прошлому экрану нельзя: так на настоящем тесте.', 'Questions come three per screen and you cannot return to an earlier screen, as in the real test.'],
    'rule.free': ['Вопросы идут по одному. Можно возвращаться, отмечать вопросы и вести заметки.', 'One question at a time. You can go back, flag questions and take notes.'],
    'rule.instant': ['Выбери ответ и нажми «Проверить ответ»: до этого выбор можно менять. Перед ответом можно открыть подсказку.', 'Pick an option and press «Check answer»; until then you can change it. A hint is available before you answer.'],
    'rule.score': ['Баллы: верно +1, пусто 0, неверно −0,2 (−0,33 при трёх вариантах). Без калькулятора.', 'Scoring: correct +1, blank 0, wrong −0.2 (−0.33 with three options). No calculator.'],
    'rule.proctor': ['Тест идёт в полном экране. Выход из окна фиксируется и попадёт в отчёт.', 'The test runs in full screen. Leaving the window is recorded in your report.'],
    'rule.untimed': ['Без ограничения по времени.', 'No time limit.'], 'rule.keys': ['Варианты можно выбирать клавишами 1–5 или A–E.', 'Press 1–5 or A–E to choose an option.'],
    'exam.begin': ['Начать', 'Start'], 'exam.continue': ['Продолжить тест', 'Continue the test'], 'exam.yourName': ['Ваше имя', 'Your name'], 'exam.namePh': ['Имя и фамилия', 'First and last name'],
    'exam.found': ['Найден незавершённый тест от {d}.', 'An unfinished attempt from {d} was found.'], 'exam.timerRuns': ['Таймер продолжал идти.', 'The timer kept running.'],
    'exam.assigned': ['Задание от преподавателя.', 'Assigned by your teacher.'],
    'exam.noAsg': ['Задание не найдено', 'Assignment not found'], 'exam.noAsgText': ['Ссылка неверна, или задание адресовано другому ученику.', 'The link may be wrong, or the assignment was addressed to another student.'],
    'exam.notYours': ['Это не ваше задание', 'Not your assignment'], 'exam.notYoursText': ['Задание адресовано другому ученику.', 'This assignment was addressed to another student.'],
    'exam.damaged': ['Задание повреждено.', 'The assignment is damaged.'],

    // exam runner
    'x.question': ['Вопрос {n} из {m}', 'Question {n} of {m}'], 'x.screen': ['Экран {n} из {m}', 'Screen {n} of {m}'],
    'x.all': ['Все вопросы', 'All questions'], 'x.notes': ['Заметки', 'Notes'], 'x.noteFor': ['Заметка к вопросу {n}', 'Note for question {n}'], 'x.scratch': ['Черновик', 'Scratch work'],
    'x.back': ['Назад', 'Back'], 'x.next': ['Дальше', 'Next'], 'x.check': ['Проверить ответ', 'Check answer'], 'x.finish': ['Завершить', 'Finish'], 'x.submit': ['Завершить тест', 'Submit test'], 'x.submitOk': ['Завершить', 'Submit'],
    'x.legendFree': ['Тёмные: с ответом. Оранжевая черта: отмечен. Повторный клик по варианту снимает ответ.', 'Dark: answered. Orange line: flagged. Click a chosen option again to clear it.'],
    'x.legendOfficial': ['Тёмные: с ответом. Прошлые экраны закрыты.', 'Dark: answered. Earlier screens are closed.'],
    'x.answered': ['есть ответ', 'answered'], 'x.timeLeft': ['Осталось времени', 'Time left'],
    'x.confirmFinish': ['Завершить тест? Изменить ответы потом нельзя.', 'Finish the test? You cannot change answers afterwards.'],
    'x.confirmNext': ['Перейти на следующий экран? Вернуться сюда будет нельзя.', 'Move to the next screen? You will not be able to return to this one.'],
    'x.confirmSubmit': ['Завершить тест?', 'Submit the test?'], 'x.allAnswered': ['Ответы есть на все вопросы.', 'All questions are answered.'],
    'x.unanswered': [(v) => 'Без ответа: ' + v.n + '.', (v) => 'Unanswered: ' + v.n + '.'], 'x.unansweredHere': [(v) => 'Без ответа на этом экране: ' + v.n + '.', (v) => 'Unanswered on this screen: ' + v.n + '.'],
    'x.banner': ['Выход из окна зафиксирован (раз: {n}). Это попадёт в отчёт.', 'Leaving the window was recorded ({n} so far). It will appear in your report.'],
    'x.toFS': ['В полный экран', 'Full screen'], 'x.dismiss': ['Понятно', 'OK'],

    // question (render.js)
    'q.n': ['Вопрос {n}', 'Question {n}'], 'q.level': ['уровень {n}', 'level {n}'], 'q.flag': ['Отметить', 'Flag'], 'q.flagged': ['Отмечен', 'Flagged'], 'q.passage': ['Текст', 'Passage'],
    'q.options': ['Варианты ответа', 'Answer options'], 'q.correct': ['Верно', 'Correct'], 'q.wrong': ['Неверно', 'Wrong'], 'q.blank': ['Пропуск', 'Blank'],
    'q.your': ['Ваш ответ', 'Your answer'], 'q.yourOk': ['Ваш ответ, верно', 'Your answer, correct'],

    // review
    'rv.notFound': ['Попытка не найдена', 'Attempt not found'], 'rv.inProgress': ['Тест ещё идёт', 'Attempt in progress'], 'rv.notFinished': ['{name} ещё не завершил(а) этот тест.', '{name} has not finished this test yet.'],
    'rv.auto': ['завершён по времени', 'ended when time ran out'], 'rv.retake': ['Пройти заново', 'Retake'],
    'rv.above': ['Выше порога на {d}: порог для этого теста {thr} из {total} (17 из 50).', 'Above the threshold by {d}: the bar for this test is {thr} of {total} (17 of 50).'],
    'rv.below': ['Ниже порога на {d}: порог для этого теста {thr} из {total} (17 из 50).', 'Below the threshold by {d}: the bar for this test is {thr} of {total} (17 of 50).'],
    'rv.accuracy': ['Точность {p}%. Порог 17 из 50 относится только к полным и коротким тестам.', 'Accuracy {p}%. The 17 / 50 threshold applies to full and short tests only.'],
    'rv.counts': ['Верно {c} · Неверно {w} · Пропусков {b} · Время {time}', 'Correct {c} · Wrong {w} · Blank {b} · Time {time}'],
    'rv.pdf': ['Скачать PDF-разбор', 'Download PDF review'], 'rv.print': ['Печать теста', 'Print the test'],
    'rv.events': ['События окна: {n}', 'Window events: {n}'], 'rv.byTopic': ['По темам', 'By topic'], 'rv.topic': ['Тема', 'Topic'], 'rv.section': ['Раздел', 'Section'],
    'rv.correctOf': ['Верно', 'Correct'], 'rv.points': ['Баллы', 'Points'], 'rv.accuracyCol': ['Точность', 'Accuracy'], 'rv.questions': ['Вопросы', 'Questions'],
    'rv.fAll': ['Все', 'All'], 'rv.fWrong': ['Ошибки', 'Wrong'], 'rv.fBlank': ['Пропуски', 'Blank'], 'rv.fFlag': ['Отмеченные', 'Flagged'], 'rv.noneInFilter': ['Здесь пусто.', 'Nothing here.'],
    'pdf.missing': ['Модуль PDF не загружен.', 'The PDF module is not loaded.'], 'pdf.working': ['Готовлю PDF...', 'Preparing the PDF...'], 'pdf.done': ['Готово:', 'Done:'], 'pdf.fail': ['Не удалось подготовить PDF:', 'Could not prepare the PDF:'],

    // cabinet
    'cab.empty': ['Пройдите первый тест, чтобы увидеть прогресс.', 'Take your first test to see your progress.'], 'cab.noDataTeacher': ['Пока нет данных по завершённым тестам.', 'No finished tests with question data yet.'],
    'cab.predicted': ['Ожидаемый балл на экзамене', 'Expected exam score'], 'cab.threshold': ['порог {n}', 'pass mark {n}'],
    'cab.above': ['Выше порога ({n}) на {d}', 'Above the pass mark ({n}) by {d}'], 'cab.below': ['Ниже порога ({n}) на {d}', 'Below the pass mark ({n}) by {d}'],
    'cab.provisional': ['Пока мало данных: {n} ответов. Оценка станет надёжнее после 30.', 'Not much data yet: {n} answers. The estimate gets steadier after 30.'],
    'cab.weak': ['Слабые темы', 'Weakest topics'], 'cab.train': ['Тренировать', 'Practise'], 'cab.history': ['История тестов', 'Test history'], 'cab.noAttempts': ['Пока нет попыток.', 'No attempts yet.'],
    'cab.details': ['Подробная статистика', 'Detailed statistics'], 'cab.bySection': ['По разделам', 'By section'], 'cab.answers': ['Ответов', 'Answers'], 'cab.pCorrect': ['Верных', 'Correct'],
    'cab.ppq': ['Баллов за вопрос', 'Points per question'], 'cab.quota': ['Вопросов на экзамене', 'Questions on the exam'], 'cab.total': ['Итого', 'Total'],
    'cab.mastery': ['Уровень знания по темам', 'Knowledge level by topic'], 'cab.formula': ['как считается', 'how it is calculated'], 'cab.mastery100': ['Уровень, 0–100', 'Level, 0–100'], 'cab.value': ['Уровень', 'Level'],
    'cab.trend': ['Динамика за 30 дней', '30-day change'], 'cab.trendTip': ['Последние 30 дней против всего, что было раньше', 'Last 30 days against everything before'],
    'cab.trendNeed': ['Нужно минимум 3 ответа за последние 30 дней и 3 раньше', 'Needs at least 3 answers in the last 30 days and 3 before'],
    'cab.trendDetail': ['Последние 30 дней: {a} ({na} отв.). Раньше: {b} ({nb} отв.).', 'Last 30 days: {a} ({na} answers). Before: {b} ({nb} answers).'],
    'cab.cwb': ['верно {c}, неверно {w}, пусто {b}', '{c} correct, {w} wrong, {b} blank'], 'cab.secPerQ': ['Секунд на вопрос', 'Seconds per question'], 'cab.avg': ['в среднем', 'avg'],
    'cab.notPracticed': ['Ещё не тренировались:', 'Not practised yet:'], 'cab.time': ['Время на вопрос', 'Time per question'], 'cab.noTiming': ['Данных о времени пока нет.', 'No timing data yet.'],
    'cab.pace': ['Официальный темп: 90 секунд на вопрос (75 минут на 50). Медленно, но верно: среднее по теме выше среднего по разделу, точность от 70%, не меньше 3 ответов.', 'The official pace is 90 seconds per question (75 minutes for 50). Slow but correct: topic average above the section average, accuracy at least 70%, at least 3 answers.'],
    'cab.slow': ['Медленно, но верно', 'Slow but correct'], 'cab.topicAvg': ['Среднее по теме, с', 'Topic average, s'], 'cab.secAvg': ['Среднее по разделу, с', 'Section average, s'],
    'cab.noSlow': ['Таких тем нет: либо темп ровный, либо мало данных.', 'None found: either the pace is even or there is not enough data.'],
    'cab.mistakes': ['Частые ошибки', 'Frequent mistakes'], 'cab.noMistakes': ['Ошибок с метками пока нет.', 'No tagged wrong answers yet.'], 'cab.times': ['Сколько раз', 'How many times'], 'cab.share': ['Доля всех ошибок', 'Share of all mistakes'],
    'cab.means': ['В чём ошибка', 'What went wrong'], 'cab.where': ['Где', 'Where'], 'cab.youGet': ['так получается, если вы', 'you get this if you'],
    'cab.assignments': ['Задания от преподавателя', 'Assignments from your teacher'], 'cab.overdue': ['просрочено', 'overdue'],
    'cab.date': ['Дата', 'Date'], 'cab.test': ['Тест', 'Test'], 'cab.score': ['Балл', 'Score'], 'cab.timeCol': ['Время', 'Time'], 'cab.winEvents': ['События окна', 'Window events'],
    'cab.compare': ['Сравнить', 'Compare'], 'cab.cmpTip': ['Отметьте две завершённые попытки', 'Tick two finished attempts'], 'cab.assigned': ['задание', 'assigned'], 'cab.inProgress': ['идёт', 'in progress'],
    'tip.pred': ['Прогноз = сумма по разделам: квота × ожидаемые баллы за вопрос.\nКвоты: математика 24, чтение 11, числа 6, критическое мышление 9 (всего 50).\nОжидаемые баллы = P(верно) − P(неверно) × штраф (0,2, или 0,33 при трёх вариантах); пусто = 0.\nВероятности считаются по вашим ответам, новые весят больше (период полураспада 14 дней), и подтягиваются к нейтральному старту (50% верно, 40% неверно, 10% пусто). Темы только для тренировки не учитываются.',
      'Predicted score = sum over sections of quota × expected points per question.\nQuota: Mathematics 24, Reading 11, Numerical 6, Critical thinking 9 (50 in total).\nExpected points per question = P(correct) − P(wrong) × penalty (0.2, or 0.33 for three-option questions); blank = 0.\nP(...) come from your answers, newer answers count more (half-life 14 days), and are shrunk towards a neutral prior (50% correct, 40% wrong, 10% blank) with weight 3. Practice-only topics are ignored.'],
    'tip.mastery': ['Освоение = (Σ w·c + 0,5·k) / (Σ w + k) × 100\nw = вес сложности (лёгкая 0,7; средняя 1,0; сложная 1,3) × 0,5^(возраст в днях / 14)\nc = 1 за верный ответ, 0 за неверный или пропуск\nk = 3: тянет значение к 50, пока ответов мало\n\nЗдесь: Σ w·c = {wc}, Σ w = {w}, k = {k}\n({wc2}) / ({w2}) = {v}%',
      'Mastery = (Σ w·c + 0.5·k) / (Σ w + k) × 100\nw = difficulty weight (easy 0.7, medium 1.0, hard 1.3) × 0.5^(age in days / 14)\nc = 1 for a correct answer, 0 for wrong or blank\nk = 3: pulls the value towards 50 while there are few answers\n\nHere: Σ w·c = {wc}, Σ w = {w}, k = {k}\n({wc2}) / ({w2}) = {v}%'],
    'tip.masteryAll': ['Уровень знания темы от 0 до 100. Наведите курсор на число, чтобы увидеть расчёт.', 'Knowledge level 0–100 per topic. Hover a number to see how it is calculated.'],

    // teacher
    't.summary': [(v) => v.s + ' ' + ruPl(v.s, ['ученик', 'ученика', 'учеников']) + ' · ' + v.a + ' ' + ruPl(v.a, ['попытка', 'попытки', 'попыток']), (v) => v.s + ' students · ' + v.a + ' attempts'],
    't.attemptsN': [(v) => v.n + ' ' + ruPl(v.n, ['попытка', 'попытки', 'попыток']), (v) => v.n + ' attempts'],
    't.assign': ['Назначить тест', 'Assign a test'], 't.test': ['Тест', 'Test'], 't.optOfficial': ['Пробный экзамен, 50 вопросов', 'Practice exam, 50 questions'], 't.optShort25': ['Короткий тест, 25 вопросов', 'Short test, 25 questions'], 't.optShort15': ['Короткий тест, 15 вопросов', 'Short test, 15 questions'],
    't.forWhom': ['Кому', 'For'], 't.allStudents': ['Всем ученикам', 'All students'], 't.due': ['Срок', 'Due date'], 't.note': ['Заметка ученику', 'Note for the student'], 't.optional': ['Необязательно', 'Optional'],
    't.create': ['Создать', 'Create'], 't.building': ['Собираю тест…', 'Building the test…'], 't.created2': ['Задание создано: {n} вопросов, они зафиксированы. Ссылка для ученика:', 'Assignment created: {n} questions, fixed now. Link for the student:'],
    't.copy': ['Копировать', 'Copy'], 't.copied': ['Скопировано', 'Copied'], 't.startMyself': ['Пройти самому', 'Start it myself'], 't.createFail': ['Не удалось создать задание:', 'Could not create the assignment:'],
    't.live': ['Сейчас проходят тест', 'Taking a test now'], 't.student': ['Ученик', 'Student'], 't.progress': ['Прогресс', 'Progress'], 't.timeLeft': ['Осталось', 'Time left'], 't.update': ['Обновлено', 'Updated'],
    // teacher v2: tabs, readable lists, assignments, violations
    'nav.takeTest': ['Пройти тест самому', 'Take a test myself'],
    'vio.tab_hidden': ['Вкладка скрыта: ученик переключился на другую', 'Tab hidden: switched to another tab'], 'vio.window_lost_focus': ['Окно потеряло фокус', 'Window lost focus'],
    'vio.left_full_screen': ['Вышел из полноэкранного режима', 'Left full-screen mode'], 'vio.page_reloaded': ['Страница перезагружена', 'Page reloaded'],
    'ta.tabOver': ['Обзор', 'Overview'], 'ta.tabErr': ['Ошибки', 'Mistakes'], 'ta.tabTopics': ['Темы', 'Topics'], 'ta.tabHist': ['История', 'History'],
    'ta.trendLine': ['{m}: {l} из {t} в последнем против {f} в первом ({d})', '{m}: {l} out of {t} in the latest vs {f} in the first ({d})'],
    'ta.trendNone': ['Динамика пока не видна: нужно минимум две завершённые попытки одного формата (например, два пробных экзамена). Разные форматы не сравниваются.', 'No trend yet: at least two finished attempts of the same format are needed (for example two practice exams). Different formats are not compared.'],
    'ta.cmpOnlySame': ['Сравнивать можно только попытки одного формата: пробный экзамен с пробным, короткий тест на 25 вопросов с таким же.', 'Only attempts of the same format can be compared: practice exam with practice exam, a 25-question test with another 25-question test.'],
    'ta.cmpHint': ['Отметьте две попытки одного формата.', 'Tick two attempts of the same format.'],
    'ta.stNew': ['не начато', 'not started'], 'ta.stProg': ['в процессе', 'in progress'], 'ta.stDone': ['сдано', 'done'],
    'ta.overdue': ['просрочено', 'overdue'], 'ta.noDue': ['без срока', 'no due date'], 'ta.noAsgShort': ['нет заданий', 'no assignments'], 'ta.moreAsg': ['ещё {n}', '+{n} more'],
    'ta.predLine': ['прогноз {s} из 50 · порог {thr}', 'forecast {s} of 50 · threshold {thr}'], 'ta.prov': ['предварительно', 'provisional'],
    'ta.liveTest': ['идёт тест', 'taking a test'], 'ta.onSite': ['на сайте', 'on the site'], 'ta.liveTip': ['Есть начатый тест, обновлённый менее 2 минут назад. Нажмите, чтобы смотреть.', 'A test in progress, updated less than 2 minutes ago. Click to watch.'],
    'ta.colAsg': ['Задание', 'Assignment'], 'ta.doneOf': ['сдали {a} из {b}', '{a} of {b} done'], 'ta.inProg': ['в процессе: {n}', 'in progress: {n}'],
    'ta.newAsg': ['Дать задание', 'Give an assignment'], 'ta.newAsgFor': ['Дать задание', 'Give an assignment'],
    'ta.modeWeak': ['По слабым местам ученика', 'By the student\'s weak spots'], 'ta.topics': ['Темы (можно отметить несколько)', 'Topics (tick one or more)'],
    'ta.weakNoteForm': ['Три самые слабые темы ученика выберутся автоматически по его статистике. Нужно выбрать ученика.', 'The student\'s three weakest topics are picked automatically from his statistics. Choose a student.'],
    'ta.perTopic': ['Вопросов на каждую тему', 'Questions per topic'], 'ta.dueOpt': ['Срок сдачи (необязательно)', 'Due date (optional)'], 'ta.dueHint': ['Без даты срок не ограничен.', 'Without a date there is no deadline.'],
    'ta.pickWeakStudent': ['Для режима «По слабым местам» выберите ученика.', 'Choose a student for the weak-spots mode.'], 'ta.noWeakData': ['У этого ученика пока нет слабых тем: мало ответов или нет ошибок.', 'This student has no weak topics yet: too few answers or no mistakes.'],
    'ta.pickTopic': ['Отметьте хотя бы одну тему.', 'Tick at least one topic.'], 'ta.weakNote': ['По слабым местам', 'Weak spots'],
    'ta.created': ['Задание создано', 'Assignment created'], 'ta.nQ': [(v) => Q(v.n, 'ru'), (v) => Q(v.n, 'en')], 'ta.topicsList': ['Темы', 'Topics'], 'ta.linkLabel': ['Ссылка на задание', 'Assignment link'],
    'ta.copyLink': ['Копировать ссылку', 'Copy link'], 'ta.linkCopied': ['Ссылка скопирована в буфер обмена.', 'Link copied to the clipboard.'], 'ta.copyFail': ['Не удалось скопировать: выделите ссылку и скопируйте вручную.', 'Could not copy: select the link and copy it by hand.'],
    'ta.asgList': ['Задания', 'Assignments'], 'ta.status': ['Статус', 'Status'], 'ta.studentAsg': ['Задания этого ученика', 'This student\'s assignments'], 'ta.noAsg': ['Заданий пока нет.', 'No assignments yet.'],
    'ta.giveWeak': ['Дать задание по слабым местам', 'Assign the weak spots'], 'ta.setup': ['настроить подробнее', 'customise'],
    'ta.assignedMsg': [(v) => 'Задание «' + v.t + '» (' + Q(v.n, 'ru') + ') создано. Ученик увидит его у себя на главной странице. Ссылка:', (v) => 'Assignment "' + v.t + '" (' + Q(v.n, 'en') + ') created. The student sees it on his home page. Link:'],
    'ta.allWeak': ['Все слабые места и типы вопросов: вкладка «Темы»', 'All weak spots and question types: the Topics tab'], 'ta.recent': ['Последние тесты', 'Recent tests'], 'ta.allHist': ['Вся история', 'Full history'], 'ta.inProgress': ['идёт', 'in progress'],

    // teacher live view
    'lv.active': ['Идёт тест', 'Test in progress'], 'lv.done': ['Тест завершён', 'Test finished'], 'lv.openReview': ['Открыть полный разбор', 'Open the full review'],
    'lv.test': ['Тест', 'Test'], 'lv.answered': ['Отвечено', 'Answered'], 'lv.where': ['Сейчас на', 'Now on'], 'lv.spentAll': ['Затрачено', 'Time used'],
    'lv.screen': ['экран {s} из {m} (вопросы {a}–{b})', 'screen {s} of {m} (questions {a}–{b})'],
    'lv.updatedL': ['Обновлено', 'Updated'], 'lv.updatedS': ['{n} с назад', '{n} s ago'], 'lv.updatedAgo': ['{a}', '{a}'],
    'lv.follow': ['Прокручивать к текущему вопросу', 'Scroll to the current question'], 'lv.showKey': ['Показывать верные ответы', 'Show correct answers'], 'lv.compact': ['Компактный список', 'Compact list'],
    'lv.correct': ['верно', 'correct'], 'lv.wrong': ['неверно', 'incorrect'], 'lv.blank': ['ещё не ответил', 'not answered yet'],
    'lv.now': ['Сейчас на экране', 'On screen now'], 'lv.pick': ['ответ ученика', 'student answer'], 'lv.keyMark': ['верный ответ', 'correct answer'],
    'lv.spent': ['Время на вопросе', 'Time on question'], 'lv.hint': ['использована подсказка', 'hint used'], 'lv.note': ['Заметка ученика', 'Student note'],
    'lv.cNo': ['№', 'No.'], 'lv.cAns': ['Ответ', 'Answer'], 'lv.cRes': ['Результат', 'Result'], 'lv.cTime': ['Время', 'Time'],
    'an.title': ['Анализ работы над вопросом', 'Question analytics'], 'an.total': ['Время', 'Time'], 'an.first': ['До первого ответа', 'To first answer'], 'an.visits': ['Заходов', 'Visits'], 'an.away': ['Вне вкладки', 'Away from tab'],
    'an.hint': ['Подсказка', 'Hint'], 'an.flag': ['Флажок', 'Flag'], 'an.yes': ['да', 'yes'], 'an.no': ['нет', 'no'], 'an.path': ['Путь ответов:', 'Answer path:'], 'an.cleared': ['снят', 'cleared'],
    'an.diag': ['Диагноз ошибки:', 'Mistake diagnosis:'], 'an.nolog': ['Журнал действий для этой попытки не записан.', 'No action log was recorded for this attempt.'],
    'an.v.rightToWrong': ['Сменил верный ответ на неверный.', 'Changed a correct answer to an incorrect one.'], 'an.v.wrongToRight': ['Исправил себя: сменил неверный ответ на верный.', 'Self-corrected: changed an incorrect answer to the correct one.'],
    'an.v.wavered': ['Колебался между вариантами, меняя ответ несколько раз.', 'Wavered between options, changing the answer several times.'],
    'an.v.okslow': ['Долго думал, ответил верно.', 'Took long, answered correctly.'], 'an.v.okfast': ['Ответил быстро и верно: уверенное знание.', 'Answered quickly and correctly: secure knowledge.'], 'an.v.oknorm': ['Верно, в обычном темпе.', 'Correct, at a normal pace.'],
    'an.v.badfast': ['Ответил быстро и неверно: вероятно, угадал.', 'Answered quickly and incorrectly: probably guessed.'], 'an.v.badslow': ['Долго думал и всё равно ошибся: вероятно, не нашёл метод решения.', 'Took long and still erred: probably did not find the method.'], 'an.v.badnorm': ['Ошибся при обычном темпе.', 'Incorrect at a normal pace.'],
    'an.v.skipped': ['Вопрос открывался, но ответ не выбран.', 'Opened, but no answer chosen.'], 'an.v.unseen': ['Вопрос ещё не открывался.', 'Not opened yet.'], 'an.v.working': ['Вопрос открыт сейчас, ответа пока нет.', 'Open now, no answer yet.'],
    'lv.sol': ['Решение', 'Solution'], 'lv.solAll': ['Раскрыть все решения', 'Expand all solutions'],
    'lv.barNow': ['Сейчас:', 'Now:'], 'lv.barQ': ['задание {n} из {m}', 'question {n} of {m}'], 'lv.barTime': ['{t} на задании', '{t} on question'], 'lv.barAns': ['ответ', 'answer'], 'lv.barNone': ['ещё нет', 'none yet'],
    'lv.full': ['Полный разбор', 'Full analysis'], 'lv.moved': ['Он перешёл к заданию {n}: открыть', 'Moved on to question {n}: open'],
    'lv.timeline': ['События во время теста: {n}', 'Events during the test: {n}'], 'lv.watch': ['Смотреть', 'Watch'], 'lv.watchLive': ['Смотреть тест вживую', 'Watch the test live'],
    't.elapsed': ['прошло', 'elapsed'], 't.timeUp': ['время вышло', 'time is up'],
    't.name': ['Имя', 'Name'], 't.noName': ['(без имени)', '(no name)'], 't.lastActive': ['Активность', 'Last active'], 't.attempts': ['Попыток', 'Attempts'], 't.predicted': ['Прогноз', 'Predicted'],
    't.never': ['никогда', 'never'], 't.vs17': ['к 17', 'vs 17'], 't.provTip': ['Меньше 30 ответов: оценка предварительная', 'Fewer than 30 answers: provisional'], 't.noStudents': ['Учеников пока нет.', 'No students yet.'],
    't.assignments': [(v) => 'Назначения (' + v.n + ')', (v) => 'Assignments (' + v.n + ')'], 't.created': ['Создано', 'Created'], 't.finished': ['Сдали', 'Finished'], 't.openLink': ['Открыть', 'Open'], 't.qShort': ['в.', 'q'],
    't.csvAttempts': ['Попытки (CSV)', 'Attempts (CSV)'], 't.csvItems': ['Ответы по вопросам (CSV)', 'Item results (CSV)'],
    't.compareBtn': ['Сравнить две отмеченные', 'Compare the two ticked'], 't.tickTwo': ['Отметьте ровно две завершённые попытки.', 'Tick exactly two finished attempts.'],
    't.cannotCmp': ['Сравнение невозможно', 'Cannot compare'], 't.cannotCmpText': ['Обе попытки должны существовать и быть завершены.', 'Both attempts must exist and be finished.'],
    't.cmpTitle': ['Сравнение двух попыток', 'Comparison of two attempts'], 't.first': ['Первая', 'First'], 't.second': ['Вторая', 'Second'], 't.change': ['Изменение', 'Change'],
    't.firstAcc': ['Точность, первая', 'First accuracy'], 't.secondAcc': ['Точность, вторая', 'Second accuracy'], 't.cellTip': ['балл (верно / вопросов)', 'score (correct / questions)'],
    't.score': ['Балл', 'Score'], 't.openReview': ['Открыть разбор', 'Open review'], 't.pp': ['п.п.', 'pp'], 't.bySection': ['По разделам', 'By section'],
    't.cmpNote': ['Сравниваются попытки одного формата. Баллы с учётом штрафов за неверные ответы.', 'Attempts of the same format are compared. Scores include the wrong-answer penalty.'],
    // teacher: student page, home line, attempt review
    'tp.more': ['Подробно', 'Details'], 'tp.lastTest': ['Последний тест', 'Last test'], 'tp.weak3': ['Слабые темы', 'Weakest topics'], 'tp.weakTip': ['Три темы с самым низким освоением (0–100)', 'Three topics with the lowest mastery (0–100)'],
    'tp.trend': ['Динамика', 'Trend'], 'tp.trendOf': ['баллы из 50: первые {k} против последних {k} тестов', 'score out of 50: first {k} vs last {k} tests'], 'tp.trendNeed': ['нужно минимум 2 завершённых теста', 'needs at least 2 finished tests'],
    'tp.tests': ['Завершённых тестов', 'Finished tests'], 'tp.attemptsAll': ['попыток всего {n}', '{n} attempts in all'], 'tp.questions': ['Вопросов в тестах', 'Questions in tests'], 'tp.answersStored': ['разобрано ответов: {n}', 'answers analysed: {n}'], 'tp.totalTime': ['Время за тестами', 'Total time in tests'],
    'tp.weakTitle': ['Слабые места', 'Weak spots'], 'tp.weakNote': ['Сначала самое слабое: освоение 0–100 (чем ниже, тем хуже). Показаны только группы, где были ошибки или пропуски и хотя бы 2 ответа.', 'Weakest first: mastery 0–100 (lower is worse). Only groups with at least 2 answers and at least one mistake or blank are shown.'],
    'tp.weakTopics': ['Темы', 'Topics'], 'tp.weakTypes': ['Типы вопросов', 'Question types'], 'tp.qType': ['Тип вопроса', 'Question type'], 'tp.noWeak': ['Пока нечего ранжировать.', 'Nothing to rank yet.'], 'tp.noTags': ['без повторяющейся ошибки', 'no recurring mistake'],
    'tp.accNN': ['Верно / всего', 'Correct / total'], 'tp.avgSec': ['Сек. на вопрос', 'Avg sec'], 'tp.topMist': ['Главные ошибки', 'Top mistakes'], 'tp.assignTrain': ['Дать задание по теме', 'Assign this topic'], 'tp.assigned': ['Назначено', 'Assigned'],
    'tp.assignedMsg': ['Задание «{t}» (10 вопросов) создано для ученика. Оно появится у него на странице прогресса.', 'Assignment "{t}" (10 questions) created for this student. It shows on his progress page.'], 'tp.asgNote': ['Тренировка по слабой теме', 'Practice on a weak topic'],
    'tp.secTitle': ['Разделы теста', 'Test sections'], 'tp.acc': ['Точность', 'Accuracy'], 'tp.blankRate': ['Пропуски', 'Blank rate'], 'tp.pointsSum': ['Баллов', 'Points'], 'tp.penLost': ['Штраф за неверные', 'Lost to wrong answers'],
    'tp.penTip': ['Баллы, снятые за неверные ответы: −0,2 при 5 вариантах, −0,33 при 3', 'Points removed by wrong answers: −0.2 with 5 options, −0.33 with 3'], 'tp.hint': ['Подсказка', 'Hint'],
    'tp.guessHurts': ['Угадывание не окупается: неверных больше, чем пропусков, а ответ в среднем почти ничего не даёт. Лучше пропускать сомнительные.', 'Guessing does not pay: more wrong than blank answers, and an answer earns almost nothing. Better skip the doubtful ones.'],
    'tp.byDiff': ['Точность по уровням сложности (в скобках число ответов)', 'Accuracy by difficulty level (answers in brackets)'],
    'tp.sortBy': ['Сортировка:', 'Sort by:'], 'tp.sSec': ['по разделам', 'by section'], 'tp.sMastery': ['по освоению', 'by mastery'], 'tp.sAcc': ['по точности', 'by accuracy'], 'tp.sTime': ['по времени', 'by time'],
    'tp.mistTitle': ['Типичные ошибки', 'Typical mistakes'], 'tp.mistNote': ['Все метки ошибок. Нажмите строку, чтобы увидеть эти вопросы.', 'Every mistake tag. Click a row to list those questions.'], 'tp.diagnosis': ['Что это значит', 'Diagnosis'], 'tp.lastSeen': ['Последний раз', 'Last seen'], 'tp.showQs': ['Вопросы', 'Questions'],
    'tp.errTitle': ['Все ошибки ученика', 'All of the student\'s mistakes'], 'tp.errNote': ['Каждый неверный или пропущенный вопрос из всех попыток, новые сверху. Нажмите строку: откроется вопрос с рисунком или текстом, ответ ученика и верный, решение.', 'Every wrong or skipped question across all attempts, newest first. Click a row to open the question with its figure or passage, the student\'s answer and the right one, and the solution.'],
    'tp.any': ['все', 'any'], 'tp.kind': ['Вид', 'Kind'], 'tp.tag': ['Метка ошибки', 'Mistake tag'], 'tp.lv': ['Ур.', 'Lv'], 'tp.result': ['Результат', 'Result'],
    'tp.errCount': ['Показано {a} из {b} (всего ошибок: {c})', 'Showing {a} of {b} (all mistakes: {c})'], 'tp.showMore': ['Показать ещё {n}', 'Show {n} more'], 'tp.noErrors': ['Под фильтр ничего не подходит.', 'Nothing matches the filters.'], 'tp.noRebuild': ['Не удалось восстановить вопрос по записи попытки.', 'Could not rebuild the question from the attempt record.'],
    'tp.timeS': ['Время, с', 'Time, s'], 'tp.slowQTitle': ['Вопросы, на которые ушло больше двух средних по разделу', 'Questions that took over twice the section average'], 'tp.slowQNote': ['Самые долгие сверху.', 'Slowest first.'], 'tp.noSlowQ': ['Таких вопросов нет.', 'No such questions.'], 'tp.moreSlow': ['…и ещё {n}', '…and {n} more'],
    'tp.screensTitle': ['Время по экранам (официальный формат)', 'Time per screen (official format)'], 'tp.screensNote': ['В официальном тесте по 3 вопроса на экране, возвращаться нельзя. Норма: 4:30 на экран (90 секунд на вопрос).', 'The official test shows 3 questions per screen with no way back. Pace: 4:30 per screen (90 seconds a question).'],
    'tp.screens': ['Экранов', 'Screens'], 'tp.avgScreen': ['В среднем на экран', 'Average per screen'], 'tp.slowest': ['Самый долгий', 'Slowest'], 'tp.over45': ['Дольше 4:30', 'Over 4:30'], 'tp.screenN': ['экран {n}: {t}', 'screen {n}: {t}'],
    'tp.procTitle': ['Нарушения режима теста', 'Test-conditions violations'], 'tp.timeline': ['События (время от начала)', 'Events (time from start)'], 'tp.noViol': ['Потери фокуса и выходов из полноэкранного режима не зафиксировано.', 'No lost focus or full-screen exits recorded.'],
    'tp.nbTitle': ['Тетрадь ошибок', 'Mistake notebook'], 'tp.nbNote': ['Неверный ответ попадает в тетрадь со сроком 3 дня; два верных ответа подряд закрывают запись.', 'A wrong answer enters the notebook due in 3 days; two correct answers in a row close it.'],
    'tp.nbTotals': ['Открыто {o}, просрочено {d}, закрыто {r}.', 'Open {o}, overdue {d}, resolved {r}.'], 'tp.nbOpen': ['Открыто', 'Open'], 'tp.nbOver': ['Просрочено', 'Overdue'], 'tp.nbNext': ['Ближайший срок', 'Next due'], 'tp.nbDone': ['Закрыто', 'Resolved'], 'tp.nbEmpty': ['В тетради пока нет записей.', 'No notebook entries yet.'],
    'rv.noEvents': ['События окна: нет (потерь фокуса и выходов из полного экрана не было).', 'Window events: none (no lost focus or full-screen exits).'], 'rv.sinceStart': ['От начала', 'From start'], 'rv.clock': ['Время суток', 'Clock time'], 'rv.event': ['Событие', 'Event'],
    'rv.teachLine': ['Подсказок использовано: {h}. Отмечено флажком: {f}. Заметок ученика: {n}.', 'Hints used: {h}. Flagged: {f}. Student notes: {n}.'], 'rv.screens': ['Время по экранам', 'Time per screen'], 'rv.screen': ['Экран', 'Screen'], 'rv.questionsCol': ['Вопросы', 'Questions'],
    'home.formats': ['Короткие тесты и другие форматы', 'Short tests and other formats'], 'home.formatsSub': ['Если нет времени на полный экзамен: короткие тесты построены так же, с таймером.', 'No time for the full exam? Short tests are built the same way, with a timer.'],
    'home.nbNow': ['Разобрать сейчас', 'Practise now'], 'home.nbEmptyGo': ['Пройти короткий тест', 'Take a short test'], 'home.masteryOpt': ['уровень {p}%', 'level {p}%'],
    'home.sec.math': ['Математика', 'Mathematics'], 'home.sec.reading': ['Чтение', 'Reading'], 'home.sec.numerical': ['Таблицы и графики', 'Tables and charts'], 'home.sec.critical': ['Логика', 'Logic'],
    'rv.acc2': ['Точность {p}%', 'Accuracy {p}%'], 'rv.ofCorrect': ['из {n} верно', 'of {n} correct'],
    'rv.repeat': ['Повторить ошибки этого теста', 'Repeat this test\'s mistakes'], 'rv.repeatSub': ['Новые задачи тех же типов, что вы решили неверно или пропустили.', 'New questions of the same types as the ones you got wrong or skipped.'],
    'cab.predictedSub': ['Оценка по всем вашим ответам: сколько баллов из 50 вы получили бы, если бы писали экзамен сегодня.', 'Based on all your answers: the score out of 50 you would get if you sat the exam today.'],
    'cab.thrSub': ['Порог 17 из 50 — балл, на который ориентируется подготовка.', 'The pass mark of 17 out of 50 is the score this preparation aims for.'],
    'cab.weakSub': ['Темы, где вы ошибаетесь чаще всего. Число справа — уровень знания от 0 до 100. Кнопка запускает тренировку из 10 вопросов.', 'The topics where you go wrong most. The number is your knowledge level, 0 to 100. The button starts a 10-question practice.'],
    'cab.level': ['уровень {n}%', 'level {n}%'],
    'cab.bySectionNote': ['Баллы за вопрос — сколько в среднем приносит один ответ в разделе (верный +1, неверный −0,2, пропуск 0). Умножьте на число вопросов раздела на экзамене и получите вклад раздела в ожидаемый балл.', 'Points per question is what one answer in the section brings on average (correct +1, wrong −0.2, blank 0). Multiply by the number of questions of that section on the exam to get its contribution to the expected score.'],
    'cab.contrib': ['Вклад в балл', 'Adds to score'], 'cab.pWrong': ['Неверных', 'Wrong'], 'cab.pBlank': ['Пропусков', 'Blank'],
    'cab.masteryNote': ['Уровень знания: доля верных ответов от 0 до 100 с поправкой на сложность, свежие ответы весят больше. Пока ответов мало, значение держится около 50. Стрелка показывает изменение за последние 30 дней.', 'Knowledge level: the share of correct answers from 0 to 100, adjusted for difficulty; recent answers count more. With few answers it stays near 50. The arrow shows the change over the last 30 days.'],
    'cab.mistakesNote': ['Какие ошибки вы повторяете чаще всего и в каких темах.', 'Which mistakes you repeat most often and in which topics.'],
    'cab.mistakeSent': ['Вы {x}.', 'You {x}.'],
    'rv.secAvg': ['среднее по разделу {n} с', 'section average {n} s'], 'rv.hintUsed': ['подсказка использована', 'hint used'],
  };

  const fill = (s, v) => (v ? s.replace(/\{(\w+)\}/g, (m, k) => (v[k] === undefined ? m : v[k])) : s);
  /** BP.t(key, vars, lang): vars may be null. Missing key returns the key itself. */
  function t(key, vars, l) {
    const e = D[key]; if (!e) { if (typeof console !== 'undefined') console.warn('i18n: missing key', key); return key; }
    l = l || lang(); const x = e[l === 'en' ? 1 : 0];
    return typeof x === 'function' ? x(vars || {}) : fill(x, vars);
  }
  BP.t = t;
  BP.i18n = { lang, setLang, num, plural, ago, t, D };
})(typeof window !== 'undefined' ? (window.BP = window.BP || {}) : (globalThis.BP = globalThis.BP || {}));
