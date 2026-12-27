/* The visuals of the Compiler and Interpreter lesson: one program on three roads, the phases, two trees for one line, and when an error shows. */

/* ---------- one program on three roads ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var CODE = ['print("one")', 'print("two")', 'print("three")', 'prit("four")'], bn = Lesson.bn;
  // Each step: [marked line, translated lines, what the screen shows, text]
  var WAYS = [
    ["Compiler", [[0, 0, "", "Compiler আগে পুরো file পড়বে। তার আগে কিছুই চলবে না।"], [1, 1, "", "লাইন ১ ঠিক আছে।"], [2, 2, "", "লাইন ২ ঠিক আছে।"], [3, 3, "", "লাইন ৩-ও।"],
      [4, 3, "error, line 4:\n'prit' unknown", "prit নামে কিছু নেই। File তৈরিই হলো না, তাই একটি লাইনও চলল না।"], [4, 4, "", "বানান ঠিক করে আবার compile। এবার machine code-এর file তৈরি।"], [0, 4, "one\ntwo\nthree\nfour", "File-টি সরাসরি CPU-তে চলল। পরেরবার অনুবাদ আর লাগবে না।"]]],
    ["Interpreter", [[0, 0, "", "কোনো প্রস্তুতি নেই, এখনই শুরু।"], [1, 1, "one", "লাইন ১ পড়ল, অনুবাদ করল, চালাল।"], [2, 2, "one\ntwo", "লাইন ২।"], [3, 3, "one\ntwo\nthree", "লাইন ৩। তিনটি ফল এর মধ্যেই দেখা গেছে।"],
      [4, 3, "one\ntwo\nthree\nerror, line 4", "চতুর্থ লাইনে এসে ধরা পড়ল, অর্ধেক কাজ হয়ে যাওয়ার পর।"], [1, 4, "one", "ঠিক করে আবার চালালে আবার লাইন ১ থেকে অনুবাদ।"]]],
    ["Bytecode ও JIT", [[0, 0, "", "আগে compile, তবে একটি কাল্পনিক machine-এর জন্য।"], [4, 3, "error, line 4:\n'prit' unknown", "Java-র compiler ভুলটি এখানেই ধরে ফেলে।"], [4, 4, "", "ঠিক করার পর তৈরি হলো bytecode। এই file সব computer-এ একই।"],
      [1, 4, "one", "এই computer-এর virtual machine bytecode পড়ে চালাচ্ছে।"], [3, 4, "one\ntwo\nthree", "কোনো অংশ হাজারবার চললে JIT সেটুকু machine code বানিয়ে রাখে।"], [4, 4, "one\ntwo\nthree\nfour", "সবখানে চলে, আবার গতিও প্রায় compiler-এর মতো।"]]]
  ], at = 0;
  var load = Lesson.stepper(2300, function (f) {
    $("source").innerHTML = Lesson.lines(at === 1 || f[3].indexOf("ঠিক করে আবার compile") < 0 && f[1] < 4 ? CODE : CODE.slice(0, 3).concat('print("four")'), f[0]);
    $("screen").innerHTML = "<small>Screen</small><pre>" + (f[2] || " ") + "</pre>";
    $("status").textContent = f[3];
    $("opcost").textContent = bn(f[1]) + " লাইন";
  });
  Lesson.tabs("ways", WAYS.map(function (w) { return w[0]; }), function (i) { at = i; load(WAYS[i][1]); });
})();

/* ---------- the phases ---------- */
(function () {
  var PHASES = [
    ["Lexical", "[total] [=] [price] [+] [5]\n name    op  name    op  number", "অক্ষরগুলোকে শব্দে ভাগ করা। একেকটি শব্দের নাম token। অচেনা চিহ্ন এখানেই ধরা পড়ে।"],
    ["Syntax", "      =\n     / \\\n total   +\n        / \\\n   price   5", "শব্দগুলো ব্যাকরণ মেনেছে কি না, আর কে কার সঙ্গে। ফল একটি গাছ, parse tree। Bracket না মিললে এখানে আটকায়।"],
    ["Semantic", "price : int   (আগে বানানো আছে, ✓)\n5     : int   ✓\ntotal : int   ✓", "ব্যাকরণ ঠিক, কিন্তু মানে হয় তো? নামটি আছে কি না, সংখ্যা আর লেখা মিশে গেছে কি না।"],
    ["Intermediate code", "t1 = price + 5\ntotal = t1", "কোনো নির্দিষ্ট CPU-র নয়, এমন সরল একটি রূপ।"],
    ["Optimization", "total = price + 5", "অকারণ ধাপ বাদ। ফল একই থাকতে হবে, শুধু কম কাজে।"],
    ["Code generation", "LOAD  R1, price\nADD   R1, 5\nSTORE R1, total", "শেষে এই CPU-র নিজের নির্দেশ।"]
  ];
  Lesson.tabs("phases", PHASES.map(function (p) { return p[0]; }), function (i) {
    document.getElementById("phase-out").textContent = PHASES[i][1];
    document.getElementById("verdict").textContent = PHASES[i][2];
  });
})();

