/* The visuals of the Small Programs lesson: peeling digits, and the sieve. */

/* ---------- peeling digits ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var TASKS = [
    ["Digit sum", 12345, function (kept, d) { return kept + d; }, function (kept, d, now) { return kept + " + " + d + " = " + now; }, function (n, r) { return "The digits add up to " + r + ". To get one digit, take 15 again: 1 + 5 = 6."; }],
    ["Palindrome", 1221, function (kept, d) { return kept * 10 + d; }, function (kept, d, now) { return kept + " × 10 + " + d + " = " + now; }, function (n, r) { return "Reversed, we got " + r + ", and the original is " + n + " too. So it is a palindrome."; }],
    ["Armstrong", 153, function (kept, d) { return kept + d * d * d; }, function (kept, d, now) { return kept + " + " + d + "³ = " + now; }, function (n, r) { return "The cubes add up to " + r + ", and the original is " + n + " too. So it is an Armstrong number."; }]
  ];
  function build(t) {
    var n = t[1], kept = 0, frames = [{ n: n, off: "", kept: 0, line: "", text: "Start. Kept 0, in hand " + n + "." }];
    while (n) {
      var d = n % 10, now = t[2](kept, d);
      frames.push({ n: n, off: "", hot: true, kept: kept, line: n + " % 10 = " + d, text: "Picked up the last digit, " + d + "." });
      n = Math.floor(n / 10);
      frames.push({ n: n, off: d, kept: now, line: t[3](kept, d, now), text: n ? "Kept it, and dropped the digit with // 10." : "Nothing left in hand, so the loop stops. " + t[4](t[1], now) });
      kept = now;
    }
    return frames;
  }
  var load = Lesson.stepper(1800, function (f) {
    var ds = f.n ? String(f.n).split("") : [];
    $("peel").innerHTML = '<div class="squares">' + (ds.length ? Lesson.squares(ds.map(function (d, i) { return [d, f.hot && i === ds.length - 1 ? "now" : "seen"]; })) : Lesson.squares([["0", "lost"]])) + '</div><p>' + (f.line || " ") + "</p>";
    $("status").textContent = f.text;
    $("opcost").textContent = f.kept;
  });
  Lesson.tabs("tasks", TASKS.map(function (t) { return t[0]; }), function (i) { load(build(TASKS[i])); });
})();

/* ---------- the sieve ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var STEPS = [0, 2, 3, 5, 7];
  Lesson.tabs("cuts", ["Start", "By 2", "By 3", "By 5", "By 7"], function (at) {
    var left = 0, fresh = 0, html = "";
    for (var n = 1; n <= 60; n++) {
      var by = 0;
      if (n > 1) STEPS.slice(1, at + 1).some(function (p) { if (n % p === 0 && n !== p) { by = p; return true; } });
      var out = n === 1 || by, now = by === STEPS[at] && by;
      if (!out) left++;
      if (now) fresh++;
      html += '<span class="' + (now ? "now" : out ? "out" : n === STEPS[at] ? "by" : "") + '">' + n + "</span>";
    }
    $("sieve").innerHTML = html;
    var bn = Lesson.bn;
    $("verdict").textContent = !at ? "1 is not a prime, so it is out from the start. Now cross out the multiples of 2." : bn(STEPS[at]) + ": new multiples crossed out, " + bn(fresh) + ". Still standing, " + bn(left) + "." + (at === 4 ? " The next prime is 11, but 11 × 11 = 121 is past 60. So everything left is prime." : "");
  });
})();
