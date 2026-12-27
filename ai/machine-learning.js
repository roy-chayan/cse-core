/* The visuals of the Machine Learning lesson: three kinds of learning, which one fits, and overfitting. */

/* ---------- three kinds of learning, really computed ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var bn = Lesson.bn, seed = 7, load;
  function chance() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
  function dot(p, cls, r) { return '<circle class="' + cls + '" cx="' + p[0] + '" cy="' + p[1] + '" r="' + (r || 8) + '"/>'; }

  /* With answers: a straight border, moved a little after every look at the mistakes. */
  var RAW = [[62, 196], [98, 168], [74, 142], [128, 206], [150, 160], [116, 118], [178, 192], [196, 142], [218, 90], [262, 132], [288, 70], [326, 112], [306, 166], [352, 52], [388, 96], [240, 48]];
  function supervised() {
    var a = -4, b = 1, c = 1, frames = [{ line: null, text: "১৬টি আম। ডানে মানে নরম, ওপরে মানে হলুদ। প্রতিটির উত্তর জানা: ফাঁকা কাঁচা, ভরা পাকা।", n: "১৬" }];
    function ripe(i) { return i >= 8; }
    function guess(p) { return a * (p[0] - 220) / 100 + b * (125 - p[1]) / 100 + c; }
    function wrong() { return RAW.filter(function (p, i) { return guess(p) > 0 !== ripe(i); }).length; }
    [0, 1, 2, 4, 40].forEach(function (stop, k, all) {
      for (var t = k ? all[k - 1] : 0; t < stop; t++) {
        var da = 0, db = 0, dc = 0;
        RAW.forEach(function (p, i) { var x = (p[0] - 220) / 100, y = (125 - p[1]) / 100, e = 1 / (1 + Math.exp(-guess(p))) - ripe(i); da += e * x; db += e * y; dc += e; });
        a -= 0.35 * da; b -= 0.35 * db; c -= 0.35 * dc;
      }
      var w = wrong();
      frames.push({ line: [a, b, c], text: k ? bn(stop) + " বার ভুল দেখে দাগটি সরল। এখন ভুল " + bn(w) + "টি।" : "শুরুর দাগ আন্দাজে। ভুল " + bn(w) + "টি।", n: bn(w) });
    });
    var fresh = [300, 92];
    frames.push({ line: [a, b, c], fresh: fresh, text: "নতুন আম, আগে দেখেনি। দাগের " + (guess(fresh) > 0 ? "পাকার" : "কাঁচার") + " দিকে পড়ল, তাই উত্তর: " + (guess(fresh) > 0 ? "পাকা" : "কাঁচা") + "।", n: bn(wrong()) });
    return frames.map(function (f) {
      var s = "";
      if (f.line) {
        var at = function (y) { return 220 - 100 * (f.line[1] * (125 - y) / 100 + f.line[2]) / f.line[0]; };
        s += '<path class="border" d="M' + at(-300).toFixed(1) + " -300L" + at(550).toFixed(1) + ' 550"/>';
      }
      s += RAW.map(function (p, i) { return dot(p, ripe(i) ? "one" : "two"); }).join("");
      if (f.fresh) s += dot(f.fresh, "fresh", 12);
      return { svg: s, text: f.text, n: f.n };
    });
  }

  /* Without answers: k-means with two centres. */
  var CROWD = [[70, 70], [96, 98], [112, 56], [134, 86], [84, 128], [152, 118], [122, 138], [300, 156], [330, 188], [352, 146], [378, 178], [318, 214], [274, 196], [366, 216]];
  function unsupervised() {
    var c = [[90, 200], [150, 210]], side = [], frames = [{ svg: CROWD.map(function (p) { return dot(p, "plain"); }).join(""), text: "১৪ জন গ্রাহক। কেউ বলে দেয়নি কে কোন দলের। বলা আছে শুধু: দুটি দল করো।", n: "?" }];
    function snap(text, n) { frames.push({ svg: CROWD.map(function (p, i) { return side.length ? '<path class="thread" d="M' + p + "L" + c[side[i]] + '"/>' : ""; }).join("") + CROWD.map(function (p, i) { return dot(p, side.length ? ["one", "two"][side[i]] : "plain"); }).join("") + c.map(function (q) { return '<path class="centre" d="M' + (q[0] - 11) + " " + (q[1] - 11) + "l22 22m0-22l-22 22" + '"/>'; }).join(""), text: text, n: n }); }
    snap("দুটি কেন্দ্র আন্দাজে বসানো হলো।", "?");
    for (var round = 1; round < 9; round++) {
      var next = CROWD.map(function (p) { var d = c.map(function (q) { return Math.hypot(p[0] - q[0], p[1] - q[1]); }); return d[0] <= d[1] ? 0 : 1; });
      var moved = next.filter(function (s, i) { return s !== side[i]; }).length, first = !side.length;
      side = next;
      var size = [0, 1].map(function (k) { return side.filter(function (s) { return s === k; }).length; });
      if (!moved) { snap("কেউ আর দল বদলায়নি, তাই শেষ। দল দুটি কী, তার নাম দেবে মানুষ।", bn(size[0]) + " ও " + bn(size[1])); break; }
      snap("প্রত্যেকে গেল সবচেয়ে কাছের কেন্দ্রে। " + (first ? "" : bn(moved) + " জন দল বদলাল।"), bn(size[0]) + " ও " + bn(size[1]));
      c = c.map(function (q, k) { var mine = CROWD.filter(function (p, i) { return side[i] === k; }); return [0, 1].map(function (x) { return Math.round(mine.reduce(function (s, p) { return s + p[x]; }, 0) / mine.length); }); });
      snap("কেন্দ্র সরে গেল নিজের দলের ঠিক মাঝখানে।", bn(size[0]) + " ও " + bn(size[1]));
    }
    return frames;
  }

  /* Rewards only: Q-learning on a small floor. */
  function reinforcement() {
    var W = 5, H = 3, GOAL = 4, PIT = 9, START = 10, MOVES = [[1, 0], [0, 1], [-1, 0], [0, -1]], q = [], frames = [], done = 0, i;
    for (i = 0; i < W * H; i++) q.push([0, 0, 0, 0]);
    function go(s, m) { var x = Math.max(0, Math.min(W - 1, s % W + MOVES[m][0])), y = Math.max(0, Math.min(H - 1, Math.floor(s / W) + MOVES[m][1])); return y * W + x; }
    function best(s) { return q[s].indexOf(Math.max.apply(null, q[s])); }
    function trip(luck) {
      var s = START, path = [s], m, n, r;
      while (s !== GOAL && s !== PIT && path.length < 200) {
        m = chance() < luck ? Math.floor(chance() * 4) : best(s); n = go(s, m); r = n === GOAL ? 10 : n === PIT ? -10 : -0.2;
        q[s][m] += 0.5 * (r + (n === GOAL || n === PIT ? 0 : 0.9 * Math.max.apply(null, q[n])) - q[s][m]);
        s = n; path.push(s);
      }
      return path;
    }
    function centre(s) { return [44 + 88 * (s % W), 44 + 80 * Math.floor(s / W)]; }
    function snap(text, n, path) {
      var s = "";
      for (i = 0; i < W * H; i++) {
        var p = centre(i), v = Math.max.apply(null, q[i]), a = MOVES[best(i)], sure = q[i].some(function (x) { return x; }) && i !== GOAL && i !== PIT;
        s += '<rect class="' + (i === GOAL ? "goal" : i === PIT ? "pit" : "") + '" x="' + (p[0] - 40) + '" y="' + (p[1] - 36) + '" width="80" height="72" rx="8"' + (sure && v > 0 ? ' style="fill-opacity:' + Math.max(0.2, 1 - v / 12).toFixed(2) + '"' : "") + "/>";
        if (i === GOAL || i === PIT) s += '<text class="' + (i === GOAL ? "dark" : "") + '" x="' + p[0] + '" y="' + (p[1] + 6) + '">' + (i === GOAL ? "+10" : "−10") + "</text>";
        else if (sure) s += '<path class="arrow" transform="translate(' + p + ") rotate(" + [0, 90, 180, -90][best(i)] + ')" d="M-14 0h26m-9-9l9 9-9 9"/>';
      }
      if (path) s += '<path class="trail" d="M' + path.map(centre).join("L") + '"/>';
      frames.push({ svg: s + dot(centre(path ? path[path.length - 1] : START), "fresh", 11), text: text, n: n });
    }
    snap("Robot বাঁ দিকের নিচে। সে কিছুই জানে না। লক্ষ্যে গেলে +10, গর্তে পড়লে −10, প্রতি পায়ে সামান্য খরচ।", "০");
    [1, 5, 25, 200].forEach(function (stop) {
      var path;
      while (done < stop) { path = trip(0.3); done++; }
      snap(bn(done) + (stop === 1 ? " বার চেষ্টা। প্রায় আন্দাজে ঘুরেছে, " + bn(path.length - 1) + " পা।" : " বার চেষ্টা। তীর মানে এখন পর্যন্ত যে দিকটি সবচেয়ে লাভের মনে হয়।"), bn(done));
    });
    var last = trip(0);
    snap("এবার শুধু শেখাটুকু দিয়ে: " + bn(last.length - 1) + " পায়ে " + (last[last.length - 1] === GOAL ? "লক্ষ্যে, গর্ত এড়িয়ে।" : "থামল।"), bn(done), last);
    return frames;
  }

  load = Lesson.stepper(2300, function (f) {
    $("plot").innerHTML = f.svg;
    $("status").textContent = f.text;
    $("opcost").textContent = f.n;
  });
  Lesson.tabs("ways", ["Supervised", "Unsupervised", "Reinforcement"], function (i) {
    $("what").textContent = ["ভুল", "দুই দলে", "চেষ্টা"][i];
    seed = 7;
    load([supervised, unsupervised, reinforcement][i]());
  });
})();

