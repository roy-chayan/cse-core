/* The three visuals of the Function lesson: calls and their own variables, a static variable, and which parameter gets what. */

/* ---------- calling and coming back ---------- */
(function () {
  var MAIN = "মূল program";
  // steps: line, frames from the bottom up as [name, variables], what happened, and { gives, out, back }
  // back marks a step where a value has just come home, on the line that made the call.
  var PROGRAMS = [
    { name: "ডাকা আর ফেরা", code: ["def bill(price, count):", "    total = price * count", "    return total", "", "tea = bill(10, 3)", "cake = bill(40, 2)", "print(tea + cake)"], steps: [
      [1, [[MAIN, {}]], "নামটি চিনে রাখা হলো। ভেতরের লাইনগুলো এখনো চলেনি।"],
      [5, [[MAIN, {}]], "bill-কে ডাকা হলো, সঙ্গে 10 আর 3। এই লাইনটি এখন অপেক্ষায়।"],
      [2, [[MAIN, {}], ["bill", { price: 10, count: 3, total: 30 }]], "bill-এর নিজের একটি ঘর হলো। price হলো 10, count হলো 3।"],
      [3, [[MAIN, {}], ["bill", { price: 10, count: 3, total: 30 }]], "30 ফেরত যাচ্ছে।", { gives: 30 }],
      [5, [[MAIN, { tea: 30 }]], "bill-এর ঘর মুছে গেল, আর ফেরত আসা 30-এর নাম হলো tea।", { back: true }],
      [6, [[MAIN, { tea: 30 }]], "আবার ডাকা, এবার অন্য মান দিয়ে।"],
      [2, [[MAIN, { tea: 30 }], ["bill", { price: 40, count: 2, total: 80 }]], "একদম নতুন ঘর, আগেরবারের কিছুই মনে নেই।"],
      [3, [[MAIN, { tea: 30 }], ["bill", { price: 40, count: 2, total: 80 }]], "80 ফেরত যাচ্ছে।", { gives: 80 }],
      [6, [[MAIN, { tea: 30, cake: 80 }]], "80-এর নাম হলো cake।", { back: true }],
      [7, [[MAIN, { tea: 30, cake: 80 }]], "একবার লেখা, দুবার কাজে লাগা।", { out: "110" }]] },
    { name: "দুটি total", code: ["def bill(price, count):", "    total = price * count", "    return total", "", "total = 500", "tea = bill(10, 3)", "print(total, tea)"], steps: [
      [1, [[MAIN, {}]], "নামটি চিনে রাখা হলো।"],
      [5, [[MAIN, { total: 500 }]], "মূল program-এর একটি total, মান 500।"],
      [6, [[MAIN, { total: 500 }]], "bill-কে ডাকা হলো।"],
      [2, [[MAIN, { total: 500 }], ["bill", { price: 10, count: 3, total: 30 }]], "bill নিজের ঘরে বানাল নিজের total। দুটির নাম এক, কিন্তু ঘর আলাদা।"],
      [3, [[MAIN, { total: 500 }], ["bill", { price: 10, count: 3, total: 30 }]], "ফেরত যাচ্ছে শুধু মানটি, নাম নয়।", { gives: 30 }],
      [6, [[MAIN, { total: 500, tea: 30 }]], "bill-এর total তার ঘরের সঙ্গেই গেল। বাইরেরটি 500-ই আছে।", { back: true }],
      [7, [[MAIN, { total: 500, tea: 30 }]], "কোনো ঝামেলা হলো না।", { out: "500 30" }]] },
    { name: "return নেই", code: ["def bill(price, count):", "    total = price * count", "", "tea = bill(10, 3)", "print(tea)"], steps: [
      [1, [[MAIN, {}]], "নামটি চিনে রাখা হলো।"],
      [4, [[MAIN, {}]], "bill-কে ডাকা হলো।"],
      [2, [[MAIN, {}], ["bill", { price: 10, count: 3, total: 30 }]], "হিসাব ঠিকই হলো, কিন্তু return লেখা নেই। ফেরত যাবে None।", { gives: "None" }],
      [4, [[MAIN, { tea: "None" }]], "30 মুছে গেল ঘরের সঙ্গে। tea পেল None।", { back: true }],
      [5, [[MAIN, { tea: "None" }]], "অঙ্ক কষে উত্তরটি কাউকে না বলার মতো।", { out: "None" }]] },
    { name: "ভেতরে আরেক ডাক", code: ["def double(n):", "    return n * 2", "", "def four(n):", "    return double(double(n))", "", "print(four(5))"], steps: [
      [1, [[MAIN, {}]], "double চিনে রাখা হলো।"],
      [4, [[MAIN, {}]], "four চিনে রাখা হলো।"],
      [7, [[MAIN, {}]], "print-এর আগে চাই four(5)-এর উত্তর, তাই ডাকা হলো।"],
      [5, [[MAIN, {}], ["four", { n: 5 }]], "four-এর উত্তর দিতে আগে লাগবে ভেতরের double(5)।"],
      [2, [[MAIN, {}], ["four", { n: 5 }], ["double", { n: 5 }]], "তিনটি ঘর একটির ওপর একটি। নিচের দুটি অপেক্ষায়।", { gives: 10 }],
      [5, [[MAIN, {}], ["four", { n: 5 }]], "10 ফিরল, এবার বাইরের double(10)।", { back: true }],
      [2, [[MAIN, {}], ["four", { n: 5 }], ["double", { n: 10 }]], "নতুন ঘর, এর n 10। four-এর n কিন্তু 5-ই।", { gives: 20 }],
      [5, [[MAIN, {}], ["four", { n: 5 }]], "20 পেয়ে four সেটিই ফেরত দিচ্ছে।", { gives: 20, back: true }],
      [7, [[MAIN, {}]], "যে সবার শেষে ঢুকেছে, সে সবার আগে বের হয়েছে।", { out: "20", back: true }]] }
  ];
  var at = 0, load;
  function $(id) { return document.getElementById(id); }
  function draw(f) {
    var p = PROGRAMS[at], top = f.frames.length - 1;
    $("code").innerHTML = Lesson.lines(p.code, f.line);
    $("frames").innerHTML = f.frames.map(function (x, i) {
      var names = Object.keys(x[1]);
      return '<div class="' + (i === top ? "top" : "") + '"><h5>' + x[0] + (i === top && f.gives !== undefined ? "<b>return " + f.gives + "</b>" : "") + "</h5><p>" +
        (names.length ? names.map(function (n) { return "<span>" + n + " = " + x[1][n] + "</span>"; }).join("") : "<i>এখনো কোনো নাম নেই</i>") + "</p></div>";
    }).reverse().join("");
    $("printed").textContent = f.out;
    $("printed").dataset.back = f.back ? 1 : 0;
    $("status").textContent = f.text;
    $("opcost").textContent = f.frames.length;
  }
  function start() {
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.op) === at); });
    load([{ line: 0, frames: [[MAIN, {}]], text: "একটি একটি করে লাইন চালান।", out: "" }].concat(PROGRAMS[at].steps.map(function (s) {
      var more = s[3] || {};
      return { line: s[0], frames: s[1], text: s[2], gives: more.gives, out: more.out || "", back: more.back };
    })));
  }
  load = Lesson.stepper(2200, draw);
  $("ops").innerHTML = PROGRAMS.map(function (p, i) { return '<button type="button" data-op="' + i + '">' + p.name + "</button>"; }).join("");
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = Number(b.dataset.op); start(); }
  });
  start();
})();

