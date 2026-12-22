/* The two visuals of the Linked List lesson: nodes scattered in memory, and the list you can operate on. */

/* ---------- following next through memory ---------- */
(function () {
  // box number in memory -> value and the box number of the next node
  var nodes = { 6: [42, 1], 1: [17, 8], 8: [68, 3], 3: [9, null] }, HEAD = 6;
  function address(box) { return box === null ? "None" : 1000 + box * 16; }

  var html = "";
  for (var b = 0; b < 10; b++) {
    var n = nodes[b];
    html += '<div class="' + (n ? "node-box" : "") + '"><b>' + (n ? "<i>" + n[0] + "</i>→" + address(n[1]) : "") + "</b>" + address(b) + "</div>";
  }
  var heap = document.getElementById("heap"), trail = document.getElementById("trail"), hop = document.getElementById("hop");
  heap.innerHTML = html;

  var at, path;
  function draw() {
    [].forEach.call(heap.children, function (cell, b) {
      cell.classList.toggle("seen", path.indexOf(b) >= 0 && b !== at);
      cell.classList.toggle("now", b === at);
    });
    trail.textContent = path.length ? path.map(function (b) { return b === null ? "None" : nodes[b][0]; }).join(" → ") : "head = " + address(HEAD);
    hop.textContent = !path.length ? "Head থেকে শুরু করুন" : at === null ? "আবার শুরু করুন" : "next ধরে এগোন";
  }
  function restart() { at = null; path = []; draw(); }
  hop.addEventListener("click", function () {
    if (path.length && at === null) return restart();
    at = path.length ? nodes[at][1] : HEAD;
    path.push(at);
    draw();
  });
  restart();
})();