/* ---------- one line, two trees ---------- */
(function () {
  var TREES = [
    ["মাথায় +", "     E\n   / | \\\n  E  +  E\n  |   / | \\\n  2  E  *  E\n     |     |\n     3     4\n\nE\nE + E\n2 + E\n2 + E * E\n2 + 3 * E\n2 + 3 * 4", "যে নিচে, তার হিসাব আগে: 3 × 4 = 12, তারপর 2 + 12 = 14। আমরা এটিই চাই।"],
    ["মাথায় *", "        E\n      / | \\\n     E  *  E\n   / | \\   |\n  E  +  E  4\n  |     |\n  2     3\n\nE\nE * E\nE + E * E\n2 + E * E\n2 + 3 * E\n2 + 3 * 4", "এখানে আগে 2 + 3 = 5, তারপর 5 × 4 = 20। একই লাইন, অন্য উত্তর।"]
  ];
  Lesson.tabs("trees", TREES.map(function (t) { return t[0]; }), function (i) {
    document.getElementById("tree-out").textContent = TREES[i][1];
    document.getElementById("tree-says").textContent = TREES[i][2];
  });
})();

/* ---------- when an error shows ---------- */
Lesson.quiz("চালানোর আগেই কি বলা যায়? না চালিয়ে দেখলে তবে? নাকি কেউ বলবেই না?", "ঠিক।", {
  early: ["Compile-time", "আবার ভাবুন। এটি ভাষার নিয়মই ভাঙছে, চালাতে হবে কেন?"],
  late: ["Run-time", "আবার ভাবুন। লেখা ঠিক আছে, কিন্তু চলার সময় কী মান আসবে?"],
  never: ["কেউ বলবে না", "আবার ভাবুন। Program কিন্তু দিব্যি চলবে।"]
}, [
  ["C-তে একটি সেমিকোলন বাদ পড়েছে", "early", "ব্যাকরণের ভুল। Syntax ধাপেই আটকাবে।"],
  ["ব্যবহারকারী ভাগের ঘরে 0 লিখল", "late", "কী লিখবে, আগে জানার উপায় নেই। চলার সময় error।"],
  ["গড় বের করতে গিয়ে যোগফলকে ভুল সংখ্যা দিয়ে ভাগ", "never", "নিয়মে সব ঠিক, শুধু উত্তর ভুল। এর নাম logic error, ধরে শুধু test।"],
  ["Java-য় int-এর ঘরে \"hello\" রাখা", "early", "Type মেলে না। Semantic ধাপে ধরা পড়ে।"],
  ["যে file খোলার কথা, সেটি নেই", "late", "Program ঠিক, পরিবেশ ঠিক নেই। চললে তবে জানা যায়।"]
]);
