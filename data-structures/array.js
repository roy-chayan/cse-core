/* The two visuals of the Array lesson: the address calculator and the array you can operate on. */

/* ---------- index -> address ---------- */
(function () {
  var values = [42, 17, 68, 9, 25], cells = document.getElementById("cells");
  cells.innerHTML = values.map(function (v, i) {
    return '<button type="button" aria-label="index ' + i + ', value ' + v + '"><small>' + i + "</small><b>" + v + "</b><small>" + (1000 + i * 4) + "</small></button>";
  }).join("");
  var buttons = [].slice.call(cells.children);
  function pick(i) {
    buttons.forEach(function (b, k) { b.setAttribute("aria-pressed", k === i); });
    document.getElementById("formula").textContent = "1000 + " + i + " × 4 = " + (1000 + i * 4);
  }
  buttons.forEach(function (b, i) { b.addEventListener("click", function () { pick(i); }); });
  pick(3);
})();

/* ---------- the array you can operate on ---------- */
(function () {
  var START = [42, 17, 68, 9, 25], ROOM = 8, STEP_MS = 480;
  var bn = Lesson.bn, number = Lesson.number;
  function $(id) { return document.getElementById(id); }
  var svg = $("arr"), status = $("status"), cost = $("opcost");
  var items = [], op = "insert", busy = false;

  var slots = "";
  for (var s = 0; s < ROOM; s++) {
    slots += '<rect class="slot" x="' + (x(s) - 30) + '" y="58" width="60" height="60"/><text x="' + x(s) + '" y="146">' + s + "</text>";
  }
  svg.innerHTML = slots + '<g id="items"></g>';

  function x(i) { return 37 + i * 66; }
  function move(item, i, lifted) { item.style.transform = "translate(" + x(i) + "px," + (lifted ? 30 : 88) + "px)"; }
  function make(value, i, lifted) {
    var g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "item" + (lifted ? " gone" : ""));
    g.innerHTML = '<rect x="-28" y="-28" width="56" height="56"/><text y="8">' + value + "</text>";
    g.value = value;
    move(g, i, lifted);
    $("items").appendChild(g);
    return g;
  }
  function unmark() { items.forEach(function (g) { g.classList.remove("seen", "found"); }); }
  function say(text, price) { status.textContent = text; cost.textContent = price || "–"; }

  function play(steps, end) {
    busy = true;
    Lesson.play(steps, STEP_MS, function () { busy = false; end(); });
  }

  var run = {
    read: function (i) {
      if (i === null || i < 0 || i >= items.length) return say("ভরা ঘরের index দিন: 0 থেকে " + (items.length - 1) + "। এর বাইরে গেলে সেটাই index out of range।");
      items[i].classList.add("found");
      say("Index " + i + "-এ আছে " + items[i].value + "। সরাসরি পৌঁছেছি, আর কোনো ঘর দেখতে হয়নি।", "O(1)");
    },
    insert: function (i, v) {
      var n = items.length;
      if (n === ROOM) return say("আর ফাঁকা ঘর নেই। আরও রাখতে হলে বড় array বানিয়ে সব copy করতে হবে।", "O(n)");
      if (i === null || i < 0 || i > n) return say("Index দিন 0 থেকে " + n + "-এর মধ্যে। মাঝে ফাঁকা ঘর রাখা যায় না।");
      if (v === null || v < 0) return say("Value হিসেবে 0 থেকে 99-এর একটি সংখ্যা দিন।");
      var steps = [];
      for (var k = n - 1; k >= i; k--) steps.push(shift(k, k + 1));
      steps.push(function () {
        var g = make(v, i, true);
        g.getBoundingClientRect();           // lets the browser draw it above first, so it drops in
        g.classList.remove("gone"); g.classList.add("found");
        move(g, i);
        items.splice(i, 0, g);
      });
      say("জায়গা করা হচ্ছে…", i === n ? "O(1)" : "O(n)");
      play(steps, function () {
        say(i === n ? v + " শেষে বসল। কাউকে সরাতে হয়নি।"
          : v + " বসাতে আগে " + bn(n - i) + "টি item ডানে সরাতে হলো।", i === n ? "O(1)" : "O(n)");
      });
    },
    delete: function (i) {
      var n = items.length;
      if (!n) return say("Array ফাঁকা, মোছার কিছু নেই।");
      if (i === null || i < 0 || i >= n) return say("ভরা ঘরের index দিন: 0 থেকে " + (n - 1) + "।");
      var out = items[i], steps = [function () { out.classList.add("found", "gone"); move(out, i, true); }];
      for (var k = i + 1; k < n; k++) steps.push(shift(k, k - 1));
      var price = i === n - 1 ? "O(1)" : "O(n)";
      say("মোছা হচ্ছে…", price);
      play(steps, function () {
        out.remove();
        items.splice(i, 1);
        say(i === n - 1 ? "শেষের " + out.value + " মোছা হলো। কাউকে সরাতে হয়নি।"
          : out.value + " মোছার পর ফাঁক ভরতে " + bn(n - 1 - i) + "টি item বামে সরাতে হলো।", price);
      });
    },
    search: function (i, v) {
      if (v === null) return say("কোন value খুঁজবেন, সংখ্যায় লিখুন।");
      if (!items.length) return say("Array ফাঁকা, খোঁজার কিছু নেই।");
      var at = items.findIndex(function (g) { return g.value === v; });
      var last = at < 0 ? items.length - 1 : at;
      var steps = items.slice(0, last + 1).map(function (g, k) {
        return function () { g.classList.add(k === at ? "found" : "seen"); };
      });
      say(v + " খোঁজা হচ্ছে…", "O(n)");
      play(steps, function () {
        say(at < 0 ? v + " নেই। নিশ্চিত হতে " + bn(items.length) + "টি ঘরই দেখতে হলো।"
          : v + " পাওয়া গেল index " + at + "-এ, " + bn(at + 1) + "টি ঘর দেখে।", "O(n)");
      });
    }
  };
  function shift(from, to) {
    var g = items[from];
    return function () { g.classList.add("seen"); move(g, to); };
  }

  function choose(name) {
    op = name;
    unmark();
    $("ops").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.op === op); });
    $("f-index").hidden = op === "search";
    $("f-value").hidden = op === "read" || op === "delete";
    say({ read: "একটি index দিন, সেই ঘরের value পড়া হবে।", insert: "কোন index-এ কোন value বসবে, দিন।",
      delete: "কোন index-এর item মুছবেন, দিন।", search: "যে value খুঁজছেন, সেটি দিন।" }[op]);
  }
  function reset() {
    items.forEach(function (g) { g.remove(); });
    items = START.map(function (v, i) { return make(v, i); });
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
