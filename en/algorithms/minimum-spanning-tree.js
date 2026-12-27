/* The two visuals of the Minimum Spanning Tree lesson: Kruskal and Prim step by step, and choosing lines by hand with Union-Find. */

/* ---------- the map both visuals use ---------- */
var VILLAGES = (function () {
  var AT = { A: [40, 150], B: [160, 48], C: [160, 252], D: [280, 150], E: [390, 48], F: [390, 252], G: [496, 150] };
  var LINES = [["A", "B", 5], ["A", "C", 7], ["B", "C", 6], ["B", "D", 9], ["B", "E", 11], ["C", "D", 2], ["C", "F", 4],
    ["D", "E", 8], ["D", "F", 3], ["E", "G", 10], ["F", "G", 1]];
  var NAMES = Object.keys(AT);
  return {
    names: NAMES, lines: LINES,
    title: function (i) { return LINES[i][0] + "–" + LINES[i][1]; },
    // Draws the map and gives back its lines and nodes as elements.
    draw: function (svg) {
      svg.innerHTML = LINES.map(function (r) {
        var p = AT[r[0]], q = AT[r[1]];
        return '<path class="link" d="M' + p[0] + " " + p[1] + "L" + q[0] + " " + q[1] + '"/>';
      }).join("") + LINES.map(function (r) {
        var p = AT[r[0]], q = AT[r[1]], w = String(r[2]).length * 14 + 10;
        return '<g class="weight" transform="translate(' + (p[0] + q[0]) / 2 + " " + (p[1] + q[1]) / 2 + ')"><rect x="' + -w / 2 + '" y="-13" width="' + w + '" height="26"/><text y="7">' + r[2] + "</text></g>";
      }).join("") + NAMES.map(function (n) {
        return '<g class="item bar" style="transform:translate(' + AT[n][0] + "px," + AT[n][1] + 'px)"><rect x="-24" y="-24" width="48" height="48"/><text y="7">' + n + "</text></g>";
      }).join("");
      var nodes = {};
      svg.querySelectorAll(".item").forEach(function (g, i) { nodes[NAMES[i]] = g; });
      return { lines: svg.querySelectorAll(".link"), nodes: nodes };
    }
  };
})();

/* ---------- Kruskal and Prim ---------- */
var MST = (function () {
  var LINES = VILLAGES.lines, NAMES = VILLAGES.names, title = VILLAGES.title, bn = Lesson.bn;
  function recorder() {
    var r = { frames: [], kept: [], lost: [], cost: 0 };
    // now: the line being looked at. open: lines that could be chosen. joined: villages already connected.
    r.show = function (text, now, joined, open) {
      r.frames.push({ text: text, now: now, joined: joined, open: open || [], kept: r.kept.slice(), lost: r.lost.slice(), cost: r.cost });
    };
    r.keep = function (i) { r.kept.push(i); r.cost += LINES[i][2]; };
    return r;
  }
  function cheap(a, b) { return LINES[a][2] - LINES[b][2]; }
  return {
    kruskal: function () {
      var r = recorder(), team = {}, order = LINES.map(function (l, i) { return i; }).sort(cheap);
      NAMES.forEach(function (n) { team[n] = n; });
      function joined() { return NAMES.filter(function (n) { return NAMES.some(function (m) { return m !== n && team[m] === team[n]; }); }); }
      r.show("All the lines are sorted from cheap to expensive.", -1, []);
      for (var k = 0; r.kept.length < NAMES.length - 1; k++) {
        var i = order[k], a = team[LINES[i][0]], b = team[LINES[i][1]], name = title(i) + ", cost " + LINES[i][2] + ". ";
        if (a === b) {
          r.lost.push(i);
          r.show(name + "The two ends are already connected, taking it would make a cycle. Dropped.", i, joined());
        } else {
          NAMES.forEach(function (n) { if (team[n] === b) team[n] = a; });
          r.keep(i);
          r.show(name + "The two ends are in different groups. Taken.", i, joined());
        }
      }
      r.show("Done. " + bn(r.kept.length) + " lines connect " + bn(NAMES.length) + " villages, cost " + r.cost + ". There is no need to look at the other lines.", -1, NAMES);
      return r.frames;
    },
    prim: function () {
      var r = recorder(), joined = ["A"];
      r.show("We start from A. Any village would do.", -1, ["A"]);
      while (joined.length < NAMES.length) {
        var open = LINES.map(function (l, i) { return i; }).filter(function (i) {
          return (joined.indexOf(LINES[i][0]) < 0) !== (joined.indexOf(LINES[i][1]) < 0);
        }).sort(cheap);
        var i = open[0], l = LINES[i], fresh = joined.indexOf(l[0]) < 0 ? l[0] : l[1];
        r.show("Lines going out: " + bn(open.length) + ". Their costs: " + open.map(function (o) { return LINES[o][2]; }).join(", ") + ".", -1, joined.slice(), open);
        joined.push(fresh);
        r.keep(i);
        r.show("The cheapest is " + title(i) + ", cost " + l[2] + ". " + fresh + " is connected.", i, joined.slice());
      }
      r.show("Done. " + bn(r.kept.length) + " lines connect " + bn(NAMES.length) + " villages, cost " + r.cost + ".", -1, NAMES);
      return r.frames;
    }
  };
})();

