/* The three visuals of the SDLC lesson: the same twelve weeks in three orders, what a late change costs, and choosing a model. */

/* ---------- the plans: [part, kind of work] for each week ---------- */
var PLANS = (function () {
  var parts = [0, 1, 2], all = [], each = [], rest = [];
  "RDCT".split("").forEach(function (w) { parts.forEach(function (p) { all.push([p, w]); }); });
  parts.forEach(function (p) { "RDCT".split("").forEach(function (w) { each.push([p, w]); if (w !== "R") rest.push([p, w]); }); });
  function plan(name, weeks, together, start) {
    return { name: name, weeks: weeks, start: start,
      // The week after which the user has this part.
      seen: parts.map(function (p) { return together ? 12 : weeks.findIndex(function (k) { return k[0] === p && k[1] === "T"; }) + 1; }) };
  }
  return {
    parts: ["বই খোঁজা", "ধার ও ফেরত", "জরিমানা"],
    models: [
      plan("Waterfall", all, true, "আগে সব ভাগের requirement, তারপর সব design, তারপর সব code, শেষে সব test।"),
      plan("Incremental", all.slice(0, 3).concat(rest), false, "সব requirement শুরুতেই, একসঙ্গে। তারপর এক ভাগ করে design, code, test, আর সঙ্গে সঙ্গে ছাড়া।"),
      plan("Agile", each, false, "এক ভাগ নিয়ে চারটি কাজই শেষ, তারপর পরের ভাগ। এখানে প্রতি চার সপ্তাহ একটি sprint।")
    ]
  };
})();

/* ---------- the same twelve weeks in three orders ---------- */
(function () {
  var bn = Lesson.bn, WORK = { R: "requirement", D: "design", C: "code", T: "test" }, at = 0;
  function $(id) { return document.getElementById(id); }
  function tell(model, week) {
    if (!week) return model.start;
    var job = model.weeks[week - 1], out = model.seen.filter(function (s) { return s === week; }).length;
    return "সপ্তাহ " + bn(week) + ": “" + PLANS.parts[job[0]] + "” ভাগের " + WORK[job[1]] + "। " +
      (out === 3 ? "তিনটি ভাগ একসঙ্গে user-এর হাতে, এই প্রথম।" : out ? "ভাগটি এখন user-এর হাতে।" : job[1] === "T" ? "ভাগটি তৈরি, কিন্তু ছাড়া হবে সব একসঙ্গে।" : "");
  }
  function draw(week) {
    var model = PLANS.models[at];
    [].forEach.call($("ops").children, function (b, i) { b.setAttribute("aria-pressed", i === at); });
    $("weeks").innerHTML = PLANS.parts.map(function (name, p) {
      var has = model.seen[p] <= week;
      return '<div><p class="' + (has ? "has" : "") + '"><b>' + name + "</b><span>" + (has ? "হাতে এসেছে" : "হাতে আসবে " + bn(model.seen[p]) + " সপ্তাহে") + '</span></p><div aria-hidden="true">' +
        model.weeks.map(function (k, i) { return k[0] !== p ? "<i></i>" : '<i class="' + (i + 1 === week ? "now" : i < week ? "done" : "plan") + '">' + k[1] + "</i>"; }).join("") + "</div></div>";
    }).join("") + '<div class="count" aria-hidden="true">' + model.weeks.map(function (k, i) { return "<small>" + bn(i + 1) + "</small>"; }).join("") + "</div>";
    $("status").textContent = tell(model, week);
    $("opcost").textContent = bn(model.seen.filter(function (s) { return s <= week; }).length) + " / " + bn(3) + " ভাগ";
  }
  $("ops").innerHTML = PLANS.models.map(function (m) { return '<button type="button">' + m.name + "</button>"; }).join("");
  var load = Lesson.stepper(1100, draw), weeks = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = [].indexOf.call($("ops").children, b); load(weeks); }
  });
  load(weeks);
})();

/* ---------- what a late change costs ---------- */
(function () {
  var bn = Lesson.bn, part = 2;
  function $(id) { return document.getElementById(id); }
  $("parts").innerHTML = PLANS.parts.map(function (p) { return '<button type="button">' + p + "</button>"; }).join("");
  $("lost").innerHTML = PLANS.models.map(function (m) { return "<p><span>" + m.name + "</span><i></i><b></b></p>"; }).join("");
  function draw() {
    var week = Number($("when").value), agile = PLANS.models[2];
    var lost = PLANS.models.map(function (m) { return m.weeks.slice(0, week).filter(function (k) { return k[0] === part; }).length; });
    [].forEach.call($("parts").children, function (b, i) { b.setAttribute("aria-pressed", i === part); });
    $("whenout").textContent = "সপ্তাহ " + bn(week) + "-এর শেষে";
    [].forEach.call($("lost").children, function (row, i) {
      row.children[1].style.width = lost[i] * 25 + "%";
      row.children[2].textContent = lost[i] ? bn(lost[i]) + " সপ্তাহ" : "নেই";
    });
    $("verdict").textContent = lost[0] + lost[1] + lost[2] === 0 ? "এই ভাগে এখনো কেউ হাত দেয়নি। বদলাতে কিছুই লাগে না।"
      : lost[2] === 0 ? "Agile-এ এই ভাগের পালাই আসেনি, তাই কিছু নষ্ট হলো না। অন্যরা আগেভাগে কাজ এগিয়ে রেখেছিল, সেটিই গেল।"
      : lost[2] < 4 ? "Agile-এ ঠিক এই ভাগের sprint চলছে, তাই মাঝপথের কাজটুকু গেল।"
      : week === agile.seen[part] ? "Agile-এ ভাগটি এইমাত্র হাতে পেয়ে user আপত্তি জানালেন। চার সপ্তাহ গেল, কিন্তু ভুলটি ধরা পড়ল হাতে পাওয়ার সঙ্গে সঙ্গে।"
      : "Agile-এও পুরো ভাগটি আবার। তবে user এটি হাতে পেয়েছিলেন সপ্তাহ " + bn(agile.seen[part]) + "-এর শেষে, আপত্তি তখনই আসার কথা। Waterfall-এ প্রথম দেখবেন সপ্তাহ " + bn(12) + "-এর শেষে।";
  }
  $("parts").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { part = [].indexOf.call($("parts").children, b); draw(); }
  });
  $("when").addEventListener("input", draw);
  draw();
})();

