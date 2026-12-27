/* The two visuals of the Sequence DP lesson: filling the table for any two words, and finding the nearest word. */

/* ---------- the tables ----------
   Both give back the filled table and the way back through it: a list of [row, column, what was done there]. */
var PAIR = {
  lcs: function (a, b) {
    var t = [], back = [], i, j;
    for (i = 0; i <= a.length; i++) for (t[i] = [], j = 0; j <= b.length; j++) {
      t[i][j] = !i || !j ? 0 : a[i - 1] === b[j - 1] ? t[i - 1][j - 1] + 1 : Math.max(t[i - 1][j], t[i][j - 1]);
    }
    for (i = a.length, j = b.length; i && j;) {
      if (a[i - 1] === b[j - 1]) { back.unshift([i, j, a[i - 1]]); i--; j--; }
      else { back.unshift([i, j, ""]); if (t[i - 1][j] >= t[i][j - 1]) i--; else j--; }
    }
    return { table: t, back: back };
  },
  edit: function (a, b) {
    var t = [], back = [], i, j;
    for (i = 0; i <= a.length; i++) for (t[i] = [], j = 0; j <= b.length; j++) {
      t[i][j] = !i || !j ? i + j : a[i - 1] === b[j - 1] ? t[i - 1][j - 1] : 1 + Math.min(t[i - 1][j], t[i][j - 1], t[i - 1][j - 1]);
    }
    for (i = a.length, j = b.length; i || j;) {
      if (i && j && a[i - 1] === b[j - 1]) { back.unshift([i, j, ""]); i--; j--; }
      else if (i && j && t[i][j] === t[i - 1][j - 1] + 1) { back.unshift([i, j, a[i - 1] + " বদলে " + b[j - 1]]); i--; j--; }
      else if (i && t[i][j] === t[i - 1][j] + 1) { back.unshift([i, j, a[i - 1] + " মোছা"]); i--; }
      else { back.unshift([i, j, b[j - 1] + " যোগ"]); j--; }
    }
    return { table: t, back: back };
  }
};

