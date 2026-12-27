/* The visuals of the ER Diagram lesson: the train ticket system drawn step by step, what the two "how many" answers change, and which part of the drawing becomes which table. */

/* ---------- the drawing, step by step ---------- */
(function () {
  var bn = Lesson.bn, svg = document.getElementById("er");
  function $(id) { return document.getElementById(id); }
  // Shapes: a name, its centre, half its width and height, and the kind of outline.
  function entity(name, x, y, weak) { return { kind: "box", name: name, x: x, y: y, w: 52, h: 21, twice: weak }; }
  function verb(name, x, y, twice) { return { kind: "gem", name: name, x: x, y: y, w: 46, h: 27, twice: twice }; }
  function fact(name, x, y, how) { return { kind: "oval", name: name, x: x, y: y, w: 38, h: 19, twice: how === "many", dash: how === "made", under: how === "key" ? "line" : how === "part" ? "line dash" : "" }; }
  function outline(s, less) {
    var w = s.w - less, h = s.h - less;
    if (s.kind === "oval") return '<ellipse class="' + (s.dash ? "dash" : "") + '" cx="' + s.x + '" cy="' + s.y + '" rx="' + w + '" ry="' + h + '"/>';
    return s.kind === "box" ? '<path d="M' + (s.x - w) + " " + (s.y - h) + "h" + 2 * w + "v" + 2 * h + "h" + -2 * w + 'z"/>'
      : '<path d="M' + s.x + " " + (s.y - h) + "l" + w + " " + h + "l" + -w + " " + h + "l" + -w + " " + -h + 'z"/>';
  }
  function shape(s) {
    var half = s.name.length * 4.1;
    return outline(s, 0) + (s.twice ? outline(s, s.kind === "gem" ? 6 : 5) : "") + '<text class="' + s.kind + '" x="' + s.x + '" y="' + (s.y + 5) + '">' + s.name + "</text>" +
      (s.under ? '<path class="' + s.under + '" d="M' + (s.x - half) + " " + (s.y + 10) + "h" + 2 * half + '"/>' : "");
  }
  // Where a line from the middle of s towards (x, y) leaves its outline.
  function edge(s, x, y) {
    var dx = x - s.x, dy = y - s.y, a = Math.abs(dx) / s.w, b = Math.abs(dy) / s.h;
    var k = 1 / (s.kind === "box" ? Math.max(a, b) : s.kind === "gem" ? a + b : Math.hypot(a, b));
    return [s.x + dx * k, s.y + dy * k];
  }
  // A line between two shapes. side moves it sideways, for the second line of a pair.
  function link(a, b, side) {
    var p = edge(a, b.x, b.y), q = edge(b, a.x, a.y), flat = Math.abs(a.y - b.y) < 2, m = side || 0;
    return '<path d="M' + (p[0] + (flat ? 0 : m)) + " " + (p[1] + (flat ? m : 0)) + "L" + (q[0] + (flat ? 0 : m)) + " " + (q[1] + (flat ? m : 0)) + '"/>';
  }
  function facts(owner, list) { return list.map(function (f) { return link(owner, f) + shape(f); }).join(""); }
  function count(text, x, y) { return '<text class="count" x="' + x + '" y="' + y + '">' + text + "</text>"; }

  var passenger = entity("Passenger", 112, 112), ticket = entity("Ticket", 348, 112), seat = entity("Seat", 348, 330, true), train = entity("Train", 112, 330), station = entity("Station", 112, 540);
  var buys = verb("buys", 230, 112), booked = verb("for", 348, 221), has = verb("has", 230, 330, true), stops = verb("stops", 112, 435);
  // [step it appears in, its shapes]
  var PARTS = [
    [0, [passenger, ticket, train, station].map(shape).join("")],
    [1, facts(passenger, [fact("id", 48, 40, "key"), fact("name", 132, 32), fact("birth", 60, 188)]) + facts(ticket, [fact("no", 304, 40, "key"), fact("date", 392, 40)]) +
      facts(train, [fact("number", 52, 258, "key"), fact("name", 142, 258)]) + facts(station, [fact("code", 236, 514, "key"), fact("name", 236, 566)])],
    [2, facts(passenger, [fact("phone", 214, 46, "many"), fact("age", 148, 188, "made")])],
    [3, link(train, has) + link(has, seat, -3) + link(has, seat, 3) + shape(seat) + shape(has) + facts(seat, [fact("coach", 304, 404, "part"), fact("seat", 392, 404, "part")])],
    [4, link(passenger, buys) + link(buys, ticket) + shape(buys) + link(ticket, booked) + link(booked, seat) + shape(booked)],
    [5, link(train, stops) + link(stops, station) + shape(stops) + facts(stops, [fact("time", 214, 435)])],
    [6, count("1", 174, 104) + count("N", 286, 104) + count("N", 362, 154) + count("1", 360, 292) + count("1", 174, 322) + count("N", 286, 322) + count("M", 126, 376) + count("N", 126, 498)],
    [7, link(buys, ticket, 5) + link(ticket, booked, 5)]
  ];
  var TEXTS = [
    "Those with their own identity and their own facts are entities. Four boxes.",
    "The facts about each. The one that identifies it is underlined: id, no, number, code.",
    "There can be more than one phone, so a double line. Age is worked out from the date of birth, so a dashed line.",
    "A seat cannot be known alone, it needs the train. So a double box, and a double diamond to the train. Coach and seat number have dashed underlines, because they are only parts of the key.",
    "Now the verbs. A passenger buys a ticket, and a ticket is for one seat.",
    "A train stops at a station. The stopping time is a fact about this pair, so it is on the diamond.",
    "Questions from both sides. One passenger has many tickets, one ticket belongs to one passenger: 1 and N. One train at many stations, many trains at one station: M and N.",
    "The last step. There is no ticket without a passenger and a seat, so double lines on the ticket’s side. The picture is ready."
  ];
  svg.innerHTML = PARTS.map(function (p) { return "<g>" + p[1] + "</g>"; }).join("");
  var groups = [].slice.call(svg.children);
  Lesson.stepper(3000, function (at) {
    groups.forEach(function (g, i) { g.setAttribute("class", PARTS[i][0] === at ? "now" : PARTS[i][0] > at ? "later" : ""); });
    $("status").textContent = TEXTS[at];
    $("opcost").textContent = bn(at + 1) + " / " + bn(TEXTS.length);
  })(TEXTS.map(function (t, i) { return i; }));
})();

