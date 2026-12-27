/* The two visuals of the Fast Sorting lesson: merge and quick sort step by step, and real comparison counts. */

/* ---------- step by step ----------
   A frame says where everything is: list (by index), low/high (the part being worked on), mid (split point or -1),
   down (values on the lower shelf, in order), now (values being looked at), pivot, edge/seen (quick sort's two groups),
   done (values in a sorted part), text, compares, moves. */
var FAST = (function () {
  function recorder(list) {
    var r = { a: list.slice(), frames: [], compares: 0, moves: 0, done: [] };
    r.show = function (text, low, high, more) {
      var f = { list: r.a.slice(), low: low, high: high, mid: -1, down: [], now: [], pivot: null, edge: -1, seen: -1,
        done: r.done.slice(), text: text, compares: r.compares, moves: r.moves };
      for (var k in more) f[k] = more[k];
      r.frames.push(f);
    };
    return r;
  }
  return {
    merge: function (list) {
      var r = recorder(list), a = r.a, n = a.length;
      r.show("It starts by splitting in the middle.", 0, n);
      (function sort(low, high) {
        if (high - low < 2) return;
        var mid = (low + high) >> 1, i = low, j = mid, down = [];
        r.show(Lesson.bn(high - low) + " numbers are split into two parts.", low, high, { mid: mid });
        sort(low, mid); sort(mid, high);
        while (i < mid && j < high) {
          var x = a[i], y = a[j], small = Math.min(x, y);
          r.compares++; r.moves++;
          if (x <= y) i++; else j++;
          down = down.concat(small);
          r.show(x + " and " + y + ": " + small + " is smaller, so it comes down first.", low, high, { mid: mid, now: [x, y], down: down });
        }
        var rest = a.slice(i, mid).concat(a.slice(j, high));
        r.moves += rest.length;
        down = down.concat(rest);
        r.show("The other part is finished, so " + rest.join(", ") + " comes down without a comparison.", low, high, { mid: mid, now: rest, down: down });
        for (var k = 0; k < down.length; k++) a[low + k] = down[k];
        r.done = r.done.filter(function (v) { return down.indexOf(v) < 0; }).concat(down);
        r.show(high - low === n ? "Everything is sorted." : "These " + Lesson.bn(high - low) + " are sorted now.", low, high);
      })(0, n);
      return r.frames;
    },
    quick: function (list) {
      var r = recorder(list), a = r.a, n = a.length;
      function swap(i, j) { if (i !== j) { var t = a[i]; a[i] = a[j]; a[j] = t; r.moves++; } }
      function place(v, text, low, high) {
        r.done.push(v);
        r.show(text + (r.done.length === n ? " Everything is sorted." : ""), r.done.length === n ? 0 : low, r.done.length === n ? n : high);
      }
      r.show("The last number will be the pivot.", 0, n);
      (function sort(low, high) {
        if (low >= high) return;
        if (high - low === 1) return place(a[low], a[low] + " is alone, so it is in the right place.", low, high);
        var pivot = a[high - 1], edge = low;
        r.show("The pivot is " + pivot + ".", low, high, { pivot: pivot });
        for (var i = low; i < high - 1; i++) {
          var v = a[i], small = v < pivot;
          r.compares++;
          if (small) swap(i, edge++);
          r.show(small ? v + " is smaller, it joins the smaller group." : v + " is larger, it stays in the larger group.", low, high, { pivot: pivot, now: [v], edge: edge, seen: i + 1 });
        }
        swap(edge, high - 1);
        place(pivot, pivot + " sits between the two groups, and this is its final place.", low, high);
        sort(low, edge); sort(edge + 1, high);
      })(0, n);
      return r.frames;
    }
  };
})();

(function () {
  var DATA = [[42, 17, 68, 9, 51, 25, 80, 38], [9, 17, 25, 38, 42, 51, 68, 80], [80, 68, 51, 42, 38, 25, 17, 9]];
  var STEP_MS = 700, TOP = 120, LOW = 250, bn = Lesson.bn, op = "merge", data = DATA[0], items = {};
  function $(id) { return document.getElementById(id); }
  var svg = $("arr");
  function x(i) { return 51 + i * 62; }

  svg.innerHTML = '<path class="shelf" id="shelf" d="M20 ' + (LOW + 6) + 'H516"/>' + data.map(function (v) {
    return '<g class="item bar"><rect x="-26" y="' + -(30 + v) + '" width="52" height="' + (30 + v) + '"/><text y="-10">' + v + "</text></g>";
  }).join("") + '<g class="mark" id="small"><path/><text class="say" y="154">smaller</text></g><g class="mark" id="big"><path/><text class="say" y="154">larger</text></g>';
  svg.querySelectorAll(".bar").forEach(function (g, i) { items[data[i]] = g; });

  function mark(id, from, to) {
    var g = $(id), on = to > from;
    g.toggleAttribute("hidden", !on);
    g.style.display = on ? "" : "none";
    if (!on) return;
    g.firstChild.setAttribute("d", "M" + (x(from) - 24) + " 132H" + (x(to - 1) + 24));
    g.lastChild.setAttribute("x", (x(from) + x(to - 1)) / 2);
  }
  var play = Lesson.stepper(STEP_MS, function (f) {
    f.list.forEach(function (v, i) {
      var c = items[v].classList, d = f.down.indexOf(v), inside = i >= f.low && i < f.high;
      var side = f.mid < 0 || !inside ? 0 : i < f.mid ? -5 : 5;
      items[v].style.transform = d < 0 ? "translate(" + (x(i) + side) + "px," + TOP + "px)" : "translate(" + x(f.low + d) + "px," + LOW + "px)";
      c.toggle("found", f.now.indexOf(v) >= 0);
      c.toggle("seen", v === f.pivot);
      c.toggle("done", f.done.indexOf(v) >= 0 && f.now.indexOf(v) < 0);
      c.toggle("out", !inside);
    });
    mark("small", f.low, f.edge);
    mark("big", f.edge < 0 ? 0 : f.edge, f.seen);
    $("status").textContent = f.text;
    $("opcost").textContent = bn(f.compares) + " / " + bn(f.moves);
  });
  function load() {
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.op === op); });
    document.querySelectorAll("#presets button").forEach(function (b) { b.setAttribute("aria-pressed", DATA[b.dataset.v] === data); });
    svg.setAttribute("viewBox", op === "merge" ? "0 0 536 262" : "0 0 536 162");
    $("shelf").style.display = op === "merge" ? "" : "none";
    $("unit").textContent = op === "merge" ? "Comparisons / copies" : "Comparisons / swaps";
    play(FAST[op](data));
  }
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { op = b.dataset.op; load(); }
  });
  $("presets").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { data = DATA[b.dataset.v]; load(); }
  });
  load();
})();

