/* The visuals of the Small Programs lesson: peeling digits, and the sieve. */

/* ---------- peeling digits ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var TASKS = [
    ["Digit sum", 12345, function (kept, d) { return kept + d; }, function (kept, d, now) { return kept + " + " + d + " = " + now; }, function (n, r) { return "অঙ্কগুলোর যোগফল " + r + "। এক অঙ্ক চাইলে 15 নিয়ে আবার: 1 + 5 = 6।"; }],
    ["Palindrome", 1221, function (kept, d) { return kept * 10 + d; }, function (kept, d, now) { return kept + " × 10 + " + d + " = " + now; }, function (n, r) { return "উল্টো করে পেলাম " + r + ", আসলটিও " + n + "। তাই palindrome।"; }],
    ["Armstrong", 153, function (kept, d) { return kept + d * d * d; }, function (kept, d, now) { return kept + " + " + d + "³ = " + now; }, function (n, r) { return "ঘনগুলোর যোগফল " + r + ", আসলটিও " + n + "। তাই Armstrong।"; }]
  ];
  function build(t) {
    var n = t[1], kept = 0, frames = [{ n: n, off: "", kept: 0, line: "", text: "শুরু। জমা 0, হাতে " + n + "।" }];
    while (n) {
      var d = n % 10, now = t[2](kept, d);
      frames.push({ n: n, off: "", hot: true, kept: kept, line: n + " % 10 = " + d, text: "শেষ অঙ্ক " + d + " তুলে নিলাম।" });
      n = Math.floor(n / 10);
      frames.push({ n: n, off: d, kept: now, line: t[3](kept, d, now), text: n ? "জমা করলাম, আর // 10 দিয়ে অঙ্কটি ফেলে দিলাম।" : "হাতে আর কিছু নেই, loop থামল। " + t[4](t[1], now) });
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
  Lesson.tabs("cuts", ["শুরু", "2 দিয়ে", "3 দিয়ে", "5 দিয়ে", "7 দিয়ে"], function (at) {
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
    $("verdict").textContent = !at ? "১ prime নয়, তাই শুরুতেই বাদ। এবার ২-এর গুণিতক কাটুন।" : bn(STEPS[at]) + "-এর নতুন গুণিতক কাটা পড়ল " + bn(fresh) + "টি। এখনও আছে " + bn(left) + "টি।" + (at === 4 ? " পরের prime ১১, কিন্তু ১১ × ১১ = ১২১, ৬০ পেরিয়ে গেছে। তাই যা বাকি, সবই prime।" : "");
  });
})();
