/* The three visuals of the Tree lesson: a folder tree for the names, a search tree you can change,
   and the four ways to walk through a tree. */

/* ---------- names: root, parent, child, leaf ---------- */
(function () {
  // name, x, y, parent
  var NODES = [["home", 268, 28, null], ["docs", 90, 110, "home"], ["music", 268, 110, "home"], ["photos", 446, 110, "home"],
    ["cv", 45, 192, "docs"], ["notes", 135, 192, "docs"], ["eid", 401, 192, "photos"], ["tour", 491, 192, "photos"]];
  var svg = document.getElementById("family"), role = document.getElementById("role"), by = {};
  NODES.forEach(function (n) { by[n[0]] = n; });

  svg.innerHTML = NODES.map(function (n) {
    var p = by[n[3]];
    return p ? '<path d="M' + p[1] + " " + p[2] + "L" + n[1] + " " + n[2] + '"/>' : "";
  }).join("") + NODES.map(function (n) {
    return '<g role="button" tabindex="0" aria-label="' + n[0] + '" transform="translate(' + n[1] + " " + n[2] + ')"><rect x="-42" y="-21" width="84" height="42" rx="6"/><text y="7">' + n[0] + "</text></g>";
  }).join("");
  var groups = [].slice.call(svg.querySelectorAll("g"));

  function pick(i) {
    var n = NODES[i], children = NODES.filter(function (c) { return c[3] === n[0]; }), depth = 0;
    for (var up = n; up[3]; up = by[up[3]]) depth++;
    groups.forEach(function (g, k) {
      g.classList.toggle("now", k === i);
      g.classList.toggle("seen", NODES[k][0] === n[3] || children.indexOf(NODES[k]) >= 0);
    });
    role.textContent = n[0] + ": " + (n[3] ? "its parent is " + n[3] : "this is the root, it has no parent") + ". " +
      (children.length ? "Children: " + children.map(function (c) { return c[0]; }).join(", ") : "No children, so it is a leaf") + ". Depth " + depth + ".";
  }
  groups.forEach(function (g, i) {
    g.addEventListener("click", function () { pick(i); });
    g.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(i); }
    });
  });
  pick(1);
})();

