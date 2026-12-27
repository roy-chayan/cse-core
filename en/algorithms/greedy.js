/* The two visuals of the Greedy lesson: choosing classes for one room, and giving change. */

/* ---------- one room ---------- */
(function () {
  var CLASSES = [["A", 8, 14], ["B", 9, 10], ["C", 10, 13], ["D", 13, 16], ["E", 16, 18], ["F", 14, 17], ["G", 12, 14], ["H", 11, 15]];
  var RULES = {
    start: ["The one that starts first is looked at first.", function (c) { return c[1]; }],
    short: ["The shortest one is looked at first.", function (c) { return c[2] - c[1]; }],
    end: ["The one that ends first is looked at first.", function (c) { return c[2]; }]
  };
  var MOST = 4, STEP_MS = 1100, ROW = 32, bn = Lesson.bn, op = "start", parts = {};
  function $(id) { return document.getElementById(id); }
  function x(hour) { return 28 + (hour - 8) * 48; }
  var svg = $("arr"), hours = "", busy = "", bars = "";

  for (var h = 8; h <= 18; h++) {
    hours += '<path class="hour" d="M' + x(h) + ' 4V262"/>' + (h % 2 ? "" : '<text x="' + x(h) + '" y="286">' + h + "</text>");
  }
  CLASSES.forEach(function (c) {
    var w = (c[2] - c[1]) * 48;
    busy += '<rect class="busy" x="' + x(c[1]) + '" y="4" width="' + w + '" height="258"/>';
    bars += '<g class="item bar slotbar"><rect x="' + (x(c[1]) + 2) + '" y="-13" width="' + (w - 4) + '" height="26"/><text x="' + (x(c[1]) + w / 2) + '" y="7">' + c[0] + "</text></g>";
  });
  svg.innerHTML = busy + hours + bars;
  CLASSES.forEach(function (c, i) {
    parts[c[0]] = { bar: svg.querySelectorAll(".slotbar")[i], busy: svg.querySelectorAll(".busy")[i] };
  });

  function frames(rule) {
    var order = CLASSES.slice().sort(function (a, b) { return RULES[rule][1](a) - RULES[rule][1](b); });
    var taken = [], left = [], out = [];
    function show(text, now) { out.push({ order: order, taken: taken.slice(), left: left.slice(), now: now, text: text }); }
    show(RULES[rule][0], null);
    order.forEach(function (c) {
      var clash = taken.filter(function (t) { return c[1] < t[2] && t[1] < c[2]; })[0];
      if (clash) left.push(c); else taken.push(c);
      show(c[0] + ", " + c[1] + " to " + c[2] + ". " + (clash ? "At that time " + clash[0] + " is running, so it is dropped." : "The room is free, so it is taken."), c);
    });
    show("Done. Classes with this rule: " + bn(taken.length) + ". " + (taken.length === MOST ? "More is not possible." : "But " + bn(MOST) + " were possible."), null);
    return out;
  }
  var play = Lesson.stepper(STEP_MS, function (f) {
    f.order.forEach(function (c, row) {
      var p = parts[c[0]], on = f.taken.indexOf(c) >= 0, l = p.bar.classList;
      p.bar.style.transform = "translateY(" + (21 + row * ROW) + "px)";
      l.toggle("found", c === f.now);
      l.toggle("done", on && c !== f.now);
      l.toggle("out", f.left.indexOf(c) >= 0 && c !== f.now);
      p.busy.classList.toggle("on", on);
    });
    $("status").textContent = f.text;
    $("opcost").textContent = bn(f.taken.length) + " / " + bn(f.left.length);
  });
  function load() {
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.op === op); });
    play(frames(op));
  }
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { op = b.dataset.op; load(); }
  });
  load();
})();

/* ---------- giving change ---------- */
(function () {
  var SETS = [[50, 20, 10, 5, 2, 1], [25, 10, 1]], MAX = 99, bn = Lesson.bn, set = 1, best;
  function $(id) { return document.getElementById(id); }

  function greedy(amount, notes) {
    var used = [];
    notes.forEach(function (n) { while (amount >= n) { used.push(n); amount -= n; } });
    return used;
  }
  // The fewest notes for every amount up to MAX, built from the smaller amounts.
  function fewest(notes) {
    var all = [[]];
    for (var a = 1; a <= MAX; a++) {
      var top = null;
      notes.forEach(function (n) {
        if (n <= a && (!top || all[a - n].length + 1 < top.length)) top = [n].concat(all[a - n]);
      });
      all.push(top);
    }
    return all.map(function (list) { return list.sort(function (p, q) { return q - p; }); });
  }
  function put(id, list) { $(id).innerHTML = list.map(function (n) { return "<span>" + n + "</span>"; }).join(""); }

  for (var i = 1; i <= MAX; i++) $("strip").appendChild(document.createElement("i"));
  var cells = [].slice.call($("strip").children);

  function draw() {
    var amount = Lesson.number("amount"), ok = amount !== null && amount >= 1 && amount <= MAX;
    cells.forEach(function (c, i) { c.classList.toggle("now", ok && i + 1 === amount); });
    if (!ok) {
      put("greedy", []); put("best", []);
      return $("verdict").textContent = "Give a number from 1 to " + MAX + ".";
    }
    var g = greedy(amount, SETS[set]), b = best[amount];
    put("greedy", g); put("best", b);
    $("verdict").textContent = g.length === b.length
      ? "Notes greedy needed: " + bn(g.length) + ". Fewer is not possible."
      : "Greedy lost: " + bn(g.length) + " notes, when " + bn(b.length) + " would have been enough.";
  }
  function load() {
    best = fewest(SETS[set]);
    var lost = 0;
    cells.forEach(function (c, i) {
      var bad = greedy(i + 1, SETS[set]).length > best[i + 1].length;
      c.classList.toggle("lost", bad);
      if (bad) lost++;
    });
    $("lost").textContent = "Each box is an amount of taka, from 1 to " + MAX + ". " + (lost ? "Greedy loses on the " + bn(lost) + " dark ones. Press one to see." : "Greedy does not lose on any of them.");
    document.querySelectorAll("#sets button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.v) === set); });
    draw();
  }
  $("sets").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { set = Number(b.dataset.v); load(); }
  });
  $("strip").addEventListener("click", function (e) {
    var i = cells.indexOf(e.target);
    if (i >= 0) { $("amount").value = i + 1; draw(); }
  });
  $("amount").addEventListener("input", draw);
  load();
})();
