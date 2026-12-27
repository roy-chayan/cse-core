/* The three visuals of the Function lesson: calls and their own variables, a static variable, and which parameter gets what. */

/* ---------- calling and coming back ---------- */
(function () {
  var MAIN = "Main program";
  // steps: line, frames from the bottom up as [name, variables], what happened, and { gives, out, back }
  // back marks a step where a value has just come home, on the line that made the call.
  var PROGRAMS = [
    { name: "Call and return", code: ["def bill(price, count):", "    total = price * count", "    return total", "", "tea = bill(10, 3)", "cake = bill(40, 2)", "print(tea + cake)"], steps: [
      [1, [[MAIN, {}]], "The name is remembered. The lines inside have not run yet."],
      [5, [[MAIN, {}]], "bill is called with 10 and 3. This line now waits."],
      [2, [[MAIN, {}], ["bill", { price: 10, count: 3, total: 30 }]], "bill gets a room of its own. price is 10, count is 3."],
      [3, [[MAIN, {}], ["bill", { price: 10, count: 3, total: 30 }]], "30 is going back.", { gives: 30 }],
      [5, [[MAIN, { tea: 30 }]], "The room of bill is gone, and the 30 that came back is named tea.", { back: true }],
      [6, [[MAIN, { tea: 30 }]], "Called again, now with other values."],
      [2, [[MAIN, { tea: 30 }], ["bill", { price: 40, count: 2, total: 80 }]], "A brand new room. It remembers nothing from last time."],
      [3, [[MAIN, { tea: 30 }], ["bill", { price: 40, count: 2, total: 80 }]], "80 is going back.", { gives: 80 }],
      [6, [[MAIN, { tea: 30, cake: 80 }]], "80 is named cake.", { back: true }],
      [7, [[MAIN, { tea: 30, cake: 80 }]], "Written once, used twice.", { out: "110" }]] },
    { name: "Two totals", code: ["def bill(price, count):", "    total = price * count", "    return total", "", "total = 500", "tea = bill(10, 3)", "print(total, tea)"], steps: [
      [1, [[MAIN, {}]], "The name is remembered."],
      [5, [[MAIN, { total: 500 }]], "The main program has a total of its own, with the value 500."],
      [6, [[MAIN, { total: 500 }]], "bill is called."],
      [2, [[MAIN, { total: 500 }], ["bill", { price: 10, count: 3, total: 30 }]], "bill made its own total in its own room. Same name, different rooms."],
      [3, [[MAIN, { total: 500 }], ["bill", { price: 10, count: 3, total: 30 }]], "Only the value goes back, not the name.", { gives: 30 }],
      [6, [[MAIN, { total: 500, tea: 30 }]], "The total of bill left together with its room. The one outside is still 500.", { back: true }],
      [7, [[MAIN, { total: 500, tea: 30 }]], "No trouble at all.", { out: "500 30" }]] },
    { name: "No return", code: ["def bill(price, count):", "    total = price * count", "", "tea = bill(10, 3)", "print(tea)"], steps: [
      [1, [[MAIN, {}]], "The name is remembered."],
      [4, [[MAIN, {}]], "bill is called."],
      [2, [[MAIN, {}], ["bill", { price: 10, count: 3, total: 30 }]], "The sum is right, but there is no return. None will go back.", { gives: "None" }],
      [4, [[MAIN, { tea: "None" }]], "30 was wiped away with the room. tea got None.", { back: true }],
      [5, [[MAIN, { tea: "None" }]], "Like solving the sum and telling nobody the answer.", { out: "None" }]] },
    { name: "A call inside a call", code: ["def double(n):", "    return n * 2", "", "def four(n):", "    return double(double(n))", "", "print(four(5))"], steps: [
      [1, [[MAIN, {}]], "double is remembered."],
      [4, [[MAIN, {}]], "four is remembered."],
      [7, [[MAIN, {}]], "Before print, we need the answer of four(5), so it is called."],
      [5, [[MAIN, {}], ["four", { n: 5 }]], "To answer, four first needs the inner double(5)."],
      [2, [[MAIN, {}], ["four", { n: 5 }], ["double", { n: 5 }]], "Three rooms, one on top of another. The lower two are waiting.", { gives: 10 }],
      [5, [[MAIN, {}], ["four", { n: 5 }]], "10 came back. Now the outer double(10).", { back: true }],
      [2, [[MAIN, {}], ["four", { n: 5 }], ["double", { n: 10 }]], "A new room, where n is 10. The n of four is still 5.", { gives: 20 }],
      [5, [[MAIN, {}], ["four", { n: 5 }]], "four got 20 and is returning it.", { gives: 20, back: true }],
      [7, [[MAIN, {}]], "The one that went in last came out first.", { out: "20", back: true }]] }
  ];
  var at = 0, load;
  function $(id) { return document.getElementById(id); }
  function draw(f) {
    var p = PROGRAMS[at], top = f.frames.length - 1;
    $("code").innerHTML = Lesson.lines(p.code, f.line);
    $("frames").innerHTML = f.frames.map(function (x, i) {
      var names = Object.keys(x[1]);
      return '<div class="' + (i === top ? "top" : "") + '"><h5>' + x[0] + (i === top && f.gives !== undefined ? "<b>return " + f.gives + "</b>" : "") + "</h5><p>" +
        (names.length ? names.map(function (n) { return "<span>" + n + " = " + x[1][n] + "</span>"; }).join("") : "<i>No names yet</i>") + "</p></div>";
    }).reverse().join("");
    $("printed").textContent = f.out;
    $("printed").dataset.back = f.back ? 1 : 0;
    $("status").textContent = f.text;
    $("opcost").textContent = f.frames.length;
  }
  function start() {
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.op) === at); });
    load([{ line: 0, frames: [[MAIN, {}]], text: "Run the lines one by one.", out: "" }].concat(PROGRAMS[at].steps.map(function (s) {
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
  var PLACE = "by position", NAME = "by name", DEFAULT = "default";
  // the call, then [value, how it got there] for cups, sugar and milk, or Python's message; then why
  var CALLS = [
    ["tea(2)", [["2", PLACE], ["1", DEFAULT], ["True", DEFAULT]], "Only cups is given. The other two get the values fixed in advance."],
    ["tea(2, 3)", [["2", PLACE], ["3", PLACE], ["True", DEFAULT]], "The first goes to the first name, the second to the second."],
    ["tea(2, milk=False)", [["2", PLACE], ["1", DEFAULT], ["False", NAME]], "It skips sugar in the middle and goes straight to milk. Only giving it by name makes this possible."],
    ["tea(milk=False, cups=1)", [["1", NAME], ["1", DEFAULT], ["False", NAME]], "When everything is given by name, the order does not matter."],
    ["tea()", "missing 1 required positional argument: 'cups'", "cups has no default, so it must be given."],
    ["tea(2, 1, True, 5)", "takes from 1 to 3 positional arguments but 4 were given", "Four values, but only three names."],
    ["tea(2, cups=3)", "got multiple values for argument 'cups'", "By position 2 went to cups, and cups is given again by name. Which one should it keep?"]
  ];
  function $(id) { return document.getElementById(id); }
  function draw(i) {
    var c = CALLS[i], wrong = typeof c[1] === "string";
    $("given").innerHTML = ["cups", "sugar", "milk"].map(function (n, k) {
      return '<p class="' + (wrong ? "off" : c[1][k][1] === DEFAULT ? "" : "in") + '"><span>' + n + "</span><b>" + (wrong ? "–" : c[1][k][0]) + "</b><small>" + (wrong ? "never called" : c[1][k][1]) + "</small></p>";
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
    $("visits").innerHTML = given.map(function (n, i) { return '<p class="' + (i === given.length - 1 ? "now" : "") + '"><b>' + n + "</b><small>" + "call " + (i + 1) + "</small></p>"; }).join("");
    $("visit-says").textContent = !given.length ? "Not called yet. Guess what the third call will give." : kept
      ? "n was made once. Each call goes on from where the last one stopped."
      : "On every call n is made again and starts from 0, so the answer is always 1.";
    $("visit").disabled = given.length === 8;
  }
  Lesson.tabs("keeps", LINES, function (i) {
    kept = i; given = [];
    $("visit-code").textContent = "int visit() {\n    " + LINES[i] + "\n    n = n + 1;\n    return n;\n}";
    draw();
  });
  $("visit").addEventListener("click", function () { given.push(kept ? given.length + 1 : 1); draw(); });
})();