/* ---------- the search tree you can change ---------- */
(function () {
  var EVEN = [42, 17, 68, 9, 25, 51, 80], LEAN = [9, 17, 25, 42, 51, 68, 80];   // same numbers, different order
  var IDEAS = [33, 60, 5, 74, 20], MOST = 9, FLOORS = 7, STEP_MS = 600;
  var bn = Lesson.bn;
  function $(id) { return document.getElementById(id); }
  var svg = $("arr"), status = $("status"), root = null, op = "insert", busy = false, idea = 0;
  svg.innerHTML = '<g id="links"></g><g id="items"></g>';

  function inorder(n, list) { if (n) { inorder(n.left, list); list.push(n); inorder(n.right, list); } return list; }
  function height(n) { return n ? 1 + Math.max(height(n.left), height(n.right)) : -1; }
  function place(n, x, y) { n.x = x; n.y = y; n.el.style.transform = "translate(" + x + "px," + y + "px)"; }

  // Every node's x is its place in sorted order, its y is its depth. So the picture itself shows the BST rule.
  function layout() {
    var all = inorder(root, []), gap = Math.min(74, 536 / Math.max(all.length, 1)), drop = Math.min(78, 260 / Math.max(height(root), 1));
    all.forEach(function (n, i) { n.sx = 268 + (i - (all.length - 1) / 2) * gap; });
    var d = "";
    (function visit(n, depth) {
      if (!n) return;
      place(n, n.sx, 28 + depth * drop);
      visit(n.left, depth + 1); visit(n.right, depth + 1);
      [n.left, n.right].forEach(function (c) { if (c) d += '<path class="link" d="M' + n.x + " " + n.y + "L" + c.x + " " + c.y + '"/>'; });
    })(root, 0);
    $("links").innerHTML = d;
    $("links").classList.add("moving");
    setTimeout(function () { $("links").classList.remove("moving"); }, Lesson.calm ? 0 : 430);
    $("opcost").textContent = root ? bn(height(root)) : "–";
  }
  function make(value, from) {
    var el = document.createElementNS("http://www.w3.org/2000/svg", "g");
    el.setAttribute("class", "item gone");
    el.innerHTML = '<rect x="-25" y="-25" width="50" height="50"/><text y="8">' + value + "</text>";
    $("items").appendChild(el);
    var n = { value: value, el: el, left: null, right: null };
    place(n, from ? from.x : 268, from ? from.y : 28);
    el.getBoundingClientRect();              // lets the browser draw it at its parent first, so it grows out
    el.classList.remove("gone");
    return n;
  }
  function insert(value) {                   // no animation of the walk; used to build the ready-made trees
    if (!root) { root = make(value); return; }
    for (var n = root; ;) {
      var side = value < n.value ? "left" : "right";
      if (!n[side]) { n[side] = make(value, n); return; }
      n = n[side];
    }
  }
  function unmark() { inorder(root, []).forEach(function (n) { n.el.classList.remove("seen", "found"); }); }
  function say(t) { status.textContent = t; }
  function play(steps, done) {
    busy = true;
    Lesson.play(steps, STEP_MS, function () { busy = false; done(); });
  }
  // Walks from the root towards a value. Returns the nodes passed, the match (or null) and the steps to show.
  function find(value) {
    var path = [], n = root;
    while (n && n.value !== value) { path.push(n); n = value < n.value ? n.left : n.right; }
    var steps = path.map(function (p) {
      return function () {
        p.el.classList.add("seen");
        say(value < p.value ? value + " < " + p.value + ", so go left" : value + " > " + p.value + ", so go right");
      };
    });
    if (n) steps.push(function () { n.el.classList.add("found"); });
    return { path: path, node: n, parent: path[path.length - 1], steps: steps };
  }
  function swap(parent, old, now) {          // puts "now" where "old" was
    if (!parent) root = now;
    else if (parent.left === old) parent.left = now;
    else parent.right = now;
  }
  function fade(n) {
    n.el.classList.add("found", "gone");
    setTimeout(function () { n.el.remove(); }, 450);
  }

  var run = {
    insert: function (v) {
      var f = find(v);
      if (f.node) return play(f.steps, function () { say(v + " is already there, so it was not added again."); });
      if (inorder(root, []).length === MOST) return say("The picture has no room for more than 9 nodes. Delete one first.");
      if (f.path.length >= FLOORS) return say("There is no room lower down in the picture. Try the balanced tree.");
      f.steps.push(function () {
        var n = make(v, f.parent);
        if (!f.parent) root = n; else f.parent[v < f.parent.value ? "left" : "right"] = n;
        n.el.classList.add("found");
        layout();
      });
      play(f.steps, function () {
        idea = (idea + 1) % IDEAS.length; $("value").value = IDEAS[idea];
        say(f.parent ? v + " sits under " + f.parent.value + ", on the " + (v < f.parent.value ? "left" : "right") + ", " + bn(f.path.length) + " node(s) checked." : v + " is now the root.");
      });
    },
    search: function (v) {
      if (!root) return say("The tree is empty, nothing to search.");
      var f = find(v), total = inorder(root, []).length;
      play(f.steps, function () {
        say(f.node ? v + " found. Of " + bn(total) + " nodes, we had to look at " + bn(f.path.length + 1) + "."
          : v + " is not here. Looking at " + bn(f.path.length) + " node(s) was enough to be sure, because it could only be on this path.");
      });
    },
    remove: function (v) {
      if (!root) return say("The tree is empty, nothing to delete.");
      var f = find(v), n = f.node, text;
      if (!n) return play(f.steps, function () { say(v + " is not here, so there is nothing to delete."); });
      if (n.left && n.right) {
        var above = n, next = n.right;       // the smallest node of the right subtree takes the empty place
        while (next.left) { above = next; next = next.left; }
        f.steps.push(function () {
          next.el.classList.add("seen");
          say("The smallest on the right is " + next.value + ", and it will be the replacement");
        }, function () {
          swap(above, next, next.right);
          next.left = n.left; next.right = n.right;
          swap(f.parent, n, next);
          fade(n); layout();
        });
        text = v + " had two children, so its place is taken by " + next.value + ".";
      } else {
        var child = n.left || n.right;
        f.steps.push(function () { swap(f.parent, n, child); fade(n); layout(); });
        text = child ? v + " had one child. " + child.value + " moved up and took its place." : v + " was a leaf, so it was simply removed.";
      }
      play(f.steps, function () { say(text); });
    }
  };

  function choose(name) {
    op = name;
    unmark();
    $("ops").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.op === op); });
    say({ insert: "Give a number, and it will find its place from the root.", search: "Give the number you are looking for.", remove: "Give the number to delete." }[op]);
  }
  function load(values, name) {
    $("items").innerHTML = ""; root = null;
    values.forEach(insert);
    layout();
    choose(name);
  }
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b && !busy) choose(b.dataset.op);
  });
  $("form").addEventListener("submit", function (e) {
    e.preventDefault();
    if (busy) return;
    unmark();
    var v = Lesson.number("value");
    if (v === null || v < 0) return say("Give a number from 0 to 99 as the value.");
    run[op](v);
  });
  $("even").addEventListener("click", function () { if (!busy) load(EVEN, op); });
  $("lean").addEventListener("click", function () { if (!busy) { load(LEAN, "search"); $("value").value = 80; } });
  load(EVEN, "insert");
})();