/* ---------- the two "how many" answers ---------- */
(function () {
  var TEACHERS = ["Rina", "Karim", "Mita"], COURSES = ["NET", "DB", "OS"], many = [1, 0];
  function $(id) { return document.getElementById(id); }
  function plain(names) { return names.map(function (n, i) { return [i + 1, n]; }); }
  // By (teacher has many) + (course has many): the pairs, the words, and the tables. mark is the table and column where the relationship is kept.
  var CASES = {
    "00": { ties: [[0, 0], [1, 1], [2, 2]], text: "1:1. A foreign key on either side, with UNIQUE. Here we put it in course.", keep: "course" },
    "10": { ties: [[0, 0], [0, 1], [1, 2]], text: "1:N. One teacher has many courses, so the foreign key goes to the course side. Each course has just one teacher, so it fits in one cell.", keep: "course" },
    "01": { ties: [[0, 0], [1, 0], [2, 1]], text: "N:1. Now “many” is teacher, so the foreign key moved to the teacher side too.", keep: "teacher" },
    "11": { ties: [[0, 0], [0, 1], [1, 1], [2, 1], [2, 2]], text: "M:N. Many on both sides, and on neither does it fit in one cell. So a new table called teaches in between, one pair in each row.", keep: "teaches" }
  };
  function tables(c) {
    var teacher = plain(TEACHERS), course = plain(COURSES), heads = [["id", "name"], ["id", "title"]];
    function other(from, i) { var t = c.ties.filter(function (t) { return t[from] === i; })[0]; return t ? t[1 - from] + 1 : null; }
    if (c.keep === "course") { heads[1].push("teacher_id"); course.forEach(function (r, i) { r.push(other(1, i)); }); }
    if (c.keep === "teacher") { heads[0].push("course_id"); teacher.forEach(function (r, i) { r.push(other(0, i)); }); }
    function mark(r, k) { return k === 2 ? "now" : ""; }
    return Lesson.sheet("teacher", heads[0], teacher, mark) + Lesson.sheet("course", heads[1], course, mark) +
      (c.keep === "teaches" ? Lesson.sheet("teaches", ["teacher_id", "course_id"], c.ties.map(function (t) { return [t[0] + 1, t[1] + 1]; }), function () { return "now"; }) : "");
  }
  function draw() {
    var c = CASES[many.join("")];
    ["lefts", "rights"].forEach(function (id, side) {
      [].forEach.call($(id).children, function (b, i) { b.setAttribute("aria-pressed", i === many[side]); });
    });
    function names(list, x) { return list.map(function (n, i) { return '<rect x="' + (x - 48) + '" y="' + (12 + 56 * i) + '" width="96" height="38" rx="8"/><text x="' + x + '" y="' + (37 + 56 * i) + '">' + n + "</text>"; }).join(""); }
    $("bonds").innerHTML = c.ties.map(function (t) { return '<path d="M102 ' + (31 + 56 * t[0]) + "L318 " + (31 + 56 * t[1]) + '"/>'; }).join("") + names(TEACHERS, 52) + names(COURSES, 368);
    $("verdict").textContent = c.text;
    $("bondtables").innerHTML = tables(c);
  }
  [["lefts", ["At most one", "Many"]], ["rights", ["At most one", "Many"]]].forEach(function (g, side) {
    $(g[0]).innerHTML = g[1].map(function (n) { return '<button type="button">' + n + "</button>"; }).join("");
    $(g[0]).addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (b) { many[side] = [].indexOf.call($(g[0]).children, b); draw(); }
    });
  });
  draw();
})();

