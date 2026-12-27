/* The two visuals of the Thread lesson: three jobs on a timeline, and what threads share. */

/* ---------- three jobs on a timeline ---------- */
(function () {
  // What each job needs, one letter per unit of time: c = CPU, w = waiting for the network.
  var JOBS = { io: "cwwwwc", cpu: "cccc" }, MOST = 18, STEP_MS = 450, LEFT = 78, CELL = 24;
  var bn = Lesson.bn, op = "io", mode = "one";
  function $(id) { return document.getElementById(id); }
  var svg = $("arr"), html = "";

  // Each job becomes a list with one entry per unit: "cpu", "wait", "birth" or "" (not its turn).
  function plan(work, how) {
    var need = [0, 1, 2].map(function () { return (how === "processes" ? "b" : "") + JOBS[work]; });
    var rows = [[], [], []], turn = 0;
    while (need.some(function (n) { return n; })) {
      var runs = [];
      if (how === "one") runs = [need.findIndex(function (n) { return n; })];
      else if (how === "processes") runs = [0, 1, 2];
      else {
        // Every waiting job goes on waiting; the lock lets only one job use Python at a time, in turns.
        need.forEach(function (n, i) { if (n[0] === "w") runs.push(i); });
        for (var k = 0; k < 3; k++) {
          var i = (turn + k) % 3;
          if (need[i][0] === "c") { runs.push(i); turn = i + 1; break; }
        }
      }
      rows.forEach(function (r, i) {
        var on = runs.indexOf(i) >= 0 && need[i];
        r.push(on ? { c: "cpu", w: "wait", b: "birth" }[need[i][0]] : "");
        if (on) need[i] = need[i].slice(1);
      });
    }
    return rows;
  }

  for (var t = 0; t <= MOST; t++) {
    html += '<path class="hour' + (t % 6 ? "" : " big") + '" d="M' + (LEFT + t * CELL) + ' 8V150"/>' + (t % 6 ? "" : '<text x="' + (LEFT + t * CELL) + '" y="178">' + t + "</text>");
  }
  for (var r = 0; r < 3; r++) {
    html += '<text class="lead" x="0" y="' + (39 + r * 46) + '">কাজ ' + bn(r + 1) + "</text>";
    for (t = 0; t < MOST; t++) html += '<rect class="unit" x="' + (LEFT + t * CELL + 1.5) + '" y="' + (16 + r * 46) + '" width="' + (CELL - 3) + '" height="34" rx="3"/>';
  }
  svg.innerHTML = html + '<path class="hand" id="hand" d="M' + LEFT + ' 4V154"/>';
  var units = svg.querySelectorAll(".unit");

  function names(list) { return list.map(function (i) { return bn(i + 1); }).join(", ").replace(/, ([^,]*)$/, " আর $1"); }
  function ending(time) {
    var one = plan(op, "one")[0].length;
    if (mode === "one") return "শেষ, লাগল " + bn(time) + " একক। একটি শেষ না হলে পরেরটি শুরুই হয়নি।";
    if (mode === "threads" && op === "cpu") return "শেষ, লাগল " + bn(time) + " একক। একটি thread-এর সমান, কারণ GIL-এর জন্য একবারে একজনই চলে।";
    return "শেষ, লাগল " + bn(time) + " একক। একটি thread-এ লাগত " + bn(one) + "।";
  }
  function frames() {
    var rows = plan(op, mode), time = rows[0].length, list = [];
    for (var now = 0; now <= time; now++) {
      var text = "তিনটি কাজ, কোনোটি এখনো শুরু হয়নি।";
      if (now) {
        var at = { cpu: [], wait: [], birth: [] };
        rows.forEach(function (r, i) { if (r[now - 1]) at[r[now - 1]].push(i); });
        text = [at.birth.length ? "নতুন process তৈরি হচ্ছে" : "", at.cpu.length ? "CPU-তে কাজ " + names(at.cpu) : "",
          at.wait.length ? "অপেক্ষায় কাজ " + names(at.wait) : ""].filter(Boolean).join(", ") + "।";
        if (!at.cpu.length && !at.birth.length) text = text.slice(0, -1) + ", CPU বসে আছে।";
      }
      list.push({ rows: rows, now: now, text: now === time ? ending(time) : text });
    }
    return list;
  }
  var play = Lesson.stepper(STEP_MS, function (f) {
    units.forEach(function (u, k) {
      var t = k % MOST, kind = f.rows[Math.floor(k / MOST)][t];
      u.setAttribute("class", "unit" + (kind && t < f.now ? " on " + kind : ""));
    });
    $("hand").style.transform = "translateX(" + f.now * CELL + "px)";
    $("status").textContent = f.text;
    $("opcost").textContent = bn(f.now);
  });
  function load() {
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.op === op); });
    document.querySelectorAll("#modes button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.v === mode); });
    play(frames());
  }
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { op = b.dataset.op; load(); }
  });
  $("modes").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { mode = b.dataset.v; load(); }
  });
  load();
})();

