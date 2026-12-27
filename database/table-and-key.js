/* The two visuals of the Table and Key lesson: a database that refuses wrong rows, and choosing a key. */

/* ---------- a database with rules ---------- */
(function () {
  var NAMES = ["Mita", "Jamal", "Nila", "Sumon", "Tania", "Rafi"];
  var depts, students, made;
  function $(id) { return document.getElementById(id); }
  // Each try gives a new row, made so that it breaks one rule (or none).
  var TRIES = [
    ["ঠিকঠাক row", function () {
      var name = NAMES[made++ % NAMES.length], id = 1;
      students.forEach(function (s) { id = Math.max(id, s[0] + 1); });
      return [id, name, name.toLowerCase() + id + "@ex.com", depts[0][0]];
    }],
    ["একই id", function () { return [students[0][0], "Mita", "mita@ex.com", 1]; }],
    ["নাম ছাড়া", function () { return [90, null, "x@ex.com", 1]; }],
    ["একই email", function () { return [90, "Mita", students[0][2], 1]; }],
    ["বিভাগ 9", function () { return [90, "Mita", "mita@ex.com", 9]; }]
  ];
  $("tries").innerHTML = TRIES.map(function (t, i) { return '<button type="button" data-v="' + i + '">' + t[0] + "</button>"; }).join("") + '<button type="button" data-v="drop">বিভাগ 1 মুছুন</button>';

  // The rules, checked in this order. Gives [what is wrong, marked student cells, marked dept cells], or null when the row is fine.
  function wrong(row) {
    function same(k) { return students.map(function (s, i) { return s[k] === row[k] ? i + ":" + k : ""; }); }
    if (row[1] === null) return ["NOT NULL: নাম ফাঁকা রাখা যাবে না।", [], []];
    if (same(0).join("")) return ["PRIMARY KEY: id " + row[0] + " আগে থেকেই একজনের।", same(0), []];
    if (same(2).join("")) return ["UNIQUE: এই email আরেকজনের।", same(2), []];
    if (!depts.some(function (d) { return d[0] === row[3]; })) return ["FOREIGN KEY: dept table-এ " + row[3] + " নামে কোনো id নেই।", [], depts.map(function (d, i) { return i + ":0"; })];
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
    draw("–", "একটি বোতাম বেছে নিন।");
  }
  function quote(v) { return v === null ? "NULL" : typeof v === "number" ? v : "'" + v + "'"; }
  $("tries").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.v === "drop") {
      var used = students.map(function (s, i) { return s[3] === 1 ? i + ":3" : ""; });
      return draw("DELETE FROM dept WHERE id = 1", "ফিরিয়ে দিল। FOREIGN KEY: এই বিভাগে এখনো ছাত্র আছে, মুছলে তারা কোথায় যাবে?", used, ["0:0"]);
    }
    var row = TRIES[b.dataset.v][1](), problem = wrong(row), command = "INSERT INTO student VALUES (" + row.map(quote).join(", ") + ")";
    if (problem) return draw(command, "ফিরিয়ে দিল। " + problem[0], problem[1], problem[2]);
    if (students.length === 6) return draw(command, "নিয়মে বাধা নেই, তবে এখানে দেখানোর জায়গা শেষ। শুরু থেকে করুন।");
    students.push(row);
    var last = students.length - 1;
    draw(command, "নিল। সব নিয়ম মিলেছে।", [last + ":0", last + ":1", last + ":2", last + ":3"]);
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
      ? "হবে না। " + CHOICES[i][0] + " “" + twice[0] + "” আছে " + n + "টি row-তে, কাকে চাইছেন বোঝা যাবে না।"
      : cols.length > 1 ? "হবে। এক batch-এ একটি roll একজনেরই, তাই দুটি মিলিয়ে সবাই আলাদা।" : "হবে। এটি বানানোই হয়েছে শুধু পরিচয়ের জন্য, কখনো বদলানোর কারণ নেই।";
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
    ["আগে", ALL, "রিনা আর করিম CSE-তে, মিতা EEE-তে। শেষ column-টিই foreign key।"],
    ["RESTRICT", CUT + "Error: FOREIGN KEY\nconstraint failed\n\n" + ALL, "মোছা হলো না। আগে রিনা আর করিমকে অন্য কোথাও সরান, তারপর আবার চেষ্টা করুন।"],
    ["CASCADE", CUT + "department        student\n2  EEE            3  Mita   2", "CSE গেল, সঙ্গে গেল রিনা আর করিমও। একটি DELETE, তিনটি সারি।"],
    ["SET NULL", CUT + "department        student\n2  EEE            1  Rina   NULL\n                  2  Karim  NULL\n                  3  Mita   2", "CSE গেল। রিনা আর করিম আছে, তবে এখন তাদের কোনো বিভাগ নেই।"]
  ];
  Lesson.tabs("ondelete", RULES.map(function (r) { return r[0]; }), function (i) {
    document.getElementById("ondelete-out").textContent = RULES[i][1];
    document.getElementById("ondelete-say").textContent = RULES[i][2];
  });
})();
