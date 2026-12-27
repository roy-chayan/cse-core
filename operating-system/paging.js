/* The two visuals of the Paging lesson: finding an address in RAM, and choosing which page has to leave. */

/* ---------- from the process to RAM ---------- */
(function () {
  var SIZE = 4, FRAMES = 8, bn = Lesson.bn;
  var TEXT = ["ABCDEFGHIJKLMNOP", "abcdefghijklmnop"];
  var tables, who = 0, chosen, faults;
  function $(id) { return document.getElementById(id); }
  function rows(count, cells) {
    var html = "";
    for (var r = 0; r < count; r++) html += "<p><small>" + r + "</small>" + cells(r) + "</p>";
    return html;
  }
  // Who is in a frame: [process, page], or null when it is free.
  function owner(frame) {
    for (var w = 0; w < 2; w++) {
      var page = tables[w].indexOf(frame);
      if (page >= 0) return [w, page];
    }
    return null;
  }
  function draw(text) {
    var page = chosen === null ? -1 : Math.floor(chosen / SIZE), offset = chosen % SIZE;
    $("ptable").innerHTML = rows(4, function (p) {
      var f = tables[who][p];
      return '<b class="' + (p === page ? "now" : "") + '">' + (f === null ? "disk" : f) + "</b>";
    });
    $("ram").innerHTML = rows(FRAMES, function (f) {
      var o = owner(f), html = "";
      for (var k = 0; k < SIZE; k++) {
        var cls = !o ? "empty" : o[0] !== who ? "other" : o[1] === page && k === offset ? "now" : "";
        html += '<i class="' + cls + '">' + (o ? TEXT[o[0]][o[1] * SIZE + k] : "") + "</i>";
      }
      return html;
    });
    // These buttons stay in place, so the keyboard focus is kept.
    $("pages").querySelectorAll("button").forEach(function (b, a) {
      b.textContent = TEXT[who][a];
      b.className = a === chosen ? "now" : tables[who][Math.floor(a / SIZE)] === null ? "away" : "";
    });
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.op) === who); });
    $("status").textContent = text;
    $("opcost").textContent = bn(faults);
  }
  function look(address) {
    var page = Math.floor(address / SIZE), offset = address % SIZE, table = tables[who], text = "";
    if (table[page] === null) {
      var free = 0;
      while (owner(free)) free++;
      table[page] = free;
      faults++;
      text = "Page fault! Page " + page + " disk থেকে এনে frame " + free + "-এ রাখা হলো। ";
    }
    chosen = address;
    draw(text + "Address " + address + " মানে page " + page + ", offset " + offset + "। আছে frame " + table[page] + "-এ, তাই RAM-এ " + table[page] + " × 4 + " + offset + " = " + (table[page] * SIZE + offset) + "।");
  }
  function reset() {
    tables = [[5, 2, 7, null], [1, 4, null, 6]];
    chosen = null; faults = 0;
    draw("বাঁ দিকের একটি ঘর বেছে নিন।");
  }
  $("pages").innerHTML = rows(4, function (p) {
    var html = "";
    for (var k = 0; k < SIZE; k++) html += '<button type="button" data-a="' + (p * SIZE + k) + '" title="Address ' + (p * SIZE + k) + '"></button>';
    return html;
  });
  $("pages").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) look(Number(b.dataset.a));
  });
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    who = Number(b.dataset.op);
    chosen = null;
    draw("Process " + (who + 1) + "-এর page table আলাদা। একই address বেছে দেখুন।");
  });
  $("reset").addEventListener("click", reset);
  reset();
})();

/* ---------- which page has to leave ---------- */
(function () {
  var FRAMES = 3, DEMO = [1, 2, 3, 1, 4, 1, 2, 1, 5, 1, 2, 1], STEP_MS = 1100;
  var rules, asked, busy = false;
  function $(id) { return document.getElementById(id); }
  // slots: what each frame holds. line: the pages in order, the first one leaves first.
  function start() {
    asked = [];
    rules = ["FIFO", "LRU"].map(function (name) { return { name: name, slots: [], line: [], faults: 0 }; });
    draw("RAM ফাঁকা। একটি page বেছে নিন।");
  }
  function ask(rule, page) {
    if (rule.line.indexOf(page) >= 0) {
      if (rule.name === "LRU") { rule.line.splice(rule.line.indexOf(page), 1); rule.line.push(page); }
      return "আগে থেকেই আছে";
    }
    rule.faults++;
    rule.line.push(page);
    if (rule.slots.length < FRAMES) { rule.slots.push(page); return "ফাঁকা frame-এ বসল"; }
    var out = rule.line.shift();
    rule.slots[rule.slots.indexOf(out)] = page;
    return out + "-কে সরিয়ে বসল";
  }
  function draw(text) {
    var last = asked[asked.length - 1];
    $("rules").innerHTML = rules.map(function (r) {
      var html = "";
      for (var k = 0; k < FRAMES; k++) {
        var page = r.slots[k];
        html += '<span class="' + (page === undefined ? "empty" : page === last ? "now" : "") + '">' + (page || "") + "</span>";
      }
      return "<div><h4>" + r.name + '</h4><div class="boxes">' + html + "</div><p>" + (r.slots.length < FRAMES ? "ফাঁকা frame আছে" : "এরপর যাবে <b>" + r.line[0] + "</b>") + "</p><p>Page fault <b>" + r.faults + "</b></p></div>";
    }).join("");
    $("asked").textContent = asked.slice(-14).join(" ");
    $("verdict").textContent = text;
    document.querySelectorAll("#want-page button, #evict-run button").forEach(function (b) { b.disabled = busy; });
  }
  function want(page) {
    asked.push(page);
    var said = rules.map(function (r) { return r.name + "-তে " + ask(r, page); });
    draw("Page " + page + ": " + said.join(", ") + "।");
  }
  $("want-page").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b && !busy) want(Number(b.dataset.v));
  });
  $("demo").addEventListener("click", function () {
    busy = true;
    start();
    Lesson.play(DEMO.map(function (page) { return function () { want(page); }; }), STEP_MS, function () {
      busy = false;
      draw("শেষ। একই " + DEMO.length + "টি অনুরোধে FIFO-তে page fault " + rules[0].faults + "টি, LRU-তে " + rules[1].faults + "টি।");
    });
  });
  $("clear").addEventListener("click", start);
  start();
})();
