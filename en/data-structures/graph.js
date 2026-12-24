/* The two visuals of the Graph lesson: a graph you can draw, and BFS and DFS one step at a time. */

/* ---------- draw a graph, see its list and matrix ---------- */
(function () {
  var NAMES = ["A", "B", "C", "D", "E"], POS = [[268, 32], [440, 118], [372, 236], [164, 236], [96, 118]];
  var bn = Lesson.bn;
  function $(id) { return document.getElementById(id); }
  var svg = $("sketch"), kinds = $("kind").children;
  var has = NAMES.map(function () { return [0, 0, 0, 0, 0]; }), directed = false, chosen = null;

  svg.innerHTML = '<defs><marker id="way" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z" style="fill:var(--draw);stroke:none;opacity:1"/></marker></defs><g id="lines"></g>' +
    POS.map(function (p, i) {
      return '<g class="spot" role="button" tabindex="0" aria-label="node ' + NAMES[i] + '" transform="translate(' + p[0] + " " + p[1] + ')"><rect x="-26" y="-26" width="52" height="52" rx="26"/><text y="7">' + NAMES[i] + "</text></g>";
    }).join("");
  var spots = [].slice.call(svg.querySelectorAll(".spot"));

  function neighbors(i) { return NAMES.filter(function (n, k) { return has[i][k]; }); }
  function draw(text) {
    var d = "";
    for (var i = 0; i < 5; i++) for (var j = 0; j < 5; j++) {
      if (!has[i][j] || (!directed && j < i)) continue;
      var a = POS[i], b = POS[j], dx = b[0] - a[0], dy = b[1] - a[1], cut = 30 / Math.hypot(dx, dy);   // stops at the circle's rim
      d += '<path d="M' + (a[0] + dx * cut) + " " + (a[1] + dy * cut) + "L" + (b[0] - dx * cut) + " " + (b[1] - dy * cut) + '"' + (directed ? ' marker-end="url(#way)"' : "") + "/>";
    }
    $("lines").innerHTML = d;
    spots.forEach(function (s, i) { s.classList.toggle("now", i === chosen); });
    [].forEach.call(kinds, function (b, k) { b.setAttribute("aria-pressed", (k === 1) === directed); });
    $("list").innerHTML = NAMES.map(function (n, i) { return "<div>" + n + ": " + (neighbors(i).join(", ") || "–") + "</div>"; }).join("");
    $("matrix").innerHTML = "<b></b>" + NAMES.map(function (n) { return "<b>" + n + "</b>"; }).join("") +
      NAMES.map(function (n, i) { return "<b>" + n + "</b>" + has[i].map(function (v) { return '<span class="' + (v ? "on" : "") + '">' + v + "</span>"; }).join(""); }).join("");
    $("note").textContent = text;
  }
  function pick(i) {
    if (chosen === null) { chosen = i; return draw(NAMES[i] + " is chosen. Now press another node."); }
    var a = chosen;
    chosen = null;
    if (a === i) return draw("The choice is cancelled.");
    var now = has[a][i] ? 0 : 1;
    has[a][i] = now;
    if (!directed) has[i][a] = now;
    draw(NAMES[a] + (directed ? " → " : " – ") + NAMES[i] + (now ? ": edge added. " : ": edge removed. ") +
      (directed ? NAMES[a] + " now has " + bn(neighbors(a).length) + " edge(s) going out." : NAMES[a] + " now has degree " + bn(neighbors(a).length) + "."));
  }
  spots.forEach(function (s, i) {
    s.addEventListener("click", function () { pick(i); });
    s.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(i); }
    });
  });
  function turn(to) {
    if (to === directed) return;
    directed = to; chosen = null;
    for (var i = 0; i < 5; i++) for (var j = i + 1; j < 5; j++) {
      if (directed) has[j][i] = 0;                               // keep one direction of each edge
      else has[i][j] = has[j][i] = has[i][j] || has[j][i];       // an edge now counts both ways
    }
    draw(directed ? "Now every edge has a direction. The matrix is no longer the same on both sides." : "Now edges are the same both ways. The matrix is exactly the same on both sides.");
  }
  kinds[0].addEventListener("click", function () { turn(false); });
  kinds[1].addEventListener("click", function () { turn(true); });
  [[0, 1], [0, 4], [1, 2], [2, 4]].forEach(function (e) { has[e[0]][e[1]] = has[e[1]][e[0]] = 1; });
  draw("D is not joined to anyone yet. Try joining it.");
})();

