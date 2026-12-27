/* The visuals of the Deep Learning lesson: a small network, a filter over a picture, the next word, a chatbot, reasons, and learning without sharing data. */

/* ---------- the small network ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var PAIRS = [[0, 0], [0, 1], [1, 0], [1, 1]], NODE = [[50, 70], [50, 180], [215, 70], [215, 180], [385, 125]],
    EDGES = [[0, 2, "1"], [1, 2, "1"], [0, 3, "1"], [1, 3, "1"], [2, 4, "1"], [3, 4, "−1"]], NAMES = ["Switch 1", "Switch 2", "at least one?", "both?", "exactly one?"], load;
  function frames(a, b) {
    var any = a + b > 0 ? 1 : 0, both = a + b > 1 ? 1 : 0, out = any - both > 0.5 ? 1 : 0;
    function sum(x, y, bias) { return x + (y < 0 ? " − " + -y : " + " + y) + " − " + bias; }
    return [
      { v: [a, b], at: 0, text: "Two inputs: " + a + " and " + b + ". The number on an arrow is its weight." },
      { v: [a, b, any], at: 2, text: "The upper neuron: " + sum(a, b, 0.5) + " = " + (a + b - 0.5) + ". " + (any ? "More than zero, so 1." : "Not more than zero, so 0.") },
      { v: [a, b, any, both], at: 3, text: "The lower neuron: " + sum(a, b, 1.5) + " = " + (a + b - 1.5) + ". " + (both ? "More than zero, so 1." : "Not more than zero, so 0.") },
      { v: [a, b, any, both, out], at: 4, text: "The last neuron: " + any + " − " + both + " − 0.5 = " + (any - both - 0.5) + ". " + (out ? "The answer is 1: exactly one is on." : both ? "The answer is 0: at least one is on, but so are both." : "The answer is 0: neither is on.") }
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
    KINDS = [["Horizontal line", [[-1, -1, -1], [2, 2, 2], [-1, -1, -1]], "The horizontal line at the top lit up the most."], ["Vertical line", [[-1, 2, -1], [-1, 2, -1], [-1, 2, -1]], "This time, the vertical line on the right."], ["Blur", [[1, 1, 1], [1, 1, 1], [1, 1, 1]], "The average of what is around. It looks for no pattern, it only softens."]];
  function grid(rows, max) { return rows.map(function (r) { return r.map(function (v) { return '<i style="--v:' + Math.round(100 * Math.max(0, v) / max) + '%"></i>'; }).join(""); }).join(""); }
  $("photo").innerHTML = grid(PHOTO, 1);
  Lesson.tabs("filters", KINDS.map(function (k) { return k[0]; }), function (n) {
    var k = KINDS[n], out = [], x, y;
    for (y = 0; y < 5; y++) { out.push([]); for (x = 0; x < 5; x++) out[y].push(k[1].reduce(function (s, r, i) { return s + r.reduce(function (t, w, j) { return t + w * PHOTO[y + i][x + j]; }, 0); }, 0)); }
    $("filter").innerHTML = k[1].map(function (r) { return r.map(function (w) { return "<i><b>" + (w < 0 ? "−" + -w : w) + "</b></i>"; }).join(""); }).join("");
    $("found").innerHTML = grid(out, Math.max.apply(null, out.map(function (r) { return Math.max.apply(null, r); })));
    $("filter-say").textContent = k[2] + (n < 2 ? " A network learns these numbers by itself." : "");
  });
})();

/* ---------- the next word ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var bn = Lesson.bn, TREE = { "": [["to the market", 46], ["to school", 38], ["to the moon", 2]], "to the market": [["and", 58], ["then", 21], ["and quietly", 6]], "to school": [["and", 61], ["then", 24], ["and sleepily", 3]], "to the moon": [["and", 72], ["then", 9], ["and slowly", 4]] },
    LAST = { "to the market": [["bought fish.", 44], ["met a friend.", 17], ["fell asleep.", 1]], "to school": [["sat an exam.", 40], ["met a friend.", 22], ["bought fish.", 1]], "to the moon": [["planted a flag.", 35], ["brought back stones.", 28], ["bought fish.", 1]] }, said = [];
  function show() {
    var list = !said.length ? TREE[""] : said.length === 1 ? TREE[said[0]] : said.length === 2 ? LAST[said[0]] : null;
    $("so-far").innerHTML = "This morning Rina went " + said.join(" ") + (list ? ' <span class="blank">?</span>' : "");
    $("guesses").innerHTML = list ? list.map(function (g) { return '<button type="button" style="--v:' + g[1] + '%"><span>' + g[0] + "</span><b>" + bn(g[1]) + "%</b></button>"; }).join("") : '<button type="button" class="again"><span>Start again</span></button>';
    $("next-say").textContent = !said.length ? "Choose a word. The numbers are made up, only to give the idea. The rest of the chance belongs to thousands of other words." : list ? "The word was added, and the chances for the next one were worked out again." : said[0] === "to the moon" ? "A beautiful sentence, but false. To the model there is no difference between the two." : "A whole sentence, just by adding one word after another.";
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
  [60, 60, 100, 50, "Question"], [230, 60, 120, 50, "Search"], [230, 190, 150, 54, "Rule papers", "seen"], [396, 60, 104, 50, "LLM"], [396, 190, 104, 50, "Check"], [60, 190, 100, 50, "Person", "dash"]
], [["M112 60H166", "to"], ["M230 160V89", "to"], ["M292 60H340", "to"], ["M396 87V161", "to"], ["M390 218C360 272 98 272 68 220", "to dash"]], [[366, 130, "Answer"], [230, 243, "if in doubt", "big"]]);

/* ---------- reasons for a decision ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var bn = Lesson.bn, NEED = 50, BASE = 40, off = [], ROWS = [["Monthly income", "18 thousand", -14, "45 thousand", 12], ["Earlier loan", "2 instalments due", -12, "all paid", 9], ["Time in the job", "6 years", 10, "6 months", -6], ["Age of the account", "8 years", 7, "new", -4]];
  function show() {
    var sum = BASE + ROWS.reduce(function (s, r, i) { return s + r[off[i] ? 4 : 2]; }, 0);
    $("pulls").innerHTML = ROWS.map(function (r, i) {
      var v = r[off[i] ? 4 : 2];
      return '<button type="button" aria-pressed="' + !!off[i] + '"><span>' + r[0] + "<small>" + r[off[i] ? 3 : 1] + '</small></span><em class="' + (v < 0 ? "down" : "up") + '" style="--v:' + Math.abs(v) / 15 * 50 + '%"></em><b>' + (v < 0 ? "−" : "+") + bn(Math.abs(v)) + "</b></button>";
    }).join("");
    $("pulls-say").textContent = "An average applicant gets " + bn(BASE) + ". With these four pulls it is " + bn(sum) + ", and needed is " + bn(NEED) + ". " + (sum >= NEED ? "Accepted." : "Refused.");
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
  var at = 0, SAY = ["There is a model at the centre. The patients’ data is in three hospitals, separately.", "1. The centre sends everyone the same model.", "2. Each one trains it on its own data, in its own place.", "3. Only the changed weights come back. No patient’s data.", "4. The centre takes the average and makes a new model. Then again from 1."];
  function show() {
    Lesson.sketch($("fed"), [[230, 42, 150, 54, "Model", at === 4 ? "now" : ""]].concat([75, 230, 385].map(function (x, i) { return [x, 180, 130, 66, "Hospital " + "ABC"[i], at === 2 ? "now" : "", at === 2 ? "learning" : "data stays here"]; })),
      [75, 230, 385].map(function (x) { var top = 230 + (x - 230) * 0.35; return at === 3 ? ["M" + x + " 145L" + top + " 75", "to now"] : ["M" + top + " 71L" + x + " 141", at === 1 ? "to now" : "dim"]; }));
    $("fed-say").textContent = SAY[at];
  }
  $("fed-next").addEventListener("click", function () { at = at % 4 + 1; show(); });
  show();
})();
