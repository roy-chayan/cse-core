/* The two visuals of the K-map and Multiplexer lesson: a four-input map that finds its own groups, and a multiplexer, demultiplexer or decoder with switches. */

/* ---------- the map ---------- */
(function () {
  var bn = Lesson.bn, GRAY = [0, 1, 3, 2], NAMES = ["A", "B", "C", "D"], load, at = 0;
  // Each example as the numbers that give 1 and the numbers that do not matter.
  var EXAMPLES = [
    ["Example", [0, 1, 2, 5, 8, 9, 10], []],
    ["7-segment, top line", [0, 2, 3, 5, 6, 7, 8, 9], [10, 11, 12, 13, 14, 15]],
    ["Chessboard", [1, 2, 4, 7, 8, 11, 13, 14], []],
    ["Empty map", [], []]
  ];
  var cells = [];   // 0, 1 or "X" for each of the 16 rows
  function $(id) { return document.getElementById(id); }

  /* A group is { fixed: the inputs that stay, value: what they stay at, cells: its rows }. */
  function groups() {
    var list = [];
    for (var fixed = 0; fixed < 16; fixed++) for (var value = 0; value < 16; value++) {
      if (value & ~fixed) continue;
      var rows = [];
      for (var n = 0; n < 16; n++) if ((n & fixed) === value) rows.push(n);
      if (rows.every(function (n) { return cells[n] !== 0; }) && rows.some(function (n) { return cells[n] === 1; })) list.push({ fixed: fixed, value: value, cells: rows });
    }
    // Keep only groups that are not inside a bigger one.
    return list.filter(function (g) { return !list.some(function (h) { return h !== g && (h.fixed & g.fixed) === h.fixed && (g.value & h.fixed) === h.value; }); });
  }
  function letters(g) { return NAMES.filter(function (x, i) { return g.fixed >> (3 - i) & 1; }).length; }
  function sum(list) { return list.reduce(function (t, g) { return t + letters(g); }, 0); }
  // The fewest groups that cover every 1; among those, the fewest letters.
  function best() {
    var all = groups(), found = null;
    (function cover(left, taken) {
      if (found && (taken.length > found.length || taken.length === found.length && sum(taken) >= sum(found))) return;
      if (!left.length) { found = taken; return; }
      if (found && taken.length >= found.length) return;
      var ways = left.map(function (n) { return all.filter(function (g) { return g.cells.indexOf(n) >= 0; }); }).sort(function (a, b) { return a.length - b.length; })[0];
      ways.slice().sort(function (a, b) { return letters(a) - letters(b); }).forEach(function (g) {
        cover(left.filter(function (n) { return g.cells.indexOf(n) < 0; }), taken.concat(g));
      });
    })(ones(), []);
    return found.sort(function (a, b) { return b.cells.length - a.cells.length || a.cells[0] - b.cells[0]; });
  }
  function ones() { return cells.map(function (v, n) { return v === 1 ? n : -1; }).filter(function (n) { return n >= 0; }); }
  function term(g) { return NAMES.map(function (x, i) { return g.fixed >> (3 - i) & 1 ? x + (g.value >> (3 - i) & 1 ? "" : "′") : ""; }).join("") || "1"; }
  function join(list) { return list.length < 2 ? list.join("") : list.slice(0, -1).join(", ") + " and " + list[list.length - 1]; }

  function explain(g) {
    var gone = NAMES.filter(function (x, i) { return !(g.fixed >> (3 - i) & 1); });
    var stay = NAMES.map(function (x, i) { return g.fixed >> (3 - i) & 1 ? x + " = " + (g.value >> (3 - i) & 1) : ""; }).filter(Boolean);
    var spare = g.cells.filter(function (n) { return cells[n] === "X"; }).length;
    if (!gone.length) return "This 1 has no neighbours, so it is one box alone. No letter drops out: " + term(g) + ".";
    if (!stay.length) return "A group of 16. Every letter changes, so the result is always 1.";
    return bn(g.cells.length) + "-box group" + (spare ? ", with " + bn(spare) + " X" : "") + ". " + join(gone) + ": changing, so dropped. Fixed: " + join(stay) + ", so " + term(g) + ".";
  }
  function build() {
    var list = best(), one = ones(), long = one.length * 4;
    var frames = [{ on: [], past: [], terms: [], text: !one.length ? "Every box is 0, so F = 0. Press a few boxes to put in 1." : "Boxes holding 1: " + bn(one.length) + ". Without simplifying, terms: " + bn(one.length) + ", with four letters each.", cost: bn(long) }];
    list.forEach(function (g, i) {
      var past = [];
      list.slice(0, i).forEach(function (p) { past = past.concat(p.cells); });
      frames.push({ on: g.cells, past: past, terms: list.slice(0, i + 1).map(term), now: i, text: explain(g), cost: bn(long) });
    });
    if (list.length) {
      var all = [];
      list.forEach(function (g) { all = all.concat(g.cells); });
      frames.push({ on: [], past: all, terms: list.map(term), text: sum(list) === long ? "All the 1s are covered, but not a single letter was saved. No two 1s were neighbours." : "All the 1s are covered. Terms: from " + bn(one.length) + " down to " + bn(list.length) + ".", cost: bn(long) + " → " + bn(sum(list)) });
    }
    return frames;
  }
  function draw(f) {
    function two(n) { return (n >> 1) + "" + (n & 1); }
    [].forEach.call($("ops").children, function (b, i) { b.setAttribute("aria-pressed", i === at); });
    $("kmap").innerHTML = "<div><span>AB \\ CD</span>" + GRAY.map(function (c) { return "<span>" + two(c) + "</span>"; }).join("") + "</div>" + GRAY.map(function (r) {
      return "<div><span>" + two(r) + "</span>" + GRAY.map(function (c) {
        var n = r * 4 + c, v = cells[n];
        return '<button type="button" data-n="' + n + '" class="' + (f.on.indexOf(n) >= 0 ? "now" : f.past.indexOf(n) >= 0 ? "past" : v === 0 ? "zero" : "") + '" aria-label="AB ' + two(r) + ", CD " + two(c) + ": " + v + '"><small>' + n + "</small>" + v + "</button>";
      }).join("") + "</div>";
    }).join("");
    $("sop").innerHTML = "F = " + (f.terms.length ? f.terms.map(function (t, i) { return '<b class="' + (i === f.now ? "now" : "") + '">' + t + "</b>"; }).join(" + ") : ones().length ? "Σm(" + ones().join(", ") + ")" : "0");
    $("status").textContent = f.text;
    $("opcost").textContent = f.cost;
  }
  function use(i) {
    at = i;
    for (var n = 0; n < 16; n++) cells[n] = EXAMPLES[i][1].indexOf(n) >= 0 ? 1 : EXAMPLES[i][2].indexOf(n) >= 0 ? "X" : 0;
    load(build());
  }
  $("ops").innerHTML = EXAMPLES.map(function (e) { return '<button type="button">' + e[0] + "</button>"; }).join("");
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) use([].indexOf.call($("ops").children, b));
  });
  $("kmap").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var n = b.dataset.n;
    cells[n] = cells[n] === 0 ? 1 : cells[n] === 1 ? "X" : 0;
    at = -1;
    load(build());
    document.querySelector('#kmap [data-n="' + n + '"]').focus();
  });
  load = Lesson.stepper(2600, draw);
  use(0);
})();

