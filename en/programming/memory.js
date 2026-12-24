/* The two visuals of the Memory lesson: names that share a list, and how deep a copy goes. */

/* ---------- names and the lists they stand for ---------- */
(function () {
  // steps: line, names as [name, which list], the lists, what happened, and { hot: [list, cell], out, inside }
  // inside is how many names belong to the function being run; they come last.
  var PROGRAMS = [
    { name: "b = a", code: ["a = [1, 2]", "b = a", "b.append(3)", "print(a)"], steps: [
      [1, [["a", 0]], [[1, 2]], "A list is made, named a."],
      [2, [["a", 0], ["b", 0]], [[1, 2]], "No new list. b is a second name for the same list."],
      [3, [["a", 0], ["b", 0]], [[1, 2, 3]], "We added through b, but there is only one list.", { hot: [0, 2] }],
      [4, [["a", 0], ["b", 0]], [[1, 2, 3]], "a changed without anyone touching a.", { out: "[1, 2, 3]" }]] },
    { name: "b = a.copy()", code: ["a = [1, 2]", "b = a.copy()", "b.append(3)", "print(a)"], steps: [
      [1, [["a", 0]], [[1, 2]], "A list is made, named a."],
      [2, [["a", 0], ["b", 1]], [[1, 2], [1, 2]], "This time there really is a second list, with the same contents."],
      [3, [["a", 0], ["b", 1]], [[1, 2], [1, 2, 3]], "Added only to the list of b.", { hot: [1, 2] }],
      [4, [["a", 0], ["b", 1]], [[1, 2], [1, 2, 3]], "a is just as before.", { out: "[1, 2]" }]] },
    { name: "b = b + [3]", code: ["a = [1, 2]", "b = a", "b = b + [3]", "print(a)"], steps: [
      [1, [["a", 0]], [[1, 2]], "A list is made, named a."],
      [2, [["a", 0], ["b", 0]], [[1, 2]], "Two names for the same list."],
      [3, [["a", 0], ["b", 1]], [[1, 2], [1, 2, 3]], "+ does not change the old one, it builds a new list. The name b moved there."],
      [4, [["a", 0], ["b", 1]], [[1, 2], [1, 2, 3]], "append changes the list, = moves the name. That is the whole difference.", { out: "[1, 2]" }]] },
    { name: "Passing to a function", code: ["def add(items):", "    items.append(9)", "", "a = [1, 2]", "add(a)", "print(a)"], steps: [
      [1, [], [], "The name add is remembered."],
      [4, [["a", 0]], [[1, 2]], "A list is made, named a."],
      [5, [["a", 0]], [[1, 2]], "add is called, with a."],
      [2, [["a", 0], ["items", 0]], [[1, 2, 9]], "items is not a new list. It is another name for the same one, so the change lands on the original.", { hot: [0, 2], inside: 1 }],
      [6, [["a", 0]], [[1, 2, 9]], "The name items is gone, but the change it made stays.", { out: "[1, 2, 9]" }]] }
  ];
  var at = 0, load;
  function $(id) { return document.getElementById(id); }
  function draw(f) {
    $("code").innerHTML = Lesson.lines(PROGRAMS[at].code, f.line);
    Lesson.arrows($("names"), f.names.map(function (n) {
      var old = f.before.find(function (o) { return o[0] === n[0]; });
      return [n[0], n[1], old && old[1] === n[1] ? "" : "now"];
    }), f.lists.map(function (l, i) { return { row: i, cells: l, type: "list", hot: f.hot && f.hot[0] === i ? [f.hot[1]] : null }; }));
    $("names").dataset.names = JSON.stringify(f.inside ? f.names.slice(-f.inside) : f.names);
    $("names").dataset.lists = JSON.stringify(f.lists);
    $("printed").textContent = f.out || "";
    $("status").textContent = f.text;
    $("opcost").textContent = f.lists.length;
  }
  function start() {
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.op) === at); });
    var frames = [{ line: 0, names: [], before: [], lists: [], text: "Run the lines one by one." }];
    PROGRAMS[at].steps.forEach(function (s, i) {
      var more = s[4] || {};
      frames.push({ line: s[0], names: s[1], before: frames[i].names, lists: s[2], text: s[3], hot: more.hot, out: more.out, inside: more.inside });
    });
    load(frames);
  }
  load = Lesson.stepper(2200, draw);
  $("ops").innerHTML = PROGRAMS.map(function (p, i) { return '<button type="button" data-op="' + i + '">' + p.name + "</button>"; }).join("");
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = Number(b.dataset.op); start(); }
  });
  start();
})();

/* ---------- how deep a copy goes ---------- */
(function () {
  // JavaScript arrays share and copy just as Python lists do, so the six cases are really run, not written out.
  var WAYS = [
    ["b = a", function (a) { return a; }],
    ["b = a.copy()", function (a) { return a.slice(); }],
    ["b = deepcopy(a)", function (a) { return a.map(function (x) { return x.slice(); }); }]
  ];
  var CHANGES = [
    ["b[0] = 9", function (b) { b[0] = 9; }],
    ["b[0][0] = 9", function (b) { b[0][0] = 9; }]
  ];
  var way = 1, change = 1;
  function $(id) { return document.getElementById(id); }
  function show(v) { return Array.isArray(v) ? "[" + v.map(show).join(", ") + "]" : String(v); }
  function draw() {
    var a = [[1, 2], [3, 4]], b = WAYS[way][1](a), found = [], objects = [], used = 0, was = show(a);
    CHANGES[change][1](b);
    [a, b].forEach(function (outer, k) {
      if (found.indexOf(outer) >= 0) return;
      var o = { row: k * 2, cells: outer.map(function (x) { return Array.isArray(x) ? "" : x; }), to: {}, hot: change === 0 && outer === b ? [0] : null };
      found.push(outer); objects.push(o);
      outer.forEach(function (inner, c) {
        if (!Array.isArray(inner)) return;
        if (found.indexOf(inner) < 0) {
          found.push(inner);
          objects.push({ row: k * 2 + c, column: 1, cells: inner, hot: change === 1 && inner === b[0] ? [0] : null });
        }
        o.to[c] = found.indexOf(inner);
      });
    });
    Lesson.arrows($("nested"), [["a", found.indexOf(a)], ["b", found.indexOf(b)]], objects);
    $("nested").setAttribute("aria-label", "a is now " + show(a) + ", b is now " + show(b));
    $("result").textContent = show(a);
    $("resultb").textContent = show(b);
    $("verdict").textContent = show(a) === was ? (way === 2 ? "Inside and outside are all separate, so a is safe." : "The two outer lists are separate, and only the outer one was changed. So a is safe.") :
      way === 0 ? "a and b are the same thing, so a changed too." : "The outer lists are separate, but the two inner ones are still shared. So a changed too!";
    [["ways", way], ["changes", change]].forEach(function (g) {
      document.querySelectorAll("#" + g[0] + " button").forEach(function (x, i) { x.setAttribute("aria-pressed", i === g[1]); });
    });
  }
  function buttons(id, list, pick) {
    $(id).innerHTML = list.map(function (x, i) { return '<button type="button" data-i="' + i + '">' + x[0] + "</button>"; }).join("");
    $(id).addEventListener("click", function (e) {
      var b = e.target.closest("button");
      if (b) { pick(Number(b.dataset.i)); draw(); }
    });
  }
  buttons("ways", WAYS, function (i) { way = i; });
  buttons("changes", CHANGES, function (i) { change = i; });
  draw();
})();
