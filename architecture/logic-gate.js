/* The two visuals of the Logic Gate lesson: one gate with two switches, and an adder built from gates. */

/* ---------- one gate ---------- */
(function () {
  var GATES = {
    AND: { f: function (a, b) { return a & b; }, d: "M120 30h40a40 40 0 0 1 0 80h-40z", out: 200, say: "দুটিই 1 হলে তবেই 1।" },
    OR: { f: function (a, b) { return a | b; }, d: "M112 30h28q42 4 62 40q-20 36-62 40h-28q22-40 0-80z", out: 202, say: "যেকোনো একটি 1 হলেই 1।" },
    XOR: { f: function (a, b) { return a ^ b; }, d: "M112 30h28q42 4 62 40q-20 36-62 40h-28q22-40 0-80zM100 30q22 40 0 80", out: 202, say: "দুটি আলাদা হলে 1, এক রকম হলে 0।" },
    NAND: { f: function (a, b) { return 1 - (a & b); }, d: "M120 30h40a40 40 0 0 1 0 80h-40z", dot: 208, out: 216, say: "AND-এর উল্টো। শুধু দুটিই 1 হলে 0।" },
    NOT: { f: function (a) { return 1 - a; }, d: "M122 34l66 36-66 36z", dot: 196, out: 204, say: "যা আসে, তার উল্টো।" }
  };
  var name = "AND", a = 1, b = 0;
  function $(id) { return document.getElementById(id); }
  function draw() {
    var g = GATES[name], one = name === "NOT", y = g.f(a, b);
    function wire(d, v) { return '<path class="wire' + (v ? " on" : "") + '" d="' + d + '"/>'; }
    $("gate").innerHTML = (one ? wire("M40 70h82", a) : wire("M40 50h84", a) + wire("M40 90h84", b)) + wire("M" + g.out + " 70h" + (290 - g.out), y) +
      '<path class="body" d="' + g.d + '"/>' + (g.dot ? '<circle class="body" cx="' + g.dot + '" cy="70" r="8"/>' : "") +
      '<circle class="lamp' + (y ? " on" : "") + '" cx="306" cy="70" r="16"/><text x="306" y="76"' + (y ? ' class="on"' : "") + ">" + y + "</text>";
    $("a").textContent = "A = " + a; $("b").textContent = "B = " + b;
    $("a").setAttribute("aria-pressed", !!a); $("b").setAttribute("aria-pressed", !!b);
    $("b").hidden = one;
    var rows = one ? [[0, g.f(0)], [1, g.f(1)]] : [[0, 0], [0, 1], [1, 0], [1, 1]].map(function (r) { return r.concat(g.f(r[0], r[1])); });
    $("truth").innerHTML = Lesson.sheet(name, one ? ["A", "ফল"] : ["A", "B", "ফল"], rows, function (r) { return rows[r][0] === a && (one || rows[r][1] === b) ? "now" : ""; });
    $("verdict").textContent = name + ": " + g.say;
    document.querySelectorAll("#kinds button").forEach(function (k) { k.setAttribute("aria-pressed", k.textContent === name); });
  }
  $("kinds").innerHTML = Object.keys(GATES).map(function (k) { return '<button type="button">' + k + "</button>"; }).join("");
  $("kinds").addEventListener("click", function (e) { var k = e.target.closest("button"); if (k) { name = k.textContent; draw(); } });
  $("a").addEventListener("click", function () { a = 1 - a; draw(); });
  $("b").addEventListener("click", function () { b = 1 - b; draw(); });
  draw();
})();

/* ---------- an adder, column by column ---------- */
(function () {
  var A = 6, B = 7, N = 4, load;
  function $(id) { return document.getElementById(id); }
  function bit(v, k) { return v >> k & 1; }
  function build() {
    var frames = [{ at: -1, carry: [0], sum: [], text: "ডান দিক থেকে শুরু, হাতে 0। যোগের আগে ওপরের bit বদলে নিতে পারেন।" }], carry = [0], sum = [];
    for (var k = 0; k < N; k++) {
      var a = bit(A, k), b = bit(B, k), c = carry[k], total = a + b + c;
      sum.push(total & 1); carry.push(total >> 1);
      frames.push({ at: k, carry: carry.slice(), sum: sum.slice(), text: a + " + " + b + " + হাতে " + c + " = " + total + "। নিচে " + (total & 1) + ", হাতে " + (total >> 1) + "।" });
    }
    frames.push({ at: N, carry: carry.slice(), sum: sum.concat(carry[N]), text: "শেষ হাতেরটি নেমে এল। " + A + " + " + B + " = " + (A + B) + "।" });
    return frames;
  }
  function draw(f) {
    function row(name, cell) {
      var html = "<span>" + name + "</span>";
      for (var k = N; k >= 0; k--) html += cell(k, k === f.at ? "now" : "");
      return "<div>" + html + "</div>";
    }
    function plain(list) { return function (k, c) { return '<i class="' + c + '">' + (k < list.length ? list[k] : "") + "</i>"; }; }
    function input(which, v) {
      return function (k, c) {
        return k === N ? "<i></i>" : '<button type="button" class="' + c + '" data-of="' + which + '" data-bit="' + k + '" aria-pressed="' + !!bit(v, k) + '" aria-label="' + which + "-এর " + (1 << k) + '-এর bit">' + bit(v, k) + "</button>";
      };
    }
    $("adder").innerHTML = row("হাতে", plain(f.carry)) + row("A = " + A, input("A", A)) + row("B = " + B, input("B", B)) + row("যোগফল", plain(f.sum));
    $("status").textContent = f.text;
    $("opcost").textContent = Math.max(0, Math.min(f.at + 1, N));
  }
  $("adder").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    var of = b.dataset.of, k = b.dataset.bit;
    if (of === "A") A ^= 1 << k; else B ^= 1 << k;
    load(build());
    document.querySelector('#adder [data-of="' + of + '"][data-bit="' + k + '"]').focus();
  });
  load = Lesson.stepper(1600, draw);
  load(build());
})();
