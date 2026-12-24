/* The visuals of the Backup and Disaster Recovery lesson: one week of tapes, and choosing a second site. */

/* ---------- one week of tapes ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var DAYS = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu"], NEW = [100, 5, 8, 4, 6, 7], bn = Lesson.bn, METHODS = ["Full", "Differential", "Incremental"], at = 0;
  function size(m, d) { return m === 0 || d === 0 ? 100 : m === 2 ? NEW[d] : NEW.slice(1, d + 1).reduce(function (a, b) { return a + b; }, 0); }
  function needed(m, d) { return m === 0 ? d === 5 : m === 1 ? d === 0 || d === 5 : true; }
  var load = Lesson.stepper(1800, function (n) {
    var total = 0, crash = n === 6;
    $("tapes").innerHTML = DAYS.map(function (day, d) {
      var gb = size(at, d), done = d <= n;
      if (done) total += gb;
      return '<p class="' + (crash ? needed(at, d) ? "now" : "spare" : d === n ? "now" : done ? "past" : "") + '"><strong>' + day + '</strong><span><i style="width:' + (done ? Math.max(gb, 2) : 0) + '%"></i></span><b>' + (done ? gb + " GB" : "") + "</b></p>";
    }).join("");
    $("status").textContent = n < 0 ? "It starts on Saturday. There are 100 GB of data in all, and a little changes every day." : crash ? "The disk broke on Friday morning! To restore you need " + ["only Thursday’s.", "Saturday’s full one, and Thursday’s.", "Saturday’s full one, then Sunday to Thursday, one after another."][at]
      : n === 0 ? "The first night every method copies all of it." : ["The whole 100 GB again. GB that had really changed: " + bn(NEW[n]) + ".", "All that has changed since Saturday, again: " + bn(size(1, n)) + " GB.", "Only today’s changes: " + bn(NEW[n]) + " GB."][at];
    $("opcost").textContent = bn(total) + " GB";
  });
  Lesson.tabs("methods", METHODS, function (i) { at = i; load([-1, 0, 1, 2, 3, 4, 5, 6]); });
})();

/* ---------- choosing a second site ---------- */
Lesson.quiz("How long can it be down? How much can be lost?", "Right.", {
  hot: ["Hot site", "Think again. Being down even a few minutes does great harm."],
  warm: ["Warm site", "Think again. A few hours are fine, but not a few days."],
  cold: ["Cold site", "Think again. Is anybody harmed by a few days’ delay?"]
}, [
  ["ATM and card transactions. RPO nearly zero, RTO 5 minutes.", "hot", "Every transaction is written in the second place at the same time."],
  ["Office email. RPO one day, RTO 8 hours.", "warm", "The machines are ready, so last night’s backup can be loaded and started."],
  ["Scans of old papers from 2010. RTO two weeks.", "cold", "Keeping machines always running for this is a needless cost."],
  ["Sending money in a mobile app. RTO 10 minutes.", "hot", "In ten minutes there is no time to bring machines or load data, it must already be running."]
]);