/* ---------- choosing a model ---------- */
(function () {
  // The job, the best model, why, and sometimes a second model that is also fair, with its reason.
  var CASES = [
    ["University-র library system। কী কী লাগবে মোটামুটি জানা। কর্তৃপক্ষ ভাগে ভাগে হাতে চান, প্রতিটি ভাগ ছাড়ার পর user মতামত দেবেন।", "incremental", "দরকারি ভাগটি আগে চালু হয়, আর এক ভাগের মতামত পরের ভাগে কাজে লাগে।", "agile", "প্রতি চক্রে মতামত নেওয়া agile-এরও মূল কথা। তবে চাহিদা মোটামুটি জানা, তাই incremental-ই সবচেয়ে সোজা উত্তর।"],
    ["সরকারি একটি হিসাবের software। নিয়ম আইনে লেখা, চুক্তিতে সব নির্দিষ্ট, মাঝপথে বদলাবে না।", "waterfall", "চাহিদা স্থির আর লেখা আছে। ধাপে ধাপে এগোলে সময় আর খরচের হিসাব রাখা সহজ।"],
    ["নতুন ধরনের একটি app। লোকে কী চাইবে কেউ জানে না। দুই সপ্তাহ পরপর user-কে দেখিয়ে পরের কাজ ঠিক হবে।", "agile", "চাহিদা অজানা, তাই ছোট চক্রে বানিয়ে, দেখিয়ে শেখাই সবচেয়ে ভালো উপায়।"],
    ["Bank-এর বিশাল মূল system নতুন করে বানানো। খরচ অনেক, প্রযুক্তি অচেনা, ভুল হলে বড় ক্ষতি। প্রতি ধাপে আগে ঝুঁকি মাপতে হবে।", "spiral", "প্রতি চক্রের শুরুতেই ঝুঁকি মাপা হয়, দরকারে prototype বানিয়ে। বিপদ বড় হলে তখনই থামা যায়।"],
    ["Online দোকান। সব চাহিদা জানা, তবে প্রতিযোগীর আগে বাজারে আসতে হবে। শুধু কেনাকাটার অংশটুকু থাকলেই ব্যবসা শুরু।", "incremental", "কেনাকাটার অংশ আগে ছাড়া হলো, review আর coupon পরে জুড়বে। ব্যবসা বসে থাকল না।"],
    ["কারখানার যন্ত্রের controller। যন্ত্র তৈরি, চাহিদা স্থির। Software একবারই বসবে, পরে বদলানো প্রায় অসম্ভব।", "waterfall", "ভাগে ভাগে ছাড়ার সুযোগই নেই, চাহিদাও বদলাবে না। প্রতিটি ধাপ নিখুঁত করে শেষ করাই ভালো। V-model হলে আরও ভালো।"]
  ];
  var HINTS = {
    waterfall: "আবার ভাবুন। এখানে চাহিদা কি বদলাবে? ভাগে ভাগে ছাড়ার দরকার আছে কি?",
    incremental: "আবার ভাবুন। চাহিদা তো জানা। তাহলে কোন জিনিসটি তাড়াতাড়ি দরকার, পুরোটা না একটি ভাগ?",
    spiral: "আবার ভাবুন। এখানে সবচেয়ে বড় ভয় কোনটি, আর কোন model শুরুতেই সেটি মাপে?",
    agile: "আবার ভাবুন। কী লাগবে, তা কি এখনই কেউ বলতে পারছে?"
  };
  var at = 0, picked = null;
  function $(id) { return document.getElementById(id); }
  function draw() {
    var c = CASES[at];
    $("case").textContent = c[0];
    document.querySelectorAll("#kinds button").forEach(function (k) { k.setAttribute("aria-pressed", k.dataset.v === picked); });
    $("answer").textContent = picked === null ? "চাহিদা কতটা জানা, আর ভুলের ক্ষতি কত?"
      : picked === c[1] ? "ঠিক। " + c[2]
      : picked === c[3] ? "এটিও চলে। " + c[4]
      : HINTS[c[1]];
  }
  $("kinds").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { picked = b.dataset.v; draw(); }
  });
  $("more").addEventListener("click", function () { at = (at + 1) % CASES.length; picked = null; draw(); });
  draw();
})();
