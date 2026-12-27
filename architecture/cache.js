/* The three visuals of the Cache lesson: a small direct-mapped cache, the kinds of miss, and walking a table by rows or by columns. */

/* ---------- a small cache ---------- */
(function () {
  // 32 addresses in 8 blocks of 4. The cache has 4 lines; block b can only live in line b % 4.
  var HIT = 1, MISS = 101, lines, hits, misses, timer = null;
  var RUNS = [
    ["0 থেকে 15, পরপর", [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], "4 বার miss, 12 বার hit। একটি আনতে গিয়ে পাশের তিনটিও চলে এসেছে।"],
    ["4 ঘর করে লাফ", [0, 4, 8, 12, 16, 20, 24, 28], "আটবারই miss। আনা block-এর বাকি তিনটি কেউ ছুঁলই না।"],
    ["0 আর 16, পালা করে", [0, 16, 0, 16, 0, 16, 0, 16], "আটবারই miss, অথচ তিনটি line ফাঁকা। দুজনের জায়গা একটিই, line 0। এর নাম conflict miss।"]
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
    $("split").innerHTML = address === null ? "" : [["ঠিকানা " + address, bits(address, 5)], ["tag", bits(address >> 4, 1)], ["line", bits(block % 4, 2)], ["ঘর", bits(address % 4, 2)]].map(function (p) { return "<p><span>" + p[0] + "</span><b>" + p[1] + "</b></p>"; }).join("");
    $("status").textContent = text;
    $("hits").textContent = hits; $("misses").textContent = misses;
    $("opcost").textContent = hits * HIT + misses * MISS;
  }
  function visit(a, last) {
    var b = a >> 2, i = b % 4, old = lines[i], hit = old === b;
    if (hit) hits++; else { misses++; lines[i] = b; }
    draw(a, hit, last || (hit ? "Hit! " + a + " আগে থেকেই line " + i + "-এ ছিল।" :
      "Miss। RAM থেকে " + 4 * b + "-" + (4 * b + 3) + " পুরো block এল line " + i + "-এ" + (old === null ? "।" : ", আগের " + 4 * old + "-" + (4 * old + 3) + " সরে গেল।")));
  }
  function stop() { clearInterval(timer); timer = null; }
  function clear() { stop(); lines = [null, null, null, null]; hits = misses = 0; draw(null, true, "Cache ফাঁকা। RAM-এর যেকোনো ঘরে চাপ দিন, বা তৈরি একটি পথ চালান।"); }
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
    ["পালা করে 0 আর 4", [0, 4, 0, 4, 0, 4, 0, 4], "প্রথম দুটির পরে সব miss-ই conflict। তিনটি line খালি, তবু দুজনে একটি থেকেই একে অন্যকে ঠেলে বের করছে।"],
    ["8টি block, দুবার", [0, 1, 2, 3, 4, 5, 6, 7, 0, 1, 2, 3, 4, 5, 6, 7], "প্রথমবারে 8টিই নতুন। দ্বিতীয়বারে নতুন নয়, কিন্তু ধরে মাত্র 4টি, তাই প্রতিটি ততক্ষণে বেরিয়ে গেছে। এগুলো capacity miss।"],
    ["4টি block, দুবার", [0, 1, 2, 3, 0, 1, 2, 3], "Miss শুধু প্রথমবার। চারটি block-ই ধরে, আর প্রত্যেকের line আলাদা।"]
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
    $("walked").textContent = "64 ঘরে " + count + " বার miss। " + (count === 64 ? "প্রতিটি block-এর একটি ঘর পড়েই চলে যাওয়া, ফিরে আসার আগেই সেটি সরে গেছে।" : byRow ? "প্রতি চার ঘরে একবার, এর চেয়ে কম সম্ভব নয়।" : "Cache এত বড় যে আটটি সারির block একসঙ্গে ধরে গেছে। Table আরেকটু বড় হলেই এ সুবিধা শেষ।");
    document.querySelectorAll("#ways button").forEach(function (b) { b.setAttribute("aria-pressed", (b.dataset.v === "row") === byRow); });
    document.querySelectorAll("#room button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.v) === size); });
  }
  $("ways").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { byRow = b.dataset.v === "row"; draw(); } });
  $("room").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { size = Number(b.dataset.v); draw(); } });
  draw();
})();