/* ---------- filling the table ---------- */
(function () {
  var STEP_MS = 650, bn = Lesson.bn, op = "lcs", cells;
  function $(id) { return document.getElementById(id); }

  function frames(a, b) {
    var r = PAIR[op](a, b), t = r.table, out = [], lcs = op === "lcs";
    // from: the cells the answer came from. path: the way back, at the end.
    function show(i, j, from, text) { out.push({ row: i, col: j, from: from, path: [], text: text }); }
    show(0, b.length, [], lcs ? "একটি লেখা খালি হলে কোনো মিল নেই, তাই প্রথম সারি আর কলামে 0।" : "একটি লেখা খালি হলে অন্যটির সব অক্ষর যোগ বা মোছা, তাই 0, 1, 2…");
    for (var i = 1; i <= a.length; i++) for (var j = 1; j <= b.length; j++) {
      var x = a[i - 1], y = b[j - 1], up = t[i - 1][j], left = t[i][j - 1], corner = t[i - 1][j - 1];
      if (x === y) show(i, j, [[i - 1, j - 1]], x + " আর " + y + " এক। কোনাকুনি " + corner + (lcs ? " + 1 = " + t[i][j] + "।" : ", বদল লাগে না।"));
      else if (lcs) show(i, j, [[i - 1, j], [i, j - 1]], x + " আর " + y + " আলাদা। ওপরে " + up + ", বাঁয়ে " + left + ", বড়টি " + t[i][j] + "।");
      else show(i, j, [[i - 1, j], [i, j - 1], [i - 1, j - 1]], x + " আর " + y + " আলাদা। ওপরে " + up + ", বাঁয়ে " + left + ", কোনাকুনি " + corner + "। সবচেয়ে ছোটটি + 1 = " + t[i][j] + "।");
    }
    var did = r.back.map(function (s) { return s[2]; }).filter(Boolean), n = t[a.length][b.length];
    out.push({ row: a.length, col: b.length, from: [], path: r.back.filter(function (s) { return !lcs || s[2]; }), text:
      lcs ? (n ? "সবচেয়ে লম্বা মিল “" + did.join("") + "”, " + bn(n) + " অক্ষর।" : "একটি অক্ষরও মেলে না।")
        : n ? "মোট " + bn(n) + "টি বদল: " + did.join(", ") + "।" : "দুটি একই শব্দ, কোনো বদল লাগে না।" });
    return { list: out, table: t };
  }
  var table, words, list, play = Lesson.stepper(STEP_MS, function (f) {
    var wide = words[1].length + 1, last = f.path.length > 0 || !f.from.length && f.row > 0;
    function has(list, i, j) { return list.some(function (s) { return s[0] === i && s[1] === j; }); }
    cells.forEach(function (c, k) {
      var i = Math.floor(k / wide), j = k % wide, full = !i || !j || i < f.row || (i === f.row && j <= f.col);
      c.textContent = full ? table[i][j] : "";
      c.classList.toggle("now", last ? has(f.path, i, j) : f.row > 0 && i === f.row && j === f.col);
      c.classList.toggle("from", has(f.from, i, j));
    });
    $("status").textContent = f.text;
    $("opcost").textContent = bn(f.row ? (f.row - 1) * (wide - 1) + f.col : 0) + " / " + bn(words[0].length * words[1].length);
  });
  function load() {
    var typed = [$("first").value.trim().toLowerCase(), $("second").value.trim().toLowerCase()];
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.op === op); });
    var ok = typed.every(function (w) { return /^[a-z]{1,7}$/.test(w); });
    $("go").disabled = $("reset").disabled = !ok;
    if (!ok) {
      if (list) play(list);                  // stops it if it was running
      $("back").disabled = $("next").disabled = true;
      $("status").textContent = "দুটি ঘরেই ১ থেকে ৭টি ইংরেজি অক্ষর লিখুন।";
      return;
    }
    words = typed;
    var a = words[0], b = words[1], html = "<b></b><b></b>" + b.split("").map(function (c) { return "<b>" + c + "</b>"; }).join("");
    for (var i = 0; i <= a.length; i++) html += "<b>" + (i ? a[i - 1] : "") + "</b>" + new Array(b.length + 2).join("<i></i>");
    $("board").style.setProperty("--n", b.length + 2);
    $("board").innerHTML = html;
    cells = [].slice.call($("board").querySelectorAll("i"));
    var made = frames(a, b);
    table = made.table; list = made.list;
    play(list);
  }
  ["first", "second"].forEach(function (id) { $(id).addEventListener("input", load); });
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { op = b.dataset.op; load(); }
  });
  load();
})();

/* ---------- the nearest word ---------- */
(function () {
  var WORDS = ["apple", "banana", "cherry", "grape", "guava", "lemon", "mango", "orange", "papaya", "peach"], SHOWN = 4, bn = Lesson.bn;
  function $(id) { return document.getElementById(id); }
  function load() {
    var typed = $("typo").value.trim().toLowerCase();
    if (!/^[a-z]+$/.test(typed)) {
      $("near").innerHTML = "";
      $("verdict").textContent = "একটি ইংরেজি শব্দ লিখুন।";
      return;
    }
    var list = WORDS.map(function (w) {
      var r = PAIR.edit(typed, w);
      return { word: w, far: r.table[typed.length][w.length], steps: r.back.map(function (s) { return s[2]; }).filter(Boolean) };
    }).sort(function (p, q) { return p.far - q.far; });
    $("near").innerHTML = list.slice(0, SHOWN).map(function (w) {
      return '<p class="' + (w.far === list[0].far ? "least" : "") + '"><b>' + w.word + "</b><span>" + (w.steps.join(", ") || "হুবহু এক") + "</span><b>" + w.far + "</b></p>";
    }).join("");
    var top = list.filter(function (w) { return w.far === list[0].far; });
    $("verdict").textContent = !list[0].far ? "বানান ঠিক আছে।"
      : list[0].far > typed.length / 2 ? "কোনোটিই তেমন কাছে নয়। এমন হলে program সাধারণত কিছু বলে না।"
      : top.length > 1 ? bn(top.length) + "টি শব্দ সমান কাছে: " + top.map(function (w) { return w.word; }).join(", ") + "। বাছতে অন্য তথ্য লাগবে, যেমন কোনটি বেশি লেখা হয়।"
      : "আপনি কি " + list[0].word + " লিখতে চেয়েছিলেন?";
  }
  $("typo").addEventListener("input", load);
  load();
})();
