/* The visuals of the Reading C and Java lesson: one program in three languages, ten programs to guess, and two numbers that change places through pointers.
   Every program here was really run, and the right answers are what it printed. */

/* ---------- one program, three languages ---------- */
(function () {
  var SAME = [
    ["Python", "pays = [60, 45, 50]\ntotal = 0\nfor p in pays:\n    if p > 45:\n        total = total + p\nprint(\"total\", total)", "The shortest. No types, no brackets. The spaces show what is inside what."],
    ["C", "#include <stdio.h>\n\nint main(void) {\n    int pays[] = {60, 45, 50};\n    int total = 0;\n    for (int i = 0; i < 3; i++) {\n        if (pays[i] > 45)\n            total = total + pays[i];\n    }\n    printf(\"total %d\\n\", total);\n    return 0;\n}", "#include brings printf in. The loop counts i itself: start; how long; what after each turn. The array does not know its own length, so we wrote 3."],
    ["Java", "public class Main {\n    public static void main(String[] args) {\n        int[] pays = {60, 45, 50};\n        int total = 0;\n        for (int p : pays) {\n            if (p > 45)\n                total = total + p;\n        }\n        System.out.println(\"total \" + total);\n    }\n}", "Everything is inside a class. “for (int p : pays)” means each p in pays, as in Python. + also joins text."]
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
    ["C", "int a = 7, b = 2;\nprintf(\"%d\", a / b);", ["2", "3.5", "3", "4"], 2, "Two whole numbers give a whole number, the rest is thrown away. For 3.5 one of them must be a double."],
    ["C", "int i = 5;\nint a = i++;\nint b = ++i;\nprintf(\"%d %d %d\", a, b, i);", ["5 7 6", "6 7 7", "5 6 7", "5 7 7"], 3, "i++ gives the old value first, then adds. ++i adds first. So a takes 5 and i becomes 6; then i becomes 7 and b takes 7."],
    ["C", "printf(\"%d\", 9 > 5 > 1);", ["true", "9", "0", "1"], 2, "From the left: 9 > 5 is true, and true is 1. Then 1 > 1 is false, so 0. Write a > b && b > c. Some new compilers refuse this line, just because so many are caught by it."],
    ["C", "char c = 'A' + 2;\nprintf(\"%c %d\", c, 'A');", ["A2 65", "67 65", "C A", "C 65"], 3, "A letter is a small number, and A is 65. %c shows it as a letter, %d as a number."],
    ["C", "int day = 2;\nswitch (day) {\n    case 1: printf(\"one \");\n    case 2: printf(\"two \");\n    case 3: printf(\"three \");\n}", ["three", "one two three", "two three", "two"], 2, "There is no break. So after case 2 it falls through into case 3."],
    ["C", "printf(\"%d %d\", 6 & 3, 6 && 3);", ["2 2", "2 1", "1 1", "7 1"], 1, "& works bit by bit: 110 and 011 give 010, that is 2. && asks only whether both are true, so 1."],
    ["C", "int i;\nfor (i = 0; i < 3; i++);\n    printf(\"%d \", i);", ["1 2 3", "3", "0 1 2", "0 1 2 3"], 1, "There is a semicolon after the for. The loop has an empty body, and printf runs once, after it."],
    ["Java", "System.out.println(1 + 2 + \"3\" + 4 + 5);", ["3345", "15", "12345", "339"], 0, "From the left: 1 + 2 is 3. After that a String has come, so everything is only joined."],
    ["Java", "String a = new String(\"hi\");\nString b = new String(\"hi\");\nSystem.out.println((a == b) + \" \" + a.equals(b));", ["true true", "true false", "false true", "false false"], 2, "== asks whether they are the same object. equals asks whether the letters are the same."],
    ["Java", "class Animal { String sound() { return \"...\"; } }\nclass Dog extends Animal {\n    @Override String sound() { return \"woof\"; }\n}\n\nAnimal a = new Dog();\nSystem.out.println(a.sound());", ["woof", "... woof", "...", "error"], 0, "The name is of type Animal, but the object is a Dog. Which method runs is decided by the object, while the program runs."]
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
    $("reason").textContent = pick === undefined ? "Walk line by line." : pick === g[3] ? "Right. " + g[4] : "Not that. Look at it once more, from the left.";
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
    [6, "address name value\n1000    a    3\n1004    b    8", "There are two things in memory: a and b."],
    [7, "address name value\n1000    a    3\n1004    b    8\n2000    p    1000\n2008    q    1004", "swap is called with two addresses. p holds 1000, q holds 1004. They are copies of the addresses, but the addresses are real."],
    [1, "address name value\n1000    a    3\n1004    b    8\n2000    p    1000\n2008    q    1004\n2016    t    3", "*p is what lies at 1000, that is 3. A copy of it is kept in t, or it would be lost."],
    [2, "address name value\n1000    a    8\n1004    b    8\n2000    p    1000\n2008    q    1004\n2016    t    3", "What lies at q’s address, 8, goes to p’s address. Look: a has changed!"],
    [3, "address name value\n1000    a    8\n1004    b    3\n2000    p    1000\n2008    q    1004\n2016    t    3", "The 3 that was kept goes to q’s address. b has changed too."],
    [8, "address name value\n1000    a    8\n1004    b    3", "swap is over, and p, q and t are gone. But a and b have really changed places. It prints 8 3."]
  ]);
})();
