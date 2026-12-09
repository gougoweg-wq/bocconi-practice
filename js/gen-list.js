/* THE single list of question-template files (js/gen/<name>.js). Add every new generator file here.
   tools/smoke-ui.js fails if this list and the js/gen directory differ. Loaded synchronously by document.write. */
(function () {
  var files = ['algebra', 'analytic', 'argument', 'counting', 'critical', 'equations', 'explog', 'functions', 'geometry', 'numbers', 'numerical', 'numerical2', 'probability', 'problems', 'puzzles', 'reading', 'reading_business', 'reading_economy', 'reading_environment', 'reading_history', 'reading_science', 'reading_tech', 'reading_urban', 'sequences', 'sets', 'statistics', 'trig'];
  if (typeof document !== 'undefined') files.forEach(function (n) { document.write('<script src="js/gen/' + n + '.js"><\/script>'); });
  else globalThis.BP_GEN_FILES = files;
  if (typeof window !== 'undefined') window.BP_GEN_FILES = files;
})();
