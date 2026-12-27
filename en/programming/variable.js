/* The two visuals of the Variable lesson: names pointing at values, and what operators give for different types. */

/* ---------- names and values ---------- */
(function () {
  // values: every object the program makes, with its type. frames: line, which value each name points at, what happened.
  var PROGRAMS = [
    { name: "Giving names", code: ["age = 20", "old = age", "age = age + 1"], values: [["20", "int"], ["21", "int"]], frames: [
      [1, { age: 0 }, "20 is created, and its name is age."],
      [2, { age: 0, old: 0 }, "Nothing new is created. The same 20 gets another name, old."],
      [3, { age: 1, old: 0 }, "Right side first: 20 + 1 = 21, a new value. Then the name age moves there. old stays where it was."]] },
    { name: "Wrong swap", code: ["a = 5", "b = 7", "a = b", "b = a"], values: [["5", "int"], ["7", "int"]], frames: [
      [1, { a: 0 }, "a is now the name of 5."], [2, { a: 0, b: 1 }, "b is now the name of 7."],
      [3, { a: 1, b: 1 }, "a moves to 7. Now 5 has no name, and there is no way to reach it again."],
      [4, { a: 1, b: 1 }, "b goes where a is, which is the same 7. No swap happened."]] },
    { name: "Right swap", code: ["a = 5", "b = 7", "a, b = b, a"], values: [["5", "int"], ["7", "int"]], frames: [
      [1, { a: 0 }, "a is now the name of 5."], [2, { a: 0, b: 1 }, "b is now the name of 7."],
      [3, { a: 1, b: 0 }, "Both values on the right are read first, then both names move together."]] },
    { name: "Change of type", code: ["x = 7", 'x = "seven"', "x = x * 2"], values: [["7", "int"], ["seven", "str"], ["sevenseven", "str"]], frames: [
      [1, { x: 0 }, "x is now the name of a whole number."], [2, { x: 1 }, "The same name now points to text. The type belongs to the value, not to the name."],
      [3, { x: 2 }, "Text times 2 means the text twice, side by side."]] }
  ];
  var at = 0, load;
  function $(id) { return document.getElementById(id); }
  function build() {
    return [[0, {}, "Nothing exists yet. Run the lines one by one."]].concat(PROGRAMS[at].frames).map(function (f, i, all) {
      return { line: f[0], names: f[1], before: i ? all[i - 1][1] : {}, text: f[2], seen: all.slice(0, i + 1).reduce(function (list, g) { return list.concat(Object.keys(g[1]).map(function (n) { return g[1][n]; })); }, []) };
    });
  }
  function draw(f) {
    var p = PROGRAMS[at], names = Object.keys(f.names);
    $("code").innerHTML = Lesson.lines(p.code, f.line);
    Lesson.arrows($("names"), names.map(function (n) { return [n, f.names[n], f.names[n] !== f.before[n] ? "now" : ""]; }),
      p.values.map(function (v, i) {
        return f.seen.indexOf(i) < 0 ? null : { row: i, cells: [v[0]], type: v[1], cls: names.some(function (n) { return f.names[n] === i; }) ? "" : "lost" };
      }));
    $("status").textContent = f.text;
    $("opcost").textContent = names.length;
  }
  function start() {
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.op) === at); });
    load(build());
  }
  load = Lesson.stepper(2000, draw);
  $("ops").innerHTML = PROGRAMS.map(function (p, i) { return '<button type="button" data-op="' + i + '">' + p.name + "</button>"; }).join("");
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = Number(b.dataset.op); start(); }
  });
  start();
})();

/* ---------- operators and types ---------- */
(function () {
  // what you write, what Python gives, its type (or the error), why
  var LIST = [
    ["7 + 2", "9", "int", "Two numbers, so they are added."],
    ['"7" + "2"', "'72'", "str", "Two pieces of text, so they are joined. Anything in quotes is text, even when it looks like a number."],
    ['"7" + 2', "", "TypeError", "One text, one number. Python does not guess. It stops."],
    ['int("7") + 2', "9", "int", "int() turned the text into a number."],
    ["7 / 2", "3.5", "float", "Division with one slash always gives a float. Even 6 / 2 is 3.0."],
    ["7 // 2", "3", "int", "Two slashes keep only the whole part and drop the fraction."],
    ["7 % 2", "1", "int", "The remainder. This is how you check odd or even."],
    ["7 ** 2", "49", "int", "A power: 7 squared."],
    ["7 == 7.0", "True", "bool", "A comparison gives True or False. The values are equal, even though the types differ."]
  ];
  function $(id) { return document.getElementById(id); }
  function draw(i) {
    var x = LIST[i], bad = /Error/.test(x[2]);
    $("answer").innerHTML = "<p><span>Result</span><b>" + (bad ? "No" : x[1]) + "</b></p><p><span>" + (bad ? "Error" : "Type") + "</span><b>" + x[2] + "</b></p>";
    $("verdict").textContent = x[3];
    document.querySelectorAll("#tries button").forEach(function (b, k) { b.setAttribute("aria-pressed", k === i); });
  }
  $("tries").innerHTML = LIST.map(function (x, i) { return '<button type="button" data-v="' + i + '">' + x[0] + "</button>"; }).join("");
  $("tries").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) draw(Number(b.dataset.v));
  });
  draw(1);
})();