/* ---------- which kind fits ---------- */
Lesson.quiz("কেউ কি উত্তর বলে দিচ্ছে?", "ঠিক।", {
  sup: ["Supervised", "আবার ভাবুন। পুরোনো উদাহরণগুলোর উত্তর তো জানা আছে।"],
  un: ["Unsupervised", "আবার ভাবুন। কেউ কি আগে থেকে সঠিক উত্তর লিখে রেখেছে?"],
  re: ["Reinforcement", "আবার ভাবুন। এখানে কাজ করে করে ফল দেখে শিখছে।"]
}, [
  ["গত দশ বছরের ঋণের তালিকা আছে, কে ফেরত দিয়েছে তা-ও লেখা। নতুন আবেদনকারী ফেরত দেবেন কি না, বলতে হবে।", "sup", "পুরোনো উত্তর জানা, আর নতুন উত্তরটি একটি নাম। তাই classification।"],
  ["লাখো গ্রাহকের কেনাকাটা থেকে একই ধরনের মানুষের দল বের করতে হবে। দলগুলো আগে থেকে জানা নেই।", "un", "উত্তর নেই, শুধু মিল খোঁজা। এর নাম clustering।"],
  ["একটি program নিজের সঙ্গে দাবা খেলে খেলে ভালো হচ্ছে।", "re", "জেতা পুরস্কার, হারা শাস্তি।"],
  ["এলাকা আর আয়তন দেখে flat-এর দাম বলতে হবে। আগের বিক্রির দাম জানা।", "sup", "উত্তর একটি সংখ্যা, তাই regression।"],
  ["Traffic light নিজে নিজে সময় বদলায়, আর জ্যাম কমল কি না দেখে ঠিক করে নেয়।", "re", "জ্যাম কমাটাই পুরস্কার।"],
  ["লক্ষ লেনদেনের মধ্যে যেগুলো বাকিদের মতো নয়, সেগুলো দেখাতে হবে। কোনটি জাল, কেউ চিহ্ন দিয়ে রাখেনি।", "un", "উত্তর নেই। বাকিদের থেকে দূরে কে, সেটাই খোঁজা। নাম anomaly detection।"]
]);

