/* The three visuals of the OOP lesson: objects made from one class, where Python looks for a name, and the diamond problem. */

/* ---------- one class, two objects ---------- */
(function () {
  var CODE = ["class Account:", "    def __init__(self, owner):", "        self.owner = owner", "        self.balance = 0", "", "    def deposit(self, amount):", "        self.balance += amount", "",
    'rina = Account("Rina")', 'karim = Account("Karim")', "rina.deposit(500)", "print(rina.balance)"];
  // steps: line, the objects as [names that point at it, its fields], what happened, { arg, out, back }
  var R0 = { owner: "'Rina'" }, R1 = { owner: "'Rina'", balance: 0 }, R2 = { owner: "'Rina'", balance: 500 }, K0 = { owner: "'Karim'" }, K1 = { owner: "'Karim'", balance: 0 };
  var STEPS = [
    [0, [], "একটি একটি করে লাইন চালান।"],
    [1, [], "class মানে নকশা। নকশা চেনা হলো, কিন্তু এখনো কোনো account নেই।"],
    [9, [], "নকশা ধরে একটি object বানাতে বলা হলো।"],
    [3, [[["self"], R0]], "নতুন object তৈরি, আর __init__ তাকে সাজাচ্ছে। self মানে এই object-টি।", { arg: "owner = 'Rina'" }],
    [4, [[["self"], R1]], "প্রতিটি account শুরু হয় 0 টাকা দিয়ে।", { arg: "owner = 'Rina'" }],
    [9, [[["rina"], R1]], "সাজানো শেষ। বাইরে এর নাম হলো rina।", { back: true }],
    [10, [[["rina"], R1]], "একই নকশা থেকে আরেকটি।"],
    [3, [[["rina"], R1], [["self"], K0]], "এবার self মানে নতুনটি। একই code, অন্য object।", { arg: "owner = 'Karim'" }],
    [4, [[["rina"], R1], [["self"], K1]], "এর নিজের আলাদা balance।", { arg: "owner = 'Karim'" }],
    [11, [[["rina"], R1], [["karim"], K1]], "rina-র deposit ডাকা হলো। বিন্দুর আগে যে আছে, সে-ই হবে self।"],
    [7, [[["rina", "self"], R2], [["karim"], K1]], "self এখন rina, তাই বদলাল শুধু rina-র balance।", { arg: "amount = 500" }],
    [12, [[["rina"], R2], [["karim"], K1]], "karim-এর account যেমন ছিল তেমনই।", { out: "500" }]
  ];
  function $(id) { return document.getElementById(id); }
  function card(o, old) {
    if (!o) return '<div class="thing empty"><p>এখনো কিছু নেই</p></div>';
    return '<div class="thing"><p class="tags">' + o[0].map(function (n) { return '<b class="' + (n === "self" ? "now" : "") + '">' + n + "</b>"; }).join("") + "</p>" +
      ["owner", "balance"].map(function (k) {
        return '<p class="field' + (k in o[1] && (!old || old[1][k] !== o[1][k]) ? " now" : "") + '"><span>' + k + "</span><b>" + (k in o[1] ? o[1][k] : "–") + "</b></p>";
      }).join("") + "</div>";
  }
  var load = Lesson.stepper(2300, function (f) {
    $("code").innerHTML = Lesson.lines(CODE, f.line);
    $("things").innerHTML = card(f.objects[0], f.before[0]) + card(f.objects[1], f.before[1]);
    $("things").dataset.back = f.back ? 1 : 0;
    $("arg").textContent = f.arg || "নেই";
    $("printed").textContent = f.out || "";
    $("status").textContent = f.text;
    $("opcost").textContent = f.objects.length;
  });
  load(STEPS.map(function (s, i) {
    var more = s[3] || {};
    return { line: s[0], objects: s[1], before: i ? STEPS[i - 1][1] : [], text: s[2], arg: more.arg, out: more.out, back: more.back };
  }));
})();

