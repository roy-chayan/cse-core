/* The two visuals of the Shortest Path lesson: Dijkstra on a small map, and a grid with walls. */

/* ---------- Dijkstra on a map ---------- */
(function () {
  var AT = { A: [40, 150], B: [160, 62], C: [160, 238], D: [280, 150], E: [390, 62], F: [390, 238], G: [496, 150] };
  var ROADS = [["A", "B", 7], ["A", "C", 2], ["B", "C", 3], ["B", "D", 2], ["B", "E", 6], ["C", "D", 8], ["C", "F", 10],
    ["D", "E", 3], ["D", "F", 4], ["E", "G", 5], ["F", "G", 2]];
  var NAMES = Object.keys(AT), STEP_MS = 1100, bn = Lesson.bn, goal = "G", current;
  function $(id) { return document.getElementById(id); }
  var svg = $("arr"), nodes = {}, lines = {}, far = {};
  function key(a, b) { return a < b ? a + b : b + a; }

  svg.innerHTML = ROADS.map(function (r) {
    var p = AT[r[0]], q = AT[r[1]];
    return '<path class="link" d="M' + p[0] + " " + p[1] + "L" + q[0] + " " + q[1] + '"/>';
  }).join("") + ROADS.map(function (r) {
    var p = AT[r[0]], q = AT[r[1]], w = String(r[2]).length * 14 + 10;
    return '<g class="weight" transform="translate(' + (p[0] + q[0]) / 2 + " " + (p[1] + q[1]) / 2 + ')"><rect x="' + -w / 2 + '" y="-13" width="' + w + '" height="26"/><text y="7">' + r[2] + "</text></g>";
  }).join("") + NAMES.map(function (n) {
    var p = AT[n];
    return '<g class="item bar" style="transform:translate(' + p[0] + "px," + p[1] + 'px)"><rect x="-24" y="-24" width="48" height="48"/><text y="7">' + n + '</text></g><text class="far" x="' + p[0] + '" y="' + (p[1] < 100 ? p[1] - 34 : p[1] + 48) + '"></text>';
  }).join("");
  ROADS.forEach(function (r, i) { lines[key(r[0], r[1])] = svg.querySelectorAll(".link")[i]; });
  NAMES.forEach(function (n, i) { nodes[n] = svg.querySelectorAll(".item")[i]; far[n] = svg.querySelectorAll(".far")[i]; });

  var frames = (function () {
    var dist = { A: 0 }, before = {}, done = [], out = [];
    function near(n) {
      return ROADS.filter(function (r) { return r[0] === n || r[1] === n; }).map(function (r) { return { to: r[0] === n ? r[1] : r[0], cost: r[2] }; });
    }
    function show(text, now, to) {
      out.push({ dist: Object.assign({}, dist), before: Object.assign({}, before), done: done.slice(), now: now, to: to, text: text, end: false });
    }
    show("The distance of A is 0. Everyone else has ∞, not known.", null, null);
    while (done.length < NAMES.length) {
      var n = NAMES.filter(function (m) { return m in dist && done.indexOf(m) < 0; }).sort(function (a, b) { return dist[a] - dist[b]; })[0];
      done.push(n);
      show(done.length === 1 ? "We start from A." : "The nearest of the rest is " + n + ". Its distance " + dist[n] + " is final.", n, null);
      near(n).forEach(function (e) {
        if (done.indexOf(e.to) >= 0) return;
        var d = dist[n] + e.cost, old = dist[e.to], sum = e.to + ": " + dist[n] + " + " + e.cost + " = " + d;
        if (old === undefined || d < old) {
          dist[e.to] = d; before[e.to] = n;
          show(sum + (old === undefined ? ". The first path found." : ". Before it was " + old + ", so this is less. It is changed."), n, e.to);
        } else show(sum + ". Before it was " + old + ", which is better. Not changed.", n, e.to);
      });
    }
    show("", null, null);
    out[out.length - 1].end = true;
    return out;
  })();

  function draw(f) {
    current = f;
    var path = [];
    if (f.end) for (var n = goal; n; n = f.before[n]) path.unshift(n);
    NAMES.forEach(function (n) {
      var l = nodes[n].classList, on = path.indexOf(n) >= 0;
      l.toggle("found", n === f.now || on);
      l.toggle("wait", n === f.to);
      l.toggle("done", f.done.indexOf(n) >= 0 && n !== f.now && !on);
      far[n].textContent = n in f.dist ? f.dist[n] : "∞";
      far[n].classList.toggle("now", n === f.to);
    });
    Object.keys(lines).forEach(function (k) {
      var on = f.to && k === key(f.now, f.to);
      for (var i = 1; i < path.length; i++) if (k === key(path[i - 1], path[i])) on = true;
      lines[k].classList.toggle("fresh", !!on);
    });
    $("status").textContent = f.end ? "Done. " + path.join(" → ") + ", total " + f.dist[goal] + "." : f.text;
    $("opcost").textContent = bn(f.done.length) + " / " + bn(NAMES.length);
    document.querySelectorAll("#goals button").forEach(function (b) { b.setAttribute("aria-pressed", b.textContent === goal); });
  }
  $("goals").insertAdjacentHTML("beforeend", NAMES.slice(1).map(function (n) { return '<button type="button">' + n + "</button>"; }).join(""));
  $("goals").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { goal = b.textContent; draw(current); }
  });
  Lesson.stepper(STEP_MS, draw)(frames);
})();