/* ---------- BFS and DFS, one step at a time ---------- */
(function () {
  var NAMES = ["A", "B", "C", "D", "E", "F", "G"];
  var POS = [[48, 150], [166, 60], [166, 240], [300, 60], [300, 190], [410, 125], [500, 125]];
  var EDGES = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 4], [3, 5], [4, 5], [5, 6]];
  var bn = Lesson.bn;
  function $(id) { return document.getElementById(id); }
  var near = NAMES.map(function (n, i) {
    return EDGES.filter(function (e) { return e.indexOf(i) >= 0; }).map(function (e) { return e[0] === i ? e[1] : e[0]; }).sort();
  });
  var svg = $("arr"), way = "bfs", begin = 0;
  var held, seen, order, from, far, now, over;    // held: the queue (BFS) or the stack (DFS)

  svg.innerHTML = EDGES.map(function (e) {
    var a = POS[e[0]], b = POS[e[1]];
    return '<path class="link" d="M' + a[0] + " " + a[1] + "L" + b[0] + " " + b[1] + '"/>';
  }).join("") + POS.map(function (p, i) {
    return '<g class="item" role="button" tabindex="0" aria-label="' + NAMES[i] + ': start here" style="transform:translate(' + p[0] + "px," + p[1] + 'px)"><rect x="-26" y="-26" width="52" height="52"/><text y="8">' + NAMES[i] + "</text></g>";
  }).join("");
  var nodes = [].slice.call(svg.querySelectorAll(".item")), lines = [].slice.call(svg.querySelectorAll(".link"));
  function to(i) { return NAMES[i]; }
  function names(list) { return list.map(function (i) { return NAMES[i]; }).join(", "); }

  function draw(text) {
    nodes.forEach(function (g, i) {
      g.classList.toggle("found", i === now);
      g.classList.toggle("seen", i !== now && order.indexOf(i) >= 0);
      g.classList.toggle("wait", i !== now && order.indexOf(i) < 0 && !!seen[i]);
    });
    lines.forEach(function (l, k) {               // the edges by which new nodes were reached
      l.classList.toggle("fresh", from[EDGES[k][0]] === EDGES[k][1] || from[EDGES[k][1]] === EDGES[k][0]);
    });
    $("lane").textContent = way === "bfs" ? "Queue" : "Stack";
    $("held").innerHTML = held.length ? held.map(function (i) { return "<span>" + NAMES[i] + "</span>"; }).join("") : "empty";
    $("order").textContent = order.map(function (i) { return NAMES[i]; }).join(" ") || "–";
    $("opcost").textContent = bn(order.length) + "/" + bn(NAMES.length);
    $("next").textContent = over ? "Watch again" : order.length ? "Next" : "Start";
    $("status").textContent = text;
  }
  function start(text) {
    seen = {}; order = []; from = {}; far = {}; now = null; over = false; held = [];
    if (way === "bfs") { held = [begin]; seen[begin] = true; far[begin] = 0; }
    $("ops").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.op === way); });
    draw(text || (way === "bfs" ? NAMES[begin] + " is waiting in the queue. The left one is the front." : NAMES[begin] + " will be the start. The right end of the stack is the top."));
  }
  function bfsStep() {
    now = held.shift();
    order.push(now);
    var fresh = near[now].filter(function (i) { return !seen[i]; });
    fresh.forEach(function (i) { seen[i] = true; from[i] = now; far[i] = far[now] + 1; held.push(i); });
    over = !held.length;
    draw(NAMES[now] + " left the queue. " + (fresh.length ? "New neighbours in the queue: " + names(fresh) + ". Steps from " + NAMES[begin] + ": " + bn(far[now] + 1) + "."
      : "It has no new neighbours.") + (over ? " The queue is empty, all done." : ""));
  }
  function dfsStep() {
    if (!held.length) {
      now = begin; seen[now] = true; held.push(now); order.push(now);
      return draw(to(now) + " is reached, so push.");
    }
    var top = held[held.length - 1], next = near[top].find(function (i) { return !seen[i]; });
    if (next !== undefined) {
      seen[next] = true; from[next] = top; held.push(next); order.push(next); now = next;
      return draw(NAMES[top] + ": " + to(next) + " is new. Go there and push.");
    }
    held.pop();
    over = !held.length;
    now = over ? null : held[held.length - 1];
    draw(NAMES[top] + " has no neighbours left to visit, so pop. " + (over ? "The stack is empty, all done." : to(now) + " is on top again."));
  }
  $("next").addEventListener("click", function () {
    if (over) return start();
    if (way === "bfs") bfsStep(); else dfsStep();
  });
  $("reset").addEventListener("click", function () { start(); });
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { way = b.dataset.op; start(); }
  });
  nodes.forEach(function (g, i) {
    function go() { begin = i; start(); }
    g.addEventListener("click", go);
    g.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); }
    });
  });
  start();
})();
