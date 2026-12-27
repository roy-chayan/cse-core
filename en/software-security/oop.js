/* The three visuals of the OOP lesson: objects made from one class, where Python looks for a name, and the diamond problem. */

/* ---------- one class, two objects ---------- */
(function () {
  var CODE = ["class Account:", "    def __init__(self, owner):", "        self.owner = owner", "        self.balance = 0", "", "    def deposit(self, amount):", "        self.balance += amount", "",
    'rina = Account("Rina")', 'karim = Account("Karim")', "rina.deposit(500)", "print(rina.balance)"];
  // steps: line, the objects as [names that point at it, its fields], what happened, { arg, out, back }
  var R0 = { owner: "'Rina'" }, R1 = { owner: "'Rina'", balance: 0 }, R2 = { owner: "'Rina'", balance: 500 }, K0 = { owner: "'Karim'" }, K1 = { owner: "'Karim'", balance: 0 };
  var STEPS = [
    [0, [], "Run the lines one by one."],
    [1, [], "class means a plan. The plan is known now, but there is no account yet."],
    [9, [], "We asked for an object to be made from the plan."],
    [3, [[["self"], R0]], "The new object is made, and __init__ is setting it up. self means this object.", { arg: "owner = 'Rina'" }],
    [4, [[["self"], R1]], "Every account starts with 0 taka.", { arg: "owner = 'Rina'" }],
    [9, [[["rina"], R1]], "The setting up is done. Outside, it got the name rina.", { back: true }],
    [10, [[["rina"], R1]], "Another one from the same plan."],
    [3, [[["rina"], R1], [["self"], K0]], "Now self means the new one. The same code, another object.", { arg: "owner = 'Karim'" }],
    [4, [[["rina"], R1], [["self"], K1]], "It has its own separate balance.", { arg: "owner = 'Karim'" }],
    [11, [[["rina"], R1], [["karim"], K1]], "rina’s deposit is called. Whoever is before the dot becomes self."],
    [7, [[["rina", "self"], R2], [["karim"], K1]], "self is now rina, so only rina’s balance changed.", { arg: "amount = 500" }],
    [12, [[["rina"], R2], [["karim"], K1]], "karim’s account is just as it was.", { out: "500" }]
  ];
  function $(id) { return document.getElementById(id); }
  function card(o, old) {
    if (!o) return '<div class="thing empty"><p>nothing here yet</p></div>';
    return '<div class="thing"><p class="tags">' + o[0].map(function (n) { return '<b class="' + (n === "self" ? "now" : "") + '">' + n + "</b>"; }).join("") + "</p>" +
      ["owner", "balance"].map(function (k) {
        return '<p class="field' + (k in o[1] && (!old || old[1][k] !== o[1][k]) ? " now" : "") + '"><span>' + k + "</span><b>" + (k in o[1] ? o[1][k] : "–") + "</b></p>";
      }).join("") + "</div>";
  }
  var load = Lesson.stepper(2300, function (f) {
    $("code").innerHTML = Lesson.lines(CODE, f.line);
    $("things").innerHTML = card(f.objects[0], f.before[0]) + card(f.objects[1], f.before[1]);
    $("things").dataset.back = f.back ? 1 : 0;
    $("arg").textContent = f.arg || "No";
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
  var SHAPE = ["Shape", { name: "shape", area: 0, describe: null }];
  var OBJECTS = [
    ["Square(4)", { size: 4 }, ["Square", { name: "square", area: 16 }]],
    ["Circle(2)", { size: 2 }, ["Circle", { name: "circle", area: 12.56 }]],
    ["Line()", {}, ["Line", { name: "line" }]]
  ];
  var WANTED = ["size", "name", "area()", "describe()"];
  var who = 0, what = 3;
  function $(id) { return document.getElementById(id); }
  function draw() {
    var o = OBJECTS[who], key = WANTED[what].replace("()", ""), places = [["the object itself", o[1]], ["class " + o[2][0], o[2][1]], ["class " + SHAPE[0], SHAPE[1]]];
    var found = places.findIndex(function (p) { return key in p[1]; }), value = found < 0 ? "AttributeError" : places[found][1][key];
    if (key === "describe") value = o[2][1].name + ": " + (o[2][1].area || 0);
    $("path").innerHTML = places.map(function (p, i) {
      var keys = Object.keys(p[1]);
      return '<li class="' + (i === found ? "now" : found >= 0 && i > found ? "rest" : "past") + '"><h4>' + p[0] + "</h4><p>" + (keys.length ? keys.join(", ") : "empty") + "</p><small>" +
        (i === found ? "found here" : found >= 0 && i > found ? "no need to go here" : i === 2 ? "not here either" : "not here, look above") + "</small></li>";
    }).join("");
    $("asked").textContent = o[0] + "." + WANTED[what];
    $("made").textContent = value;
    $("verdict").textContent = found < 0 ? "It is nowhere, so an error. A line was never given a size." :
      key === "describe" ? "describe is written only in Shape, but when it calls self.area(), the search starts from the object again. " + (who === 2 ? "Line has no area of its own, so it gets Shape’s 0." : "So it finds " + o[2][0] + "’s own area.") :
      found === 0 ? "This is the object’s own data, there was no need to go as far as the class." :
      found === 1 ? "Shape has it too, but the nearer one wins. This is called override." : "It is not in its own class, so the parent’s one is used. This is inheritance.";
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
  var TONGUES = ["C++, ordinary", "C++, virtual", "Python"], CALLS = ["a.name", "a.hello()"], tongue = 0, call = 0;
  // For each language: what a.name and a.hello() find, and what to say about it.
  var ANSWERS = [
    [[["P1", "P2"], "Two copies of Person, so two names as well. Just a.name does not compile, because it is not clear which you want."],
      [["S", "E"], "Both parents have their own hello(), and neither is nearer than the other. So it does not compile. a.Student::hello() works."]],
    [[["P"], "Student and Employee share the same Person. There is one name, so a.name works."],
      [["S", "E"], "virtual makes only the copies of Person one. There are still two hello(), so this still does not compile. The answer: write Assistant’s own hello()."]],
    [[["P"], "There is only one object, and name lives directly inside the object. The question of copies does not come up."],
      [["S"], "It searches along the line: not in Assistant, next it is in Student, so that one runs. Because Student was written first in the class."]]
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
    $("kinsays").textContent = got[1] + (tongue === 2 ? " The numbers beside are the order of searching, that is, the MRO." : "");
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