/* ---------- four ways to walk ---------- */
(function () {
  // children of node i sit at 2i+1 and 2i+2
  var V = [42, 17, 68, 9, 25, 51, 80], POS = [[268, 30], [138, 120], [398, 120], [73, 210], [203, 210], [333, 210], [463, 210]];
  function walk(i, order) {
    if (i >= V.length) return [];
    var left = walk(2 * i + 1, order), right = walk(2 * i + 2, order);
    return order === "in" ? left.concat(i, right) : order === "pre" ? [i].concat(left, right) : left.concat(right, i);
  }
  var ORDERS = [
    ["Inorder", "First the left subtree, then the node itself, then the right subtree.", walk(0, "in")],
    ["Preorder", "First the node itself, then the left subtree, then the right subtree.", walk(0, "pre")],
    ["Postorder", "First the left subtree, then the right subtree, then the node itself.", walk(0, "post")],
    ["Level order", "Starting from the top floor, left to right on each floor.", [0, 1, 2, 3, 4, 5, 6]]
  ];
  function $(id) { return document.getElementById(id); }
  $("walker").innerHTML = POS.map(function (p, i) {
    var up = POS[(i - 1) >> 1];
    return i ? '<path d="M' + up[0] + " " + up[1] + "L" + p[0] + " " + p[1] + '"/>' : "";
  }).join("") + POS.map(function (p, i) {
    return '<g transform="translate(' + p[0] + " " + p[1] + ')"><rect x="-26" y="-26" width="52" height="52" rx="26"/><text y="7">' + V[i] + "</text></g>";
  }).join("");
  var groups = $("walker").querySelectorAll("g"), order, done;

  function draw() {
    var seen = order[2].slice(0, done);
    groups.forEach(function (g, i) {
      g.classList.toggle("now", i === seen[done - 1]);
      g.classList.toggle("seen", seen.indexOf(i) >= 0 && i !== seen[done - 1]);
    });
    $("walked").textContent = seen.map(function (i) { return V[i]; }).join(" ");
    $("next").textContent = !done ? "Start" : done === V.length ? "Watch again" : "Next node";
  }
  function start(k) {
    order = ORDERS[k]; done = 0;
    [].forEach.call($("orders").children, function (b, i) { b.setAttribute("aria-pressed", i === k); });
    $("rule").textContent = order[1];
    draw();
  }
  $("orders").innerHTML = ORDERS.map(function (o) { return '<button type="button">' + o[0] + "</button>"; }).join("");
  [].forEach.call($("orders").children, function (b, k) { b.addEventListener("click", function () { start(k); }); });
  $("next").addEventListener("click", function () { done = done === V.length ? 0 : done + 1; draw(); });
  start(0);
})();
