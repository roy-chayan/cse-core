/* The two visuals of the Normalization lesson: splitting a table step by step, and what goes wrong without it. */

/* ---------- from one messy table to three clean ones ---------- */
(function () {
  // roll, course, grade
  var TAKEN = [[1, "NET", "A"], [1, "DB", "B"], [2, "NET", "B"], [3, "OS", "A"], [3, "NET", "A"]];
  var TEACHER = { NET: "Karim", DB: "Karim", OS: "Mita" };
  var FORMS = ["Messy", "1NF", "2NF", "3NF"];
  var NOTES = [
    "Several courses in one cell. To find or change one, you must cut up the text.",
    "One value in a cell. But teacher and phone are written again and again, because they are facts about the course, not about the roll.",
    "The course facts are in their own table. But Karim teaches two courses, so the phone is there twice.",
    "The teacher facts are separate too. Everything is now in exactly one place."
  ];
  var form = 0, changed = 0;
  function $(id) { return document.getElementById(id); }

  // The tables of one form. phone(teacher) is called once for every place a phone number is stored.
  function tables(phone) {
    function full(t) { return [t[0], t[1], TEACHER[t[1]], phone(TEACHER[t[1]]), t[2]]; }
    var courses = ["NET", "DB", "OS"];
    if (form === 0) return [["registrations", ["roll", "courses"], [1, 2, 3].map(function (roll) {
      return [roll, TAKEN.filter(function (t) { return t[0] === roll; }).map(function (t) { return full(t).slice(1).join(" "); }).join(", ")];
    }), 1]];
    if (form === 1) return [["registrations", ["roll", "course", "teacher", "phone", "grade"], TAKEN.map(full), 3]];
    if (form === 2) return [["registrations", ["roll", "course", "grade"], TAKEN], ["courses", ["course", "teacher", "phone"], courses.map(function (c) { return [c, TEACHER[c], phone(TEACHER[c])]; }), 2]];
    return [["registrations", ["roll", "course", "grade"], TAKEN], ["courses", ["course", "teacher"], courses.map(function (c) { return [c, TEACHER[c]]; })], ["teachers", ["teacher", "phone"], ["Karim", "Mita"].map(function (t) { return [t, phone(t)]; }), 1]];
  }
  function draw() {
    var places = 0;
    var list = tables(function (teacher) {
      if (teacher !== "Karim") return "018";
      places++;
      return places <= changed ? "019" : "017";
    });
    $("tables").innerHTML = list.map(function (t) {
      return Lesson.sheet(t[0], t[1], t[2], function (r, k) { return k === t[3] && /017|019/.test(t[2][r][k]) ? /017/.test(t[2][r][k]) ? "now" : "seen" : ""; });
    }).join("");
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.op) === form); });
    $("status").textContent = !changed ? NOTES[form] :
      changed < places ? "The database now has two numbers for Karim, 017 and 019. Nobody can tell by looking which is right. Places left: " + (places - changed) + "." :
      places === 1 ? "One change and the work is done. There is no chance of a mistake." : "Changed everywhere. Changes needed: " + places + ". If you had missed one, a mistake would have stayed.";
    $("opcost").textContent = places;
    $("change").disabled = changed === places;
    $("undo").disabled = !changed;
  }
  $("ops").innerHTML = FORMS.map(function (f, i) { return '<button type="button" data-op="' + i + '">' + f + "</button>"; }).join("");
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { form = Number(b.dataset.op); changed = 0; draw(); }
  });
  $("change").addEventListener("click", function () { changed++; draw(); });
  $("undo").addEventListener("click", function () { changed = 0; draw(); });
  draw();
})();

/* ---------- the three kinds of trouble ---------- */
(function () {
  var HEAD = ["roll", "course", "teacher", "phone"];
  var ROWS = [[1, "NET", "Karim", "017"], [2, "NET", "Karim", "017"], [3, "OS", "Mita", "018"]];
  var TROUBLES = [
    ["Change", [[1, "NET", "Karim", "019"], ROWS[1], ROWS[2]], function (r, k) { return r < 2 && k === 3 ? "now" : ""; }, "Update anomaly: one row was changed, another was missed. One person now has two numbers."],
    ["Add", ROWS.concat([[null, "AI", "Rafi", "016"]]), function (r) { return r === 3 ? "now" : ""; }, "Insert anomaly: a new course AI has opened, but nobody has taken it yet. A row cannot be kept without a roll, so there is no place to write about the course."],
    ["Delete", ROWS, function (r) { return r === 2 ? "gone" : ""; }, "Delete anomaly: roll 3 left the course and the row was deleted. With it went the fact that Mita teaches OS, and Mita’s phone too."]
  ];
  function $(id) { return document.getElementById(id); }
  $("troubles").innerHTML = TROUBLES.map(function (t, i) { return '<button type="button" data-v="' + i + '">' + t[0] + "</button>"; }).join("");
  function draw(i) {
    var t = TROUBLES[i];
    $("trouble").innerHTML = Lesson.sheet("registrations", HEAD, t[1], t[2]);
    $("verdict").textContent = t[3];
    document.querySelectorAll("#troubles button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.v) === i); });
  }
  $("troubles").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) draw(Number(b.dataset.v));
  });
  draw(0);
})();
