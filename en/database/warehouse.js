/* The visuals of the NoSQL and Data Warehouse lesson: one student in five shapes, a star schema, and five shopping baskets. */

/* ---------- one student in five shapes ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  function code(text) { return '<pre class="plain-code" tabindex="0">' + text + "</pre>"; }
  var SHAPES = [
    ["Table (SQL)", '<div class="sheets">' + Lesson.sheet("student", ["id", "name"], [[1, "Rima"], [2, "Karim"]]) + Lesson.sheet("takes", ["student", "course"], [[1, "DB"], [1, "OS"]]) + Lesson.sheet("friend", ["a", "b"], [[1, 2]]) + "</div>",
      "Three tables, nothing repeated anywhere. But you need a JOIN to get the whole picture."],
    ["Key-value", code('"student:1"  →  "Rima|DB,OS|2"\n"student:2"  →  "Karim||1"'),
      "One huge dictionary. If you know the key, you get it in a blink. The database does not know what is inside. For example Redis, for caches and login sessions."],
    ["Document", code('{\n  "_id": 1,\n  "name": "Rima",\n  "courses": ["DB", "OS"],\n  "friends": [2]\n}'),
      "All about one person in one place, like JSON. It is no problem if somebody else has an extra field. For example MongoDB."],
    ["Wide-column", code('row 1 │ name: Rima   │ course:DB: ✓ │ course:OS: ✓\nrow 2 │ name: Karim  │'),
      "Each row can have different columns, even hundreds of thousands. It spreads over many machines and takes a lot of writing. For example Cassandra."],
    ["Graph", '<svg class="sketch" id="net" viewBox="0 0 440 170" aria-hidden="true"></svg>',
      "The relationships are the real data. Questions like “which friend of a friend takes which course” are easy. For example Neo4j."]
  ];
  Lesson.tabs("forms", SHAPES.map(function (s) { return s[0]; }), function (i) {
    $("shape").innerHTML = SHAPES[i][1];
    $("verdict").textContent = SHAPES[i][2];
    if ($("net")) Lesson.sketch($("net"), [[70, 85, 96, 44, "Rima", "seen"], [220, 32, 96, 44, "Karim", "seen"], [370, 85, 70, 44, "DB"], [220, 138, 70, 44, "OS"]],
      [["M118 68L170 48", "to"], ["M118 85H334", "to"], ["M118 102L184 126", "to"]], [[112, 42, "friend"], [280, 78, "takes"], [120, 142, "takes"]]);
  });
})();

/* ---------- star schema ---------- */
Lesson.sketch(document.getElementById("star"), [[260, 125, 150, 70, "sales", "now", "how much"], [80, 45, 136, 58, "date", "", "When"], [440, 45, 136, 58, "product", "", "What"], [80, 205, 136, 58, "branch", "", "Where"], [440, 205, 136, 58, "customer", "", "Who"]],
  [["M148 62L196 95"], ["M372 62L324 95"], ["M148 188L196 155"], ["M372 188L324 155"]]);

/* ---------- five shopping baskets ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var BASKETS = [["bread", "eggs", "milk"], ["bread", "eggs"], ["bread", "milk"], ["bread", "eggs", "tea"], ["milk", "tea"]], bn = Lesson.bn;
  var RULES = [["bread", "eggs"], ["eggs", "bread"], ["bread", "milk"]], load;
  function build(rule) {
    var first = 0, both = 0, frames = [{ at: -1, rule: rule, first: 0, both: 0, text: "Question: of those who take " + rule[0] + ", how many also take " + rule[1] + "?" }];
    BASKETS.forEach(function (b, i) {
      var a = b.indexOf(rule[0]) >= 0, c = b.indexOf(rule[1]) >= 0;
      if (a) first++;
      if (a && c) both++;
      frames.push({ at: i, rule: rule, first: first, both: both, text: !a ? "No " + rule[0] + " here, so this basket is not counted for this rule." : c ? "Both are here. One vote for the rule." : "This basket has " + rule[0] + " but no " + rule[1] + ". A vote against the rule." });
    });
    frames.push({ at: 5, rule: rule, first: first, both: both, text: "Support: of 5 baskets, " + bn(both) + " have both, that is " + bn(both * 20) + "%. Confidence: of " + bn(first) + " baskets, " + bn(both) + " have both, that is " + bn(Math.round(both / first * 100)) + "%." });
    return frames;
  }
  load = Lesson.stepper(2200, function (f) {
    $("baskets").innerHTML = BASKETS.map(function (b, i) {
      return '<p class="' + (i === f.at ? "at" : i > f.at ? "later" : "") + '"><small>' + bn(i + 1) + "</small>" + b.map(function (x) {
        return '<b class="' + (i <= f.at && f.rule.indexOf(x) >= 0 && b.indexOf(f.rule[0]) >= 0 ? "on" : "") + '">' + x + "</b>";
      }).join("") + "</p>";
    }).join("");
    $("status").textContent = f.text;
    $("opcost").textContent = f.first ? bn(f.both) + " / " + bn(f.first) : "–";
  });
  Lesson.tabs("rules", RULES.map(function (r) { return r[0] + " → " + r[1]; }), function (i) { load(build(RULES[i])); });
})();