/* ---------- a grid with walls ---------- */
(function () {
  // # is a wall, S the start, G the goal.
  var MAPS = [[
    "...............",
    ".......#.......",
    ".......#.......",
    ".......#.......",
    "...S...#...G...",
    ".......#.......",
    ".......#.......",
    ".......#.......",
    "..............."], [
    "...............",
    "...######......",
    "........#......",
    "........#......",
    "...S....#..G...",
    "........#......",
    "........#......",
    "...######......",
    "..............."], [
    "...............",
    "...............",
    "...............",
    "...............",
    "...S.......G...",
    "...............",
    "...............",
    "...............",
    "..............."]];
  var W = 15, H = 9, START = 4 * W + 3, GOAL = 4 * W + 11, bn = Lesson.bn, way = "dijkstra", map = 0, walls;
  function $(id) { return document.getElementById(id); }
  $("maze").innerHTML = new Array(W * H + 1).join("<i></i>");
  var cells = [].slice.call($("maze").children);
  cells[START].textContent = "S"; cells[GOAL].textContent = "G";
  cells[START].className = cells[GOAL].className = "end";

  function guess(i) { return Math.abs(i % W - GOAL % W) + Math.abs(Math.floor(i / W) - Math.floor(GOAL / W)); }
  // Same search for both: A* only adds the guess. Equal choices go to the one further along.
  function search(kind) {
    var dist = {}, before = {}, open = [START], looked = [];
    dist[START] = 0;
    function rank(i) { return dist[i] + (kind === "astar" ? guess(i) : 0); }
    while (open.length) {
      var best = 0;
      for (var k = 1; k < open.length; k++) {
        var a = open[k], b = open[best];
        if (rank(a) < rank(b) || (rank(a) === rank(b) && dist[a] > dist[b])) best = k;
      }
      var i = open.splice(best, 1)[0];
      looked.push(i);
      if (i === GOAL) break;
      [i % W < W - 1 ? i + 1 : -1, i % W ? i - 1 : -1, i - W, i + W].forEach(function (n) {
        if (n < 0 || n >= W * H || walls[n] || dist[n] <= dist[i] + 1) return;
        dist[n] = dist[i] + 1; before[n] = i;
        if (open.indexOf(n) < 0) open.push(n);
      });
    }
    var path = [];
    if (GOAL in dist) for (var p = GOAL; p !== undefined; p = before[p]) path.unshift(p);
    return { looked: looked, path: path };
  }
  function draw() {
    var r = search(way), other = search(way === "astar" ? "dijkstra" : "astar"), name = way === "astar" ? "A*" : "Dijkstra";
    cells.forEach(function (c, i) {
      c.classList.toggle("brick", walls[i]);
      c.classList.toggle("looked", r.looked.indexOf(i) >= 0);
      c.classList.toggle("way", r.path.indexOf(i) >= 0);
    });
    document.querySelectorAll("#ways button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.v === way); });
    document.querySelectorAll("#walls button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.v) === map); });
    $("verdict").textContent = r.path.length
      ? "Steps in the path: " + bn(r.path.length - 1) + ". " + name + " looked at " + bn(r.looked.length) + " boxes, " + (way === "astar" ? "Dijkstra" : "A*") + " at " + bn(other.looked.length) + "."
      : "There is no path. " + name + " looked at all " + bn(r.looked.length) + " boxes it could reach before it was sure.";
  }
  function load() {
    walls = MAPS[map].join("").split("").map(function (c) { return c === "#"; });
    draw();
  }
  $("ways").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { way = b.dataset.v; draw(); }
  });
  $("walls").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { map = Number(b.dataset.v); load(); }
  });
  $("maze").addEventListener("click", function (e) {
    var i = cells.indexOf(e.target);
    if (i < 0 || i === START || i === GOAL) return;
    walls[i] = !walls[i]; map = -1; draw();
  });
  load();
})();