(function () {
  var STEP_MS = 1200, bn = Lesson.bn, op = "kruskal";
  function $(id) { return document.getElementById(id); }
  var map = VILLAGES.draw($("arr"));
  var play = Lesson.stepper(STEP_MS, function (f) {
    map.lines.forEach(function (p, i) {
      p.classList.toggle("kept", f.kept.indexOf(i) >= 0);
      p.classList.toggle("lost", f.lost.indexOf(i) >= 0);
      p.classList.toggle("fresh", i === f.now || f.open.indexOf(i) >= 0);
    });
    var ends = f.now < 0 ? [] : VILLAGES.lines[f.now];
    VILLAGES.names.forEach(function (n) {
      var l = map.nodes[n].classList, on = ends.indexOf(n) >= 0;
      l.toggle("found", on);
      l.toggle("done", !on && f.joined.indexOf(n) >= 0);
    });
    $("status").textContent = f.text;
    $("opcost").textContent = bn(f.kept.length) + " / " + f.cost;
  });
  function load() {
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.op === op); });
    play(MST[op]());
  }
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { op = b.dataset.op; load(); }
  });
  load();
})();

/* ---------- choosing by hand ---------- */
(function () {
  var LINES = VILLAGES.lines, NAMES = VILLAGES.names, LEAST = 25, bn = Lesson.bn, chief, kept, cost;
  function $(id) { return document.getElementById(id); }
  var map = VILLAGES.draw($("hand"));
  $("lines").innerHTML = LINES.map(function (l, i) { return '<button type="button">' + VILLAGES.title(i) + " <small>" + l[2] + "</small></button>"; }).join("");
  $("chiefs").innerHTML = NAMES.map(function (n) { return "<div><small>" + n + "</small><b></b></div>"; }).join("");
  var buttons = [].slice.call($("lines").children), boxes = $("chiefs").children;

  function team(c) { return NAMES.filter(function (n) { return chief[n] === c; }); }
  function draw(text, moved, refused) {
    map.lines.forEach(function (p, i) {
      p.classList.toggle("kept", kept.indexOf(i) >= 0);
      p.classList.toggle("refused", i === refused);
    });
    buttons.forEach(function (b, i) { b.setAttribute("aria-pressed", kept.indexOf(i) >= 0); });
    NAMES.forEach(function (n, i) {
      boxes[i].lastChild.textContent = chief[n];
      boxes[i].classList.toggle("now", moved.indexOf(n) >= 0);
      map.nodes[n].classList.toggle("now", moved.indexOf(n) >= 0);
    });
    $("verdict").textContent = text;
  }
  function start() {
    chief = {}; kept = []; cost = 0;
    NAMES.forEach(function (n) { chief[n] = n; });
    draw("Choose a line. Try to join everyone for 25.", [], -1);
  }
  $("lines").addEventListener("click", function (e) {
    var i = buttons.indexOf(e.target.closest("button"));
    if (i < 0) return;
    var a = LINES[i][0], b = LINES[i][1], p = chief[a], q = chief[b];
    if (kept.indexOf(i) >= 0) return draw(VILLAGES.title(i) + " is already taken.", [], -1);
    if (p === q) return draw(a + " and " + b + " have the same leader, " + p + ". They are already in one group, and this line would make a cycle. So it is dropped.", [], i);
    var big = team(p).length >= team(q).length ? p : q, small = big === p ? q : p, moved = team(small);
    moved.forEach(function (n) { chief[n] = big; });
    kept.push(i); cost += LINES[i][2];
    var text = a + "’s leader was " + p + ", " + b + "’s was " + q + ". Different groups, so they join. Their leader is now " + big + ". Cost " + cost + ".";
    if (kept.length === NAMES.length - 1) text = "Everyone is connected, cost " + cost + ". " + (cost === LEAST ? "Less is not possible!" : "The least possible is " + LEAST + ", so you spent " + bn(cost - LEAST) + " too much. Try again.");
    draw(text, moved, -1);
  });
  $("clear").addEventListener("click", start);
  start();
})();