/* ---------- which parameter gets what ---------- */
(function () {
  var PLACE = "জায়গা মিলিয়ে", NAME = "নাম ধরে", DEFAULT = "default";
  // the call, then [value, how it got there] for cups, sugar and milk, or Python's message; then why
  var CALLS = [
    ["tea(2)", [["2", PLACE], ["1", DEFAULT], ["True", DEFAULT]], "শুধু cups দেওয়া হয়েছে। বাকি দুটি আগে থেকে ঠিক করা মান পেল।"],
    ["tea(2, 3)", [["2", PLACE], ["3", PLACE], ["True", DEFAULT]], "প্রথমটি প্রথম নামে, দ্বিতীয়টি দ্বিতীয় নামে।"],
    ["tea(2, milk=False)", [["2", PLACE], ["1", DEFAULT], ["False", NAME]], "মাঝের sugar টপকে সরাসরি milk। নাম ধরে দিলেই এটি পারা যায়।"],
    ["tea(milk=False, cups=1)", [["1", NAME], ["1", DEFAULT], ["False", NAME]], "সব নাম ধরে দিলে ক্রমের কোনো বাধা নেই।"],
    ["tea()", "missing 1 required positional argument: 'cups'", "cups-এর default নেই, তাই দিতেই হবে।"],
    ["tea(2, 1, True, 5)", "takes from 1 to 3 positional arguments but 4 were given", "চারটি মান, কিন্তু নাম আছে তিনটি।"],
    ["tea(2, cups=3)", "got multiple values for argument 'cups'", "2 জায়গা মিলিয়ে cups-এ বসেছে, আবার নাম ধরেও cups। কোনটি রাখবে?"]
  ];
  function $(id) { return document.getElementById(id); }
  function draw(i) {
    var c = CALLS[i], wrong = typeof c[1] === "string";
    $("given").innerHTML = ["cups", "sugar", "milk"].map(function (n, k) {
      return '<p class="' + (wrong ? "off" : c[1][k][1] === DEFAULT ? "" : "in") + '"><span>' + n + "</span><b>" + (wrong ? "–" : c[1][k][0]) + "</b><small>" + (wrong ? "ডাকাই হয়নি" : c[1][k][1]) + "</small></p>";
    }).join("");
    $("verdict").innerHTML = (wrong ? "<code>TypeError: tea() " + c[1] + "</code><br>" : "") + c[2];
    document.querySelectorAll("#calls button").forEach(function (b, k) { b.setAttribute("aria-pressed", k === i); });
  }
  $("calls").innerHTML = CALLS.map(function (c, i) { return '<button type="button" data-c="' + i + '">' + c[0] + "</button>"; }).join("");
  $("calls").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) draw(Number(b.dataset.c));
  });
  draw(2);
})();

