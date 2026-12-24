/* The three visuals of the Dynamic Programming lesson: the calls of fib(5), filling a table, and the best run of days. */

/* ---------- the calls of fib(5) ---------- */
(function () {
  var N = 5, FIB = [0, 1, 1, 2, 3, 5], STEP_MS = 750, bn = Lesson.bn, op = "plain";
  function $(id) { return document.getElementById(id); }
  var svg = $("arr"), nodes = [], leaf = 0;

  // The whole tree is always drawn; calls that have not happened stay faint.
  (function grow(n, depth, parent) {
    var node = { n: n, id: nodes.length, parent: parent, y: 28 + depth * 59, kids: [] };
    nodes.push(node);
    if (n < 2) node.x = 44 + leaf++ * 64;
    else {
      node.kids = [grow(n - 1, depth + 1, node), grow(n - 2, depth + 1, node)];
      node.x = (node.kids[0].x + node.kids[1].x) / 2;
    }
    return node;
  })(N, 0, null);
  svg.innerHTML = nodes.map(function (d) {
    return d.parent ? '<path class="link" d="M' + d.parent.x + " " + d.parent.y + "L" + d.x + " " + d.y + '"/>' : "<path/>";
  }).join("") + nodes.map(function (d) {
    return '<g class="item bar" style="transform:translate(' + d.x + "px," + d.y + 'px)"><rect x="-23" y="-23" width="46" height="46"/><text y="7">' + d.n + "</text></g>";
  }).join("");
  var lines = svg.querySelectorAll("path"), balls = svg.querySelectorAll(".item");
  $("slots").innerHTML = FIB.map(function (v, i) { return "<div><small>" + i + "</small><b></b></div>"; }).join("");
  var slots = $("slots").children;

  function frames(memo) {
    var out = [], called = [], done = [], times = FIB.map(function () { return 0; }), known = FIB.map(function () { return null; });
    function show(text, now) {
      out.push({ memo: memo, called: called.slice(), done: done.slice(), slots: (memo ? known : times).slice(), now: now, text: text });
    }
    show(memo ? "Every answer will be written down." : "Nothing will be remembered.", null);
    (function call(d) {
      var name = "fib(" + d.n + ")";
      called.push(d.id); times[d.n]++;
      if (d.n < 2) {
        done.push(d.id); known[d.n] = d.n;
        return show(name + " is known: " + d.n + "." + (!memo && times[d.n] > 1 ? " That makes " + bn(times[d.n]) + " times." : ""), d);
      }
      if (memo && known[d.n] !== null) {
        done.push(d.id);
        return show(name + " is already written down: " + known[d.n] + ". No need to go lower.", d);
      }
      show(!memo && times[d.n] > 1 ? name + " is worked out again. That makes " + bn(times[d.n]) + " times." : name + " needs fib(" + (d.n - 1) + ") and fib(" + (d.n - 2) + ").", d);
      d.kids.forEach(call);
      done.push(d.id); known[d.n] = FIB[d.n];
      show(name + " = " + FIB[d.n - 1] + " + " + FIB[d.n - 2] + " = " + FIB[d.n] + "." + (d.parent ? "" : " Done, total calls: " + bn(called.length) + "."), d);
    })(nodes[0]);
    return out;
  }
  var play = Lesson.stepper(STEP_MS, function (f) {
    nodes.forEach(function (d, i) {
      var l = balls[i].classList, on = f.called.indexOf(i) >= 0;
      l.toggle("found", d === f.now);
      l.toggle("done", d !== f.now && f.done.indexOf(i) >= 0);
      l.toggle("out", !on);
      if (d.parent) lines[i].classList.toggle("dim", !on);
    });
    f.slots.forEach(function (v, i) {
      slots[i].lastChild.textContent = v === null ? "" : f.memo ? v : bn(v);
      slots[i].classList.toggle("now", !!f.now && f.now.n === i);
    });
    $("status").textContent = f.text;
    $("opcost").textContent = bn(f.called.length);
  });
  function load() {
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.op === op); });
    $("lane").textContent = op === "memo" ? "Answers written down" : "How many times each was worked out";
    play(frames(op === "memo"));
  }
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { op = b.dataset.op; load(); }
  });
  load();
})();

