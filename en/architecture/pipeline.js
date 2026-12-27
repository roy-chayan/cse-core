/* The two visuals of the Pipeline lesson: instructions moving through five stages, and guessing branches. */

/* ---------- five stages ---------- */
(function () {
  // Each instruction: text, registers it reads, register it writes, kind.
  var CASES = [
    { name: "No obstacles", code: [["add x1, x2, x3", ["x2", "x3"], "x1"], ["sub x4, x5, x6", ["x5", "x6"], "x4"], ["and x7, x2, x5", ["x2", "x5"], "x7"], ["or x8, x3, x6", ["x3", "x6"], "x8"], ["add x9, x2, x6", ["x2", "x6"], "x9"]] },
    { name: "Needs the last result", code: [["add x1, x2, x3", ["x2", "x3"], "x1"], ["sub x4, x1, x5", ["x1", "x5"], "x4"], ["and x6, x1, x7", ["x1", "x7"], "x6"], ["or x8, x2, x9", ["x2", "x9"], "x8"]] },
    { name: "Right after a load", code: [["lw x1, 0(x2)", ["x2"], "x1", "load"], ["add x3, x1, x4", ["x1", "x4"], "x3"], ["sub x5, x6, x7", ["x6", "x7"], "x5"], ["or x8, x6, x9", ["x6", "x9"], "x8"]] },
    { name: "Wrong guess", code: [["beq x1, x2, far", ["x1", "x2"], "", "branch"], ["and x3, x4, x5", ["x4", "x5"], "x3", "wrong"], ["or x6, x7, x8", ["x7", "x8"], "x6", "wrong"], ["far: sub x9, x1, x4", ["x1", "x4"], "x9"], ["add x5, x6, x7", ["x6", "x7"], "x5"]] }
  ];
  var TICKS = 10, at = 0, forward = true, load;
  function $(id) { return document.getElementById(id); }

  // For every instruction, what it is doing in every tick (1, 2, 3 …). "··" means waiting.
  function schedule(code) {
    var rows = [], before = null, branch = null;
    code.forEach(function (i, n) {
      var row = {}, t;
      if (i[3] === "wrong") {   // fetched after the branch, thrown away once the branch is decided
        row[1 + n] = "IF";
        for (t = 2 + n; t <= branch.ex; t++) row[t] = "ID";
        row[branch.ex + 1] = "✕";
        return rows.push({ row: row, cut: branch.ex + 1 });
      }
      var me = {};
      me.IF = !before ? 1 : branch && before === branch ? branch.ex + 1 : Math.max(before.IF + 1, before.id);
      me.id = !before ? 2 : Math.max(me.IF + 1, before.ex);
      me.ex = me.id + 1;
      // The result of an add is ready after EX, of a load after MEM. Without forwarding it must first be written back.
      code.slice(0, n).forEach(function (p, k) {
        if (!p[2] || p[3] === "wrong" || i[1].indexOf(p[2]) < 0) return;
        me.ex = Math.max(me.ex, rows[k].me.ex + (!forward ? 3 : p[3] === "load" ? 2 : 1));
        me.needs = p[2];
      });
      for (t = me.IF; t < me.ex; t++) row[t] = t === me.IF ? "IF" : t === me.id ? "ID" : "··";
      row[me.ex] = "EX"; row[me.ex + 1] = "MEM"; row[me.ex + 2] = "WB";
      if (i[3] === "branch") branch = me;
      rows.push({ row: row, me: me });
      before = me;
    });
    return rows;
  }
  function build() {
    var code = CASES[at].code, rows = schedule(code), last = 0, frames = [], real = code.filter(function (i) { return i[3] !== "wrong"; }).length;
    rows.forEach(function (r) { if (r.me) last = Math.max(last, r.me.ex + 2); });
    frames.push({ tick: 0, rows: rows, text: "In each cycle everyone moves one stage ahead, and a new one comes in." });
    for (var t = 1; t <= last; t++) {
      var inside = rows.filter(function (r) { return r.row[t] && r.row[t] !== "✕"; }).length, text = "Instructions inside now: " + inside + ", each at its own stage.";
      rows.forEach(function (r, n) {
        if (r.row[t] === "··" && t > r.me.id) text = code[n][0].split(" ")[0] + " is waiting, " + r.me.needs + " has not arrived yet.";
        if (r.row[t] === "✕") text = "The result of beq is known, and it must jump. The two instructions fetched on the wrong path are thrown away.";
      });
      if (t === last) text = real + " instructions, cycles in all: " + last + ". One after another it would take " + 5 * real + ".";
      frames.push({ tick: t, rows: rows, text: text });
    }
    return frames;
  }
  function draw(f) {
    var code = CASES[at].code, html = "";
    f.rows.forEach(function (r, n) {
      html += '<p class="' + (f.tick >= r.cut ? "wrong" : "") + '">' + code[n][0] + "</p><div>";
      for (var t = 1; t <= TICKS; t++) {
        var s = t <= f.tick && r.row[t] || "";
        html += '<i class="' + (s ? s === "··" ? "wait" : s === "✕" ? "cut" : "full" : "") + (s && t === f.tick ? " now" : "") + '">' + s + "</i>";
      }
      html += "</div>";
    });
    $("lanes5").innerHTML = html;
    $("status").textContent = f.text;
    $("opcost").textContent = f.tick;
  }
  function start() {
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.op) === at); });
    $("forward").setAttribute("aria-pressed", forward);
    $("forward").textContent = "Forwarding " + (forward ? "on" : "off");
    load(build());
  }
  load = Lesson.stepper(1300, draw);
  $("ops").innerHTML = CASES.map(function (c, i) { return '<button type="button" data-op="' + i + '">' + c.name + "</button>"; }).join("");
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = Number(b.dataset.op); start(); }
  });
  $("forward").addEventListener("click", function () { forward = !forward; start(); });
  start();
})();

