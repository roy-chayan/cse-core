/* The two visuals of the Testing lesson: hunting hidden bugs with test inputs, and growing a function test by test. */

/* ---------- hunting bugs ---------- */
(function () {
  function right(age) { return age < 5 ? 0 : age < 12 ? 50 : 100; }
  // four broken versions: the line that is wrong, and what the whole function then does
  var BUGS = [
    ["if age <= 5: return 0", function (age) { return age <= 5 ? 0 : age < 12 ? 50 : 100; }],
    ["elif age <= 12: return 50", function (age) { return age < 5 ? 0 : age <= 12 ? 50 : 100; }],
    ["else: return 10", function (age) { return age < 5 ? 0 : age < 12 ? 50 : 10; }],
    ["if age < 12: … elif age < 5: …", function (age) { return age < 12 ? 50 : age < 5 ? 0 : 100; }]
  ];
  var AGES = [1, 3, 4, 5, 8, 11, 12, 30, 60], chosen = [3, 8, 30];
  function $(id) { return document.getElementById(id); }
  function draw() {
    var caught = 0;
    $("bugs").innerHTML = BUGS.map(function (b, i) {
      var age = chosen.find(function (a) { return b[1](a) !== right(a); }), found = age !== undefined;
      if (found) caught++;
      return '<li class="' + (found ? "caught" : "") + '"><code>' + b[0].replace(/</g, "&lt;") + "</code><p>" +
        (found ? "ধরা পড়ল: " + age + " দিলে হওয়ার কথা " + right(age) + ", এলো " + b[1](age) : "সব test পাস, bug লুকিয়েই আছে") + "</p></li>";
    }).join("");
    $("caught").textContent = caught + " / " + BUGS.length;
    $("verdict").textContent = !chosen.length ? "কোনো test নেই। কোনো ভুলের খবরও নেই, আর সেটিই সবচেয়ে ভয়ের।" :
      caught < BUGS.length ? "সীমার সংখ্যাগুলো চেষ্টা করুন। Bug থাকে কোণে।" :
      chosen.length > 3 ? "সব ধরা পড়েছে, " + chosen.length + "টি test দিয়ে। আরও কমে পারবেন?" : "মাত্র 3টি test-এ সব ধরা! এর কমে সম্ভব নয়।";
    document.querySelectorAll("#ages button").forEach(function (b) { b.setAttribute("aria-pressed", chosen.indexOf(Number(b.textContent)) >= 0); });
  }
  $("ages").innerHTML = AGES.map(function (a) { return '<button type="button">' + a + "</button>"; }).join("");
  $("ages").addEventListener("click", function (e) {
    var b = e.target.closest("button"), age;
    if (!b) return;
    age = Number(b.textContent);
    chosen = AGES.filter(function (a) { return a === age ? chosen.indexOf(a) < 0 : chosen.indexOf(a) >= 0; });
    draw();
  });
  draw();
})();

/* ---------- test first ---------- */
(function () {
  var T1 = ["Big Sale", "big-sale"], T2 = ["My Page", "my-page"], T3 = ["  Big   Sale ", "big-sale"];
  // the code at that moment, the tests, what each test gives, what happened
  var STEPS = [
    [[], [], [], "চাই slug(title), যা শিরোনামকে link-এর উপযোগী লেখা বানাবে। Code লেখার আগে test।"],
    [[], [T1], ["NameError"], "প্রথম test। slug বলে কিছু নেই-ই, তাই ফেল। এই ফেল দেখাটা জরুরি, নইলে জানবেন না test-টি আদৌ কাজ করে।"],
    [["def slug(title):", '    return "big-sale"'], [T1], ["big-sale"], "সবচেয়ে সহজ যা পাস করায়। হ্যাঁ, এটি ফাঁকি! তাই আরেকটি test দরকার।"],
    [["def slug(title):", '    return "big-sale"'], [T1, T2], ["big-sale", "big-sale"], "দ্বিতীয় উদাহরণেই ফাঁকি ধরা পড়ল।"],
    [["def slug(title):", "    t = title.lower()", '    return t.replace(" ", "-")'], [T1, T2], ["big-sale", "my-page"], "এবার সত্যিকারের code।"],
    [["def slug(title):", "    t = title.lower()", '    return t.replace(" ", "-")'], [T1, T2, T3], ["big-sale", "my-page", "--big---sale-"], "কেউ বাড়তি ফাঁকা ঘর দিলে? নতুন test, আবার লাল।"],
    [["def slug(title):", "    t = title.lower().split()", '    return "-".join(t)'], [T1, T2, T3], ["big-sale", "my-page", "big-sale"], "ভেতরটা পুরো বদলে গেল। আগের দুটি test এখনো সবুজ, তাই জানি পুরোনো কিছু ভাঙেনি।"]
  ];
  function $(id) { return document.getElementById(id); }
  var load = Lesson.stepper(3000, function (f) {
    var bad = f.tests.filter(function (t, i) { return t[1] !== f.got[i]; }).length;
    $("code").innerHTML = f.code.length ? Lesson.lines(f.code, 0) : '<p class="none">এখনো কিছু নেই</p>';
    $("code").dataset.code = f.code.join("\n");
    $("tests").innerHTML = f.tests.map(function (t, i) {
      var ok = t[1] === f.got[i];
      return '<div class="' + (ok ? "" : "now") + '"><p>slug("' + t[0] + '")</p><p><span>' + (ok ? "✓ পাস" : "✗ ফেল") + '</span> <b data-got="' + f.got[i] + '">' + f.got[i] + "</b></p></div>";
    }).join("") || '<p class="none">এখনো কিছু নেই</p>';
    $("status").textContent = f.text;
    $("opcost").textContent = !f.tests.length ? "শুরু" : bad ? "লাল" : "সবুজ";
  });
  load(STEPS.map(function (s) { return { code: s[0], tests: s[1], got: s[2], text: s[3] }; }));
})();