/* ---------- where a name is found ---------- */
(function () {
  // what each place holds; an object lists its fields, then the classes from its own upward
  var SHAPE = ["Shape", { name: "আকৃতি", area: 0, describe: null }];
  var OBJECTS = [
    ["Square(4)", { size: 4 }, ["Square", { name: "বর্গ", area: 16 }]],
    ["Circle(2)", { size: 2 }, ["Circle", { name: "বৃত্ত", area: 12.56 }]],
    ["Line()", {}, ["Line", { name: "রেখা" }]]
  ];
  var WANTED = ["size", "name", "area()", "describe()"];
  var who = 0, what = 3;
  function $(id) { return document.getElementById(id); }
  function draw() {
    var o = OBJECTS[who], key = WANTED[what].replace("()", ""), places = [["object নিজে", o[1]], ["class " + o[2][0], o[2][1]], ["class " + SHAPE[0], SHAPE[1]]];
    var found = places.findIndex(function (p) { return key in p[1]; }), value = found < 0 ? "AttributeError" : places[found][1][key];
    if (key === "describe") value = o[2][1].name + ": " + (o[2][1].area || 0);
    $("path").innerHTML = places.map(function (p, i) {
      var keys = Object.keys(p[1]);
      return '<li class="' + (i === found ? "now" : found >= 0 && i > found ? "rest" : "past") + '"><h4>' + p[0] + "</h4><p>" + (keys.length ? keys.join(", ") : "ফাঁকা") + "</p><small>" +
        (i === found ? "এখানে পাওয়া গেল" : found >= 0 && i > found ? "যাওয়াই লাগল না" : i === 2 ? "এখানেও নেই" : "নেই, ওপরে দেখি") + "</small></li>";
    }).join("");
    $("asked").textContent = o[0] + "." + WANTED[what];
    $("made").textContent = value;
    $("verdict").textContent = found < 0 ? "কোথাও নেই, তাই error। রেখার আকার বলে কিছু রাখাই হয়নি।" :
      key === "describe" ? "describe লেখা আছে শুধু Shape-এ, কিন্তু সে যখন self.area() ডাকে, খোঁজা আবার শুরু হয় object থেকেই। " + (who === 2 ? "Line-এর নিজের area নেই, তাই Shape-এর 0।" : "তাই পায় " + o[2][0] + "-এর নিজের area।") :
      found === 0 ? "এটি object-এর নিজের তথ্য, class পর্যন্ত যেতেই হলো না।" :
      found === 1 ? "Shape-এও আছে, কিন্তু কাছেরটিই জেতে। একে বলে override।" : "নিজের class-এ নেই, তাই parent-এরটি চলল। এটিই inheritance।";
    [["objects", who], ["wanted", what]].forEach(function (g) {
      document.querySelectorAll("#" + g[0] + " button").forEach(function (b, i) { b.setAttribute("aria-pressed", i === g[1]); });
    });
  }
  function buttons(id, list, pick) {
    $(id).innerHTML = list.map(function (x, i) { return '<button type="button" data-i="' + i + '">' + x + "</button>"; }).join("");
    $(id).addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (b) { pick(Number(b.dataset.i)); draw(); }
    });
  }
  buttons("objects", OBJECTS.map(function (o) { return o[0]; }), function (i) { who = i; });
  buttons("wanted", WANTED, function (i) { what = i; });
  draw();
})();