/* ---------- the list you can operate on ---------- */
(function () {
  var START = [42, 17, 68, 9], MOST = 6, STEP_MS = 650;
  var ROW = 72, BELOW = 160;                 // heights: the list itself, and a new node waiting to join
  var bn = Lesson.bn, number = Lesson.number;
  function $(id) { return document.getElementById(id); }
  var svg = $("arr"), status = $("status"), cost = $("opcost");
  var items = [], op = "insert", busy = false;

  function tip(id) {
    return '<marker id="' + id + '" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 8 4 0 8z"/></marker>';
  }
  svg.innerHTML = "<defs>" + tip("tip") + tip("tip-fresh") + "</defs>" +
    '<g class="label" id="headmark"><text y="32">head</text></g><g class="label" id="end"><text y="6">None</text></g>' +
    '<g id="links"></g><g id="items"></g>';
  var end = { x: 0, y: ROW, none: true };    // stands for None, so links can point at it

  function x(i) { return 36 + i * 78; }
  function place(node, px, py) {
    node.x = px; node.y = py;
    (node.none ? $("end") : node.el).style.transform = "translate(" + px + "px," + py + "px)";
  }
  function make(value, px, py) {
    var el = document.createElementNS("http://www.w3.org/2000/svg", "g");
    el.setAttribute("class", "item");
    el.innerHTML = '<rect x="-28" y="-28" width="56" height="56"/><text y="8">' + value + "</text>";
    $("items").appendChild(el);
    var node = { value: value, el: el, next: null };
    place(node, px, py);
    return node;
  }
  function mark(node, name) { node.el.classList.add(name); }
  function unmark() { items.forEach(function (n) { n.el.classList.remove("seen", "found"); }); }
  function say(text, price) { status.textContent = text; cost.textContent = price || "–"; }

  // Draws one link. Side by side: straight. Jumping over a node: a curve below. To or from a waiting node: slanted.
  function link(from, to, fresh) {
    var d, right = to.x > from.x ? 1 : 0;
    if (to.y < from.y) d = "M" + (from.x + 14 * right) + " " + (from.y - 29) + "L" + (to.x - 8 * right) + " " + (to.y + (to.none ? 16 : 34));
    else if (to.y > from.y) d = "M" + (from.x + 4) + " " + (from.y + 29) + "L" + (to.x - 16) + " " + (to.y - 34);
    else if (to.x - from.x > 100) d = "M" + (from.x + 10) + " " + (from.y + 29) + "C" + (from.x + 30) + " " + (from.y + 72) + " " + (to.x - 40) + " " + (to.y + 72) + " " + (to.x - 8) + " " + (to.y + (to.none ? 16 : 34));
    else d = "M" + (from.x + 29) + " " + from.y + "H" + (to.x - 31);
    return '<path class="link' + (fresh ? " fresh" : "") + '" marker-end="url(#tip' + (fresh ? "-fresh" : "") + ')" d="' + d + '"/>';
  }
  // Redraws every link. "fresh" is the node whose link just changed.
  function links(extra, fresh) {
    $("links").innerHTML = items.concat(extra || []).map(function (n) { return n.next ? link(n, n.next, n === fresh) : ""; }).join("");
  }
  function pointHead(node) { $("headmark").style.transform = "translate(" + node.x + "px,0)"; }

  // Puts every node back in a straight row, in list order, and hides the links while things move.
  function straighten() {
    items.forEach(function (n, i) { place(n, x(i), ROW); n.next = items[i + 1] || end; });
    place(end, x(items.length), ROW);
    pointHead(items[0] || end);
    links();
    $("links").classList.add("moving");
    setTimeout(function () { $("links").classList.remove("moving"); }, Lesson.calm ? 0 : 430);
  }
  function play(steps, done) {
    busy = true;
    Lesson.play(steps, STEP_MS, function () { busy = false; done(); });
  }
  function walk(count) {
    return items.slice(0, count).map(function (n, i) {
      return function () { mark(n, "seen"); status.textContent = i ? "next ধরে এগোচ্ছি…" : "Head থেকে শুরু…"; };
    });
  }

  var run = {
    read: function (i) {
      if (i === null || i < 0 || i >= items.length) return say(items.length ? "যে node আছে তার index দিন: 0 থেকে " + (items.length - 1) + "।" : "List ফাঁকা, পড়ার কিছু নেই।");
      var steps = walk(i);
      steps.push(function () { mark(items[i], "found"); });
      play(steps, function () {
        say("Index " + i + "-এ আছে " + items[i].value + "। " + (i ? "পৌঁছাতে head থেকে " + bn(i + 1) + "টি node দেখতে হলো।" : "Head-ই সেটি, তাই হাঁটতে হয়নি।"), i ? "O(n)" : "O(1)");
      });
    },
    insert: function (i, v) {
      var n = items.length;
      if (n === MOST) return say("ছবিতে আর জায়গা নেই, একটি delete করুন। আসল linked list-এ আগে থেকে ঠিক করা কোনো সীমা থাকে না।");
      if (i === null || i < 0 || i > n) return say("Index দিন 0 থেকে " + n + "-এর মধ্যে।");
      if (v === null || v < 0) return say("Value হিসেবে 0 থেকে 99-এর একটি সংখ্যা দিন।");
      var prev = items[i - 1], after = items[i] || end, node, price = i ? "O(n)" : "O(1)";
      var steps = walk(i);
      cost.textContent = price;
      steps.push(function () {
        node = make(v, prev ? (prev.x + after.x) / 2 : x(0), BELOW);
        mark(node, "found");
        status.textContent = "নতুন node তৈরি হলো।";
      }, function () {
        node.next = after; links([node], node);
        status.textContent = prev ? "new.next = prev.next" : "new.next = head";
      }, function () {
        if (prev) { prev.next = node; links([node], prev); } else pointHead({ x: node.x });
        status.textContent = prev ? "prev.next = new" : "head = new";
      }, function () {
        items.splice(i, 0, node); straighten();
      });
      play(steps, function () {
        say(prev ? v + " বসল। জায়গায় পৌঁছাতে " + bn(i) + "টি node দেখতে হলো, তারপর শুধু ২টি link বসালেই হলো। কাউকে সরাতে হয়নি।"
          : v + " শুরুতে বসল। হাঁটতেও হয়নি, কাউকে সরাতেও হয়নি।", price);
      });
    },
    delete: function (i) {
      var n = items.length;
      if (!n) return say("List ফাঁকা, মোছার কিছু নেই।");
      if (i === null || i < 0 || i >= n) return say("যে node আছে তার index দিন: 0 থেকে " + (n - 1) + "।");
      var out = items[i], prev = items[i - 1], price = i ? "O(n)" : "O(1)";
      var steps = walk(i);
      cost.textContent = price;
      steps.push(function () {
        mark(out, "found"); status.textContent = "এই node-টি বাদ যাবে।";
      }, function () {
        if (prev) { prev.next = out.next; links(null, prev); } else pointHead(out.next);
        status.textContent = prev ? "prev.next = prev.next.next" : "head = head.next";
      }, function () {
        mark(out, "gone"); items.splice(i, 1); links();
      }, straighten);
      play(steps, function () {
        out.el.remove();
        say(prev ? out.value + " বাদ গেল। আগের node-এ পৌঁছাতে " + bn(i) + "টি node দেখতে হলো, তারপর শুধু ১টি link বদলালেই হলো।"
          : "শুরুর " + out.value + " বাদ গেল। শুধু head বদলাতে হলো।", price);
      });
    },
    search: function (i, v) {
      if (v === null) return say("কোন value খুঁজবেন, সংখ্যায় লিখুন।");
      if (!items.length) return say("List ফাঁকা, খোঁজার কিছু নেই।");
      var at = items.findIndex(function (n) { return n.value === v; });
      var steps = walk(at < 0 ? items.length : at);
      if (at >= 0) steps.push(function () { mark(items[at], "found"); });
      cost.textContent = "O(n)";
      play(steps, function () {
        say(at < 0 ? v + " নেই। None পর্যন্ত " + bn(items.length) + "টি node-ই দেখতে হলো।"
          : v + " পাওয়া গেল index " + at + "-এ, " + bn(at + 1) + "টি node দেখে।", "O(n)");
      });
    }
  };

  function choose(name) {
    op = name;
    unmark();
    $("ops").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.op === op); });
    $("f-index").hidden = op === "search";
    $("f-value").hidden = op === "read" || op === "delete";
    say({ read: "একটি index দিন, head থেকে হেঁটে সেখানে যাওয়া হবে।", insert: "কোন index-এ কোন value বসবে, দিন।",
      delete: "কোন index-এর node বাদ যাবে, দিন।", search: "যে value খুঁজছেন, সেটি দিন।" }[op]);
  }
  function reset() {
    items.forEach(function (n) { n.el.remove(); });
    items = START.map(function (v, i) { return make(v, x(i), ROW); });
    straighten();
    choose(op);
  }

  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b && !busy) choose(b.dataset.op);
  });
  $("form").addEventListener("submit", function (e) {
    e.preventDefault();
    if (busy) return;
    unmark();
    run[op](number("index"), number("value"));
  });
  $("reset").addEventListener("click", function () { if (!busy) reset(); });
  reset();
})();
