/* The two visuals of the CPU lesson: a tiny CPU running a program, and what decides the running time. */

/* ---------- a tiny CPU ---------- */
(function () {
  // Each instruction: what it is, then its parts. Data lives at addresses 8, 9 and 10.
  var PROGRAMS = [
    { data: { 8: 20, 9: 22, 10: 0 }, code: [["LOAD", "R1", 8], ["LOAD", "R2", 9], ["ADD", "R1", "R2"], ["STORE", "R1", 10], ["HALT"]] },
    { data: { 8: 3, 9: 0, 10: 0 }, code: [["LOAD", "R2", 8], ["ADD", "R1", "R2"], ["SUB1", "R2"], ["JNZ", "R2", 1], ["STORE", "R1", 10], ["HALT"]] }
  ];
  var program = 0, load;
  function $(id) { return document.getElementById(id); }
  function show(i) {
    return i[0] === "LOAD" || i[0] === "STORE" ? i[0] + " " + i[1] + ", [" + i[2] + "]" : i[0] === "JNZ" ? "JNZ " + i[1] + ", " + i[2] : i[0] === "SUB1" ? "SUB " + i[1] + ", 1" : i[0] + (i[1] ? " " + i[1] + ", " + i[2] : "");
  }

  function build() {
    var p = PROGRAMS[program], reg = { R1: 0, R2: 0 }, mem = { 8: p.data[8], 9: p.data[9], 10: p.data[10] };
    var pc = 0, ir = "", done = 0, frames = [], running = true;
    function add(stage, text, touched) {
      frames.push({ stage: stage, pc: pc, ir: ir, r1: reg.R1, r2: reg.R2, mem: [mem[8], mem[9], mem[10]], done: done, text: text, touched: touched || [], at: at });
    }
    var at = -1;
    add(-1, "Program and data are both in memory. The PC says start from 0.", ["pc"]);
    while (running) {
      var i = p.code[pc], a = i[1], b = i[2];
      at = pc; ir = show(i); pc++;
      add(0, "Fetch box " + at + ": its instruction came into IR. PC moves on to " + pc + ".", ["ir", "pc"]);
      add(1, "Decode: " + { LOAD: "bring memory box " + b + " into " + a + ".", STORE: a + " must go to memory box " + b + ".", ADD: a + " and " + b + " are added, the result goes into " + a + ".", SUB1: a + " must go down by 1.", JNZ: a + ": if it is not zero, go back to " + b + ".", HALT: "the instruction to stop." }[i[0]], ["ir"]);
      var text, touched = [];
      if (i[0] === "LOAD") { reg[a] = mem[b]; text = a + " is now " + reg[a] + "."; touched = [a, "m" + b]; }
      if (i[0] === "STORE") { mem[b] = reg[a]; text = "Box " + b + " now holds " + mem[b] + "."; touched = [a, "m" + b]; }
      if (i[0] === "ADD") { text = reg[a] + " + " + reg[b] + " = " + (reg[a] + reg[b]) + "."; reg[a] += reg[b]; touched = [a]; }
      if (i[0] === "SUB1") { reg[a]--; text = a + " is now " + reg[a] + "."; touched = [a]; }
      if (i[0] === "JNZ") { if (reg[a]) { pc = b; text = a + " is not zero, so PC goes back to " + b + ". This is the loop."; } else text = a + " is zero, so PC stays as it was. The loop is over."; touched = [a, "pc"]; }
      if (i[0] === "HALT") { running = false; text = "Done. The answer is " + mem[10] + ", in box number 10."; touched = ["m10"]; }
      done++;
      add(2, "Execute: " + text, touched);
    }
    return frames;
  }
  function draw(f) {
    var p = PROGRAMS[program];
    function hot(k) { return f.touched.indexOf(k) >= 0 ? "now" : ""; }
    $("stages").innerHTML = ["Fetch", "Decode", "Execute"].map(function (s, i) { return '<p class="' + (i === f.stage ? "now" : "") + '">' + s + "</p>"; }).join("");
    $("cpu").innerHTML = [["PC", f.pc, "pc"], ["IR", f.ir || "empty", "ir"], ["R1", f.r1, "R1"], ["R2", f.r2, "R2"]].map(function (r) { return '<p class="' + hot(r[2]) + '"><span>' + r[0] + "</span><b>" + r[1] + "</b></p>"; }).join("");
    $("ram").innerHTML = p.code.map(function (i, k) { return '<p class="' + (k === f.at ? "now" : "") + '"><span>' + k + "</span><b>" + show(i) + "</b></p>"; }).join("");
    $("data").innerHTML = f.mem.map(function (v, k) { return '<p class="' + hot("m" + (k + 8)) + '"><span>' + (k + 8) + "</span><b>" + v + "</b></p>"; }).join("");
    $("status").textContent = f.text;
    $("opcost").textContent = f.done;
  }
  function start() {
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.op) === program); });
    load(build());
  }
  load = Lesson.stepper(1300, draw);
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { program = Number(b.dataset.op); start(); }
  });
  start();
})();

/* ---------- what decides the time ---------- */
(function () {
  var WORK = 10;   // billion instructions
  function $(id) { return document.getElementById(id); }
  function draw() {
    var ghz = Number($("ghz").value), cpi = Number($("cpi").value), mine = WORK * cpi / ghz, other = WORK * 2 / 4;
    $("ghzout").textContent = ghz.toFixed(1) + " GHz";
    $("cpiout").textContent = "CPI " + cpi.toFixed(1);
    var most = Math.max(mine, other);
    $("race").innerHTML = [["Your CPU", mine], ["Next door: 4 GHz, CPI 2", other]].map(function (r) {
      return "<p><span>" + r[0] + "</span><b>" + r[1].toFixed(1) + ' s</b><span class="track"><i style="width:' + 100 * r[1] / most + '%"></i></span></p>';
    }).join("");
    $("winner").textContent = Math.abs(mine - other) < 0.05 ? "The two are equal." : mine < other ?
      "Yours wins" + (ghz < 4 ? ", though its GHz is lower. That is because it needs fewer cycles per instruction." : ".") :
      "The one next door wins" + (ghz >= 4 ? ", though your GHz is not lower." : ".");
  }
  $("ghz").addEventListener("input", draw);
  $("cpi").addEventListener("input", draw);
  draw();
})();
