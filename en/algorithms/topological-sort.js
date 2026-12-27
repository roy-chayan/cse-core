/* The two visuals of the Topological Sort lesson: Kahn's algorithm on a map of courses, and putting jobs in order by hand. */

/* ---------- courses ---------- */
(function () {
  var AT = { Python: [60, 66], Math: [60, 236], DS: [200, 66], DB: [340, 66], OS: [340, 151], Algo: [340, 236], AI: [476, 151] };
  // From, to, and the path of the arrow. The last one is only there on the map with a cycle.
  var ARROWS = [
    ["Python", "DS", "M112 66H142"], ["Math", "Algo", "M112 236H282"], ["DS", "DB", "M252 66H282"], ["DS", "OS", "M236 90L284 130"],
    ["DS", "Algo", "M212 90L288 206"], ["DB", "AI", "M392 78L450 121"], ["Algo", "AI", "M392 224L450 181"], ["OS", "Python", "M288 156C200 166 96 160 66 97"]];
  var NAMES = Object.keys(AT), STEP_MS = 1100, bn = Lesson.bn, op = "fine", W = 104;
  function $(id) { return document.getElementById(id); }
  var svg = $("arr"), nodes = {}, left = {};

  svg.innerHTML = "<defs>" + ["tip", "tip-fresh"].map(function (id) {
    return '<marker id="' + id + '" viewBox="0 0 8 8" refX="1" refY="4" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0l8 4-8 4z"/></marker>';
  }).join("") + "</defs>" + ARROWS.map(function (a) { return '<path class="link" d="' + a[2] + '"/>'; }).join("") + NAMES.map(function (n) {
    return '<g class="item bar" style="transform:translate(' + AT[n][0] + "px," + AT[n][1] + 'px)"><rect x="' + -W / 2 + '" y="-23" width="' + W + '" height="46"/><text y="7">' + n + '</text></g><text class="far" x="' + (AT[n][0] + (n === "AI" ? 1 : -1) * (W / 2 - 16) - 6) + '" y="' + (AT[n][1] - 31) + '"></text>';
  }).join("");
  var lines = svg.querySelectorAll(".link");
  NAMES.forEach(function (n, i) { nodes[n] = svg.querySelectorAll(".item")[i]; left[n] = svg.querySelectorAll(".far")[i]; });

  function frames(count) {
    var arrows = ARROWS.slice(0, count), need = {}, ready = [], order = [], cut = [], out = [];
    function show(text, now, arrow, to) {
      out.push({ need: Object.assign({}, need), ready: ready.slice(), order: order.slice(), cut: cut.slice(), count: count, now: now, arrow: arrow, to: to, text: text });
    }
    NAMES.forEach(function (n) { need[n] = arrows.filter(function (a) { return a[1] === n; }).length; });
    ready = NAMES.filter(function (n) { return !need[n]; });
    show("At the start these have no conditions: " + ready.join(" and ") + ".", null, -1, null);
    while (ready.length) {
      var n = ready.shift();
      order.push(n);
      show(n + " is taken.", n, -1, null);
      arrows.forEach(function (a, i) {
        if (a[0] !== n) return;
        need[a[1]]--; cut.push(i);
        if (!need[a[1]]) ready.push(a[1]);
        show(a[1] + ": one condition is met, " + (need[a[1]] ? "left: " + need[a[1]] + "." : "none left. It is ready too."), n, i, a[1]);
      });
    }
    var stuck = NAMES.filter(function (m) { return order.indexOf(m) < 0; });
    show(stuck.length ? "Nobody is ready, yet " + bn(stuck.length) + " are left. Python → DS → OS → Python is a cycle." : "Everything is arranged. Every arrow points forward.", null, -1, null);
    out[out.length - 1].stuck = stuck;
    return out;
  }
  function row(id, list) { $(id).innerHTML = list.map(function (n) { return "<span>" + n + "</span>"; }).join(""); }
  var play = Lesson.stepper(STEP_MS, function (f) {
    lines.forEach(function (p, i) {
      p.style.display = i < f.count ? "" : "none";
      p.classList.toggle("fresh", i === f.arrow);
      p.classList.toggle("dim", i !== f.arrow && f.cut.indexOf(i) >= 0);
      p.setAttribute("marker-end", "url(#" + (i === f.arrow ? "tip-fresh" : "tip") + ")");
    });
    NAMES.forEach(function (n) {
      var l = nodes[n].classList;
      l.toggle("found", n === f.now);
      l.toggle("wait", n === f.to || (f.stuck || []).indexOf(n) >= 0);
      l.toggle("done", n !== f.now && f.order.indexOf(n) >= 0);
      left[n].textContent = f.order.indexOf(n) >= 0 ? "" : f.need[n];
      left[n].classList.toggle("now", n === f.to);
    });
    row("ready", f.ready); row("order", f.order);
    $("status").textContent = f.text;
    $("opcost").textContent = bn(f.order.length) + " / " + bn(NAMES.length);
  });
  function load() {
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.op === op); });
    play(frames(op === "loop" ? ARROWS.length : ARROWS.length - 1));
  }
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { op = b.dataset.op; load(); }
  });
  load();
})();

/* ---------- making tea ---------- */
(function () {
  // Each job, and the jobs that must come before it.
  var JOBS = [["Pour into cups", [2, 3, 5]], ["Add tea leaves", [4]], ["Add sugar", [1]], ["Add milk", [1]], ["Boil water", []], ["Wash cups", []]];
  var bn = Lesson.bn, done = [];
  function $(id) { return document.getElementById(id); }
  $("jobs").innerHTML = JOBS.map(function (j) { return '<button type="button">' + j[0] + "</button>"; }).join("");
  var buttons = [].slice.call($("jobs").children);

  function missing(i, list) { return JOBS[i][1].filter(function (b) { return list.indexOf(b) < 0; }); }
  // Every right order there is, counted one by one.
  function ways(list) {
    if (list.length === JOBS.length) return 1;
    return JOBS.reduce(function (sum, j, i) { return sum + (list.indexOf(i) < 0 && !missing(i, list).length ? ways(list.concat(i)) : 0); }, 0);
  }
  function draw(text) {
    buttons.forEach(function (b, i) { b.setAttribute("aria-pressed", done.indexOf(i) >= 0); });
    $("line").innerHTML = done.map(function (i, k) { return "<span><b>" + bn(k + 1) + "</b>" + JOBS[i][0] + "</span>"; }).join("");
    $("verdict").textContent = text;
  }
  function start() { done = []; draw("What will you start with?"); }
  $("jobs").addEventListener("click", function (e) {
    var i = buttons.indexOf(e.target.closest("button"));
    if (i < 0 || done.indexOf(i) >= 0) return;
    var lack = missing(i, done);
    if (lack.length) return draw("“" + JOBS[i][0] + "” cannot be done yet. Needed first: " + lack.map(function (b) { return JOBS[b][0]; }).join(", ") + ".");
    done.push(i);
    var open = JOBS.filter(function (j, k) { return done.indexOf(k) < 0 && !missing(k, done).length; }).length;
    draw(done.length === JOBS.length ? "The tea is ready! The number of right orders for these jobs is " + bn(ways([])) + ", and yours is one of them." : "Good. Jobs you can do now: " + bn(open) + ".");
  });
  $("clear").addEventListener("click", start);
  start();
})();