/* ---------- a static variable ---------- */
(function () {
  var LINES = ["int n = 0;", "static int n = 0;"], kept = 0, given = [];
  function $(id) { return document.getElementById(id); }
  function draw() {
    $("visits").innerHTML = given.map(function (n, i) { return '<p class="' + (i === given.length - 1 ? "now" : "") + '"><b>' + n + "</b><small>" + "ডাক " + (i + 1) + "</small></p>"; }).join("");
    $("visit-says").textContent = !given.length ? "এখনো ডাকা হয়নি। তৃতীয় ডাকে কী ফিরবে, আন্দাজ করুন।" : kept
      ? "n তৈরি হয়েছে একবারই। আগের ডাক যেখানে থেমেছিল, পরেরটি শুরু করে সেখান থেকে।"
      : "প্রতি ডাকে n নতুন করে তৈরি হয়, শুরু 0 থেকে। তাই উত্তর সবসময় 1।";
    $("visit").disabled = given.length === 8;
  }
  Lesson.tabs("keeps", LINES, function (i) {
    kept = i; given = [];
    $("visit-code").textContent = "int visit() {\n    " + LINES[i] + "\n    n = n + 1;\n    return n;\n}";
    draw();
  });
  $("visit").addEventListener("click", function () { given.push(kept ? given.length + 1 : 1); draw(); });
})();
