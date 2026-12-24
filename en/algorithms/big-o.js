/* The two visuals of the Big-O lesson: growth curves, and counting the steps of a piece of code. */

/* ---------- growth curves ---------- */
(function () {
  function log(n) { return Math.log(n) / Math.LN2; }
  var KINDS = [
    ["O(1)", function () { return 1; }, "However much n grows, the steps stay the same."],
    ["O(log n)", log, "When n doubles, only one step is added."],
    ["O(n)", function (n) { return n; }, "When n doubles, the steps double too."],
    ["O(n log n)", function (n) { return n * log(n); }, "When n doubles, the steps a little more than double."],
    ["O(n²)", function (n) { return n * n; }, "When n doubles, the steps become 4 times as many."],
    ["O(2ⁿ)", function (n) { return Math.pow(2, n); }, "Add just 1 to n and the steps double."]
  ];
  var MOST = 20, TOP = 32;                   // the chart shows n up to 20 and steps up to 32
  var LEFT = 40, RIGHT = 420, FLOOR = 300, ROOF = 30;
  // where each name sits: at the right end, or above the point where the line leaves the chart
  var NAME = [[428, 297], [428, 266], [428, 125], [240, 24], [166, 24], [128, 24, "end"]];
  function $(id) { return document.getElementById(id); }
  var chart = $("chart"), size = $("size"), chosen = 2;

  function x(n) { return LEFT + (RIGHT - LEFT) * n / MOST; }
  function y(v) { return FLOOR - (FLOOR - ROOF) * v / TOP; }
  function curve(f) {
    var d = "", v;
    for (var n = 1; n <= MOST; n += 0.05) {
      v = f(n);
      if (v > TOP) break;
      d += (d ? "L" : "M") + x(n).toFixed(1) + " " + y(v).toFixed(1);
    }
    return d;
  }
  chart.innerHTML =
    '<path class="axis" d="M' + LEFT + " " + ROOF + "V" + FLOOR + "H" + RIGHT + '"/>' +
    '<text class="say" x="' + (LEFT + RIGHT) / 2 + '" y="352" text-anchor="middle">n (size of the data)</text>' +
    '<text class="say" x="2" y="24">steps</text>' +
    [5, 10, 15, 20].map(function (n) { return '<text x="' + x(n) + '" y="324" text-anchor="middle">' + n + "</text>"; }).join("") +
    [10, 20, 30].map(function (v) { return '<text x="33" y="' + (y(v) + 7) + '" text-anchor="end">' + v + "</text>"; }).join("") +
    KINDS.map(function (k) { return '<path class="curve" d="' + curve(k[1]) + '"/>'; }).join("") +
    KINDS.map(function (k, i) { return '<text class="name" x="' + NAME[i][0] + '" y="' + NAME[i][1] + '" text-anchor="' + (NAME[i][2] || "start") + '">' + k[0] + "</text>"; }).join("") +
    '<path class="at" id="at"/><circle id="dot" r="7"/>';
  var curves = chart.querySelectorAll(".curve"), names = chart.querySelectorAll(".name");
  $("growth").innerHTML = KINDS.map(function (k) { return '<button type="button">' + k[0] + "<b></b></button>"; }).join("");
  var buttons = $("growth").children;

  function draw() {
    var n = Number(size.value);
    $("n").textContent = "n = " + n;
    KINDS.forEach(function (k, i) {
      curves[i].classList.toggle("on", i === chosen);
      names[i].classList.toggle("on", i === chosen);
      buttons[i].setAttribute("aria-pressed", i === chosen);
      buttons[i].querySelector("b").textContent = Math.ceil(k[1](n)).toLocaleString("en-US");
    });
    var v = KINDS[chosen][1](n), inside = v <= TOP;
    $("at").setAttribute("d", "M" + x(n) + " " + ROOF + "V" + FLOOR);
    $("dot").style.display = inside ? "" : "none";
    $("dot").setAttribute("cx", x(n)); $("dot").setAttribute("cy", y(v));
    $("status").textContent = KINDS[chosen][0] + ": " + KINDS[chosen][2] + (inside ? "" : " At this n the line has left the picture.");
  }
  size.addEventListener("input", draw);
  [].forEach.call(buttons, function (b, i) { b.addEventListener("click", function () { chosen = i; draw(); }); });
  chart.addEventListener("pointermove", function (e) {       // moving over the chart also changes n
    var box = chart.getBoundingClientRect(), at = (e.clientX - box.left) * 536 / box.width;
    size.value = Math.round((at - LEFT) / (RIGHT - LEFT) * MOST);
    draw();
  });
  draw();
})();

/* ---------- counting the steps of a piece of code ---------- */
(function () {
  var CODES = [
    ["One read", "print(items[0])", function () { return 1; }, "O(1)", "Whatever n is, there is one step"],
    ["One loop", "for x in items:\n    print(x)", function (n) { return n; }, "O(n)", "When n doubles, the steps double too"],
    ["A loop inside a loop", "for x in items:\n    for y in items:\n        print(x, y)", function (n) { return n * n; }, "O(n²)", "When n doubles, the steps become 4 times as many"],
    ["Half each time", "while n > 1:\n    n = n // 2", function (n) { return Math.round(Math.log(n) / Math.LN2); }, "O(log n)", "When n doubles, only 1 step is added"]
  ];
  var SIZES = [4, 8, 16], code = 2, size = 1;
  var bn = Lesson.bn;
  function $(id) { return document.getElementById(id); }
  $("codes").innerHTML = CODES.map(function (c) { return '<button type="button">' + c[0] + "</button>"; }).join("");
  $("sizes").innerHTML = SIZES.map(function (n) { return '<button type="button">n = ' + n + "</button>"; }).join("");

  function draw() {
    var c = CODES[code], n = SIZES[size], steps = c[2](n), dots = "";
    [].forEach.call($("codes").children, function (b, i) { b.setAttribute("aria-pressed", i === code); });
    [].forEach.call($("sizes").children, function (b, i) { b.setAttribute("aria-pressed", i === size); });
    $("snippet").textContent = c[1] + "\n".repeat(3 - c[1].split("\n").length);     // always three lines, so nothing jumps
    Lesson.color($("snippet"));
    for (var i = 0; i < steps; i++) dots += "<i></i>";
    $("dots").style.gridTemplateColumns = "repeat(" + n + ",14px)";
    $("dots").innerHTML = dots;
    $("verdict").textContent = "n = " + n + ", steps: " + bn(steps) + ". " + c[4] + ", so " + c[3] + ".";
  }
  [].forEach.call($("codes").children, function (b, i) { b.addEventListener("click", function () { code = i; draw(); }); });
  [].forEach.call($("sizes").children, function (b, i) { b.addEventListener("click", function () { size = i; draw(); }); });
  draw();
})();
