/* The two visuals of the Simple Sorting lesson: sorting step by step, and the cost for differently shaped data.
   SORTS turns a list into frames. Both visuals use the same frames, so their counts always agree.
   A frame: list, now (positions being looked at), min (smallest so far), lift (position held up),
   from/to (the sorted part, to is exclusive), text, compares, moves. */
var SORTS = (function () {
  function recorder(list) {
    var a = list.slice(), frames = [], compares = 0, moves = 0;
    return {
      a: a, frames: frames,
      compare: function () { compares++; },
      swap: function (i, j) { var t = a[i]; a[i] = a[j]; a[j] = t; moves++; },
      show: function (text, from, to, more) {
        var f = { list: a.slice(), now: [], min: -1, lift: -1, from: from, to: to, text: text, compares: compares, moves: moves };
        for (var k in more) f[k] = more[k];
        frames.push(f);
      }
    };
  }
  return {
    bubble: function (list) {
      var r = recorder(list), a = r.a, n = a.length;
      r.show("Neighbours will be looked at two by two.", n, n);
      for (var end = n - 1; end > 0; end--) {
        var swapped = false;
        for (var i = 0; i < end; i++) {
          r.compare();
          if (a[i] > a[i + 1]) {
            r.show(a[i] + " is larger, " + a[i + 1] + " is smaller. They will swap.", end + 1, n, { now: [i, i + 1] });
            r.swap(i, i + 1); swapped = true;
            r.show(a[i] + " went left, " + a[i + 1] + " went right.", end + 1, n, { now: [i, i + 1] });
          } else r.show(a[i] + " and " + a[i + 1] + " are already in order.", end + 1, n, { now: [i, i + 1] });
        }
        if (!swapped) { r.show("No swap in this round, so everything is sorted.", 0, n); return r.frames; }
        r.show(end > 1 ? a[end] + " has reached its place." : "Everything is sorted.", end > 1 ? end : 0, n);
      }
      return r.frames;
    },
    selection: function (list) {
      var r = recorder(list), a = r.a, n = a.length;
      r.show("The smallest one will be found and brought to the front.", 0, 0);
      for (var i = 0; i < n - 1; i++) {
        var min = i;
        for (var j = i + 1; j < n; j++) {
          r.compare();
          if (a[j] < a[min]) {
            r.show(a[min] + " is larger than " + a[j] + ", which is now the smallest.", 0, i, { now: [j], min: min });
            min = j;
          } else r.show(a[j] + " is not smaller. The smallest is still " + a[min] + ".", 0, i, { now: [j], min: min });
        }
        var last = i === n - 2;
        if (min !== i) {
          r.swap(i, min);
          r.show(a[i] + " takes the place of " + a[min] + "." + (last ? " Everything is sorted." : ""), 0, last ? n : i + 1);
        } else r.show(a[i] + " is already in the right place." + (last ? " Everything is sorted." : ""), 0, last ? n : i + 1);
      }
      return r.frames;
    },
    insertion: function (list) {
      var r = recorder(list), a = r.a, n = a.length;
      r.show("Alone, " + a[0] + " is sorted by itself. Now the next one.", 0, 1);
      for (var i = 1; i < n; i++) {
        var key = a[i], j = i;
        r.show(key + " is taken in hand.", 0, i, { now: [i], lift: i });
        while (j > 0) {
          r.compare();
          if (a[j - 1] <= key) break;
          r.swap(j - 1, j); j--;
          r.show(key + " is smaller than " + a[j + 1] + ", so " + a[j + 1] + " moves one box to the right.", 0, i + 1, { now: [j], lift: j });
        }
        r.show((j ? a[j - 1] + " is smaller, so " + key + " sits here." : "Nobody is left on the left, so " + key + " sits here.") + (i === n - 1 ? " Everything is sorted." : ""), 0, i + 1);
      }
      return r.frames;
    }
  };
})();

