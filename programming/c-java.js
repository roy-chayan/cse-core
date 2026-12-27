/* The visuals of the Reading C and Java lesson: one program in three languages, ten programs to guess, and two numbers that change places through pointers.
   Every program here was really run, and the right answers are what it printed. */

/* ---------- one program, three languages ---------- */
(function () {
  var SAME = [
    ["Python", "pays = [60, 45, 50]\ntotal = 0\nfor p in pays:\n    if p > 45:\n        total = total + p\nprint(\"total\", total)", "সবচেয়ে ছোট। Type নেই, bracket নেই। কোনটি কার ভেতরে, তা দেখায় ফাঁকা জায়গা।"],
    ["C", "#include <stdio.h>\n\nint main(void) {\n    int pays[] = {60, 45, 50};\n    int total = 0;\n    for (int i = 0; i < 3; i++) {\n        if (pays[i] > 45)\n            total = total + pays[i];\n    }\n    printf(\"total %d\\n\", total);\n    return 0;\n}", "#include আনে printf-কে। Loop নিজে i গোনে: শুরু; কতক্ষণ; প্রতি পাকের পরে কী। Array নিজের দৈর্ঘ্য জানে না, তাই 3 লিখে দিতে হলো।"],
    ["Java", "public class Main {\n    public static void main(String[] args) {\n        int[] pays = {60, 45, 50};\n        int total = 0;\n        for (int p : pays) {\n            if (p > 45)\n                total = total + p;\n        }\n        System.out.println(\"total \" + total);\n    }\n}", "সব কিছু একটি class-এর ভেতরে। “for (int p : pays)” মানে pays-এর প্রতিটি p, Python-এর মতোই। + দিয়ে লেখাও জোড়া যায়।"]
  ];
  Lesson.tabs("langs", SAME.map(function (s) { return s[0]; }), function (i) {
    document.getElementById("lang-out").textContent = SAME[i][1];
    document.getElementById("lang-say").textContent = SAME[i][2];
  });
})();

/* ---------- what will it print ---------- */
(function () {
  // Language, code, choices, which one is right, why.
  var ALL = [
    ["C", "int a = 7, b = 2;\nprintf(\"%d\", a / b);", ["2", "3.5", "3", "4"], 2, "দুটি পূর্ণসংখ্যা ভাগ করলে পূর্ণসংখ্যাই আসে, বাকিটা ফেলে দেয়। 3.5 পেতে একটিকে double হতে হবে।"],
    ["C", "int i = 5;\nint a = i++;\nint b = ++i;\nprintf(\"%d %d %d\", a, b, i);", ["5 7 6", "6 7 7", "5 6 7", "5 7 7"], 3, "i++ আগে পুরোনো মান দেয়, পরে বাড়ে। ++i আগে বাড়ে। তাই a পায় 5, i হয় 6। তারপর i হয় 7, b-ও পায় 7।"],
    ["C", "printf(\"%d\", 9 > 5 > 1);", ["true", "9", "0", "1"], 2, "বাঁ থেকে: 9 > 5 সত্য, সত্য মানে 1। তারপর 1 > 1 মিথ্যা, তাই 0। লিখতে হবে a > b && b > c। এত মানুষ এতে ভুল করে যে নতুন কিছু compiler লাইনটি নিতেই চায় না।"],
    ["C", "char c = 'A' + 2;\nprintf(\"%c %d\", c, 'A');", ["A2 65", "67 65", "C A", "C 65"], 3, "একটি অক্ষর আসলে ছোট একটি সংখ্যা, A মানে 65। %c তাকে অক্ষর হিসেবে দেখায়, %d সংখ্যা হিসেবে।"],
    ["C", "int day = 2;\nswitch (day) {\n    case 1: printf(\"one \");\n    case 2: printf(\"two \");\n    case 3: printf(\"three \");\n}", ["three", "one two three", "two three", "two"], 2, "কোথাও break নেই। তাই case 2-এর পরে গড়িয়ে case 3-এও ঢুকে পড়ে।"],
    ["C", "printf(\"%d %d\", 6 & 3, 6 && 3);", ["2 2", "2 1", "1 1", "7 1"], 1, "& কাজ করে bit ধরে: 110 আর 011 থেকে 010, অর্থাৎ 2। && শুধু জিজ্ঞেস করে দুটিই সত্য কি না, তাই 1।"],
    ["C", "int i;\nfor (i = 0; i < 3; i++);\n    printf(\"%d \", i);", ["1 2 3", "3", "0 1 2", "0 1 2 3"], 1, "for-এর পরে একটি semicolon আছে। Loop-এর ভেতরটা খালি, আর printf চলে একবার, সব শেষে।"],
    ["Java", "System.out.println(1 + 2 + \"3\" + 4 + 5);", ["3345", "15", "12345", "339"], 0, "বাঁ থেকে: 1 + 2 মানে 3। এরপর একটি String এসে গেছে, তাই বাকি সব শুধু জোড়া লাগে।"],
    ["Java", "String a = new String(\"hi\");\nString b = new String(\"hi\");\nSystem.out.println((a == b) + \" \" + a.equals(b));", ["true true", "true false", "false true", "false false"], 2, "== জিজ্ঞেস করে, একই object কি না। equals জিজ্ঞেস করে, অক্ষরগুলো এক কি না।"],
    ["Java", "class Animal { String sound() { return \"...\"; } }\nclass Dog extends Animal {\n    @Override String sound() { return \"woof\"; }\n}\n\nAnimal a = new Dog();\nSystem.out.println(a.sound());", ["woof", "... woof", "...", "error"], 0, "নামটি Animal ধরনের, কিন্তু object-টি Dog। কোন method চলবে তা ঠিক করে object, program চলার সময়।"]
  ];
  var at = 0;
  function $(id) { return document.getElementById(id); }
  function draw(pick) {
    var g = ALL[at];
    $("which").textContent = g[0] + ", " + (at + 1) + "/" + ALL.length;
    $("snippet").textContent = g[1];
    $("prints").innerHTML = "";
    g[2].forEach(function (c, i) {
      var b = document.createElement("button");
      b.type = "button"; b.textContent = c; b.setAttribute("aria-pressed", String(i === pick));
      b.addEventListener("click", function () { draw(i); $("prints").children[i].focus(); });
      $("prints").appendChild(b);
    });
    $("reason").textContent = pick === undefined ? "এক লাইন এক লাইন করে হাঁটুন।" : pick === g[3] ? "ঠিক। " + g[4] : "ওটা নয়। আরেকবার দেখুন, বাঁ দিক থেকে।";
  }
  $("more").addEventListener("click", function () { at = (at + 1) % ALL.length; draw(); });
  draw();
})();