/* ---------- overfitting: a curve of a chosen degree through eight points ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var bn = Lesson.bn, TRAIN = [[-1, 0.22], [-0.72, 0.62], [-0.42, 0.6], [-0.12, 0.95], [0.18, 0.72], [0.46, 0.8], [0.74, 0.35], [1, 0.12]], NEW = [[-0.88, 0.36], [-0.57, 0.68], [-0.27, 0.78], [0.03, 0.86], [0.32, 0.82], [0.6, 0.6], [0.88, 0.28]];
  function solve(n) {
    var A = [], i, j, k, f;
    for (i = 0; i <= n; i++) { A.push([]); for (j = 0; j <= n; j++) A[i].push(TRAIN.reduce(function (s, p) { return s + Math.pow(p[0], i + j); }, 0)); A[i].push(TRAIN.reduce(function (s, p) { return s + p[1] * Math.pow(p[0], i); }, 0)); }
    for (i = 0; i <= n; i++) {
      k = i; for (j = i + 1; j <= n; j++) if (Math.abs(A[j][i]) > Math.abs(A[k][i])) k = j;
      f = A[i]; A[i] = A[k]; A[k] = f;
      for (j = 0; j <= n; j++) if (j !== i) { f = A[j][i] / A[i][i]; for (k = i; k <= n + 1; k++) A[j][k] -= f * A[i][k]; }
    }
    return A.map(function (r, i) { return r[n + 1] / r[i]; });
  }
  function show() {
    var n = Number($("degree").value), c = solve(n), d = "";
    function y(x) { return c.reduce(function (s, v, i) { return s + v * Math.pow(x, i); }, 0); }
    function spot(p) { return [220 + 196 * p[0], 196 - 170 * p[1]]; }
    function miss(list) { return Math.round(100 * Math.sqrt(list.reduce(function (s, p) { return s + Math.pow(y(p[0]) - p[1], 2); }, 0) / list.length)); }
    for (var x = -1; x <= 1.001; x += 0.02) d += (d ? "L" : "M") + spot([x, Math.max(-1, Math.min(2, y(x)))]).map(function (v) { return v.toFixed(1); });
    $("fit").innerHTML = '<path class="border" d="' + d + '"/>' + TRAIN.map(function (p) { p = spot(p); return '<circle class="one" cx="' + p[0] + '" cy="' + p[1] + '" r="7"/>'; }).join("") + NEW.map(function (p) { p = spot(p); return '<circle class="two" cx="' + p[0] + '" cy="' + p[1] + '" r="6"/>'; }).join("");
    $("degree-out").textContent = n + " / 7";
    $("fit-say").textContent = "চেনা প্রশ্নে গড় ভুল " + bn(miss(TRAIN)) + ", নতুন প্রশ্নে " + bn(miss(NEW)) + "। " + (n < 2 ? "Underfitting: চেনা প্রশ্নই পারছে না।" : n < 5 ? "বাঁকটি ধরেছে, এলোমেলো ওঠানামা ধরেনি। এটাই চাই।" : "Overfitting: চেনা বিন্দুর পেছনে ছুটছে, নতুনে ভুল বাড়ছে।");
  }
  $("degree").addEventListener("input", show);
  show();
})();
