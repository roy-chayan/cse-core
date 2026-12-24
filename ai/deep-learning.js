/* The visuals of the Deep Learning lesson: a small network, a filter over a picture, the next word, a chatbot, reasons, and learning without sharing data. */

/* ---------- the small network ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var PAIRS = [[0, 0], [0, 1], [1, 0], [1, 1]], NODE = [[50, 70], [50, 180], [215, 70], [215, 180], [385, 125]],
    EDGES = [[0, 2, "1"], [1, 2, "1"], [0, 3, "1"], [1, 3, "1"], [2, 4, "1"], [3, 4, "−1"]], NAMES = ["Switch 1", "Switch 2", "অন্তত একটি?", "দুটিই?", "ঠিক একটি?"], load;
  function frames(a, b) {
    var any = a + b > 0 ? 1 : 0, both = a + b > 1 ? 1 : 0, out = any - both > 0.5 ? 1 : 0;
    function sum(x, y, bias) { return x + (y < 0 ? " − " + -y : " + " + y) + " − " + bias; }
    return [
      { v: [a, b], at: 0, text: "দুটি input: " + a + " আর " + b + "। তীরের গায়ের সংখ্যা weight।" },
      { v: [a, b, any], at: 2, text: "ওপরের neuron: " + sum(a, b, 0.5) + " = " + (a + b - 0.5) + "। " + (any ? "শূন্যের বেশি, তাই 1।" : "শূন্যের বেশি নয়, তাই 0।") },
      { v: [a, b, any, both], at: 3, text: "নিচের neuron: " + sum(a, b, 1.5) + " = " + (a + b - 1.5) + "। " + (both ? "শূন্যের বেশি, তাই 1।" : "শূন্যের বেশি নয়, তাই 0।") },
      { v: [a, b, any, both, out], at: 4, text: "শেষ neuron: " + any + " − " + both + " − 0.5 = " + (any - both - 0.5) + "। " + (out ? "উত্তর 1: ঠিক একটি চালু।" : both ? "উত্তর 0: অন্তত একটি চালু, কিন্তু দুটিই।" : "উত্তর 0: একটিও চালু নয়।") }
    ];
  }
  load = Lesson.stepper(2600, function (f) {
    $("net").innerHTML = EDGES.map(function (e) {
      var p = NODE[e[0]], q = NODE[e[1]], t = e[0] === 1 && e[1] === 2 || e[0] === 0 && e[1] === 3 ? 0.3 : 0.5;
      return '<path class="' + (e[1] === f.at ? "now" : "") + '" d="M' + p + "L" + q + '"/><text class="weight" x="' + (p[0] + (q[0] - p[0]) * t) + '" y="' + (p[1] + (q[1] - p[1]) * t + 6) + '">' + e[2] + "</text>";
    }).join("") + NODE.map(function (p, i) {
      var v = f.v[i];
      return '<g class="' + (i === f.at || !f.at && i < 2 ? "now" : "") + '"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="28"/><text x="' + p[0] + '" y="' + (p[1] + 7) + '">' + (v === undefined ? "?" : v) + '</text><text class="name" x="' + p[0] + '" y="' + (p[1] + (i === 0 || i === 2 ? -40 : 52)) + '">' + NAMES[i] + "</text></g>";
    }).join("");
    $("status").textContent = f.text;
    $("opcost").textContent = f.v.length > 4 ? f.v[4] : "?";
  });
  Lesson.tabs("pairs", PAIRS.map(function (p) { return p.join(" , "); }), function (i) { load(frames(PAIRS[i][0], PAIRS[i][1])); });
})();

/* ---------- a filter over a picture of 7 ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var PHOTO = ["0000000", "0111110", "0000010", "0000010", "0000010", "0000010", "0000000"].map(function (r) { return r.split("").map(Number); }),
    KINDS = [["শোয়া দাগ", [[-1, -1, -1], [2, 2, 2], [-1, -1, -1]], "ওপরের শোয়া দাগটিই সবচেয়ে বেশি জ্বলে উঠল।"], ["দাঁড়ানো দাগ", [[-1, 2, -1], [-1, 2, -1], [-1, 2, -1]], "এবার ডান পাশের দাঁড়ানো দাগটি।"], ["ঝাপসা", [[1, 1, 1], [1, 1, 1], [1, 1, 1]], "আশপাশের গড়। কোনো নকশা খোঁজে না, শুধু নরম করে।"]];
  function grid(rows, max) { return rows.map(function (r) { return r.map(function (v) { return '<i style="--v:' + Math.round(100 * Math.max(0, v) / max) + '%"></i>'; }).join(""); }).join(""); }
  $("photo").innerHTML = grid(PHOTO, 1);
  Lesson.tabs("filters", KINDS.map(function (k) { return k[0]; }), function (n) {
    var k = KINDS[n], out = [], x, y;
    for (y = 0; y < 5; y++) { out.push([]); for (x = 0; x < 5; x++) out[y].push(k[1].reduce(function (s, r, i) { return s + r.reduce(function (t, w, j) { return t + w * PHOTO[y + i][x + j]; }, 0); }, 0)); }
    $("filter").innerHTML = k[1].map(function (r) { return r.map(function (w) { return "<i><b>" + (w < 0 ? "−" + -w : w) + "</b></i>"; }).join(""); }).join("");
    $("found").innerHTML = grid(out, Math.max.apply(null, out.map(function (r) { return Math.max.apply(null, r); })));
    $("filter-say").textContent = k[2] + (n < 2 ? " Network এই সংখ্যাগুলো নিজেই শেখে।" : "");
  });
})();

/* ---------- the next word ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var bn = Lesson.bn, TREE = { "": [["বাজারে", 46], ["স্কুলে", 38], ["চাঁদে", 2]], "বাজারে": [["গিয়ে", 58], ["ছিল", 21], ["হারিয়ে", 6]], "স্কুলে": [["গিয়ে", 61], ["ছিল", 24], ["ঘুমিয়ে", 3]], "চাঁদে": [["গিয়ে", 72], ["ছিল", 9], ["থামল", 4]] },
    LAST = { "বাজারে": [["মাছ কিনল।", 44], ["বন্ধুকে দেখল।", 17], ["ঘুমাল।", 1]], "স্কুলে": [["পরীক্ষা দিল।", 40], ["বন্ধুকে দেখল।", 22], ["মাছ কিনল।", 1]], "চাঁদে": [["পতাকা পুঁতল।", 35], ["পাথর আনল।", 28], ["মাছ কিনল।", 1]] }, said = [];
  function show() {
    var list = !said.length ? TREE[""] : said.length === 1 ? TREE[said[0]] : said.length === 2 ? LAST[said[0]] : null;
    $("so-far").innerHTML = "রিনা সকালে " + said.join(" ") + (list ? ' <span class="blank">?</span>' : "");
    $("guesses").innerHTML = list ? list.map(function (g) { return '<button type="button" style="--v:' + g[1] + '%"><span>' + g[0] + "</span><b>" + bn(g[1]) + "%</b></button>"; }).join("") : '<button type="button" class="again"><span>আবার শুরু</span></button>';
    $("next-say").textContent = !said.length ? "একটি শব্দ বাছুন। সংখ্যাগুলো বানানো, শুধু ধারণার জন্য। বাকি সম্ভাবনা অন্য হাজারো শব্দের।" : list ? "শব্দটি জুড়ে গেল, আর পরের সম্ভাবনা নতুন করে হিসাব হলো।" : said[0] === "চাঁদে" ? "বাক্যটি সুন্দর, কিন্তু মিথ্যা। Model-এর কাছে দুটির তফাত নেই।" : "একটি একটি করে শব্দ জুড়েই পুরো বাক্য।";
  }
  $("guesses").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    if (b.className) said = []; else said.push(b.firstChild.textContent);
    show();
  });
  show();
})();

/* ---------- the chatbot ---------- */
Lesson.sketch(document.getElementById("rag"), [
  [60, 60, 100, 50, "প্রশ্ন"], [230, 60, 120, 50, "খোঁজা"], [230, 190, 150, 54, "নিয়মের কাগজ", "seen"], [396, 60, 104, 50, "LLM"], [396, 190, 104, 50, "যাচাই"], [60, 190, 100, 50, "মানুষ", "dash"]
], [["M112 60H166", "to"], ["M230 160V89", "to"], ["M292 60H340", "to"], ["M396 87V161", "to"], ["M390 218C360 272 98 272 68 220", "to dash"]], [[366, 130, "উত্তর"], [230, 243, "সন্দেহ হলে", "big"]]);

