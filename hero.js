/* The moving picture at the top of the home page.
   Seven numbers keep their identity while they rearrange into five data structures.
   Tapping a number searches for it, one step at a time, the way that structure really would. */
(function () {
  var VALUES = [42, 17, 68, 9, 25, 51, 80];   // in the order they were inserted
  var WORDS = document.documentElement.lang === "en" ? {
    balanced: "O(log n) when balanced", average: "O(1) on average", ask: "Press any number and see how many steps it takes to find it.",
    find: function (v) { return "Find " + v; }, looking: function (v) { return "Looking for " + v + "…"; },
    found: function (v, n) { return "Found " + v + " in " + n + (n === 1 ? " step: " : " steps: "); }
  } : {
    balanced: "balanced হলে O(log n)", average: "গড়ে O(1)", ask: "যেকোনো সংখ্যায় চাপুন, দেখুন খুঁজে পেতে কত ধাপ লাগে।",
    find: function (v) { return v + " খুঁজুন"; }, looking: function (v) { return v + " খোঁজা হচ্ছে…"; },
    found: function (v, n) { return v + " পাওয়া গেল " + n.toLocaleString("bn-BD") + " ধাপে: "; }
  };
  var SIZE = 56, STEP_MS = 420;
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function line(x1, y1, x2, y2, arrow) {
    return '<path d="M' + x1 + " " + y1 + "L" + x2 + " " + y2 + '"' + (arrow ? ' marker-end="url(#arrow)"' : "") + "/>";
  }
  function text(x, y, s) { return '<text x="' + x + '" y="' + y + '">' + s + "</text>"; }

  // pos: centre of each number, in VALUES order. path(i): the numbers looked at to find number i.
  var SHAPES = {
    array: {
      name: "Array", cost: "O(n)", square: true,
      pos: VALUES.map(function (v, i) { return [92 + i * SIZE, 215]; }),
      extra: VALUES.map(function (v, i) { return text(92 + i * SIZE, 270, i); }).join(""),
      path: function (i) { return range(0, i); }
    },
    list: {
      name: "Linked List", cost: "O(n)",
      pos: [[65, 130], [195, 130], [325, 130], [455, 130], [455, 300], [325, 300], [195, 300]],
      extra: line(93, 130, 160, 130, 1) + line(223, 130, 290, 130, 1) + line(353, 130, 420, 130, 1) +
        line(455, 158, 455, 265, 1) + line(427, 300, 360, 300, 1) + line(297, 300, 230, 300, 1) +
        line(167, 300, 118, 300, 1) + text(65, 82, "head") + text(84, 306, "None"),
      path: function (i) { return range(0, i); }
    },
    stack: {
      name: "Stack", cost: "O(n)", square: true,
      pos: VALUES.map(function (v, i) { return [260, 383 - i * SIZE]; }),
      extra: line(350, 47, 296, 47, 1) + text(374, 53, "top"),
      path: function (i) { return range(i, VALUES.length - 1).reverse(); }
    },
    tree: {
      name: "Search Tree", cost: WORDS.balanced,
      pos: [[260, 75], [130, 210], [390, 210], [65, 345], [195, 345], [325, 345], [455, 345]],
      extra: line(260, 75, 130, 210) + line(260, 75, 390, 210) + line(130, 210, 65, 345) +
        line(130, 210, 195, 345) + line(390, 210, 325, 345) + line(390, 210, 455, 345),
      path: function (i) {
        var seen = [], at = 0;               // children of node n sit at 2n+1 and 2n+2
        while (true) {
          seen.push(at);
          if (at === i) return seen;
          at = 2 * at + (VALUES[i] < VALUES[at] ? 1 : 2);
        }
      }
    },
    hash: hashTable(5)
  };

  function range(a, b) { var r = []; for (; a <= b; a++) r.push(a); return r; }

  function hashTable(buckets) {
    var chains = [], pos = [], extra = "";
    for (var b = 0; b < buckets; b++) chains.push([]);
    VALUES.forEach(function (v, i) { chains[v % buckets].push(i); });
    chains.forEach(function (chain, b) {
      var y = 55 + b * 80;
      extra += '<rect x="82" y="' + (y - 28) + '" width="56" height="56"/>' + text(110, y + 6, b);
      chain.forEach(function (i, k) {
        pos[i] = [248 + k * 120, y];
        extra += line(k ? 276 : 138, y, 213 + k * 120, y, 1);
      });
    });
    return {
      name: "Hash Table", cost: WORDS.average, pos: pos, extra: extra,
      path: function (i) { var c = chains[VALUES[i] % buckets]; return c.slice(0, c.indexOf(i) + 1); }
    };
  }

  var svg = document.getElementById("viz"), tabs = document.getElementById("tabs");
  var status = document.getElementById("status"), cost = document.getElementById("cost");
  var keys = Object.keys(SHAPES), current, timers = [], intro;

  svg.innerHTML = '<defs><marker id="arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 8 4 0 8z"/></marker></defs>' +
    keys.map(function (k) { return '<g class="extra" data-shape="' + k + '" aria-hidden="true">' + SHAPES[k].extra + "</g>"; }).join("") +
    VALUES.map(function (v) {
      return '<g class="node" role="button" tabindex="0" aria-label="' + WORDS.find(v) + '"><rect x="-28" y="-28" width="56" height="56"/><text y="8">' + v + "</text></g>";
    }).join("");
  tabs.innerHTML = keys.map(function (k) { return '<button type="button" data-shape="' + k + '">' + SHAPES[k].name + "</button>"; }).join("");

  var nodes = [].slice.call(svg.querySelectorAll(".node"));

  function clear() {
    timers.forEach(clearTimeout); timers = [];
    nodes.forEach(function (n) { n.classList.remove("seen", "found"); });
  }
  function show(key) {
    clear();
    current = SHAPES[key];
    svg.classList.toggle("square", !!current.square);
    nodes.forEach(function (n, i) { n.style.transform = "translate(" + current.pos[i][0] + "px," + current.pos[i][1] + "px)"; });
    svg.querySelectorAll(".extra").forEach(function (g) { g.classList.toggle("on", g.dataset.shape === key); });
    tabs.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.shape === key); });
    cost.textContent = current.cost;
    status.textContent = WORDS.ask;
  }
  function search(i) {
    clearTimeout(intro);
    clear();
    var path = current.path(i);
    path.forEach(function (at, step) {
      timers.push(setTimeout(function () {
        var last = step === path.length - 1;
        nodes[at].classList.add(last ? "found" : "seen");
        if (last) status.textContent = WORDS.found(VALUES[i], path.length) +
          path.map(function (p) { return VALUES[p]; }).join(" → ");
      }, calm ? 0 : step * STEP_MS));
    });
    status.textContent = WORDS.looking(VALUES[i]);
  }

  tabs.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { clearTimeout(intro); show(b.dataset.shape); }
  });
  nodes.forEach(function (n, i) {
    n.addEventListener("click", function () { search(i); });
    n.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); search(i); }
    });
  });

  // Opens as an array, then grows into a tree once, to show that the shapes change.
  show(calm ? "tree" : "array");
  if (!calm) intro = setTimeout(function () { show("tree"); }, 1300);
})();
