/* The visuals of the Compiler and Interpreter lesson: one program on three roads, the phases, two trees for one line, and when an error shows. */

/* ---------- one program on three roads ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  var CODE = ['print("one")', 'print("two")', 'print("three")', 'prit("four")'], bn = Lesson.bn;
  // Each step: [marked line, translated lines, what the screen shows, text]
  var WAYS = [
    ["Compiler", [[0, 0, "", "The compiler reads the whole file first. Nothing runs before that."], [1, 1, "", "Line 1 is fine."], [2, 2, "", "Line 2 is fine."], [3, 3, "", "Line 3 too."],
      [4, 3, "error, line 4:\n'prit' unknown", "Nothing is called prit. The file was never made, so not even one line ran."], [4, 4, "", "Fix the spelling and compile again. This time the machine code file is ready."], [0, 4, "one\ntwo\nthree\nfour", "The file ran directly on the CPU. Next time no translation is needed."]]],
    ["Interpreter", [[0, 0, "", "No preparation, it starts right now."], [1, 1, "one", "It read line 1, translated it, ran it."], [2, 2, "one\ntwo", "Line 2."], [3, 3, "one\ntwo\nthree", "Line 3. Three results are already on the screen."],
      [4, 3, "one\ntwo\nthree\nerror, line 4", "Caught on reaching line four, after half the work was done."], [1, 4, "one", "Fix it and run again, and it translates from line 1 once more."]]],
    ["Bytecode and JIT", [[0, 0, "", "Compile first, but for an imaginary machine."], [4, 3, "error, line 4:\n'prit' unknown", "Java’s compiler catches the mistake right here."], [4, 4, "", "Once fixed, the bytecode is made. This file is the same on every computer."],
      [1, 4, "one", "The virtual machine on this computer reads the bytecode and runs it."], [3, 4, "one\ntwo\nthree", "If a part runs thousands of times, JIT keeps a machine code version of it."], [4, 4, "one\ntwo\nthree\nfour", "It runs everywhere, and almost as fast as compiled code."]]]
  ], at = 0;
  var load = Lesson.stepper(2300, function (f) {
    $("source").innerHTML = Lesson.lines(at === 1 || f[3].indexOf("and compile again") < 0 && f[1] < 4 ? CODE : CODE.slice(0, 3).concat('print("four")'), f[0]);
    $("screen").innerHTML = "<small>Screen</small><pre>" + (f[2] || " ") + "</pre>";
    $("status").textContent = f[3];
    $("opcost").textContent = bn(f[1]) + " lines";
  });
  Lesson.tabs("ways", WAYS.map(function (w) { return w[0]; }), function (i) { at = i; load(WAYS[i][1]); });
})();

/* ---------- the phases ---------- */
(function () {
  var PHASES = [
    ["Lexical", "[total] [=] [price] [+] [5]\n name    op  name    op  number", "The letters are split into words. Each word is a token. Unknown symbols are caught here."],
    ["Syntax", "      =\n     / \\\n total   +\n        / \\\n   price   5", "Do the words follow the grammar, and which belongs with which? The result is a tree, the parse tree. Unmatched brackets stop here."],
    ["Semantic", "price : int   (made earlier, ✓)\n5     : int   ✓\ntotal : int   ✓", "The grammar is right, but does it make sense? Does the name exist, are numbers and text mixed up?"],
    ["Intermediate code", "t1 = price + 5\ntotal = t1", "A simple form that belongs to no particular CPU."],
    ["Optimization", "total = price + 5", "Needless steps go. The result must stay the same, with less work."],
    ["Code generation", "LOAD  R1, price\nADD   R1, 5\nSTORE R1, total", "Finally, the instructions of this very CPU."]
  ];
  Lesson.tabs("phases", PHASES.map(function (p) { return p[0]; }), function (i) {
    document.getElementById("phase-out").textContent = PHASES[i][1];
    document.getElementById("verdict").textContent = PHASES[i][2];
  });
})();

/* ---------- one line, two trees ---------- */
(function () {
  var TREES = [
    ["+ at the top", "     E\n   / | \\\n  E  +  E\n  |   / | \\\n  2  E  *  E\n     |     |\n     3     4\n\nE\nE + E\n2 + E\n2 + E * E\n2 + 3 * E\n2 + 3 * 4", "What is lower is worked out first: 3 × 4 = 12, then 2 + 12 = 14. This is what we want."],
    ["* at the top", "        E\n      / | \\\n     E  *  E\n   / | \\   |\n  E  +  E  4\n  |     |\n  2     3\n\nE\nE * E\nE + E * E\n2 + E * E\n2 + 3 * E\n2 + 3 * 4", "Here 2 + 3 = 5 comes first, then 5 × 4 = 20. The same line, another answer."]
  ];
  Lesson.tabs("trees", TREES.map(function (t) { return t[0]; }), function (i) {
    document.getElementById("tree-out").textContent = TREES[i][1];
    document.getElementById("tree-says").textContent = TREES[i][2];
  });
})();

/* ---------- when an error shows ---------- */
Lesson.quiz("Can you tell before running it? Only by running it? Or will nobody tell you?", "Right.", {
  early: ["Compile-time", "Think again. It breaks the rules of the language itself. Why would you need to run it?"],
  late: ["Run-time", "Think again. The writing is fine, but which value will arrive while it runs?"],
  never: ["Nobody will say", "Think again. The program will run happily."]
}, [
  ["A semicolon is missing in C", "early", "A grammar mistake. It stops in the syntax phase."],
  ["A user types 0 as the number to divide by", "late", "There is no way to know what they will type. The error comes while running."],
  ["Finding an average by dividing the sum by the wrong number", "never", "It breaks no rule, only the answer is wrong. This is a logic error, and only tests catch it."],
  ["Putting \"hello\" into an int in Java", "early", "The types do not match. It is caught in the semantic phase."],
  ["The file it has to open is not there", "late", "The program is fine, the surroundings are not. You find out only when it runs."]
]);