/* ---------- two numbers change places ---------- */
(function () {
  var CODE = ["void swap(int *p, int *q) {", "    int t = *p;", "    *p = *q;", "    *q = t;", "}", "", "int a = 3, b = 8;", "swap(&a, &b);", "printf(\"%d %d\", a, b);"];
  function $(id) { return document.getElementById(id); }
  function safe(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  // The line that is running, what is in memory, the explanation.
  var load = Lesson.stepper(3200, function (f) {
    $("source").innerHTML = CODE.map(function (c, i) { return '<p class="' + (i === f[0] ? "now" : "") + '"><small>' + (i + 1) + "</small>" + safe(c) + "</p>"; }).join("");
    $("cells").textContent = f[1];
    $("status").textContent = f[2];
  });
  load([
    [6, "address name value\n1000    a    3\n1004    b    8", "Memory-তে দুটি জিনিস: a আর b।"],
    [7, "address name value\n1000    a    3\n1004    b    8\n2000    p    1000\n2008    q    1004", "swap-কে ডাকা হলো দুটি ঠিকানা দিয়ে। p রাখে 1000, q রাখে 1004। এগুলো ঠিকানার copy, কিন্তু ঠিকানা তো আসল।"],
    [1, "address name value\n1000    a    3\n1004    b    8\n2000    p    1000\n2008    q    1004\n2016    t    3", "*p মানে 1000-এ যা আছে, অর্থাৎ 3। তার একটি copy t-তে রাখা হলো, নইলে হারিয়ে যেত।"],
    [2, "address name value\n1000    a    8\n1004    b    8\n2000    p    1000\n2008    q    1004\n2016    t    3", "q-র ঠিকানায় যা আছে, 8, গেল p-র ঠিকানায়। দেখুন: a বদলে গেছে!"],
    [3, "address name value\n1000    a    8\n1004    b    3\n2000    p    1000\n2008    q    1004\n2016    t    3", "রেখে দেওয়া 3 গেল q-র ঠিকানায়। b-ও বদলাল।"],
    [8, "address name value\n1000    a    8\n1004    b    3", "swap শেষ, p, q, t আর নেই। কিন্তু a আর b সত্যিই জায়গা বদলেছে। ছাপে 8 3।"]
  ]);
})();
