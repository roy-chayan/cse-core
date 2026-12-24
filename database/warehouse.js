/* The visuals of the NoSQL and Data Warehouse lesson: one student in five shapes, a star schema, and five shopping baskets. */

/* ---------- one student in five shapes ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  function code(text) { return '<pre class="plain-code" tabindex="0">' + text + "</pre>"; }
  var SHAPES = [
    ["Table (SQL)", '<div class="sheets">' + Lesson.sheet("student", ["id", "name"], [[1, "Rima"], [2, "Karim"]]) + Lesson.sheet("takes", ["student", "course"], [[1, "DB"], [1, "OS"]]) + Lesson.sheet("friend", ["a", "b"], [[1, 2]]) + "</div>",
      "তিনটি table, কোথাও পুনরাবৃত্তি নেই। তবে পুরো ছবিটি পেতে JOIN লাগবে।"],
    ["Key-value", code('"student:1"  →  "Rima|DB,OS|2"\n"student:2"  →  "Karim||1"'),
      "একটি বিশাল dictionary। Key জানলে চোখের পলকে মেলে। ভেতরে কী আছে, database জানে না। যেমন Redis, cache আর login session-এ।"],
    ["Document", code('{\n  "_id": 1,\n  "name": "Rima",\n  "courses": ["DB", "OS"],\n  "friends": [2]\n}'),
      "একজনের সব তথ্য এক জায়গায়, JSON-এর মতো। আরেকজনের বাড়তি একটি ঘর থাকলেও সমস্যা নেই। যেমন MongoDB।"],
    ["Wide-column", code('row 1 │ name: Rima   │ course:DB: ✓ │ course:OS: ✓\nrow 2 │ name: Karim  │'),
      "প্রতি row-তে column আলাদা হতে পারে, লাখ লাখও। অনেক machine-এ ছড়িয়ে প্রচুর লেখা যায়। যেমন Cassandra।"],
    ["Graph", '<svg class="sketch" id="net" viewBox="0 0 440 170" aria-hidden="true"></svg>',
      "সম্পর্কগুলোই আসল data। “বন্ধুর বন্ধু কে কোন course নিয়েছে” জাতীয় প্রশ্ন সহজ। যেমন Neo4j।"]
  ];
  Lesson.tabs("forms", SHAPES.map(function (s) { return s[0]; }), function (i) {
    $("shape").innerHTML = SHAPES[i][1];
    $("verdict").textContent = SHAPES[i][2];
    if ($("net")) Lesson.sketch($("net"), [[70, 85, 96, 44, "Rima", "seen"], [220, 32, 96, 44, "Karim", "seen"], [370, 85, 70, 44, "DB"], [220, 138, 70, 44, "OS"]],
      [["M118 68L170 48", "to"], ["M118 85H334", "to"], ["M118 102L184 126", "to"]], [[112, 42, "বন্ধু"], [280, 78, "নিয়েছে"], [120, 142, "নিয়েছে"]]);
  });
})();

/* ---------- star schema ---------- */
Lesson.sketch(document.getElementById("star"), [[260, 125, 150, 70, "sales", "now", "কত টাকা, কয়টি"], [80, 45, 136, 58, "date", "", "কবে"], [440, 45, 136, 58, "product", "", "কী"], [80, 205, 136, 58, "branch", "", "কোথায়"], [440, 205, 136, 58, "customer", "", "কে"]],
  [["M148 62L196 95"], ["M372 62L324 95"], ["M148 188L196 155"], ["M372 188L324 155"]]);

/* ---------- five shopping baskets ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var BASKETS = [["রুটি", "ডিম", "দুধ"], ["রুটি", "ডিম"], ["রুটি", "দুধ"], ["রুটি", "ডিম", "চা"], ["দুধ", "চা"]], bn = Lesson.bn;
  var RULES = [["রুটি", "ডিম"], ["ডিম", "রুটি"], ["রুটি", "দুধ"]], load;
  function build(rule) {
    var first = 0, both = 0, frames = [{ at: -1, rule: rule, first: 0, both: 0, text: "প্রশ্ন: যারা " + rule[0] + " নেয়, তাদের কতজন " + rule[1] + "ও নেয়?" }];
    BASKETS.forEach(function (b, i) {
      var a = b.indexOf(rule[0]) >= 0, c = b.indexOf(rule[1]) >= 0;
      if (a) first++;
      if (a && c) both++;
      frames.push({ at: i, rule: rule, first: first, both: both, text: !a ? rule[0] + " নেই, তাই এই ঝুড়ি এই নিয়মে গোনাই হবে না।" : c ? "দুটিই আছে। নিয়মের পক্ষে একটি ভোট।" : rule[0] + " আছে, " + rule[1] + " নেই। নিয়মের বিপক্ষে।" });
    });
    frames.push({ at: 5, rule: rule, first: first, both: both, text: "Support: ৫টির মধ্যে " + bn(both) + "টিতে দুটিই, মানে " + bn(both * 20) + "%। Confidence: " + bn(first) + "টির মধ্যে " + bn(both) + "টি, মানে " + bn(Math.round(both / first * 100)) + "%।" });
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
