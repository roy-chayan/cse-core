/* The two visuals of the Assembly lesson: Python lines beside their RISC-V instructions, and an instruction as 32 bits. */

/* ---------- code beside its instructions ---------- */
(function () {
  // high: the Python lines. asm: [instruction or label, the Python line it came from]. regs: register, variable, first value.
  var PROGRAMS = [
    { name: "Sum", high: ["total = price * 2", "total = total + fee"], regs: [["a0", "price", 40], ["a1", "fee", 10], ["a2", "total", 0]],
      asm: [["slli a2, a0, 1", 0], ["add a2, a2, a1", 1]] },
    { name: "if", high: ["if a > b:", "    big = a", "else:", "    big = b"], regs: [["a0", "a", 7], ["a1", "b", 9], ["a2", "big", 0]],
      asm: [["ble a0, a1, else", 0], ["mv a2, a0", 1], ["j end", 1], ["else:", 2], ["mv a2, a1", 3], ["end:", -1]] },
    { name: "loop", high: ["total = 0", "i = 1", "while i <= n:", "    total += i", "    i += 1"], regs: [["a0", "n", 3], ["t0", "i", 0], ["a2", "total", 0]],
      asm: [["li a2, 0", 0], ["li t0, 1", 1], ["loop:", 2], ["bgt t0, a0, end", 2], ["add a2, a2, t0", 3], ["addi t0, t0, 1", 4], ["j loop", 2], ["end:", -1]] },
    { name: "function", high: ["def double(x):", "    return x + x", "", "y = double(7) + 1"], regs: [["a0", "x", 0], ["ra", "return", 0], ["a2", "y", 0]],
      asm: [["li a0, 7", 3], ["call double", 3], ["addi a2, a0, 1", 3], ["j end", 3], ["double:", 0], ["add a0, a0, a0", 1], ["ret", 1], ["end:", -1]] }
  ];
  var at = 2, load;
  function $(id) { return document.getElementById(id); }
  function esc(s) { return s.replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  function build() {
    var p = PROGRAMS[at], reg = {}, labels = {}, pc = 0, done = 0, frames = [];
    p.regs.forEach(function (r) { reg[r[0]] = r[2]; });
    p.asm.forEach(function (l, i) { if (/:$/.test(l[0])) labels[l[0].slice(0, -1)] = i; });
    function add(line, touched, text) { frames.push({ line: line, reg: p.regs.map(function (r) { return reg[r[0]]; }), touched: touched, text: text, done: done }); }
    add(-1, "", "On the left what you wrote, on the right what the CPU gets. Run them one by one.");
    while (pc < p.asm.length) {
      var line = pc, w = p.asm[pc][0].replace(/,/g, "").split(" "), op = w[0], d = w[1], to = w[3], text, touched = d in reg ? d : "";
      pc++;
      if (/:$/.test(op)) continue;
      if (op === "li") { reg[d] = Number(w[2]); text = d + " gets " + w[2] + "."; }
      if (op === "mv") { reg[d] = reg[w[2]]; text = w[2] + " is copied to " + d + ", which is now " + reg[d] + "."; }
      if (op === "slli") { reg[d] = reg[w[2]] << w[3]; text = "All the bits move one box to the left, that is, times 2. Moving is cheaper than multiplying."; }
      if (op === "add") { text = reg[w[2]] + " + " + reg[w[3]] + " = " + (reg[w[2]] + reg[w[3]]) + "."; reg[d] = reg[w[2]] + reg[w[3]]; }
      if (op === "addi") { text = reg[w[2]] + " + " + w[3] + " = " + (reg[w[2]] + Number(w[3])) + "."; reg[d] = reg[w[2]] + Number(w[3]); }
      if (op === "ble" || op === "bgt") {
        var go = op === "ble" ? reg[d] <= reg[w[2]] : reg[d] > reg[w[2]];
        text = reg[d] + (op === "ble" ? " <= " : " > ") + reg[w[2]] + "? " + (go ? "yes, jump to " + to + "." : "no, go on to the next line.");
        if (go) pc = labels[to];
        touched = "";
      }
      if (op === "j") { text = "Jump straight to " + d + "."; pc = labels[d]; }
      if (op === "call") { reg.ra = pc + 1; text = "Where to come back to, line " + reg.ra + ", is written in ra, then jump to double."; pc = labels[d]; touched = "ra"; }
      if (op === "ret") { pc = reg.ra - 1; text = "Look at ra and go back to line " + reg.ra + ". The result is in a0."; }
      done++;
      add(line, touched, text);
    }
    var r = p.regs[2];
    add(-1, r[0], "Done. " + r[1] + " = " + reg[r[0]] + ". Lines you wrote: " + p.high.filter(Boolean).length + ", instructions run: " + done + ".");
    return frames;
  }
  function draw(f) {
    var p = PROGRAMS[at], from = f.line < 0 ? -1 : p.asm[f.line][1];
    $("high").innerHTML = p.high.map(function (h, i) { return '<p class="' + (i === from ? "now" : "") + '">' + (esc(h) || "&nbsp;") + "</p>"; }).join("");
    $("asm").innerHTML = p.asm.map(function (l, i) { return '<p class="' + (i === f.line ? "now" : /:$/.test(l[0]) ? "tag" : "") + '"><small>' + (i + 1) + "</small>" + l[0] + "</p>"; }).join("");
    $("regs").innerHTML = p.regs.map(function (r, i) { return '<p class="' + (r[0] === f.touched ? "now" : "") + '"><span>' + r[0] + " (" + r[1] + ")</span><b>" + f.reg[i] + "</b></p>"; }).join("");
    $("status").textContent = f.text;
    $("opcost").textContent = f.done;
  }
  function start() {
    document.querySelectorAll("#ops button").forEach(function (b) { b.setAttribute("aria-pressed", Number(b.dataset.op) === at); });
    load(build());
  }
  load = Lesson.stepper(1700, draw);
  $("ops").innerHTML = PROGRAMS.map(function (p, i) { return '<button type="button" data-op="' + i + '">' + p.name + "</button>"; }).join("");
  $("ops").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b) { at = Number(b.dataset.op); start(); }
  });
  start();
})();