/* ---------- diamond problem ---------- */
(function () {
  var TONGUES = ["C++, সাধারণ", "C++, virtual", "Python"], CALLS = ["a.name", "a.hello()"], tongue = 0, call = 0;
  // For each language: what a.name and a.hello() find, and what to say about it.
  var ANSWERS = [
    [[["P1", "P2"], "Person-এর দুটি কপি, তাই name-ও দুটি। শুধু a.name বললে compile হয় না, কারণ কোনটি চাইছেন বোঝা যায় না।"],
      [["S", "E"], "দুই parent-এরই নিজের hello() আছে, কেউ কারও চেয়ে কাছের নয়। তাই compile হয় না। a.Student::hello() লিখলে চলে।"]],
    [[["P"], "Student আর Employee একই Person ভাগ করে নিয়েছে। name একটিই, তাই a.name চলে।"],
      [["S", "E"], "virtual শুধু Person-এর কপি এক করে। hello() এখনও দুটি, তাই এটি এখনও compile হয় না। সমাধান: Assistant-এ নিজের hello() লেখা।"]],
    [[["P"], "Object একটিই, আর name থাকে সরাসরি object-এর ভেতরে। কপির প্রশ্নই ওঠে না।"],
      [["S"], "সারি ধরে খোঁজে: Assistant-এ নেই, এরপর Student-এ আছে, তাই সেটিই চলে। Class লেখার সময় Student আগে ছিল বলে।"]]
  ];
  function $(id) { return document.getElementById(id); }
  function draw() {
    var twin = tongue === 0, got = ANSWERS[tongue][call], clash = got[0].length > 1;
    var boxes = { S: [92, 131, "Student", 2], E: [348, 131, "Employee", 3], A: [220, 230, "Assistant", 1] };
    if (twin) { boxes.P1 = [92, 32, "Person"]; boxes.P2 = [348, 32, "Person"]; } else boxes.P = [220, 32, "Person", 4];
    var ties = [["A", "S"], ["A", "E"]].concat(twin ? [["S", "P1"], ["E", "P2"]] : [["S", "P"], ["E", "P"]]);
    $("kin").innerHTML = '<defs><marker id="kin-tip" viewBox="0 0 14 14" refX="13" refY="7" markerWidth="14" markerHeight="14" markerUnits="userSpaceOnUse" orient="auto"><path d="M1 1l12 6-12 6z"/></marker></defs>' +
      ties.map(function (t) {
        var from = boxes[t[0]], to = boxes[t[1]], shift = from[0] === to[0] ? 0 : from[0] < to[0] ? -30 : 30;
        return '<path class="tie" marker-end="url(#kin-tip)" d="M' + (from[0] - shift) + " " + (from[1] - 22) + "L" + (to[0] + shift) + " " + (to[1] + 23) + '"/>';
      }).join("") + Object.keys(boxes).map(function (k) {
        var b = boxes[k], hot = got[0].indexOf(k) >= 0;
        return '<g class="' + (hot ? "now" : "") + '"><rect x="' + (b[0] - 66) + '" y="' + (b[1] - 22) + '" width="132" height="44" rx="8"/><text x="' + b[0] + '" y="' + (b[1] + 6) + '">' + b[2] + "</text>" +
          (hot && clash ? '<text class="mark" x="' + (b[0] < 220 ? b[0] - 80 : b[0] + 80) + '" y="' + (b[1] + 8) + '">?</text>' : tongue === 2 ? '<text class="mark" x="' + (b[0] < 220 ? b[0] - 80 : b[0] + 80) + '" y="' + (b[1] + 7) + '">' + b[3] + "</text>" : "") + "</g>";
      }).join("");
    $("kinsays").textContent = got[1] + (tongue === 2 ? " পাশের নম্বরগুলো খোঁজার সারি, মানে MRO।" : "");
    [["tongues", tongue], ["calls", call]].forEach(function (g) {
      [].forEach.call($(g[0]).children, function (b, i) { b.setAttribute("aria-pressed", i === g[1]); });
    });
  }
  function buttons(id, list, pick) {
    $(id).innerHTML = list.map(function (x) { return '<button type="button">' + x + "</button>"; }).join("");
    $(id).addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (b) { pick([].indexOf.call($(id).children, b)); draw(); }
    });
  }
  buttons("tongues", TONGUES, function (i) { tongue = i; });
  buttons("calls", CALLS, function (i) { call = i; });
  draw();
})();