/* ---------- real counts ---------- */
var COUNT = (function () {
  // The same numbers on every visit.
  function maker(seed) {
    return function (n) { seed = (seed * 1103515245 + 12345) % 2147483648; return Math.floor(seed / 2147483648 * n); };
  }
  function quick(a, choose) {
    var count = 0, todo = [[0, a.length - 1]];
    while (todo.length) {
      var part = todo.pop(), low = part[0], high = part[1];
      if (low >= high) continue;
      var k = choose(low, high), pivot = a[k], edge = low, t;
      a[k] = a[high]; a[high] = pivot;
      for (var i = low; i < high; i++) {
        count++;
        if (a[i] < pivot) { t = a[i]; a[i] = a[edge]; a[edge++] = t; }
      }
      a[high] = a[edge]; a[edge] = pivot;
      todo.push([low, edge - 1], [edge + 1, high]);
    }
    return count;
  }
  return {
    data: function (n, shape) {
      var a = [], pick = maker(7), t;
      for (var i = 0; i < n; i++) a.push(i);
      if (shape === "random") for (i = n - 1; i > 0; i--) { var j = pick(i + 1); t = a[i]; a[i] = a[j]; a[j] = t; }
      return a;
    },
    // Each sorts the list it is given and returns the number of comparisons.
    insertion: function (a) {
      var count = 0;
      for (var i = 1; i < a.length; i++) {
        var key = a[i], j = i - 1;
        while (j >= 0) { count++; if (a[j] <= key) break; a[j + 1] = a[j]; j--; }
        a[j + 1] = key;
      }
      return count;
    },
    merge: function (a) {
      var count = 0;
      (function sort(low, high) {
        if (high - low < 2) return;
        var mid = (low + high) >> 1, i = low, j = mid, out = [];
        sort(low, mid); sort(mid, high);
        while (i < mid && j < high) { count++; out.push(a[i] <= a[j] ? a[i++] : a[j++]); }
        while (i < mid) out.push(a[i++]);
        while (j < high) out.push(a[j++]);
        for (var k = 0; k < out.length; k++) a[low + k] = out[k];
      })(0, a.length);
      return count;
    },
    last: function (a) { return quick(a, function (low, high) { return high; }); },
    random: function (a) {
      var pick = maker(11);
      return quick(a, function (low, high) { return low + pick(high - low + 1); });
    }
  };
})();

(function () {
  var NAMES = { insertion: "Insertion", merge: "Merge", last: "Quick, last one as pivot", random: "Quick, random pivot" };
  var n = 1000, shape = "random", bn = Lesson.bn;
  function $(id) { return document.getElementById(id); }
  $("bars").innerHTML = Object.keys(NAMES).map(function (k) {
    return "<p><span>" + NAMES[k] + '</span><span class="track"><i data-k="' + k + '" style="display:block;width:0;min-width:2px"></i></span><b></b></p>';
  }).join("");
  function draw() {
    var c = {}, most = n * (n - 1) / 2;
    Object.keys(NAMES).forEach(function (k) { c[k] = COUNT[k](COUNT.data(n, shape)); });
    document.querySelectorAll("#bars i").forEach(function (bar) {
      bar.style.width = c[bar.dataset.k] / most * 100 + "%";
      bar.parentNode.nextSibling.textContent = bn(c[bar.dataset.k]);
    });
    document.querySelectorAll("#sizes-n button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.v) === n); });
    document.querySelectorAll("#shapes button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.v === shape); });
    $("verdict").textContent = shape === "random"
      ? "Insertion needed about " + bn(Math.round(c.insertion / c.merge)) + " times as many comparisons as merge. The more n grows, the wider the gap."
      : "On sorted data the last one is always the largest, so with it as pivot quick sort is O(n²). A random pivot has no such problem. And insertion is ahead of everyone here.";
  }
  $("sizes-n").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { n = Number(b.dataset.v); draw(); }
  });
  $("shapes").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { shape = b.dataset.v; draw(); }
  });
  draw();
})();
