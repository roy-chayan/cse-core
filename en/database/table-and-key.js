/* The two visuals of the Table and Key lesson: a database that refuses wrong rows, and choosing a key. */

/* ---------- a database with rules ---------- */
(function () {
  var NAMES = ["Mita", "Jamal", "Nila", "Sumon", "Tania", "Rafi"];
  var depts, students, made;
  function $(id) { return document.getElementById(id); }
  // Each try gives a new row, made so that it breaks one rule (or none).
  var TRIES = [
    ["A good row", function () {
      var name = NAMES[made++ % NAMES.length], id = 1;
      students.forEach(function (s) { id = Math.max(id, s[0] + 1); });
      return [id, name, name.toLowerCase() + id + "@ex.com", depts[0][0]];
    }],
    ["Same id", function () { return [students[0][0], "Mita", "mita@ex.com", 1]; }],
    ["No name", function () { return [90, null, "x@ex.com", 1]; }],
    ["Same email", function () { return [90, "Mita", students[0][2], 1]; }],
    ["Department 9", function () { return [90, "Mita", "mita@ex.com", 9]; }]
  ];
  $("tries").innerHTML = TRIES.map(function (t, i) { return '<button type="button" data-v="' + i + '">' + t[0] + "</button>"; }).join("") + '<button type="button" data-v="drop">Delete department 1</button>';

  // The rules, checked in this order. Gives [what is wrong, marked student cells, marked dept cells], or null when the row is fine.
  function wrong(row) {
    function same(k) { return students.map(function (s, i) { return s[k] === row[k] ? i + ":" + k : ""; }); }
    if (row[1] === null) return ["NOT NULL: the name may not be empty.", [], []];
    if (same(0).join("")) return ["PRIMARY KEY: id " + row[0] + " already belongs to someone.", same(0), []];
    if (same(2).join("")) return ["UNIQUE: this email belongs to someone else.", same(2), []];
    if (!depts.some(function (d) { return d[0] === row[3]; })) return ["FOREIGN KEY: the dept table has no id " + row[3] + ".", [], depts.map(function (d, i) { return i + ":0"; })];
    return null;
  }
  function draw(command, text, sMark, dMark) {
    function has(list) { return function (r, c) { return (list || []).indexOf(r + ":" + c) >= 0 ? "now" : ""; }; }
    $("tables").innerHTML = Lesson.sheet("student", ["id", "name", "email", "dept"], students, has(sMark)) + Lesson.sheet("dept", ["id", "name"], depts, has(dMark));
    $("command").textContent = command;
    $("status").textContent = text;
    $("opcost").textContent = students.length;
  }
  function start() {
    depts = [[1, "CSE"], [2, "EEE"]];
    students = [[1, "Rina", "rina@ex.com", 1], [2, "Karim", "karim@ex.com", 2]];
    made = 0;
    draw("–", "Choose a button.");
  }
  function quote(v) { return v === null ? "NULL" : typeof v === "number" ? v : "'" + v + "'"; }
  $("tries").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.v === "drop") {
      var used = students.map(function (s, i) { return s[3] === 1 ? i + ":3" : ""; });
      return draw("DELETE FROM dept WHERE id = 1", "Sent back. FOREIGN KEY: this department still has students. If it is deleted, where will they go?", used, ["0:0"]);
    }
    var row = TRIES[b.dataset.v][1](), problem = wrong(row), command = "INSERT INTO student VALUES (" + row.map(quote).join(", ") + ")";
    if (problem) return draw(command, "Sent back. " + problem[0], problem[1], problem[2]);
    if (students.length === 6) return draw(command, "No rule is against it, but there is no more room to show it here. Please restart.");
    students.push(row);
    var last = students.length - 1;
    draw(command, "Taken. All the rules are satisfied.", [last + ":0", last + ":1", last + ":2", last + ":3"]);
  });
  $("reset").addEventListener("click", start);
  start();
})();

/* ---------- choosing a key ---------- */
(function () {
  var HEAD = ["id", "roll", "batch", "name"];
  var ROWS = [[1, 1, 2025, "Rina"], [2, 2, 2025, "Karim"], [3, 3, 2025, "Mita"], [4, 1, 2026, "Karim"], [5, 2, 2026, "Nila"]];
  var CHOICES = [["name", [3]], ["roll", [1]], ["batch", [2]], ["roll + batch", [1, 2]], ["id", [0]]];
  function $(id) { return document.getElementById(id); }
  $("keys").innerHTML = CHOICES.map(function (c, i) { return '<button type="button" data-v="' + i + '">' + c[0] + "</button>"; }).join("");
  function draw(i) {
    var cols = CHOICES[i][1], values = ROWS.map(function (r) { return cols.map(function (c) { return r[c]; }).join(", "); });
    var twice = values.filter(function (v, k) { return values.indexOf(v) !== k; });
    $("people").innerHTML = Lesson.sheet("student", HEAD, ROWS, function (r, c) {
      return cols.indexOf(c) < 0 ? "" : values[r] === twice[0] ? "now" : "seen";
    });
    document.querySelectorAll("#keys button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.v) === i); });
    var n = values.filter(function (v) { return v === twice[0]; }).length;
    $("verdict").textContent = twice.length
      ? "It will not do. " + CHOICES[i][0] + " “" + twice[0] + "” is in " + n + " rows, so nobody can tell whom you want."
      : cols.length > 1 ? "It will do. In one batch a roll belongs to one student only, so the two together are different for everyone." : "It will do. It was made only to identify, and has no reason ever to change.";
  }
  $("keys").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) draw(Number(b.dataset.v));
  });
  draw(1);
})();

/* ---------- deleting a parent row ---------- */
(function () {
  var ALL = "department        student\n1  CSE            1  Rina   1\n2  EEE            2  Karim  1\n                  3  Mita   2", CUT = "DELETE FROM department\nWHERE id = 1;\n\n";
  var RULES = [
    ["Before", ALL, "Rina and Karim are in CSE, Mita is in EEE. The last column is the foreign key."],
    ["RESTRICT", CUT + "Error: FOREIGN KEY\nconstraint failed\n\n" + ALL, "It was not deleted. First move Rina and Karim somewhere else, then try again."],
    ["CASCADE", CUT + "department        student\n2  EEE            3  Mita   2", "CSE went, and Rina and Karim went with it. One DELETE, three rows."],
    ["SET NULL", CUT + "department        student\n2  EEE            1  Rina   NULL\n                  2  Karim  NULL\n                  3  Mita   2", "CSE went. Rina and Karim are still there, but now they have no department."]
  ];
  Lesson.tabs("ondelete", RULES.map(function (r) { return r[0]; }), function (i) {
    document.getElementById("ondelete-out").textContent = RULES[i][1];
    document.getElementById("ondelete-say").textContent = RULES[i][2];
  });
})();
