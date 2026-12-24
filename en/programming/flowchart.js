/* The visuals of the Flowchart lesson: the five signs, a login with three tries, and the largest of three numbers. */

(function () {
  function $(id) { return document.getElementById(id); }
  // Draws a flowchart. nodes: [kind, middle x, middle y, width, height, text]; kinds: end, io, work, ask. ties: [path, small text, x, y]. hot: marked nodes and ties.
  function chart(svg, nodes, ties, hotNodes, hotTies, extra) {
    function shape(n) {
      var x = n[1], y = n[2], w = n[3] / 2, h = n[4] / 2;
      if (n[0] === "ask") return '<path d="M' + x + " " + (y - h) + "L" + (x + w) + " " + y + "L" + x + " " + (y + h) + "L" + (x - w) + " " + y + 'z"/>';
      if (n[0] === "io") return '<path d="M' + (x - w + 14) + " " + (y - h) + "H" + (x + w) + "L" + (x + w - 14) + " " + (y + h) + "H" + (x - w) + 'z"/>';
      return '<rect x="' + (x - w) + '" y="' + (y - h) + '" width="' + 2 * w + '" height="' + 2 * h + '" rx="' + (n[0] === "end" ? h : 4) + '"/>';
    }
    var tip = svg.id + "-tip";
    svg.innerHTML = '<defs><marker id="' + tip + '" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0l8 4-8 4z"/></marker></defs>' +
      ties.map(function (t, i) {
        return '<path class="way' + (hotTies.indexOf(i) >= 0 ? " now" : "") + '" marker-end="url(#' + tip + ')" d="' + t[0] + '"/>' + (t[1] ? '<text class="tag" x="' + t[2] + '" y="' + t[3] + '">' + t[1] + "</text>" : "");
      }).join("") + nodes.map(function (n, i) {
        var lines = n[5].split("|");
        return '<g class="' + (hotNodes.indexOf(i) >= 0 ? "now" : "") + '">' + shape(n) + lines.map(function (l, k) { return '<text x="' + n[1] + '" y="' + (n[2] + 6 + (k - (lines.length - 1) / 2) * 21) + '">' + l + "</text>"; }).join("") + "</g>";
      }).join("") + (extra || "");
  }

  /* ---------- the five signs ---------- */
  var SIGNS = [["end", "Start", "Start or end"], ["io", "Take x", "Input or output"], ["work", "x = x + 1", "Any work or calculation"], ["ask", "x > 5?", "A question, two paths"]];
  chart($("signs"), SIGNS.map(function (s, i) { return [s[0], 105, 40 + 82 * i, 150, s[0] === "ask" ? 70 : 52, s[1]]; }), [["M30 368H172"]], [], [],
    SIGNS.map(function (s, i) { return '<text class="say" x="215" y="' + (46 + 82 * i) + '">' + s[2] + "</text>"; }).join("") + '<text class="say" x="215" y="374">Where to go next</text>');

  /* ---------- a login with three tries ---------- */
  var NODES = [["end", 170, 28, 110, 42, "Start"], ["work", 170, 98, 150, 44, "wrong = 0"], ["io", 170, 178, 210, 48, "Take name, password"], ["ask", 170, 278, 190, 92, "In the database,|a match?"],
    ["work", 170, 386, 170, 44, "wrong = wrong + 1"], ["ask", 170, 482, 170, 80, "wrong = 3?"], ["io", 382, 278, 150, 46, "Let them in"], ["work", 170, 574, 200, 42, "Lock the account"], ["end", 382, 574, 110, 42, "End"]];
  var TIES = [["M170 49V74"], ["M170 120V152"], ["M170 202V230"], ["M265 278H305", "Yes", 284, 268], ["M170 324V362", "No", 188, 348], ["M170 408V440"], ["M170 522V551", "Yes", 196, 541], ["M85 482H28V178H70", "No", 58, 472], ["M382 301V551"], ["M270 574H325"]];
  function run(tries) {
    var frames = [[0, -1, 0, "Start. Somebody wants to log in."], [1, 0, 0, "0 goes into the counting box. This happens only once."]], wrong = 0;
    for (var i = 0; i < tries.length; i++) {
      frames.push([2, i ? 7 : 1, wrong, "Try " + Lesson.bn(i + 1) + ": the password given is “" + tries[i][0] + "”."], [3, 2, wrong, tries[i][1] ? "It matches, so go right." : "It does not match, so go down."]);
      if (tries[i][1]) { frames.push([6, 3, wrong, "The person is let in."], [8, 8, wrong, "The end. The earlier mistakes no longer matter."]); break; }
      wrong++;
      frames.push([4, 4, wrong, "The number of mistakes goes up by one."], [5, 5, wrong, wrong === 3 ? "It is three. Yes." : "Not three yet, so back to the beginning."]);
      if (wrong === 3) frames.push([7, 6, wrong, "The account is locked. Now even the right password will not help."], [8, 9, wrong, "The end."]);
    }
    return frames;
  }
  var load = Lesson.stepper(1700, function (f) {
    chart($("chart"), NODES, TIES, [f[0]], [f[1]]);
    $("status").textContent = f[3];
    $("opcost").textContent = Lesson.bn(f[2]) + "";
  });
  var VISITORS = [["Rima, wrong once", [["mango", false], ["Mango#71", true]]], ["A thief, guessing", [["1234", false], ["rima", false], ["0000", false]]]];
  Lesson.tabs("visitors", VISITORS.map(function (v) { return v[0]; }), function (i) { load(run(VISITORS[i][1])); });

  /* ---------- the largest of three numbers ---------- */
  var N3 = [["io", 150, 30, 150, 44, "Take a, b, c"], ["ask", 150, 130, 200, 96, "a >= b and|a >= c?"], ["ask", 150, 262, 170, 80, "b >= c?"], ["work", 385, 130, 120, 44, "largest = a"], ["work", 385, 262, 120, 44, "largest = b"], ["work", 150, 366, 120, 44, "largest = c"]];
  var T3 = [["M150 52V80"], ["M250 130H323", "Yes", 286, 120], ["M150 178V220", "No", 168, 204], ["M235 262H323", "Yes", 280, 252], ["M150 302V342", "No", 168, 328]];
  function draw() {
    var a = Lesson.number("na"), b = Lesson.number("nb"), c = Lesson.number("nc");
    if (a === null || b === null || c === null) { $("verdict").textContent = "Write whole numbers in all three boxes."; return; }
    var end = a >= b && a >= c ? 3 : b >= c ? 4 : 5;
    chart($("largest-chart"), N3, T3, [end], end === 3 ? [0, 1] : end === 4 ? [0, 2, 3] : [0, 2, 4]);
    $("verdict").textContent = "The largest is " + Math.max(a, b, c) + ". Questions asked: " + (end === 3 ? "one." : "two.");
  }
  ["na", "nb", "nc"].forEach(function (n) { $(n).addEventListener("input", draw); });
  draw();
})();
