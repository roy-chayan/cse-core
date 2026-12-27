/* The visuals of the Software Quality lesson: matching complaints to qualities, and counting function points. */

/* ---------- complaints and qualities ---------- */
Lesson.quiz("What is really missing in this complaint?", "Right.", {
  function: ["Functional suitability", "Think again. The very thing that is needed is not there."],
  speed: ["Performance", "Think again. It works, but how long does it take?"],
  trust: ["Reliability", "Think again. It works today and not tomorrow."],
  use: ["Usability", "Think again. The trouble is not the machine’s but the person’s."],
  safe: ["Security", "Think again. Somebody is seeing what they should not."],
  change: ["Maintainability", "Think again. Whose trouble is it, the user’s or the developer’s?"]
}, [
  ["On the first of the month, a report takes ten minutes.", "speed", "The result is right, but it is slow under load. A load test would have caught it."],
  ["It shuts down by itself once a week.", "trust", "It is measured by how long it runs between stops (MTBF) and how fast it comes back (MTTR)."],
  ["A new employee cannot find the loan form in three days.", "use", "The feature is there, but hard to find."],
  ["Change the number in the URL, and you see someone else’s account.", "safe", "Permission was not checked. Such a test is needed before buying."],
  ["To change the interest rate you must touch 40 files.", "change", "One rule should have been in one place."],
  ["It cannot work out farm loans at all, and that is what was needed.", "function", "Checking against the list of needs would have caught it earlier."]
]);

/* ---------- counting function points ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var bn = Lesson.bn, ROWS = [["Input", 6, 4, "Add a book, add a member, lend, return, fine, change. What the user puts in."], ["Output", 4, 5, "Monthly report, receipt, overdue letter, list. What comes out after calculation."], ["Inquiry", 5, 4, "Is the book in, and who has it? Only looking, no calculation."], ["Internal file", 4, 10, "Books, members, loans, fines. Data kept inside."], ["Interface", 1, 7, "The university’s student list. Another system’s data, only read."]];
  var load = Lesson.stepper(2200, function (n) {
    var sum = 0;
    $("points").innerHTML = ROWS.map(function (r, i) {
      if (i <= n) sum += r[1] * r[2];
      return '<p class="' + (i === n ? "now" : i < n ? "past" : "") + '"><strong>' + r[0] + "</strong><span>" + r[1] + " × " + r[2] + "</span><b>" + (i <= n ? r[1] * r[2] : "") + "</b></p>";
    }).join("");
    $("status").textContent = n < 0 ? "Five kinds of things are counted. Each has a weight, taking average complexity." : ROWS[n][3];
    $("opcost").textContent = bn(sum) + " UFP";
  });
  load([-1, 0, 1, 2, 3, 4]);
})();