/* ---------- from the drawing to tables ---------- */
(function () {
  // The part, its tables as [name, columns, rows, marked columns], and the rule.
  var PEOPLE = ["passenger", ["id", "name", "birth"], [[1, "Rina", "2001-04-09"], [2, "Karim", "1998-11-20"]]], TRAINS = ["train", ["number", "name"], [[11, "Nodi"], [12, "Pahar"]]];
  var SEATS = ["seat", ["train", "coach", "seat"], [[11, "KA", 1], [11, "KA", 2], [12, "KA", 1]]];
  var BITS = [
    ["Train", [TRAINS.concat([[0]])], "An ordinary entity. A table of its own, and the underlined attribute is the primary key. The yellow cells are its key."],
    ["Passenger’s phone", [PEOPLE, ["phone", ["passenger", "number"], [[1, "017"], [1, "019"], [2, "018"]], [0, 1]]], "Rina has two phones, which do not fit in one cell. So a separate table, and the key is both together. Age is nowhere, it is worked out from birth."],
    ["Seat (weak)", [TRAINS, SEATS.concat([[0, 1, 2]])], "Both trains have a seat number 1 in coach KA. So the owner’s key, train, went inside the key of seat."],
    ["Buys and for (1:N)", [["ticket", ["no", "passenger", "train", "coach", "seat", "day"], [[1, 1, 11, "KA", 1, "01-05"], [2, 2, 11, "KA", 1, "01-06"]], [1, 2, 3, 4]]], "In both relationships ticket is the N. So no new table was needed, both are foreign keys of ticket. The key of seat has three parts, so three columns."],
    ["Stops (M:N)", [TRAINS, ["stop", ["train", "station", "time"], [[11, "DHA", "07:00"], [11, "CTG", "12:30"], [12, "CTG", "09:15"]], [0, 1]], ["station", ["code", "name"], [["DHA", "Dhaka"], ["CTG", "Chattogram"]]]], "Many on both sides, so a new table in between. The key is the keys of both sides together. Time is here too, because it is a fact about the pair."]
  ];
  var at = 1;
  function $(id) { return document.getElementById(id); }
  function draw() {
    [].forEach.call($("bits").children, function (b, i) { b.setAttribute("aria-pressed", i === at); });
    $("parttables").innerHTML = BITS[at][1].map(function (t) { return Lesson.sheet(t[0], t[1], t[2], function (r, k) { return t[3] && t[3].indexOf(k) >= 0 ? "now" : ""; }); }).join("");
    $("clue").textContent = BITS[at][2];
  }
  $("bits").innerHTML = BITS.map(function (b) { return '<button type="button">' + b[0] + "</button>"; }).join("");
  $("bits").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = [].indexOf.call($("bits").children, b); draw(); }
  });
  draw();
})();