/* ---------- filling a table ---------- */
(function () {
  var NOTES = [1, 3, 4], MAX = 12, bn = Lesson.bn, best = [0], last = [0], filled = 0, at = 0;
  function $(id) { return document.getElementById(id); }
  for (var a = 1; a <= MAX; a++) {
    best[a] = Infinity;
    NOTES.forEach(function (n) { if (n <= a && best[a - n] + 1 < best[a]) { best[a] = best[a - n] + 1; last[a] = n; } });
  }
  $("dp").innerHTML = best.map(function (v, i) { return '<button type="button"><small>' + i + "</small><b></b></button>"; }).join("");
  var cells = [].slice.call($("dp").children);

  function used(amount) {
    var list = [];
    while (amount) { list.push(last[amount]); amount -= last[amount]; }
    return list.sort(function (p, q) { return q - p; });
  }
  function greedy(amount) {
    var list = [];
    NOTES.slice().reverse().forEach(function (n) { while (amount >= n) { list.push(n); amount -= n; } });
    return list;
  }
  function draw() {
    var from = NOTES.filter(function (n) { return n <= at; });
    cells.forEach(function (c, i) {
      c.disabled = i > filled;
      c.lastChild.textContent = i > filled ? "" : best[i];
      c.setAttribute("aria-pressed", i === at);
      c.classList.toggle("seen", from.indexOf(at - i) >= 0);
    });
    $("options").innerHTML = from.map(function (n) {
      return '<p class="' + (n === last[at] ? "least" : "") + '">Last one ' + n + ": 1 + best[" + (at - n) + "] = " + (best[at - n] + 1) + (n === last[at] ? " ✓" : "") + "</p>";
    }).join("");
    var g = greedy(at);
    $("verdict").textContent = at === 0 ? "Zero taka needs no notes. This is where we start."
      : at + " taka needs this many notes: " + bn(best[at]) + ". They are " + used(at).join(" + ") + "." + (g.length > best[at] ? " Greedy would take " + g.join(" + ") + ", that is, " + bn(g.length) + "." : "");
    $("fill").disabled = filled === MAX;
  }
  $("fill").addEventListener("click", function () { if (filled < MAX) { at = ++filled; draw(); } });
  $("clear").addEventListener("click", function () { filled = at = 0; draw(); });
  $("dp").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b && !b.disabled) { at = cells.indexOf(b); draw(); }
  });
  draw();
})();

/* ---------- the best run of days ---------- */
(function () {
  var SETS = [[3, -5, 4, -1, 2, 1, -8, 5], [-4, -2, -7, -1, -5, -3, -6, -9]], bn = Lesson.bn, set = 0, days, at, here, from, best;
  function $(id) { return document.getElementById(id); }
  function draw() {
    var over = at === days.length - 1, v = days[at], old = here[at - 1];
    [].forEach.call($("days").children, function (c, i) {
      c.lastChild.textContent = i > at ? "" : here[i];
      c.classList.toggle("today", i === at);
      c.classList.toggle("seen", i < at && i >= from[at]);
      c.classList.toggle("best", over && i >= from[best] && i <= best);
    });
    $("day-verdict").textContent = (at === 0 ? "The first day, the sum is " + v + "."
      : from[at] === at ? "The earlier sum is " + old + ", negative. So we drop it and start fresh from today’s " + v + "."
      : old + (v < 0 ? " − " + -v : " + " + v) + " = " + here[at] + ", we carry it along.") + " Best so far: " + here[best] + "."
      + (over ? " Done. The best is " + (from[best] === best ? "day " + bn(best + 1) + " alone." : "days " + bn(from[best] + 1) + " to " + bn(best + 1) + ".") : "");
    $("day-next").disabled = over;
  }
  // here: the best sum ending on each day. from: the day that run started. best: the day the best run ends.
  function visit() {
    at++;
    var fresh = !at || here[at - 1] < 0;
    here[at] = days[at] + (fresh ? 0 : here[at - 1]);
    from[at] = fresh ? at : from[at - 1];
    if (!at || here[at] > here[best]) best = at;
    draw();
  }
  function start() {
    days = SETS[set]; at = -1; here = []; from = []; best = 0;
    document.querySelectorAll("#days-set button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.v) === set); });
    $("days").innerHTML = days.map(function (v) { return "<div><small>" + v + "</small><b></b></div>"; }).join("");
    visit();
  }
  $("day-next").addEventListener("click", function () { if (at < days.length - 1) visit(); });
  $("day-clear").addEventListener("click", start);
  $("days-set").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { set = Number(b.dataset.v); start(); }
  });
  start();
})();