/* ---------- shared and private ---------- */
(function () {
  var ROOM = 8, bn = Lesson.bn, x, items;
  function $(id) { return document.getElementById(id); }
  $("own").innerHTML = [1, 2, 3].map(function (n) {
    return "<div><small>Thread " + n + '</small><b></b><button type="button" data-t="' + n + '" data-do="x">x += 1</button><button type="button" data-t="' + n + '" data-do="items" aria-label="Thread ' + n + ' থেকে items-এ যোগ করুন">append(' + n + ")</button></div>";
  }).join("");
  var boxes = $("own").children;
  function draw(text, thread, shared) {
    [].forEach.call(boxes, function (b, i) {
      b.querySelector("b").textContent = "x = " + x[i];
      b.classList.toggle("now", !shared && thread === i + 1);
    });
    $("items").textContent = "items = [" + items.join(", ") + "]";
    $("shared").classList.toggle("now", !!shared);
    $("verdict").textContent = text;
  }
  function start() { x = [0, 0, 0]; items = []; draw("একটি বোতাম চাপুন।"); }
  $("own").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var t = Number(b.dataset.t);
    if (b.dataset.do === "x") {
      x[t - 1]++;
      return draw("Thread " + t + "-এর x এখন " + x[t - 1] + "। এটি তার নিজের stack-এ, অন্য দুজনের x বদলায়নি।", t);
    }
    if (items.length === ROOM) return draw("এখানে " + bn(ROOM) + "টির বেশি আঁটে না। আবার শুরু করুন।", t, true);
    items.push(t);
    draw("Thread " + t + " list-এ যোগ করল " + t + "। List একটিই, তাই তিনজনই এখন " + bn(items.length) + "টি item দেখছে।", t, true);
  });
  $("clear").addEventListener("click", start);
  start();
})();

/* ---------- four words that sound alike ---------- */
(function () {
  var WORDS = [
    ["Multiprogramming", "CPU  A A A A B B B A A A C C\nA    . . . . disk  . . .", "Disk-এর জন্য থামতে না হওয়া পর্যন্ত CPU A-র কাছেই থাকে। তখনই কেবল B পায়। কাউকে ঠেলে সরানো হয় না।"],
    ["Multitasking", "CPU  A B C A B C A B C A B C", "সবাই ছোট একটি পালা পায়, তারপর ঘড়ি CPU কেড়ে নেয়। পালাগুলো এত ছোট যে মনে হয় সব একসঙ্গে চলছে।"],
    ["Multithreading", "CPU  A1 A2 A1 A3 A2 A1 A3 A2", "A1, A2, A3 একই program-এর thread, memory-ও এক। একটি core-এ পালা করে চলে, কয়েকটি core থাকলে সত্যিই একসঙ্গে।"],
    ["Multiprocessing", "CPU 1  A A A A A A A A\nCPU 2  B B B B C C C C", "CPU দুটি, তাই A আর B ঠিক একই মুহূর্তে চলছে।"]
  ];
  Lesson.tabs("multis", WORDS.map(function (w) { return w[0]; }), function (i) {
    document.getElementById("multi-out").textContent = WORDS[i][1];
    document.getElementById("multi-say").textContent = WORDS[i][2];
  });
})();