/* ---------- multiplexer, demultiplexer, decoder ---------- */
(function () {
  var KINDS = ["Multiplexer", "Demultiplexer", "Decoder"], kind = 0, data = [1, 0, 1, 0], one = 1, select = [1, 0];
  var ROWS = [34, 82, 130, 178], MIDDLE = 106;
  function $(id) { return document.getElementById(id); }
  function draw() {
    var number = select[0] * 2 + select[1], out = kind === 0 ? data[number] : kind === 1 ? one : 1;
    function wire(d, v, cls) { return '<path class="wire' + (v ? " on" : "") + (cls || "") + '" d="' + d + '"/>'; }
    function end(x, y, v, label, side) {
      return '<circle class="' + (v ? "on" : "") + '" cx="' + x + '" cy="' + y + '" r="15"/><text class="' + (v ? "on" : "") + '" x="' + x + '" y="' + (y + 6) + '">' + v + '</text><text class="label" x="' + (side ? x + side : x) + '" y="' + (side ? y + 6 : y + 33) + '">' + label + "</text>";
    }
    var html = "";
    if (kind === 0) {
      html = ROWS.map(function (y, i) { return wire("M61 " + y + "H150", data[i]) + end(46, y, data[i], "D" + i, -29); }).join("") + wire("M262 " + MIDDLE + "H352", out) + end(367, MIDDLE, out, "Y", 28) +
        '<path class="body" d="M150 10L262 52V160L150 202z"/><path class="way" d="M150 ' + ROWS[number] + "C205 " + ROWS[number] + " 205 " + MIDDLE + " 262 " + MIDDLE + '"/>';
    } else {
      html = ROWS.map(function (y, i) { return wire("M262 " + y + "H352", i === number && out) + end(367, y, i === number ? out : 0, "Y" + i, 30); }).join("");
      html += kind === 1 ? wire("M61 " + MIDDLE + "H150", one) + end(46, MIDDLE, one, "D", -29) + '<path class="body" d="M262 10L150 52V160L262 202z"/><path class="way" d="M150 ' + MIDDLE + "C205 " + MIDDLE + " 205 " + ROWS[number] + " 262 " + ROWS[number] + '"/>'
        : '<path class="body" d="M150 10H262V202H150z"/><path class="way" d="M206 ' + MIDDLE + "C236 " + MIDDLE + " 226 " + ROWS[number] + " 262 " + ROWS[number] + '"/><text class="big" x="190" y="' + (MIDDLE + 9) + '">' + number + "</text>";
    }
    // The select lines come in from below; the slanted sides end a little higher on one side.
    var foot = kind === 0 ? [189, 173] : kind === 1 ? [173, 189] : [202, 202];
    html = [0, 1].map(function (i) { var x = 185 + 42 * i; return wire("M" + x + " " + foot[i] + "V214", select[i]) + end(x, 222, select[i], "S" + (1 - i)); }).join("") + html;
    $("chip").innerHTML = html;
    [].forEach.call($("kinds").children, function (b, i) { b.setAttribute("aria-pressed", i === kind); });
    $("datas").innerHTML = (kind === 0 ? data : kind === 1 ? [one] : []).map(function (v, i) { return '<button type="button" aria-pressed="' + !!v + '">D' + (kind ? "" : i) + " = " + v + "</button>"; }).join("");
    $("datas").hidden = kind === 2;
    $("selects").innerHTML = select.map(function (v, i) { return '<button type="button" aria-pressed="' + !!v + '">S' + (1 - i) + " = " + v + "</button>"; }).join("");
    $("verdict").textContent = "S1S0 = " + select.join("") + ", that is, number " + number + ". " +
      (kind === 0 ? "D" + number + " is " + out + ", and it goes to Y. Whatever the other three are, nobody is listening."
      : kind === 1 ? "D is " + one + ", and it goes to Y" + number + ". The other three are 0." : "So Y" + number + " is 1 and the other three are 0. There is no data, it only recognises the number.");
  }
  $("kinds").innerHTML = KINDS.map(function (k) { return '<button type="button">' + k + "</button>"; }).join("");
  // Presses redraw the buttons, so the pressed one gets its focus back.
  ["kinds", "datas", "selects"].forEach(function (id) {
    $(id).addEventListener("click", function (e) {
      var b = e.target.closest("button"), i = [].indexOf.call($(id).children, b);
      if (i < 0) return;
      if (id === "kinds") kind = i; else if (id === "selects") select[i] = 1 - select[i]; else if (kind) one = 1 - one; else data[i] = 1 - data[i];
      draw();
      $(id).children[i].focus();
    });
  });
  draw();
})();
