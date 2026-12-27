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
        (found ? "Caught: for " + age + " it should be " + right(age) + ", but it gave " + b[1](age) : "All tests pass, the bug is still hiding") + "</p></li>";
    }).join("");
    $("caught").textContent = caught + " / " + BUGS.length;
    $("verdict").textContent = !chosen.length ? "There are no tests. There is no news of any mistake either, and that is the most frightening part." :
      caught < BUGS.length ? "Try the numbers at the limits. Bugs live in corners." :
      chosen.length > 3 ? "All caught, with " + chosen.length + " tests. Can you do it with fewer?" : "All caught with only 3 tests! It is not possible with fewer.";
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
    [[], [], [], "We want slug(title), which turns a title into text fit for a link. The test comes before the code."],
    [[], [T1], ["NameError"], "The first test. There is no slug at all, so it fails. Seeing this failure matters, or you will not know whether the test works at all."],
    [["def slug(title):", '    return "big-sale"'], [T1], ["big-sale"], "The simplest thing that passes. Yes, it is cheating! So another test is needed."],
    [["def slug(title):", '    return "big-sale"'], [T1, T2], ["big-sale", "big-sale"], "The second example caught the cheat."],
    [["def slug(title):", "    t = title.lower()", '    return t.replace(" ", "-")'], [T1, T2], ["big-sale", "my-page"], "Now real code."],
    [["def slug(title):", "    t = title.lower()", '    return t.replace(" ", "-")'], [T1, T2, T3], ["big-sale", "my-page", "--big---sale-"], "What if somebody puts in extra spaces? A new test, and red again."],
    [["def slug(title):", "    t = title.lower().split()", '    return "-".join(t)'], [T1, T2, T3], ["big-sale", "my-page", "big-sale"], "The inside is completely changed. The first two tests are still green, so we know nothing old is broken."]
  ];
  function $(id) { return document.getElementById(id); }
  var load = Lesson.stepper(3000, function (f) {
    var bad = f.tests.filter(function (t, i) { return t[1] !== f.got[i]; }).length;
    $("code").innerHTML = f.code.length ? Lesson.lines(f.code, 0) : '<p class="none">nothing here yet</p>';
    $("code").dataset.code = f.code.join("\n");
    $("tests").innerHTML = f.tests.map(function (t, i) {
      var ok = t[1] === f.got[i];
      return '<div class="' + (ok ? "" : "now") + '"><p>slug("' + t[0] + '")</p><p><span>' + (ok ? "✓ pass" : "✗ fail") + '</span> <b data-got="' + f.got[i] + '">' + f.got[i] + "</b></p></div>";
    }).join("") || '<p class="none">nothing here yet</p>';
    $("status").textContent = f.text;
    $("opcost").textContent = !f.tests.length ? "start" : bad ? "red" : "green";
  });
  load(STEPS.map(function (s) { return { code: s[0], tests: s[1], got: s[2], text: s[3] }; }));
})();
