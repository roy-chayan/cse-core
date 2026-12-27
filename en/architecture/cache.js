/* The three visuals of the Cache lesson: a small direct-mapped cache, the kinds of miss, and walking a table by rows or by columns. */

/* ---------- a small cache ---------- */
(function () {
  // 32 addresses in 8 blocks of 4. The cache has 4 lines; block b can only live in line b % 4.
  var HIT = 1, MISS = 101, lines, hits, misses, timer = null;
  var RUNS = [
    ["0 to 15, in a row", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], "4 misses, 12 hits. Fetching one brought its three neighbours along."],
    ["Jumps of 4 boxes", [0, 4, 8, 12, 16, 20, 24, 28], "A miss all eight times. Nobody touched the other three of each block."],
    ["0 and 16, by turns", [0, 16, 0, 16, 0, 16, 0, 16], "A miss all eight times, though three lines are empty. Both have only one place, line 0. This is called a conflict miss."]
  ];
  function $(id) { return document.getElementById(id); }
  function bits(v, n) { var s = v.toString(2); while (s.length < n) s = "0" + s; return s; }

  function draw(address, hit, text) {
    var block = address === null ? -1 : address >> 2, html = "";
    for (var b = 0; b < 8; b++) {
      html += "<div>";
      for (var a = 4 * b; a < 4 * b + 4; a++) html += '<button type="button" data-a="' + a + '" class="' + (a === address ? "now" : lines[b % 4] === b ? "in" : "") + '">' + a + "</button>";
      html += "</div>";
    }
    var ram = $("ram"), focus = ram.contains(document.activeElement) ? document.activeElement.dataset.a : null;
    ram.innerHTML = html;
    if (focus !== null) ram.querySelector('[data-a="' + focus + '"]').focus();
    $("lines").innerHTML = lines.map(function (b, i) {
      var cells = "";
      for (var k = 0; k < 4; k++) cells += '<i class="' + (b === null ? "" : 4 * b + k === address ? "now" : b === block && !hit ? "new" : "in") + '">' + (b === null ? "" : 4 * b + k) + "</i>";
      return "<small>line " + i + "</small><div>" + cells + "</div>";
    }).join("");
    $("split").innerHTML = address === null ? "" : [["Address " + address, bits(address, 5)], ["tag", bits(address >> 4, 1)], ["line", bits(block % 4, 2)], ["box", bits(address % 4, 2)]].map(function (p) { return "<p><span>" + p[0] + "</span><b>" + p[1] + "</b></p>"; }).join("");
    $("status").textContent = text;
    $("hits").textContent = hits; $("misses").textContent = misses;
    $("opcost").textContent = hits * HIT + misses * MISS;
  }
  function visit(a, last) {
    var b = a >> 2, i = b % 4, old = lines[i], hit = old === b;
    if (hit) hits++; else { misses++; lines[i] = b; }
    draw(a, hit, last || (hit ? "Hit! " + a + " was already in line " + i + "." :
      "Miss. From RAM, " + 4 * b + "-" + (4 * b + 3) + " came as a whole block into line " + i + "" + (old === null ? "." : ", and the old " + 4 * old + "-" + (4 * old + 3) + " went out.")));
  }
  function stop() { clearInterval(timer); timer = null; }
  function clear() { stop(); lines = [null, null, null, null]; hits = misses = 0; draw(null, true, "The cache is empty. Press any box of RAM, or play a ready made path."); }
  $("ram").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { stop(); visit(Number(b.dataset.a)); }
  });
  $("runs").innerHTML = RUNS.map(function (r, i) { return '<button type="button" data-v="' + i + '">' + r[0] + "</button>"; }).join("");
  $("runs").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var run = RUNS[b.dataset.v], at = 0;
    clear();
    function step() {
      visit(run[1][at], at === run[1].length - 1 ? run[2] : "");
      if (++at === run[1].length) stop();
    }
    if (Lesson.calm) while (at < run[1].length) step();
    else { step(); timer = setInterval(step, 700); }
  });
  $("reset").addEventListener("click", clear);
  clear();
})();

/* ---------- the kinds of miss ---------- */
(function () {
  var LINES = 4, PATHS = [
    ["0 and 4 by turns", [0, 4, 0, 4, 0, 4, 0, 4], "After the first two, every miss is a conflict. Three lines are empty, yet the two keep pushing each other out of one."],
    ["8 blocks, twice", [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5, 6, 7], "All 8 are new in the first round. In the second they are not new, but only 4 fit, so each has already gone. These are capacity misses."],
    ["4 blocks, twice", [0, 1, 2, 3, 0, 1, 2, 3], "Only the first time is a miss. The four blocks fit, and each has its own line."]
  ];
  // recent is a cache of the same size where a block may sit anywhere: a miss here that hits there is a conflict.
  function kinds(blocks) {
    var place = {}, recent = [], seen = {};
    return blocks.map(function (b) {
      var kind = place[b % LINES] === b ? "hit" : !seen[b] ? "cold" : recent.indexOf(b) >= 0 ? "conflict" : "capacity";
      place[b % LINES] = b;
      seen[b] = true;
      recent = recent.filter(function (x) { return x !== b; }).concat(b).slice(-LINES);
      return kind;
    });
  }
  Lesson.tabs("orders", PATHS.map(function (p) { return p[0]; }), function (i) {
    var found = kinds(PATHS[i][1]);
    document.getElementById("asked").innerHTML = PATHS[i][1].map(function (b, k) {
      return '<p class="' + (found[k] === "hit" ? "" : found[k] === "cold" ? "new" : "now") + '"><b>' + b + "</b><small>" + found[k] + "</small></p>";
    }).join("");
    document.getElementById("why").textContent = PATHS[i][2];
  });
})();

/* ---------- rows or columns ---------- */
(function () {
  var N = 8, byRow = true, size = 4;   // size: how many blocks of 4 the cache holds, oldest use leaves first
  function $(id) { return document.getElementById(id); }
  function draw() {
    var held = [], missed = {}, count = 0;
    for (var k = 0; k < N * N; k++) {
      var cell = byRow ? k : k % N * N + Math.floor(k / N), block = cell >> 2, i = held.indexOf(block);
      if (i >= 0) held.splice(i, 1);
      else { missed[cell] = true; count++; if (held.length === size) held.shift(); }
      held.push(block);
    }
    var html = "";
    for (cell = 0; cell < N * N; cell++) html += '<i class="' + (missed[cell] ? "now" : "") + '"></i>';
    $("table").innerHTML = html;
    $("walked").textContent = "Misses in 64 boxes: " + count + ". " + (count === 64 ? "It reads one box of a block and leaves, and before it comes back that block has gone." : byRow ? "Once in every four boxes, and less is not possible." : "The cache is large enough to hold the blocks of all eight rows together. With a slightly larger table this advantage is gone.");
    document.querySelectorAll("#ways button").forEach(function (b) { b.setAttribute("aria-pressed", (b.dataset.v === "row") === byRow); });
    document.querySelectorAll("#room button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.v) === size); });
  }
  $("ways").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { byRow = b.dataset.v === "row"; draw(); } });
  $("room").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { size = Number(b.dataset.v); draw(); } });
  draw();
})();