/* ---------- step by step ---------- */
(function () {
  var DATA = [[42, 17, 68, 9, 51, 25, 38], [9, 17, 38, 25, 42, 51, 68], [68, 51, 42, 38, 25, 17, 9]];
  var STEP_MS = 620, BASE = 196, bn = Lesson.bn, op = "bubble", data = DATA[0];
  function $(id) { return document.getElementById(id); }
  var svg = $("arr"), bars = {};

  function build() {
    svg.innerHTML = data.map(function (v) {
      var h = 36 + v * 1.8;
      return '<g class="item bar"><rect x="-29" y="' + -h + '" width="58" height="' + h + '"/><text y="-13">' + v + "</text></g>";
    }).join("");
    data.forEach(function (v, i) { bars[v] = svg.children[i]; });
  }
  var play = Lesson.stepper(STEP_MS, function (f) {
    f.list.forEach(function (v, i) {
      var c = bars[v].classList;
      bars[v].style.transform = "translate(" + (52 + i * 72) + "px," + (i === f.lift ? BASE - 18 : BASE) + "px)";
      c.toggle("found", f.now.indexOf(i) >= 0);
      c.toggle("seen", i === f.min);
      c.toggle("done", i >= f.from && i < f.to && f.now.indexOf(i) < 0);
    });
    $("status").textContent = f.text;
    $("unit").textContent = op === "insertion" ? "Comparisons / moves" : "Comparisons / swaps";
    $("opcost").textContent = bn(f.compares) + " / " + bn(f.moves);
  });
  function load() {
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.op === op); });
    document.querySelectorAll("#presets button").forEach(function (b) { b.setAttribute("aria-pressed", DATA[b.dataset.v] === data); });
    play(SORTS[op](data));
  }
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { op = b.dataset.op; load(); }
  });
  $("presets").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { data = DATA[b.dataset.v]; load(); }
  });
  build(); load();
})();

/* ---------- the shape of the data ---------- */
(function () {
  var N = 50, MOST = N * (N - 1) / 2, bn = Lesson.bn, sorted = [], shapes, seed = 7;
  function $(id) { return document.getElementById(id); }
  for (var i = 1; i <= N; i++) sorted.push(i);
  // Always the same shuffle, so every reader sees the same numbers.
  var random = sorted.slice();
  for (i = N - 1; i > 0; i--) {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    var j = Math.floor(seed / 2147483648 * (i + 1)), t = random[i];
    random[i] = random[j]; random[j] = t;
  }
  var nearly = sorted.slice();
  [4, 17, 30, 43].forEach(function (k) { t = nearly[k]; nearly[k] = nearly[k + 1]; nearly[k + 1] = t; });
  shapes = {
    random: [random, "Insertion makes about half the comparisons, because it stops when it finds the right place. Selection moves the least."],
    nearly: [nearly, "Insertion is done in almost one round. Bubble needs two rounds. Selection gains nothing at all."],
    sorted: [sorted, "Bubble and insertion look once and see there is nothing to do. Selection still makes every comparison."],
    reverse: [sorted.slice().reverse(), "The worst case: all three make the same number of comparisons. But selection moves only 25 times."]
  };
  var NAMES = { bubble: "Bubble", selection: "Selection", insertion: "Insertion" };
  function group(title, key) {
    return "<div><h4>" + title + "</h4>" + Object.keys(NAMES).map(function (n) {
      return "<p><span>" + NAMES[n] + '</span><span class="track"><i data-k="' + n + "-" + key + '" style="display:block;width:0"></i></span><b></b></p>';
    }).join("") + "</div>";
  }
  $("bars").innerHTML = group("Comparisons", "compares") + group("Moves or swaps", "moves");
  function pick(name) {
    var last = {};
    Object.keys(NAMES).forEach(function (n) { last[n] = SORTS[n](shapes[name][0]).pop(); });
    document.querySelectorAll("#bars i").forEach(function (bar) {
      var k = bar.dataset.k.split("-"), v = last[k[0]][k[1]];
      bar.style.width = v / MOST * 100 + "%";
      bar.parentNode.nextSibling.textContent = bn(v);
    });
    document.querySelectorAll("#shapes button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.v === name); });
    $("verdict").textContent = shapes[name][1];
  }
  $("shapes").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) pick(b.dataset.v);
  });
  pick("random");
})();