/* ---------- reasons for a decision ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var bn = Lesson.bn, NEED = 50, BASE = 40, off = [], ROWS = [["মাসিক আয়", "১৮ হাজার", -14, "৪৫ হাজার", 12], ["আগের ঋণ", "২ কিস্তি বাকি", -12, "সব শোধ", 9], ["চাকরির বয়স", "৬ বছর", 10, "৬ মাস", -6], ["হিসাবের বয়স", "৮ বছর", 7, "নতুন", -4]];
  function show() {
    var sum = BASE + ROWS.reduce(function (s, r, i) { return s + r[off[i] ? 4 : 2]; }, 0);
    $("pulls").innerHTML = ROWS.map(function (r, i) {
      var v = r[off[i] ? 4 : 2];
      return '<button type="button" aria-pressed="' + !!off[i] + '"><span>' + r[0] + "<small>" + r[off[i] ? 3 : 1] + '</small></span><em class="' + (v < 0 ? "down" : "up") + '" style="--v:' + Math.abs(v) / 15 * 50 + '%"></em><b>' + (v < 0 ? "−" : "+") + bn(Math.abs(v)) + "</b></button>";
    }).join("");
    $("pulls-say").textContent = "গড় আবেদনকারী পায় " + bn(BASE) + "। এই চারটি টান মিলিয়ে " + bn(sum) + ", লাগে " + bn(NEED) + "। " + (sum >= NEED ? "মঞ্জুর।" : "বাতিল।");
  }
  $("pulls").addEventListener("click", function (e) {
    var b = e.target.closest("button"), i = [].indexOf.call(this.children, b);
    if (i < 0) return;
    off[i] = !off[i]; show(); this.children[i].focus();
  });
  show();
})();

/* ---------- learning without sharing data ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var at = 0, SAY = ["কেন্দ্রে একটি model আছে। রোগীর তথ্য তিন হাসপাতালে, আলাদা।", "১. কেন্দ্র সবাইকে একই model পাঠায়।", "২. প্রত্যেকে নিজের তথ্যে, নিজের ঘরে শেখায়।", "৩. ফেরত আসে শুধু বদলানো weight। কোনো রোগীর তথ্য নয়।", "৪. কেন্দ্র গড় করে নতুন model বানায়। তারপর আবার ১ থেকে।"];
  function show() {
    Lesson.sketch($("fed"), [[230, 42, 150, 54, "Model", at === 4 ? "now" : ""]].concat([75, 230, 385].map(function (x, i) { return [x, 180, 130, 66, "হাসপাতাল " + "ABC"[i], at === 2 ? "now" : "", at === 2 ? "শিখছে" : "তথ্য এখানেই"]; })),
      [75, 230, 385].map(function (x) { var top = 230 + (x - 230) * 0.35; return at === 3 ? ["M" + x + " 145L" + top + " 75", "to now"] : ["M" + top + " 71L" + x + " 141", at === 1 ? "to now" : "dim"]; }));
    $("fed-say").textContent = SAY[at];
  }
  $("fed-next").addEventListener("click", function () { at = at % 4 + 1; show(); });
  show();
})();
