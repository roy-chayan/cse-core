/* The two visuals of the Loop lesson: a program going round line by line, and the numbers range() makes. */

/* ---------- going round ---------- */
(function () {
  // Each program is played in JavaScript. step(line, variables after it, what happened, text it printed)
  var PROGRAMS = [
    { name: "Adding with for", names: ["n", "total"], body: 3, code: ["total = 0", "for n in [4, 7, 2]:", "    total = total + n", "print(total)"], play: function (step) {
      var total = 0, list = [4, 7, 2];
      step(1, { total: 0 }, "The total starts from 0, outside the loop.");
      list.forEach(function (n, i) {
        step(2, { total: total, n: n }, (i ? "Next" : "First") + " item taken. n is now " + n + ".");
        total += n;
        step(3, { total: total, n: n }, "Added " + n + " to the total. Back to the top.");
      });
      step(2, { total: total, n: 2 }, "Nothing left in the list, so the loop ends.");
      step(4, { total: total, n: 2 }, "This line is not pushed in, so it runs only once.", String(total));
    } },
    { name: "while", names: ["n"], body: 3, code: ["n = 20", "while n > 4:", "    n = n // 2", "print(n)"], play: function (step) {
      var n = 20;
      step(1, { n: n }, "n starts at 20.");
      while (n > 4) {
        step(2, { n: n }, n + " > 4 is true, so go inside.");
        step(3, { n: Math.floor(n / 2) }, n + " halved is " + Math.floor(n / 2) + ". Back to the top to check the condition.");
        n = Math.floor(n / 2);
      }
      step(2, { n: n }, n + " > 4 is false. The loop ends.");
      step(4, { n: n }, "Nobody said how many times it would turn. The condition stopped it.", String(n));
    } },
    { name: "break", names: ["n"], body: 2, code: ["for n in [3, 8, 5]:", "    if n % 2 == 0:", "        print(n)", "        break", 'print("done")'], play: function (step) {
      step(1, { n: 3 }, "First item, n is now 3.");
      step(2, { n: 3 }, "3 is not even, so we do not go inside.");
      step(1, { n: 8 }, "Next item, n is now 8.");
      step(2, { n: 8 }, "8 is even. Found it.");
      step(3, { n: 8 }, "Shown on the screen.", "8");
      step(4, { n: 8 }, "break: leave the loop right now.");
      step(5, { n: 8 }, "5 was never looked at. Once the search is over, looking at the rest wastes time.", "done");
    } },
    { name: "A loop inside a loop", names: ["i", "j"], body: 3, code: ["for i in [1, 2]:", "    for j in [1, 2]:", "        print(i, j)"], play: function (step) {
      var last = {};
      [1, 2].forEach(function (i) {
        last = last.j ? { i: i, j: last.j } : { i: i };
        step(1, last, "The outer loop: i is now " + i + ".");
        [1, 2].forEach(function (j) {
          last = { i: i, j: j };
          step(2, last, j === 1 ? "The inner loop starts from the very beginning. j is now 1." : "Only the inner one moves, i stays. j is now 2.");
          step(3, last, "This pair is shown.", i + " " + j);
        });
        step(2, last, "The inner loop is over. Now the outer one moves one step.");
      });
      step(1, last, "The outer one is over too. 2 times 2 rounds, 4 in all.");
    } }
  ];
  var at = 0, load;
  function $(id) { return document.getElementById(id); }
  function build(p) {
    var frames = [{ line: 0, vars: {}, out: [], turns: 0, text: "Nothing has run yet. Run the lines one by one.", hot: [] }];
    p.play(function (line, vars, text, printed) {
      var old = frames[frames.length - 1];
      frames.push({ line: line, vars: vars, text: text, out: printed ? old.out.concat(printed) : old.out, turns: old.turns + (line === p.body ? 1 : 0),
        hot: Object.keys(vars).filter(function (n) { return vars[n] !== old.vars[n]; }) });
    });
    return frames;
  }
  function draw(f) {
    var p = PROGRAMS[at];
    $("code").innerHTML = Lesson.lines(p.code, f.line);
    $("vars").innerHTML = p.names.map(function (n) {
      return '<p class="' + (f.hot.indexOf(n) >= 0 ? "now" : "") + '"><span>' + n + "</span><b>" + (n in f.vars ? f.vars[n] : "No") + "</b></p>";
    }).join("");
    $("printed").textContent = f.out.join("\n");
    $("status").textContent = f.text;
    $("opcost").textContent = f.turns;
  }
  function start() {
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.op) === at); });
    load(build(PROGRAMS[at]));
  }
  load = Lesson.stepper(1500, draw);
  $("ops").innerHTML = PROGRAMS.map(function (p, i) { return '<button type="button" data-op="' + i + '">' + p.name + "</button>"; }).join("");
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = Number(b.dataset.op); start(); }
  });
  start();
})();

/* ---------- range ---------- */
(function () {
  function $(id) { return document.getElementById(id); }
  function draw() {
    var a = Number($("from").value), b = Number($("to").value), s = Number($("step").value), got = [], html = "", why;
    if (s) for (var n = a; s > 0 ? n < b : n > b; n += s) got.push(n);
    $("fromout").textContent = "start " + a;
    $("toout").textContent = "stop " + b;
    $("stepout").textContent = "step " + s;
    for (var i = 0; i <= 10; i++) html += '<span class="' + (got.indexOf(i) >= 0 ? "in" : "") + (i === b ? " stop" : "") + '">' + i + "</span>";
    $("line").innerHTML = html;
    $("asked").textContent = "list(range(" + a + ", " + b + ", " + s + "))";
    $("made").textContent = s ? "[" + got.join(", ") + "]" : "ValueError";
    why = !s ? "With steps of zero you never arrive, so step 0 is not allowed at all." :
      !got.length ? (a === b ? "It ends where it starts, so it is empty." : "It walks in the wrong direction, so it is empty. There is no error message. The loop just never runs.") :
      "It turns " + got.length + " time(s). " + b + " itself is never included.";
    $("verdict").textContent = why;
  }
  ["from", "to", "step"].forEach(function (id) { $(id).addEventListener("input", draw); });
  draw();
})();