/* ---------- an instruction as 32 bits ---------- */
(function () {
  // name, rd, rs1, then rs2 or a plain number
  var LIST = [["add", 5, 6, 7], ["sub", 5, 6, 7], ["and", 5, 6, 7], ["addi", 5, 6, 10]];
  var SMALL = { add: 0, sub: 0, and: 7, addi: 0 };
  var now = 0, before = null;
  function $(id) { return document.getElementById(id); }
  function bits(v, n) { var s = v.toString(2); while (s.length < n) s = "0" + s; return s; }
  function text(i) { return i[0] + " x" + i[1] + ", x" + i[2] + ", " + (i[0] === "addi" ? "" : "x") + i[3]; }
  function fields(i) {
    var tail = [["rs1", bits(i[2], 5), "x" + i[2]], ["funct3", bits(SMALL[i[0]], 3), "which sum"], ["rd", bits(i[1], 5), "result in x" + i[1] + ""]];
    return i[0] === "addi" ? [["imm", bits(i[3], 12), "number " + i[3]]].concat(tail, [["opcode", "0010011", "sum with a number"]]) :
      [["funct7", bits(i[0] === "sub" ? 32 : 0, 7), "which sum"], ["rs2", bits(i[3], 5), "x" + i[3]]].concat(tail, [["opcode", "0110011", "sum on registers"]]);
  }
  function draw() {
    var f = fields(LIST[now]), old = before === null ? f : fields(LIST[before]);
    $("fields").innerHTML = f.map(function (x) {
      var same = old.some(function (o) { return o[0] === x[0] && o[1] === x[1]; });
      return '<p class="' + (same ? "" : "now") + '"><small>' + x[0] + "</small><b>" + x[1] + "</b><small>" + x[2] + "</small></p>";
    }).join("");
    var hex = parseInt(f.map(function (x) { return x[1]; }).join(""), 2).toString(16).toUpperCase();
    while (hex.length < 8) hex = "0" + hex;
    $("machine").textContent = "In memory it is 0x" + hex + ". " + (before === null ? "32 bits in all, that is, 4 bytes." : "The yellow parts differ from the one before.");
    document.querySelectorAll("#codes button").forEach(function (b, i) { b.setAttribute("aria-pressed", i === now); });
  }
  $("codes").innerHTML = LIST.map(function (i, k) { return '<button type="button" data-v="' + k + '">' + text(i) + "</button>"; }).join("");
  $("codes").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (b && Number(b.dataset.v) !== now) { before = now; now = Number(b.dataset.v); draw(); }
  });
  draw();
})();