/* ---------- guessing branches ---------- */
(function () {
  // 1: the jump was taken. 0: it was not.
  var PATTERNS = [["A loop that turns three times", "11101110111011101110"], ["One yes, one no", "10101010101010101010"], ["Random", "10011010001110100101"]];
  var WAYS = ["Always yes", "Same as last time", "2-bit"], PRICE = 15;
  var pattern = 0, way = 2;
  function $(id) { return document.getElementById(id); }
  function guesses(p) {
    var last = 1, count = 3, out = [];   // count: 0 and 1 say no, 2 and 3 say yes
    p.split("").forEach(function (c) {
      var v = Number(c);
      out.push(way === 0 ? 1 : way === 1 ? last : count > 1 ? 1 : 0);
      last = v;
      count = Math.max(0, Math.min(3, count + (v ? 1 : -1)));
    });
    return out;
  }
  function buttons(id, names) { $(id).innerHTML = names.map(function (n, i) { return '<button type="button" data-v="' + i + '">' + n + "</button>"; }).join(""); }
  function draw() {
    var p = PATTERNS[pattern][1], g = guesses(p), wrong = 0;
    $("branches").innerHTML = p.split("").map(function (c, i) {
      var bad = Number(c) !== g[i];
      if (bad) wrong++;
      return '<i class="' + (bad ? "now" : "") + '">' + (c === "1" ? "Yes" : "No") + "</i>";
    }).join("");
    $("score").textContent = "Right guesses out of 20: " + (20 - wrong) + ". The yellow ones are wrong: " + wrong + ". Cycles lost: about " + wrong * PRICE + ".";
    document.querySelectorAll("#patterns button").forEach(function (b, i) { b.setAttribute("aria-pressed", i === pattern); });
    document.querySelectorAll("#ways button").forEach(function (b, i) { b.setAttribute("aria-pressed", i === way); });
  }
  buttons("patterns", PATTERNS.map(function (p) { return p[0]; })); buttons("ways", WAYS);
  $("patterns").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { pattern = Number(b.dataset.v); draw(); } });
  $("ways").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { way = Number(b.dataset.v); draw(); } });
  draw();
})();
